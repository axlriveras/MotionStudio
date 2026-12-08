import {mkdirSync,writeFileSync} from 'node:fs';import {dirname,resolve} from 'node:path';
const file=resolve('public/brands/axl-rivera/projects/panem-sistema-de-poder/audio/v9-capitol-ambience.wav'),sr=48000,n=Math.round(128*sr/30),b=Buffer.alloc(44+n*2);let seed=722,a=0,c=0;
const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296*2-1;};
b.write('RIFF',0);b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(sr,24);b.writeUInt32LE(sr*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(n*2,40);
for(let i=0;i<n;i++){const t=i/sr,x=r();a=.996*a+.004*x;c=.94*c+.06*x;let y=.55*a+.06*c;for(const at of [.30,1.08,2.88]){const d=t-at;if(d>=0&&d<.85)y+=.038*Math.exp(-d*9)*(Math.sin(2*Math.PI*1459*d)+.35*Math.sin(2*Math.PI*2411*d));}y*=Math.min(1,t/.15,(n-i)/sr/.28);b.writeInt16LE(Math.round(Math.max(-.8,Math.min(.8,y))*32767),44+i*2);}
mkdirSync(dirname(file),{recursive:true});writeFileSync(file,b);console.log('Original synthesized room tone and glass accents',n,'samples');
