import type {CSSProperties, ReactNode} from 'react';
import {revealProgress} from './timing';

type MaskedLineProps = {
  children: ReactNode;
  frame: number;
  start: number;
  duration?: number;
  style?: CSSProperties;
};

/** One semantic line. Clip translation vertically, not its intended resting glyphs. */
export function MaskedLine({children, frame, start, duration = 18, style}: MaskedLineProps) {
  const p = revealProgress(frame, start, duration);
  return (
    <div style={{...style, overflow: 'hidden', paddingBlock: '0.065em', lineHeight: 1.15}}>
      <div style={{transform: `translateY(${(1 - p) * 112}%)`, opacity: p}}>
        {children}
      </div>
    </div>
  );
}
