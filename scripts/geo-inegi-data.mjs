// Offline converter for official INEGI road and block layers. Never creates buildings.
const R=6371008.8, RAD=Math.PI/180;
const dist=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1]);
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const length=p=>p.slice(1).reduce((s,b,i)=>s+dist(p[i],b),0);
const pointOK=p=>Array.isArray(p)&&p.length>=2&&Number.isFinite(p[0])&&Number.isFinite(p[1])&&Math.abs(p[0])<=180&&Math.abs(p[1])<85;
function features(x){
  if(x?.type!=='FeatureCollection'||!Array.isArray(x.features))throw Error('Expected GeoJSON FeatureCollection');
  const crs=x.crs?.properties?.name;
  if(x.crs&&!(typeof crs==='string'&&/(?:EPSG(?::|::|\/0\/)4326|CRS84)$/i.test(crs)))throw Error('Reproject to EPSG:4326 longitude/latitude before import');
  return x.features;
}
function clipSegment(a,b,r){
  let lo=0,hi=1;
  for(let k=0;k<2;k++){
    const d=b[k]-a[k];
    if(Math.abs(d)<1e-10){if(a[k]<-r||a[k]>r)return null;continue;}
    const u=(-r-a[k])/d,v=(r-a[k])/d;
    lo=Math.max(lo,Math.min(u,v));hi=Math.min(hi,Math.max(u,v));
    if(hi<=lo)return null;
  }
  return [lerp(a,b,lo),lerp(a,b,hi)];
}
function clipLine(points,r){
  const parts=[];let active=null;
  for(let i=1;i<points.length;i++){
    const s=clipSegment(points[i-1],points[i],r);
    if(!s){active=null;continue;}
    if(!active||dist(active.at(-1),s[0])>1e-5){active=[s[0]];parts.push(active);}
    if(dist(active.at(-1),s[1])>1e-7)active.push(s[1]);
  }
  return parts.filter(p=>p.length>=2&&length(p)>1e-6);
}
function trim(p,max){
  const out=[p[0]];let used=0;
  for(let i=1;i<p.length;i++){
    const a=out.at(-1),b=p[i],d=dist(a,b);if(d<1e-8)continue;
    if(used+d>=max){out.push(lerp(a,b,(max-used)/d));break;}
    out.push(b);used+=d;
  }
  return out;
}
function trace(roads){
  let best=null;
  for(const road of roads)for(let i=1;i<road.points.length;i++){
    const a=road.points[i-1],b=road.points[i],dx=b[0]-a[0],dz=b[1]-a[1],dd=dx*dx+dz*dz;
    if(dd<1e-12)continue;
    const t=Math.max(0,Math.min(1,(-a[0]*dx-a[1]*dz)/dd)),p=lerp(a,b,t),d=Math.hypot(...p);
    const left=trim([p,...road.points.slice(0,i).reverse()],180),right=trim([p,...road.points.slice(i)],180);
    const path=length(left)>=length(right)?left:right;
    if(length(path)<15)continue;
    if(!best||d<best.d)best={road,d,path:path.slice().reverse()};
  }
  if(!best||best.d>150)throw Error('No source road trace within 150 m of the reference point');
  return best;
}
export function convertInegi(blockFile,roadFile,origin,radius=450){
  if(!pointOK(origin)||!Number.isFinite(radius)||radius<100||radius>1000)throw Error('Invalid origin or local extent');
  const project=p=>{if(!pointOK(p))throw Error('Invalid geographic coordinate');return [(p[0]-origin[0])*RAD*R*Math.cos(origin[1]*RAD),-(p[1]-origin[1])*RAD*R];};
  const norm=f=>Object.fromEntries(Object.entries(f.properties??{}).map(([k,v])=>[k.toLowerCase(),v]));
  const blocks=[],roads=[];let invalidBlocks=0,invalidRoads=0;
  for(const [i,f] of features(blockFile).entries()){
    try{
      const g=f.geometry,p=norm(f),parts=g?.type==='Polygon'?[g.coordinates]:g?.type==='MultiPolygon'?g.coordinates:null;
      if(!parts)throw Error('Expected polygon');
      for(const poly of parts){
        const rings=poly.map(r=>{
          if(r.length<4||!pointOK(r[0])||!pointOK(r.at(-1))||r[0][0]!==r.at(-1)[0]||r[0][1]!==r.at(-1)[1])throw Error('Unclosed polygon');
          const ring=r.slice(0,-1).map(project);
          const area=ring.reduce((s,a,j)=>{const b=ring[(j+1)%ring.length];return s+a[0]*b[1]-a[1]*b[0];},0);
          if(Math.abs(area)<2)throw Error('Degenerate ring');return ring;
        });
        const outer=rings[0];if(!outer?.length)throw Error('Missing outer ring');
        const xs=outer.map(p=>p[0]),zs=outer.map(p=>p[1]);
        if(Math.max(...xs)<-radius||Math.min(...xs)>radius||Math.max(...zs)<-radius||Math.min(...zs)>radius)continue;
        if(rings.flat().some(p=>Math.hypot(...p)>10000))throw Error('Block outside local projection limits');
        blocks.push({rings,sourceId:String(p.cvegeo??p.cve_geo??f.id??('feature/'+i))});
      }
    }catch{invalidBlocks++;}
  }
  for(const [i,f] of features(roadFile).entries()){
    try{
      const g=f.geometry,p=norm(f),parts=g?.type==='LineString'?[g.coordinates]:g?.type==='MultiLineString'?g.coordinates:null;
      if(!parts)throw Error('Expected line');
      const pedestrian=String(p.tiposen)==='3'||/ANDADOR|PEATONAL/i.test(String(p.tipovial??''));
      for(const line of parts)for(const points of clipLine(line.map(project),radius)){
        roads.push({points,width:pedestrian?2.5:7,widthSource:'estimate',sourceId:String(p.cvevial??f.id??('feature/'+i)),name:String(p.nomvial??''),highway:pedestrian?'pedestrian':'official-centerline'});
      }
    }catch{invalidRoads++;}
  }
  if(!blocks.length||!roads.length)throw Error('No local official blocks and roads; refusing to substitute synthetic geometry');
  const selected=trace(roads),route=selected.path;
  let minX=Infinity,minZ=Infinity,maxX=-Infinity,maxZ=-Infinity;
  for(const [x,z] of [...blocks.flatMap(b=>b.rings.flat()),...roads.flatMap(r=>r.points)]){minX=Math.min(minX,x);minZ=Math.min(minZ,z);maxX=Math.max(maxX,x);maxZ=Math.max(maxZ,z);}
  return {kind:'geographic',sourceType:'inegi-blocks-roads',name:'Ixtlán del Río',source:'INEGI / Marco Geoestadístico, capas de manzanas y vialidades',attribution:'Fuente: INEGI · Marco Geoestadístico',origin,blocks,buildings:[],parks:[],trees:[],roads,route,destination:route.at(-1),bounds:[minX-20,minZ-20,maxX+20,maxZ+20],destinationLabel:selected.road.name?`Tramo de ${selected.road.name}`:'Tramo de referencia',routeSource:selected.road.sourceId,routeKind:'source-centerline-camera-trace-not-navigation',sourceDate:null,sourceCoverage:{invalidBlocks,invalidRoads,blocks:blocks.length,roads:roads.length}};
}
