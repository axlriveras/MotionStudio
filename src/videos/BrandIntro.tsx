import type {FC} from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {DecorativeBackground} from '../components/DecorativeBackground';
import {KineticText} from '../components/KineticText';
import {theme} from '../theme';

export type BrandIntroProps = {
  kicker: string;
  title: string;
  subtitle: string;
  accentColor: string;
  backgroundColor: string;
};

export const BrandIntro: FC<BrandIntroProps> = ({
  kicker,
  title,
  subtitle,
  accentColor,
  backgroundColor,
}) => {
  const frame = useCurrentFrame();
  const {fps, width, height, durationInFrames} = useVideoConfig();
  const vertical = height > width;
  const margin = vertical ? 88 : 116;
  const appear = spring({
    fps,
    frame: frame - fps * 0.3,
    config: {damping: 24, stiffness: 110},
  });
  const exitOpacity = interpolate(
    frame,
    [durationInFrames - fps * 0.65, durationInFrames],
    [1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

  return (
    <AbsoluteFill style={{color: theme.foreground, fontFamily: theme.fontFamily}}>
      <DecorativeBackground accentColor={accentColor} backgroundColor={backgroundColor} />
      <AbsoluteFill
        style={{
          padding: margin,
          justifyContent: 'center',
          gap: vertical ? 45 : 24,
          opacity: exitOpacity,
        }}
      >
        <div
          style={{
            display: 'flex',
            gap: 18,
            alignItems: 'center',
            fontSize: vertical ? 25 : 24,
            fontWeight: 700,
            letterSpacing: '0.22em',
            textTransform: 'uppercase',
            color: accentColor,
          }}
        >
          <div style={{height: 5, width: 45, backgroundColor: accentColor}} />
          {kicker}
        </div>
        <KineticText
          text={title}
          fontSize={vertical ? 112 : 140}
          delayFrames={Math.round(fps * 0.25)}
          maxWidth={width - margin * 2}
        />
        <div
          style={{
            color: theme.muted,
            fontSize: vertical ? 36 : 32,
            lineHeight: 1.35,
            maxWidth: vertical ? width - margin * 2 : width * 0.62,
            opacity: appear,
            transform: 'translateY(' + (1 - appear) * 25 + 'px)',
          }}
        >
          {subtitle}
        </div>
        <div
          style={{
            position: 'absolute',
            bottom: margin,
            left: margin,
            right: margin,
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: vertical ? 19 : 21,
            color: theme.muted,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
          }}
        >
          <span>REMOTION STUDIO</span>
          <span>01 / MOTION</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
