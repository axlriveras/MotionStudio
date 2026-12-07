/** Deterministic board timing in seconds; independent of frame rate. */
export const BOARD_WIDTH = 720;
export const BOARD_HEIGHT = 1280;
export const PREVIEW_SECONDS = 16;

export type CameraPose = {x: number; y: number; zoom: number};
export type CameraKey = CameraPose & {at: number};
export type EditorialBeat = {from: number; to: number; number: string; label: string; title: string; detail?: string};

export const clamp01 = (value: number) => Math.max(0, Math.min(1, value));
export const smooth = (value: number) => {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
};
export const progress = (time: number, start: number, end: number) => {
  if (end <= start) return time >= end ? 1 : 0;
  return smooth((time - start) / (end - start));
};
export const reveal = (time: number, start: number, end: number) => {
  const opacity = progress(time, start, end);
  return {opacity, shift: 32 * (1 - opacity)};
};
export function cameraAt(time: number, keys: readonly CameraKey[]): CameraPose {
  if (!keys.length) throw new Error('NEP: camera needs at least one key');
  if (keys.some((k, i) => !Number.isFinite(k.at) || !Number.isFinite(k.x) || !Number.isFinite(k.y) || !Number.isFinite(k.zoom) || k.zoom <= 0 || (i > 0 && k.at <= keys[i-1].at))) {
    throw new Error('NEP: camera keys must be finite, ordered and have positive zoom');
  }
  if (time <= keys[0].at) return keys[0];
  for (let i = 1; i < keys.length; i++) {
    const a = keys[i-1], b = keys[i];
    if (time <= b.at) {
      const p = progress(time, a.at, b.at);
      return {x: a.x+(b.x-a.x)*p, y: a.y+(b.y-a.y)*p, zoom: a.zoom+(b.zoom-a.zoom)*p};
    }
  }
  return keys[keys.length-1];
}
export function beatAt(time: number, beats: readonly EditorialBeat[]) {
  const beat = beats.find(b => time >= b.from && time < b.to);
  if (!beat) return null;
  const opacity = progress(time, beat.from, beat.from+.35) * (1-progress(time, beat.to-.22, beat.to));
  return {beat, opacity};
}
export const previewCamera: readonly CameraKey[] = [
  {at:0,x:525,y:325,zoom:.82},{at:2.55,x:525,y:365,zoom:.84},
  {at:3.5,x:314,y:725,zoom:1.25},{at:5.7,x:316,y:747,zoom:1.22},
  {at:6.65,x:760,y:720,zoom:1.18},{at:8.6,x:758,y:736,zoom:1.21},
  {at:9.5,x:527,y:1170,zoom:.95},{at:11.75,x:526,y:1190,zoom:.98},
  {at:13.1,x:525,y:775,zoom:.65},{at:16,x:525,y:790,zoom:.62},
];
export const previewBeats: readonly EditorialBeat[] = [
  {from:0,to:2.65,number:'01',label:'MÉTODO',title:'No basta con el titular.',detail:'Cada historia tiene más de una pieza.'},
  {from:2.65,to:5.85,number:'02',label:'HECHOS',title:'Verificar los hechos.',detail:'¿Qué sabemos y de dónde viene?'},
  {from:5.85,to:8.7,number:'03',label:'CONTEXTO',title:'Entender el contexto.',detail:'¿Qué ocurrió antes y después?'},
  {from:8.7,to:12.1,number:'04',label:'CONEXIONES',title:'Conectar la información.',detail:'Distinguir los hechos de las hipótesis.'},
];
