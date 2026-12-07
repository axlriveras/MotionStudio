import {z} from 'zod';

const finite = z.number().finite();
const integer = z.number().int().nonnegative();
const duration = z.number().int().positive();
const color = z.string().regex(/^#[0-9a-fA-F]{6}$/);
const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const text = z.string().trim().min(1).max(300);
const asset = z.string().regex(/^[\p{L}\p{N}_ .-]+(?:\/[\p{L}\p{N}_ .-]+)*$/u).refine(
  value => value.split('/').every(segment => segment !== '.' && segment !== '..' && segment.trim() !== '' && !segment.startsWith('.')),
  'Ruta relativa al proyecto; no se permiten rutas externas ni segmentos ocultos.',
);
export const wordSchema = z.object({text: z.string().min(1).max(200), startMs: finite.nonnegative(), endMs: finite.positive()})
  .strict().refine(w => w.endMs > w.startMs, 'La palabra debe tener duración positiva.');
export const themeSchema = z.object({
  background: color, foreground: color, accent: color, secondary: color, muted: color,
  font: z.string().min(1).max(100), displayFont: z.string().min(1).max(100),
  grain: finite.min(0).max(1), grid: z.boolean(), vignette: finite.min(0).max(1),
}).strict();
export type Theme = z.infer<typeof themeSchema>;
const base = {
  id: slug, frames: duration, transitionFrames: integer.default(0), transition: z.enum(['fade','wipe','slide']).default('fade'), title: text,
  eyebrow: text.optional(), description: z.string().max(500).optional(), theme: themeSchema.partial().optional(),
};
const point = z.object({x: finite.min(0).max(1000), y: finite.min(0).max(650)}).strict();
const node = point.extend({id: slug, label: z.string().min(1).max(48), icon: z.enum(['server','chip','fan','database','globe','bolt','clock','box']).default('box')});
const edge = z.object({from: slug, to: slug}).strict();
const mediaLayout = {
  layout: z.enum(['editorial','full-bleed']).optional(),
  showTitle: z.boolean().optional(),
  grade: z.object({
    contrast: finite.min(.5).max(1.5).optional(),
    saturation: finite.min(0).max(2).optional(),
    warmth: finite.min(0).max(.35).optional(),
    vignette: finite.min(0).max(.75).optional(),
  }).strict().optional(),
};
const camera = z.object({
  move: z.enum(['static','push','pull','pan-left','pan-right']).default('static'),
  intensity: finite.min(0).max(1).default(1),
  layers: z.array(z.object({
    src: asset, depth: finite.min(0).max(1), opacity: finite.min(0).max(1).default(1),
    fit: z.enum(['contain','cover']).default('cover'),
  }).strict()).max(8).default([]),
}).strict();
const scene = z.discriminatedUnion('kind', [
  z.object({...base, kind: z.literal('title'), emphasis: text.optional(), treatment: z.enum(['underline','strike','highlight']).default('underline')}).strict(),
  z.object({...base, kind: z.literal('stat'), value: finite, unit: z.string().max(24).default(''), decimals: integer.max(3).default(0), label: text}).strict(),
  z.object({...base, kind: z.literal('bars'), data: z.array(z.object({label: z.string().min(1).max(48), value: finite.nonnegative()}).strict()).min(1).max(8), unit: z.string().max(24).default('')}).strict(),
  z.object({...base, kind: z.literal('line'), data: z.array(z.object({label: z.string().max(30), value: finite}).strict()).min(2).max(30), unit: z.string().max(24).default('')}).strict(),
  z.object({...base, kind: z.literal('gauge'), value: finite, min: finite, max: finite, unit: z.string().max(24).default(''), label: text}).strict(),
  z.object({...base, kind: z.literal('diagram'), nodes: z.array(node).min(1).max(12), edges: z.array(edge).max(30)}).strict(),
  z.object({...base, kind: z.literal('timeline'), events: z.array(z.object({date: z.string().min(1).max(30), label: text}).strict()).min(1).max(6)}).strict(),
  z.object({...base, kind: z.literal('map'), paths: z.array(z.string().min(1).max(50000)).min(1).max(200), markers: z.array(point.extend({label: z.string().min(1).max(48)})).max(12).default([])}).strict(),
  z.object({...base, ...mediaLayout, kind: z.literal('image'), src: asset, fit: z.enum(['contain','cover']).default('contain'), camera: camera.optional()}).strict(),
  z.object({...base, ...mediaLayout, kind: z.literal('video'), src: asset, fit: z.enum(['contain','cover']).default('contain'), trimBefore: integer.default(0)}).strict(),
  z.object({...base, kind: z.literal('lottie'), src: asset}).strict(),
]);
const audioTrack = z.object({
  src: asset, role: z.enum(['voice','music','sfx']), from: integer, frames: duration,
  trimBefore: integer.default(0), volume: finite.min(0).max(1).default(1),
  fadeIn: integer.default(0), fadeOut: integer.default(0), loop: z.boolean().default(false),
}).strict();
export const projectSchema = z.object({
  version: z.literal(1), brand: slug, project: slug, locale: z.string().default('es-MX'),
  width: duration.max(3840), height: duration.max(3840), fps: duration.max(60),
  theme: themeSchema, scenes: z.array(scene).min(1).max(200),
  audio: z.array(audioTrack).max(200).default([]), captions: z.array(wordSchema).max(20000).default([]),
  brandMark: asset.optional(),
  captionStyle: z.enum(['none','word','line']).default('line'),
  captionWords: duration.max(8).default(5),
  musicDuck: finite.min(0).max(1).default(0.35),
  sources: z.array(z.object({asset: asset.optional(), reference: z.string().min(1), rights: z.string().min(1)}).strict()).default([]),
}).strict().superRefine((project, ctx) => {
  const issue = (message: string, path: (string|number)[]) => ctx.addIssue({code: 'custom', message, path});
  let total = 0;
  const ids = new Set<string>();
  project.scenes.forEach((s,i) => {
    if (ids.has(s.id)) issue('ID de escena duplicado.', ['scenes',i,'id']);
    ids.add(s.id);
    const maxTransition = i===0 ? 0 : Math.min(s.frames,project.scenes[i-1].frames)-1;
    if (s.transitionFrames>maxTransition) issue('Transición inválida; no puede consumir una escena completa.', ['scenes',i,'transitionFrames']);
    if(i>0 && i<project.scenes.length-1 && s.transitionFrames + project.scenes[i+1].transitionFrames >= s.frames) issue('Transiciones solapadas dentro de una escena.', ['scenes',i,'frames']);
    total += s.frames-s.transitionFrames;
    if(s.kind==='gauge' && !(s.max>s.min && s.value>=s.min && s.value<=s.max)) issue('Rango de indicador inválido.', ['scenes',i]);
    if(s.kind==='diagram') {
      const set = new Set(s.nodes.map(n=>n.id));
      if(set.size!==s.nodes.length || s.edges.some(e=>!set.has(e.from)||!set.has(e.to))) issue('Nodos duplicados o conexión inexistente.', ['scenes',i]);
    }
  });
  project.audio.forEach((a,i)=>{
    if(a.from+a.frames>total || a.fadeIn+a.fadeOut>a.frames) issue('Audio fuera de la duración o fundidos solapados.', ['audio',i]);
    if(a.role==='voice' && a.loop) issue('No se permite repetir narración.', ['audio',i,'loop']);
  });
  project.captions.forEach((w,i)=>{
    if(w.endMs>total/project.fps*1000+1 || (i>0 && w.startMs<project.captions[i-1].startMs)) issue('Subtítulos fuera de tiempo o desordenados.', ['captions',i]);
  });
});
export type EditorialProject = z.infer<typeof projectSchema>;
export type Scene = EditorialProject['scenes'][number];
export type Word = z.infer<typeof wordSchema>;
export function sceneSchedule(scenes: readonly Pick<Scene,'frames'|'transitionFrames'>[]) {
  let end=0;
  return scenes.map(s=>{const from=end-s.transitionFrames; end=from+s.frames; return {from,end};});
}
export function durationInFrames(project: EditorialProject) {
  return sceneSchedule(project.scenes).at(-1)?.end ?? 0;
}
export function assetPath(project: Pick<EditorialProject,'brand'|'project'>, src: string) {
  return 'brands/'+slug.parse(project.brand)+'/projects/'+slug.parse(project.project)+'/'+asset.parse(src);
}
export function projectAssets(p: EditorialProject) {
  return [...new Set([...(p.brandMark?[p.brandMark]:[]),...p.scenes.flatMap(s=>'src' in s?[s.src,...(s.kind==='image'?(s.camera?.layers.map(l=>l.src)??[]):[])]:[]),...p.audio.map(a=>a.src),...p.sources.flatMap(s=>s.asset?[s.asset]:[])])].map(src=>assetPath(p,src));
}
