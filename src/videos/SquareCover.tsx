import type {FC} from 'react';
import {AbsoluteFill} from 'remotion';
import {theme} from '../theme';

export type SquareCoverProps = {
  eyebrow: string;
  title: string;
  subtitle: string;
  accentColor: string;
  backgroundColor: string;
};

export const SquareCover: FC<SquareCoverProps> = ({
  eyebrow,
  title,
  subtitle,
  accentColor,
  backgroundColor,
}) => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor,
        padding: 90,
        color: theme.foreground,
        fontFamily: theme.fontFamily,
        justifyContent: 'space-between',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          width: 650,
          height: 650,
          borderRadius: '50%',
          backgroundColor: accentColor,
          opacity: 0.15,
          filter: 'blur(110px)',
          right: -200,
          top: -210,
        }}
      />
      <div
        style={{
          zIndex: 1,
          fontSize: 25,
          fontWeight: 800,
          letterSpacing: '0.2em',
          textTransform: 'uppercase',
          color: accentColor,
        }}
      >
        {eyebrow}
      </div>
      <div style={{zIndex: 1}}>
        <div
          style={{
            fontSize: 115,
            fontWeight: 800,
            lineHeight: 1.02,
            letterSpacing: '-0.06em',
            overflowWrap: 'break-word',
          }}
        >
          {title}
        </div>
        <div style={{fontSize: 35, marginTop: 34, color: theme.muted, lineHeight: 1.35}}>
          {subtitle}
        </div>
      </div>
      <div style={{height: 9, width: 145, borderRadius: 20, backgroundColor: accentColor}} />
    </AbsoluteFill>
  );
};
