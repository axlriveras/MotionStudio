import type {FC} from 'react';
import {Audio, Video} from '@remotion/media';
import {AbsoluteFill, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {DecorativeBackground} from '../components/DecorativeBackground';
import {theme} from '../theme';

export type MediaVideoProps = {
  label: string;
  headline: string;
  caption: string;
  videoSrc: string;
  musicSrc: string;
  muteVideo: boolean;
  accentColor: string;
};

const resolveSource = (src: string): string => {
  if (/^https?:\/\//i.test(src)) {
    return src;
  }
  return staticFile(src.replace(/^\/+/, ''));
};

export const MediaVideo: FC<MediaVideoProps> = ({
  label,
  headline,
  caption,
  videoSrc,
  musicSrc,
  muteVideo,
  accentColor,
}) => {
  const frame = useCurrentFrame();
  const {fps, width, height, durationInFrames} = useVideoConfig();
  const vertical = height > width;
  const margin = vertical ? 86 : 115;
  const titleOpacity = interpolate(frame, [fps * 0.3, fps * 0.95], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const lineWidth = interpolate(frame, [0, durationInFrames - 1], [0, 100], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const clip = videoSrc.trim();
  const music = musicSrc.trim();

  return (
    <AbsoluteFill style={{fontFamily: theme.fontFamily, color: theme.foreground}}>
      {clip ? (
        <Video
          src={resolveSource(clip)}
          loop
          muted={muteVideo}
          premountFor={fps}
          style={{width: '100%', height: '100%', objectFit: 'cover'}}
        />
      ) : (
        <DecorativeBackground accentColor={accentColor} backgroundColor={theme.background} />
      )}
      <AbsoluteFill
        style={{
          backgroundImage:
            'linear-gradient(180deg, #03060B60 0%, #03060B18 30%, #03060BD9 100%)',
        }}
      />
      <AbsoluteFill
        style={{
          padding: margin,
          justifyContent: 'flex-end',
          paddingBottom: vertical ? 220 : 125,
          gap: vertical ? 36 : 25,
          opacity: titleOpacity,
        }}
      >
        <div
          style={{
            color: accentColor,
            textTransform: 'uppercase',
            letterSpacing: '0.2em',
            fontWeight: 800,
            fontSize: vertical ? 25 : 22,
          }}
        >
          {label}
        </div>
        <div
          style={{
            fontWeight: 800,
            fontSize: vertical ? 104 : 112,
            letterSpacing: '-0.06em',
            lineHeight: 1.03,
            maxWidth: vertical ? width - margin * 2 : width * 0.68,
            overflowWrap: 'break-word',
          }}
        >
          {headline}
        </div>
        <div
          style={{
            fontSize: vertical ? 35 : 29,
            color: '#DCE1ED',
            lineHeight: 1.38,
            maxWidth: width * 0.75,
          }}
        >
          {caption}
        </div>
      </AbsoluteFill>
      {!clip && (
        <div
          style={{
            position: 'absolute',
            top: vertical ? 110 : 80,
            right: margin,
            color: theme.muted,
            fontSize: vertical ? 20 : 22,
            letterSpacing: '0.12em',
          }}
        >
          AGREGA VIDEO EN PUBLIC/MEDIA
        </div>
      )}
      <div
        style={{
          position: 'absolute',
          bottom: vertical ? 100 : 58,
          left: margin,
          width: width - margin * 2,
          height: 6,
          backgroundColor: '#FFFFFF38',
          borderRadius: 100,
          overflow: 'hidden',
        }}
      >
        <div style={{width: lineWidth + '%', height: '100%', backgroundColor: accentColor}} />
      </div>
      {music && <Audio src={resolveSource(music)} volume={0.25} premountFor={fps} />}
    </AbsoluteFill>
  );
};
