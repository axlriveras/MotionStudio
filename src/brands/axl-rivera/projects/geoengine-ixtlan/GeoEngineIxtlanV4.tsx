import {GeoEngine} from '../../../../shared/geo/GeoEngine';
import type {GeoData} from '../../../../shared/geo/model';
import osmFile from './geo-data.local.json';
import inegiFile from './geo-inegi.local.json';
import {GeoControlMap} from './GeoControlMap';
const osm=(osmFile as {data:GeoData|null}).data;
const official=(inegiFile as {data:GeoData|null}).data;
const osmValid=osm?.kind==='geographic'&&!!osm.buildings.length&&!!osm.roads.length&&osm.route.length>=2;
const officialValid=official?.kind==='geographic'&&official.sourceType==='inegi-blocks-roads'&&!!official.blocks?.length&&!!official.roads.length&&official.route.length>=2;
export function GeoEngineIxtlanV4(){
  if(osmValid&&osm)return <GeoEngine data={osm} architectural realistic/>;
  if(officialValid&&official)return <GeoEngine data={official}/>;
  return <GeoControlMap/>;
}
