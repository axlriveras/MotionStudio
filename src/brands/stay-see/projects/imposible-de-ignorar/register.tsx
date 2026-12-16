import React from 'react';
import {Composition} from 'remotion';
import {Intro} from './Intro';
import {Film,duration} from './Film';
export default function Project(){return <><Composition id="StaySeeImposibleDeIgnorarIntro" component={Intro} durationInFrames={180} fps={30} width={1080} height={1920}/><Composition id="StaySeeImposibleDeIgnorar" component={Film} durationInFrames={duration} fps={30} width={1080} height={1920}/></>;}
