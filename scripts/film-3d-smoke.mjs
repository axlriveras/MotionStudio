import {spawnSync} from 'node:child_process';
import {mkdirSync,mkdtempSync,writeFileSync,rmSync,statSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
// Remotion 4 on GPU-less GitHub Actions requires SwiftShader through ANGLE.
const gl=process.env.CI?'swangle':'angle';
const cache=join(root,'.cache');mkdirSync(cache,{recursive:true});
const dir=mkdtempSync(join(cache,'film-3d-'));
try{
  const entry=join(dir,'entry.tsx'),out=join(dir,'three.png');
  writeFileSync(entry,"import React from 'react'; import {Composition,registerRoot} from 'remotion'; import {ThreeStage,Turntable} from '../../src/shared/cinematic/three'; const Shot=()=> <ThreeStage><Turntable frames={24}><mesh><boxGeometry args={[1.5,1.5,1.5]}/><meshStandardMaterial color='#ed8e45'/></mesh></Turntable></ThreeStage>; registerRoot(()=> <Composition id='TechnicalThree' component={Shot} width={360} height={360} fps={30} durationInFrames={24}/>);");
  const cli=join(root,'node_modules','@remotion','cli','remotion-cli.js');
  const r=spawnSync(process.execPath,[cli,'still',entry,'TechnicalThree',out,'--frame=6','--gl='+gl,'--is-production=false'],{cwd:root,stdio:'inherit',timeout:180000});
  if(r.error||r.status!==0||statSync(out).size===0)throw Error(r.error?.message||'No se produjo un fotograma 3D.');
  console.log('Fotograma técnico 3D generado. No constituye revisión visual.');
}finally{rmSync(dir,{recursive:true,force:true});}
