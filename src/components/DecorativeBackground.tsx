import type {FC} from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';

type DecorativeBackgroundProps = {
  accentColor: string;
  backgroundColor: string;
};

export const DecorativeBackground: FC<DecorativeBackgroundProps> = ({
  accentColor,
  backgroundColor,
}) => {
  const frame = useCurrentFrame();
  const {width, height, durationInFrames} = useVideoConfig();
  const travel = interpolate(frame, [0, durationInFrames], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{backgroundColor, overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          backgroundImage:
            'radial-gradient(circle at 78% 30%, ' +
            accentColor +
            '36 0%, transparent 40%)',
        }}
      />
      <AbsoluteFill
        style={{
          opacity: 0.12,
          backgroundImage:
            'linear-gradient(#ffffff24 1px, transparent 1px), linear-gradient(90deg, #ffffff24 1px, transparent 1px)',
          backgroundSize: '92px 92px',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: height * 0.72,
          height: height * 0.72,
          borderRadius: '50%',
          border: '2px solid ' + accentColor,
          opacity: 0.32,
          left: width * 0.58,
          top: -height * 0.2,
          transform: 'translateX(' + travel + 'px)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: height * 0.5,
          height: height * 0.5,
          borderRadius: '50%',
          border: '1px solid #ffffff',
          opacity: 0.1,
          left: width * 0.72,
          top: height * 0.57,
          transform: 'translateX(' + -travel * 0.4 + 'px)',
        }}
      />
    </AbsoluteFill>
  );
};
