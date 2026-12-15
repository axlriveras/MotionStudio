import importlib.util
from pathlib import Path
from tempfile import TemporaryDirectory
from types import SimpleNamespace as NS
import unittest

spec = importlib.util.spec_from_file_location('transcribe_local', Path(__file__).with_name('transcribe-local.py'))
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)


def segment(*items):
    return NS(words=[NS(word=text, start=start, end=end) for text, start, end in items])


class LocalTranscriptionTests(unittest.TestCase):
    def test_spanish_words_ms(self):
        self.assertEqual(mod.words_from_segments([segment((' Hola', 0.1, 0.3), (' México.', 0.3, 0.7))], 1), [dict(text='Hola', startMs=100, endMs=300), dict(text='México.', startMs=300, endMs=700)])

    def test_missing_or_invalid_timestamps(self):
        for items in ([], [NS(words=None)], [segment(('hola', 0.4, 0.4))], [segment(('hola', 0.2, 2))], [segment(('a', 0.3, 0.4), ('b', 0.1, 0.2))]):
            with self.subTest(items=items), self.assertRaises(ValueError):
                mod.words_from_segments(items, 1)

    def test_output_safety(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.assertEqual(mod.output_path(root / 'out/words.json', root), root / 'out/words.json')
            self.assertEqual(mod.output_path(root / 'public/brands/a/projects/b/words.json', root), root / 'public/brands/a/projects/b/words.json')
            for path in (root / 'words.json', root / 'out/words.mp4', root.parent / 'outside.json'):
                with self.assertRaises(ValueError):
                    mod.output_path(path, root)
            (root / 'out').mkdir()
            (root / 'out/words.json').write_text('keep')
            with self.assertRaises(FileExistsError):
                mod.output_path(root / 'out/words.json', root)

    def test_offline_engine_contract(self):
        with TemporaryDirectory() as tmp:
            root = Path(tmp)
            source = root / 'video.mov'
            source.touch()
            model = root / 'model'
            model.mkdir()
            def factory(path, **kwargs):
                self.assertEqual(path, str(model))
                self.assertTrue(kwargs['local_files_only'])
                def run(path, **opts):
                    self.assertEqual(path, str(source))
                    self.assertEqual(opts['language'], 'es')
                    self.assertTrue(opts['word_timestamps'])
                    self.assertEqual(opts['task'], 'transcribe')
                    return iter([segment((' hola', 0.1, 0.4))]), NS(duration=1)
                return NS(transcribe=run)
            with self.assertRaisesRegex(ValueError, 'Incomplete local model'):
                mod.transcribe(source, model, model_factory=factory)
            for name in (*mod.MODEL_FILES, 'vocabulary.json'):
                (model / name).touch()
            self.assertEqual(mod.transcribe(source, model, model_factory=factory), [dict(text='hola', startMs=100, endMs=400)])


if __name__ == '__main__':
    unittest.main()
