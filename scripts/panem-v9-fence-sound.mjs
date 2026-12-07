import {mkdirSync,writeFileSync} from 'node:fs';import {dirname,resolve} from 'node:path';
const target=resolve('public/brands/axl-rivera/projects/panem-sistema-de-poder/audio/v9-fence-ambience.wav'),sr=48000,n=Math.round(sr*258/30),b=Buffer.alloc(44+n*2);let seed=720,a=0,c=0;
const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296*2-1;};
b.write('RIFF',0);b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(sr,24);b.writeUInt32LE(sr*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(n*2,40);
for(let i=0;i<n;i++){const t=i/sr,x=random();a=.997*a+.003*x;c=.945*c+.055*x;let y=(.80*a+.13*c)*(.75+.23*Math.sin(t*1.33)+.13*Math.sin(t*.51));for(const at of [1.2,4.7,6.3]){const d=t-at;if(d>=0&&d<.5)y+=.009*Math.sin(d*2*Math.PI*(970+d*330))*Math.sin(Math.PI*d/.5)**2;}y*=Math.min(1,t/.25,(n-i)/sr/.35);b.writeInt16LE(Math.round(Math.max(-.9,Math.min(.9,y))*32767),44+i*2);}
mkdirSync(dirname(target),{recursive:true});writeFileSync(target,b);console.log('Original synthesized wind ambience',n,'samples');
