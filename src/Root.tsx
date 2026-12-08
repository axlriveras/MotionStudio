import type {FC} from 'react';
import {Composition, Folder} from 'remotion';
import {GeoEngineIxtlan} from './brands/axl-rivera/projects/geoengine-ixtlan/GeoEngineIxtlan';

import {GeoEngineIxtlanV2} from './brands/axl-rivera/projects/geoengine-ixtlan/GeoEngineIxtlanV2';

export const RemotionRoot:FC=()=>(
  <Folder name="Axl Rivera">
    <Composition id="AxlRiveraGeoEngineIxtlan" component={GeoEngineIxtlan} durationInFrames={750} fps={30} width={1080} height={1920}/>
    <Composition id="AxlRiveraGeoEngineIxtlanV2" component={GeoEngineIxtlanV2} durationInFrames={750} fps={30} width={1080} height={1920}/>
  </Folder>
);
