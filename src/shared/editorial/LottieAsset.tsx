import {useEffect,useState} from 'react';
import {cancelRender,continueRender,delayRender} from 'remotion';
import {Lottie} from '@remotion/lottie';
import type {ComponentProps} from 'react';

type Data=ComponentProps<typeof Lottie>['animationData'];
export function LottieAsset({src}:{src:string}) {
  const [data,setData]=useState<Data|null>(null);
  const [handle]=useState(()=>delayRender('Cargar Lottie local'));
  useEffect(()=>{
    const controller=new AbortController();
    fetch(src,{signal:controller.signal}).then(r=>{if(!r.ok)throw new Error('Lottie HTTP '+r.status);return r.json();})
      .then(value=>{setData(value as Data);continueRender(handle);})
      .catch(error=>{if(!controller.signal.aborted)cancelRender(error);});
    return ()=>controller.abort();
  },[src,handle]);
  return data?<Lottie animationData={data} style={{width:'100%',height:'100%'}}/>:null;
}
