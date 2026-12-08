import type {FC} from 'react';
import {Composition, Folder} from 'remotion';
import {GeoEngineIxtlan} from './brands/axl-rivera/projects/geoengine-ixtlan/GeoEngineIxtlan';

import {GeoEngineIxtlanV2} from './brands/axl-rivera/projects/geoengine-ixtlan/GeoEngineIxtlanV2';

import {GeoEngineIxtlanV3} from './brands/axl-rivera/projects/geoengine-ixtlan/GeoEngineIxtlanV3';
import {GeoControlMap} from './brands/axl-rivera/projects/geoengine-ixtlan/GeoControlMap';

import {GeoEngineIxtlanV4} from './brands/axl-rivera/projects/geoengine-ixtlan/GeoEngineIxtlanV4';

import {GeoEngineIxtlanV5} from './brands/axl-rivera/projects/geoengine-ixtlan/GeoEngineIxtlanV5';

import {GeoEngineIxtlanV6} from './brands/axl-rivera/projects/geoengine-ixtlan/GeoEngineIxtlanV6';

export const RemotionRoot:FC=()=>(
  <Folder name="Axl Rivera">
    <Composition id="AxlRiveraGeoEngineIxtlan" component={GeoEngineIxtlan} durationInFrames={750} fps={30} width={1080} height={1920}/>
    <Composition id="AxlRiveraGeoEngineIxtlanV2" component={GeoEngineIxtlanV2} durationInFrames={750} fps={30} width={1080} height={1920}/>
    <Composition id="AxlRiveraGeoEngineIxtlanV3" component={GeoEngineIxtlanV3} durationInFrames={750} fps={30} width={1080} height={1920}/>
    <Composition id="AxlRiveraGeoEngineIxtlanV4" component={GeoEngineIxtlanV4} durationInFrames={750} fps={30} width={1080} height={1920}/>
    <Composition id="AxlRiveraGeoEngineIxtlanV5" component={GeoEngineIxtlanV5} durationInFrames={750} fps={30} width={1080} height={1920}/>
    <Composition id="AxlRiveraGeoEngineIxtlanV6" component={GeoEngineIxtlanV6} durationInFrames={750} fps={30} width={1080} height={1920}/>
    <Composition id="AxlRiveraGeoControlMap" component={GeoControlMap} durationInFrames={300} fps={30} width={1080} height={1920}/>
  </Folder>
);
