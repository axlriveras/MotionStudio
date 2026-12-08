import {GeoEngine} from '../../../../shared/geo/GeoEngine';
import {illustrativeCity,type GeoData} from '../../../../shared/geo/model';
import local from './geo-data.local.json';
const loaded=(local as {data:GeoData|null}).data;
const sample=illustrativeCity();
const warm=['#d8b797','#e2d4bc','#cf9b7e','#e7e0d0','#d1c6b6','#ecd1a0'];
const data:GeoData=loaded??{...sample,buildings:sample.buildings.map((b,i)=>({...b,color:warm[(i*17+3)%warm.length]}))};
export function GeoEngineIxtlanV2(){return <GeoEngine data={data} architectural/>;}
