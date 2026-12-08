import {useLayoutEffect,useMemo,useRef} from 'react';
import {InstancedMesh,Object3D} from 'three';
import type {Building,Point} from './model';

type Detail={x:number;y:number;z:number;w:number;h:number;d:number;angle:number;color:string};
const trim='#e7d8bd',windowDark='#485657',doorDark='#625146',coping='#c9b8a2';
/** Generated facade treatments, not surveys: all panels sit on the source footprint's outer edges. */
export function facadeDetails(buildings:Building[]):Detail[]{
  const out:Detail[]=[];
  buildings.forEach((b,bi)=>{
    const r=b.rings[0];if(!r||r.length<3)return;
    const area=r.reduce((s,a,i)=>{const n=r[(i+1)%r.length];return s+a[0]*n[1]-n[0]*a[1];},0);
    if(Math.abs(area)<1e-6)return;
    const orientation=area>0?1:-1;
    const floors=Math.max(1,Math.min(8,b.sourceFloors??Math.round(b.height/3)));
    for(let i=0;i<r.length;i++){
      const a=r[i],c=r[(i+1)%r.length],dx=c[0]-a[0],dz=c[1]-a[1],len=Math.hypot(dx,dz);
      if(len<.5)continue;
      const ux=dx/len,uz=dz/len,nx=orientation*uz,nz=-orientation*ux,angle=-Math.atan2(dz,dx);
      const add=(along:number,y:number,w:number,h:number,d:number,offset:number,color:string)=>{
        out.push({x:a[0]+ux*along+nx*offset,y:y+.1,z:a[1]+uz*along+nz*offset,w,h,d,angle,color});
      };
      // Thin roof edging stays within the recorded footprint, unlike overhanging fabricated additions.
      add(len/2,b.height-.11,len,.20,.14,-.07,coping);
      if(len<3||b.height<2.6)continue;
      const bays=Math.max(1,Math.min(12,Math.floor(len/2.65))),spacing=len/(bays+1);
      const floorH=b.height/floors;
      for(let k=1;k<=bays;k++)for(let l=0;l<floors;l++){
        const isDoor=l===0&&k===Math.ceil(bays/2)&&i===(bi%r.length);
        const w=Math.min(isDoor?1.15:1.05,spacing*.58),h=Math.min(isDoor?2.15:1.24,floorH*.64);
        const y=l*floorH+(isDoor?h/2:floorH*.57);
        add(spacing*k,y,w+.18,h+.18,.075,.025,trim);
        add(spacing*k,y,w,h,.06,.09,isDoor?doorDark:windowDark);
        if(!isDoor){
          add(spacing*k,y-h/2-.055,w+.26,.1,.16,.075,trim);
          if(l>0)add(spacing*k,y,.055,h,.08,.125,trim);
        }
      }
    }
  });
  return out;
}
function Batch({items,color}:{items:Detail[];color:string}){
  const ref=useRef<InstancedMesh>(null);
  useLayoutEffect(()=>{
    const mesh=ref.current;if(!mesh)return;
    const obj=new Object3D();
    items.forEach((d,i)=>{obj.position.set(d.x,d.y,d.z);obj.rotation.set(0,d.angle,0);obj.scale.set(d.w,d.h,d.d);obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);});
    mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();
  },[items]);
  return <instancedMesh ref={ref} args={[undefined,undefined,items.length]}><boxGeometry args={[1,1,1]}/><meshStandardMaterial color={color} roughness={.88}/></instancedMesh>;
}
export function FacadeDetails({buildings}:{buildings:Building[]}){
  const groups=useMemo(()=>{
    const g=new Map<string,Detail[]>();
    for(const d of facadeDetails(buildings)){const items=g.get(d.color)??[];items.push(d);g.set(d.color,items);}
    return [...g.entries()];
  },[buildings]);
  return <group>{groups.map(([color,items])=><Batch key={color} color={color} items={items}/>)}</group>;
}
