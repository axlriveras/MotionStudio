import test from 'node:test';
import assert from 'node:assert/strict';
import {checkMedia, profiles} from './media-checks.mjs';

function valid() {
  return {
    format: {format_name: 'mov,mp4,m4a,3gp,3g2,mj2', duration: '2.0'},
    streams: [
      {codec_type: 'video', codec_name: 'h264', pix_fmt: 'yuv420p', width: 1080, height: 1920, avg_frame_rate: '30/1'},
      {codec_type: 'audio', codec_name: 'aac'},
    ],
  };
}

test('acepta un MP4 vertical válido', () => {
  assert.deepEqual(checkMedia(valid(), profiles.vertical, {requireAudio: true}), []);
});

test('rechaza dimensiones, codec, formato de píxel y fps incorrectos', () => {
  const m = valid();
  Object.assign(m.streams[0], {width: 1920, height: 1080, codec_name: 'hevc', pix_fmt: 'yuv444p', avg_frame_rate: '0/0'});
  assert.equal(checkMedia(m, profiles.vertical).length, 4);
});

test('permite video silencioso solo si no se exige audio', () => {
  const m = valid();
  m.streams.pop();
  assert.deepEqual(checkMedia(m, profiles.vertical), []);
  assert.equal(checkMedia(m, profiles.vertical, {requireAudio: true}).length, 1);
});

test('rechaza un contenedor incompatible, duración inválida y pistas ausentes', () => {
  assert.equal(checkMedia({format: {format_name: 'webm', duration: '0'}, streams: []}, profiles.vertical).length, 3);
});

test('rechaza audio distinto de AAC', () => {
  const m = valid();
  m.streams[1].codec_name = 'opus';
  assert.equal(checkMedia(m, profiles.vertical).length, 1);
});
