import type {FC} from 'react';
import {Composition, Folder} from 'remotion';
import {LastEmbrace, DURATION, FPS} from './brands/nayarit-en-punto/projects/el-ultimo-abrazo/LastEmbrace';

export const RemotionRoot: FC = () => (
  <Folder name="Nayarit-en-Punto">
    <Composition id="NEPElUltimoAbrazo" component={LastEmbrace}
      durationInFrames={DURATION} fps={FPS} width={1080} height={1920}
      defaultProps={{narrationSrc: '',board3d:true,characters:false,cinematic3d:true}}/>
  </Folder>
);
