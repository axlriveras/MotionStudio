"""Offline Faster Whisper adapter. Audio is never uploaded by this script."""
import argparse
import json
import math
import os
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
MODEL_FILES = ('model.bin', 'config.json', 'tokenizer.json')


def words_from_segments(segments, duration):
    if not math.isfinite(duration) or duration <= 0:
        raise ValueError('Invalid audio duration.')
    limit = round(duration * 1000)
    result = []
    for segment in segments:
        if segment.words is None:
            raise ValueError('Model returned no word timestamps.')
        for word in segment.words:
            text = word.word.strip()
            start, end = word.start, word.end
            if not text:
                continue
            if not (math.isfinite(start) and math.isfinite(end) and 0 <= start < end):
                raise ValueError(f'Invalid timestamp for {text!r}; review the transcript.')
            first, last = round(start * 1000), min(round(end * 1000), limit)
            if last <= first or (result and first < result[-1]['startMs']):
                raise ValueError(f'Out-of-range or unordered timestamp for {text!r}.')
            if round(end * 1000) > limit + 100:
                raise ValueError(f'Timestamp exceeds audio duration for {text!r}.')
            result.append(dict(text=text, startMs=first, endMs=last))
    if not result:
        raise ValueError('No timestamped speech detected; no output written.')
    return result


def output_path(path, root=ROOT):
    target = Path(path).expanduser().resolve()
    relative = target.relative_to(root.resolve())
    parts = relative.parts
    project = (len(parts) >= 5 and parts[0] == 'public' and parts[1] == 'brands' and parts[3] == 'projects' and len(parts) >= 6)
    if target.suffix != '.json' or not (len(parts) >= 2 and parts[0] == 'out' or project):
        raise ValueError('Output must be .json under out/ or public/brands/<brand>/projects/<project>/.')
    if target.exists():
        raise FileExistsError('Output already exists; choose a new file.')
    return target


def transcribe(source, model_dir, language='es', threads=4, model_factory=None):
    source = Path(source).expanduser().resolve(strict=True)
    model_dir = Path(model_dir).expanduser().resolve(strict=True)
    if not source.is_file() or not model_dir.is_dir():
        raise ValueError('Expected an audio/video file and a local model directory.')
    missing = [name for name in MODEL_FILES if not (model_dir / name).is_file()]
    if missing:
        raise ValueError('Incomplete local model: ' + ', '.join(missing))
    if not any((model_dir / name).is_file() for name in ('vocabulary.json', 'vocabulary.txt')):
        raise ValueError('Incomplete local model: vocabulary missing.')
    os.environ['HF_HUB_OFFLINE'] = '1'
    os.environ['TRANSFORMERS_OFFLINE'] = '1'
    if model_factory is None:
        try:
            from faster_whisper import WhisperModel
        except ImportError as exc:
            raise RuntimeError('Install the local transcription environment; see docs/local-transcription.md.') from exc
        model_factory = WhisperModel
    model = model_factory(str(model_dir), device='cpu', compute_type='int8', cpu_threads=threads, local_files_only=True)
    segments, info = model.transcribe(str(source), language=language, task='transcribe', beam_size=5, word_timestamps=True, vad_filter=False)
    return words_from_segments(segments, info.duration)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('input', help='Local audio or video file')
    parser.add_argument('output', help='New words.json inside out/ or a brand project')
    parser.add_argument('--model-dir', required=True, help='Already downloaded multilingual CTranslate2 model directory')
    parser.add_argument('--language', default='es', help='Speech language, e.g. es')
    parser.add_argument('--threads', type=int, default=4)
    args = parser.parse_args()
    try:
        if not 1 <= args.threads <= 32:
            raise ValueError('Threads must be between 1 and 32.')
        target = output_path(args.output)
        if target == Path(args.input).expanduser().resolve():
            raise ValueError('Input and output must differ.')
        words = transcribe(args.input, args.model_dir, args.language, args.threads)
        target.parent.mkdir(parents=True, exist_ok=True)
        with target.open('x', encoding='utf-8') as handle:
            json.dump(words, handle, ensure_ascii=False, indent=2)
            handle.write('\n')
        print(f'{len(words)} timestamped words saved: {target}')
        print('Automatic transcript: check wording and timings against original audio before publication.')
    except (OSError, ValueError, RuntimeError) as exc:
        print(f'Local transcription failed: {exc}', file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
