// Profiles for final social-media deliverables, not platform upload limits.
export const profiles = Object.freeze({
  vertical: {width: 1080, height: 1920, fps: 30},
  square: {width: 1080, height: 1080, fps: 30},
  horizontal: {width: 1920, height: 1080, fps: 30},
});

function fpsValue(rate) {
  const [n, d = '1'] = String(rate ?? '').split('/');
  return Number(n) / Number(d);
}

export function checkMedia(metadata, profile, {requireAudio = false} = {}) {
  const errors = [];
  const streams = Array.isArray(metadata?.streams) ? metadata.streams : [];
  const videos = streams.filter((s) => s.codec_type === 'video' && s.disposition?.attached_pic !== 1);
  const audio = streams.filter((s) => s.codec_type === 'audio');
  const video = videos[0];
  if (videos.length !== 1) errors.push('Se esperaba exactamente una pista de video.');
  const formats = String(metadata?.format?.format_name ?? '').split(',');
  if (!formats.includes('mp4')) errors.push('El contenedor no es compatible con MP4.');
  if (!(Number(metadata?.format?.duration) > 0) || !Number.isFinite(Number(metadata?.format?.duration))) {
    errors.push('Duración ausente o inválida.');
  }
  if (video) {
    if (video.codec_name !== 'h264') errors.push('El video debe usar H.264.');
    if (video.pix_fmt !== 'yuv420p') errors.push('El formato de píxel debe ser yuv420p.');
    if (video.width !== profile.width || video.height !== profile.height) {
      errors.push(`Resolución esperada: ${profile.width}x${profile.height}; recibida: ${video.width}x${video.height}.`);
    }
    const fps = fpsValue(video.avg_frame_rate);
    if (!Number.isFinite(fps) || Math.abs(fps - profile.fps) > 0.01) {
      errors.push(`FPS promedio esperado: ${profile.fps}; recibido: ${video.avg_frame_rate}.`);
    }
  }
  if (requireAudio && audio.length === 0) errors.push('Se requiere una pista de audio.');
  if (audio.some((s) => s.codec_name !== 'aac')) errors.push('El audio debe usar AAC.');
  return errors;
}
