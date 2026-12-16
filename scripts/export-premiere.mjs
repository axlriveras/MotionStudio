import {readFileSync, writeFileSync, mkdirSync, copyFileSync, statSync} from 'node:fs';
import {resolve, dirname, basename, join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {fileURLToPath} from 'node:url';

const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const positive = n => Number.isSafeInteger(n) && n > 0;
export function buildXml(m, urls) {
  if (![m.width,m.height,m.fps,m.duration].every(positive) || !m.name || !Array.isArray(m.tracks)) throw Error('Invalid sequence metadata');
  const rate = '<rate><timebase>'+m.fps+'</timebase><ntsc>FALSE</ntsc></rate>';
  const sample = '<samplecharacteristics>'+rate+'<width>'+m.width+'</width><height>'+m.height+'</height><pixelaspectratio>square</pixelaspectratio><fielddominance>none</fielddominance></samplecharacteristics>';
  let id=0;
  const tracks = kind => m.tracks.filter(t=>t.kind===kind).map(t=>{
    let end=0;
    return '<track>'+t.clips.map(c=>{
      if (![c.start,c.in,c.duration,c.sourceDuration].every(Number.isSafeInteger) || c.start<end || c.in<0 || c.duration<=0 || c.in+c.duration>c.sourceDuration || c.start+c.duration>m.duration || !urls.has(c.file)) throw Error('Invalid clip: '+c.file);
      end=c.start+c.duration;
      const n=++id;
      return '<clipitem id="clip-'+n+'"><name>'+esc(c.name||basename(c.file))+'</name>'+rate+'<duration>'+c.sourceDuration+'</duration><start>'+c.start+'</start><end>'+end+'</end><in>'+c.in+'</in><out>'+(c.in+c.duration)+'</out><file id="file-'+n+'"><name>'+esc(basename(c.file))+'</name><pathurl>'+esc(urls.get(c.file))+'</pathurl>'+rate+'<duration>'+c.sourceDuration+'</duration><media>'+(kind==='video'?'<video>'+sample+'</video>':'<audio><samplecharacteristics><depth>16</depth><samplerate>48000</samplerate></samplecharacteristics><channelcount>2</channelcount></audio>')+'</media></file><sourcetrack><mediatype>'+kind+'</mediatype><trackindex>1</trackindex></sourcetrack></clipitem>';
    }).join('')+'<enabled>TRUE</enabled><locked>FALSE</locked></track>';
  }).join('');
  if(m.tracks.some(t=>!['video','audio'].includes(t.kind)||!Array.isArray(t.clips))) throw Error('Invalid track');
  return '<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE xmeml>\n<xmeml version="4"><sequence><name>'+esc(m.name)+'</name><duration>'+m.duration+'</duration>'+rate+'<media><video><format>'+sample+'</format>'+tracks('video')+'</video><audio>'+tracks('audio')+'</audio></media></sequence></xmeml>\n';
}
export function exportPremiere(manifest, output) {
  const m=JSON.parse(readFileSync(manifest,'utf8'));
  const root=resolve(output);
  const urls=new Map(), sources=new Map();
  for(const t of m.tracks) for(const c of t.clips) {
    if(urls.has(c.file)) continue;
    const source=resolve(dirname(manifest),c.file);
    if(!statSync(source).isFile()) throw Error('Not a file: '+source);
    const dest=join(root,'media',String(urls.size+1)+'-'+basename(source));
    urls.set(c.file,pathToFileURL(dest).href); sources.set(source+'\0'+dest,[source,dest]);
  }
  const xml=buildXml(m,urls);
  mkdirSync(root,{recursive:false});
  mkdirSync(join(root,'media'));
  for(const [source,dest] of sources.values()) copyFileSync(source,dest);
  writeFileSync(join(root,'premiere.xml'),xml,{flag:'wx'});
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  if(process.argv.length!==4) throw Error('Usage: export-premiere.mjs manifest.json out/new-folder');
  exportPremiere(process.argv[2],process.argv[3]);
}
