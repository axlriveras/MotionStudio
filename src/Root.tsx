import type {FC} from 'react';
import {Composition, Folder} from 'remotion';
import {
  SignatureReveal, SIGNATURE_WIDTH, SIGNATURE_HEIGHT, SIGNATURE_FPS, SIGNATURE_FRAMES,
} from './brands/nayarit-en-punto/projects/signature-reveal/SignatureReveal';

/** Registro central de producciones solicitadas, agrupadas por marca. */
export const RemotionRoot: FC = () => (
  <Folder name="Nayarit en Punto">
    <Composition id="NEPSignatureReveal" component={SignatureReveal}
      width={SIGNATURE_WIDTH} height={SIGNATURE_HEIGHT}
      fps={SIGNATURE_FPS} durationInFrames={SIGNATURE_FRAMES} />
  </Folder>
);
