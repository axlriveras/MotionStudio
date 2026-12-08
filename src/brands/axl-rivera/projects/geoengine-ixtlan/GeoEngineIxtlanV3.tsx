import {GeoEngine} from '../../../../shared/geo/GeoEngine';
import type {GeoData} from '../../../../shared/geo/model';
import local from './geo-data.local.json';
import {GeoControlMap} from './GeoControlMap';
const loaded=(local as {data:GeoData|null}).data;
// Real-data mode never substitutes the synthetic city. Until a local extract is available,
// the composition shows only the published geographic reference points.
export function GeoEngineIxtlanV3(){
  if(!loaded||loaded.kind!=='geographic'||!loaded.buildings.length||!loaded.roads.length||loaded.route.length<2)return <GeoControlMap/>;
  return <GeoEngine data={loaded} architectural realistic/>;
}
