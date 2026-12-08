/** Stitch OSM relation member ways and assign inner rings; fail closed on incomplete geometry. */
export function assembleMultipolygon(members){
  if(!Array.isArray(members)||!members.length)throw Error("Missing multipolygon members");
  const same=(a,b)=>Math.abs(a.lon-b.lon)<1e-10&&Math.abs(a.lat-b.lat)<1e-10;
  const valid=p=>p&&Number.isFinite(p.lon)&&Number.isFinite(p.lat);
  const stitch=role=>{
    const pieces=members.filter(m=>m.type==="way"&&(m.role===role||(role==="outer"&&!m.role))).map(m=>{
      if(!Array.isArray(m.geometry)||m.geometry.length<2||!m.geometry.every(valid))throw Error("Incomplete multipolygon member");
      return m.geometry.slice();
    });
    const rings=[];
    while(pieces.length){
      const ring=pieces.shift();
      while(!same(ring[0],ring.at(-1))){
        const end=ring.at(-1),index=pieces.findIndex(p=>same(p[0],end)||same(p.at(-1),end));
        if(index<0)throw Error("Unclosed multipolygon ring");
        const part=pieces.splice(index,1)[0];
        if(!same(part[0],end))part.reverse();
        ring.push(...part.slice(1));
      }
      if(ring.length<4)throw Error("Degenerate multipolygon ring");
      rings.push(ring);
    }
    return rings;
  };
  const outer=stitch("outer"),inner=stitch("inner");
  if(!outer.length)throw Error("No outer ring");
  const contains=(p,r)=>{
    let inside=false;
    for(let i=0,j=r.length-1;i<r.length;j=i++){
      const a=r[i],b=r[j];
      if((a.lat>p.lat)!==(b.lat>p.lat)&&p.lon<(b.lon-a.lon)*(p.lat-a.lat)/(b.lat-a.lat)+a.lon)inside=!inside;
    }
    return inside;
  };
  const polys=outer.map(r=>[r]);
  for(const hole of inner){
    const owners=outer.map((r,i)=>contains(hole[0],r)?i:-1).filter(i=>i>=0);
    if(owners.length!==1)throw Error("Ambiguous multipolygon hole");
    polys[owners[0]].push(hole);
  }
  return polys;
}
