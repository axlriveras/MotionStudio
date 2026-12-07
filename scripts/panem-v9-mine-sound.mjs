import {mkdirSync,writeFileSync} from 'node:fs';import {dirname,resolve} from 'node:path';
const target=resolve('public/brands/axl-rivera/projects/panem-sistema-de-poder/audio/v9-mine-ambience.wav');
const sr=48000,n=Math.round(sr*295/30),data=Buffer.alloc(44+n*2);let seed=941,low=0,mid=0;
const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296*2-1;};
data.write('RIFF',0);data.writeUInt32LE(data.length-8,4);data.write('WAVEfmt ',8);data.writeUInt32LE(16,16);data.writeUInt16LE(1,20);data.writeUInt16LE(1,22);data.writeUInt32LE(sr,24);data.writeUInt32LE(sr*2,28);data.writeUInt16LE(2,32);data.writeUInt16LE(16,34);data.write('data',36);data.writeUInt32LE(n*2,40);
for(let i=0;i<n;i++){const t=i/sr,r=rnd();low=.997*low+.003*r;mid=.96*mid+.04*r;
 let y=.5*low+.065*mid+.035*Math.sin(t*2*Math.PI*49)+.013*Math.sin(t*2*Math.PI*72.4);
 for(const at of [.67,2.95,3.25,5.66,7.55,8.95]){const d=t-at;if(d>=0&&d<.7)y+=.055*Math.exp(-d*12)*(Math.sin(d*2*Math.PI*248)+.48*Math.sin(d*2*Math.PI*617));}
 y*=Math.min(1,t/.24,(n-i)/sr/.38);data.writeInt16LE(Math.round(Math.max(-.9,Math.min(.9,y))*32767),44+i*2);}
mkdirSync(dirname(target),{recursive:true});writeFileSync(target,data);console.log('Original deterministic ambience:',target,n,'samples');
