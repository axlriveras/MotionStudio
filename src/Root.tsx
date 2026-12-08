import type {FC} from 'react';
import {Composition, Folder} from 'remotion';
import {GeoEngineIxtlan} from './brands/axl-rivera/projects/geoengine-ixtlan/GeoEngineIxtlan';

export const RemotionRoot:FC=()=>(
  <Folder name="Axl Rivera">
    <Composition id="AxlRiveraGeoEngineIxtlan" component={GeoEngineIxtlan} durationInFrames={750} fps={30} width={1080} height={1920}/>
  </Folder>
);
