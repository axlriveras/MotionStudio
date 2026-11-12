import type {FC} from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {theme} from '../theme';

type KineticTextProps = {
  text: string;
  fontSize: number;
  delayFrames?: number;
  color?: string;
  maxWidth?: number;
  lineHeight?: number;
};

export const KineticText: FC<KineticTextProps> = ({
  text,
  fontSize,
  delayFrames = 0,
  color = theme.foreground,
  maxWidth,
  lineHeight = 1.04,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const reveal = spring({
    fps,
    frame: frame - delayFrames,
    config: {damping: 22, stiffness: 140, mass: 1},
  });
  const rise = interpolate(reveal, [0, 1], [70, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const opacity = interpolate(frame, [delayFrames, delayFrames + fps * 0.4], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        color,
        maxWidth,
        fontSize,
        lineHeight,
        fontFamily: theme.fontFamily,
        fontWeight: 800,
        letterSpacing: '-0.065em',
        whiteSpace: 'pre-wrap',
        overflowWrap: 'break-word',
        opacity,
        transform: 'translateY(' + rise + 'px)',
      }}
    >
      {text}
    </div>
  );
};
