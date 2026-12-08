import {GeoEngine} from '../../../../shared/geo/GeoEngine';
import type {GeoData} from '../../../../shared/geo/model';
import snapshot from './geo-ixtlan.snapshot.json';
// Frozen user-provided OSM extract, offline. One recorded footprint, no invented buildings.
const data=snapshot.data as GeoData;
export function GeoEngineIxtlanV5(){return <GeoEngine data={data} architectural={false} realistic/>;}
