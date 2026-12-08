import {GeoEngine} from '../../../../shared/geo/GeoEngine';
import {illustrativeCity,type GeoData} from '../../../../shared/geo/model';
import local from './geo-data.local.json';
const loaded=(local as {data:GeoData|null}).data;
const data=loaded??illustrativeCity();
export function GeoEngineIxtlanV2(){return <GeoEngine data={data} architectural/>;}
