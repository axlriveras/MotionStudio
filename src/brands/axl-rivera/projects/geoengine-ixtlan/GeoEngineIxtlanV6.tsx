import {GeoEngine} from '../../../../shared/geo/GeoEngine';
import type {GeoData} from '../../../../shared/geo/model';
import original from './geo-ixtlan.snapshot.json';
import supplemental from './geo-overture.local.json';
const base=original.data as GeoData;
const added=(supplemental as {data:GeoData|null}).data;
const loaded=added?.sourceType==='osm-overture'&&added.buildings.length>base.buildings.length&&added.buildingCoverage?.addedFootprints;
export function GeoEngineIxtlanV6(){
  return loaded&&added?<GeoEngine data={added} architectural realistic/>:<GeoEngine data={base} architectural={false} realistic/>;
}
