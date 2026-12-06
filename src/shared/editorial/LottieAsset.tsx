import {useEffect,useState} from 'react';
import {cancelRender,continueRender,delayRender} from 'remotion';
import {Lottie} from '@remotion/lottie';
import type {ComponentProps} from 'react';
type Data=ComponentProps<typeof Lottie>['animationData'];

export function LottieAsset({src}:{src:string}) {
  const [data,setData]=useState<Data|null>(null);
  useEffect(()=>{
    const controller=new AbortController();
    const handle=delayRender('Cargar Lottie local');
    let completed=false;
    const finish=()=>{if(!completed){completed=true;continueRender(handle);}};
    fetch(src,{signal:controller.signal}).then(r=>{if(!r.ok)throw new Error('Lottie HTTP '+r.status);return r.json();})
      .then(value=>{if(!controller.signal.aborted){if(!value||typeof value!=='object'||(Array.isArray(value.assets)&&value.assets.some((a:{p?:unknown;u?:unknown})=>typeof a.p==='string'||typeof a.u==='string')))throw new Error('Lottie debe ser vectorial autocontenido, sin imágenes externas.');setData(value as Data);finish();}})
      .catch(error=>{if(!controller.signal.aborted)cancelRender(error);});
    return ()=>{controller.abort();finish();};
  },[src]);
  return data?<Lottie animationData={data} style={{width:'100%',height:'100%'}}/>:null;
}
