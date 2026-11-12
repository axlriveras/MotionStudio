import type {FC} from 'react';
import {AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {DecorativeBackground} from '../components/DecorativeBackground';
import {KineticText} from '../components/KineticText';
import {theme} from '../theme';

export type SocialPromoProps = {
  brand: string;
  headline: string;
  feature1: string;
  feature2: string;
  cta: string;
  accentColor: string;
  backgroundColor: string;
};

type PromoSceneProps = {
  eyebrow: string;
  headline: string;
  body: string;
  page: string;
  accentColor: string;
};

const PromoScene: FC<PromoSceneProps> = ({
  eyebrow,
  headline,
  body,
  page,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const vertical = height > width;
  const fade = interpolate(frame, [0, fps * 0.25, fps * 4.55, fps * 5], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        padding: vertical ? 100 : 128,
        justifyContent: 'center',
        opacity: fade,
        color: theme.foreground,
        fontFamily: theme.fontFamily,
      }}
    >
      <div
        style={{
          marginBottom: vertical ? 48 : 32,
          fontSize: vertical ? 27 : 25,
          letterSpacing: '0.2em',
          fontWeight: 700,
          textTransform: 'uppercase',
          color: accentColor,
        }}
      >
        {eyebrow}
      </div>
      <KineticText
        text={headline}
        fontSize={vertical ? 120 : 145}
        maxWidth={width * 0.82}
        delayFrames={5}
      />
      <div
        style={{
          maxWidth: width * 0.76,
          fontSize: vertical ? 45 : 36,
          lineHeight: 1.32,
          color: theme.muted,
          marginTop: 48,
        }}
      >
        {body}
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: vertical ? 110 : 76,
          right: vertical ? 100 : 128,
          fontSize: 26,
          fontWeight: 700,
          color: accentColor,
          letterSpacing: '0.2em',
        }}
      >
        {page} / 03
      </div>
    </AbsoluteFill>
  );
};

export const SocialPromo: FC<SocialPromoProps> = ({
  brand,
  headline,
  feature1,
  feature2,
  cta,
  accentColor,
  backgroundColor,
}) => {
  const {fps} = useVideoConfig();

  return (
    <AbsoluteFill>
      <DecorativeBackground accentColor={accentColor} backgroundColor={backgroundColor} />
      <Sequence from={0} durationInFrames={5 * fps} premountFor={fps}>
        <PromoScene
          eyebrow={brand}
          headline={headline}
          body="Una idea puede convertirse en una gran historia."
          page="01"
          accentColor={accentColor}
        />
      </Sequence>
      <Sequence from={5 * fps} durationInFrames={5 * fps} premountFor={fps}>
        <PromoScene
          eyebrow="Lo que hacemos"
          headline={feature1}
          body={feature2}
          page="02"
          accentColor={accentColor}
        />
      </Sequence>
      <Sequence from={10 * fps} durationInFrames={5 * fps} premountFor={fps}>
        <PromoScene
          eyebrow={brand}
          headline={cta}
          body="El siguiente capítulo comienza aquí."
          page="03"
          accentColor={accentColor}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
