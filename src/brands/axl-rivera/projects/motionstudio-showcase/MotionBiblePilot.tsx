import type {CSSProperties} from 'react';
import {AbsoluteFill, random, useCurrentFrame} from 'remotion';
import {MaskedLine, easeInOutCubic, linearProgress, revealProgress} from '../../../../shared/motion';

const ink = '#141316';
const paper = '#F1EEE7';
const accent = '#F45A3B';
const sans = 'Arial, Helvetica, sans-serif';
const serif = 'Georgia, Times New Roman, serif';

const grain = Array.from({length: 480}, (_, index) => ({
  x: random('motion-bible-grain-x-' + index) * 1080,
  y: random('motion-bible-grain-y-' + index) * 1920,
  r: 0.5 + random('motion-bible-grain-r-' + index) * 1.4,
}));

function Grain({light = false}: {light?: boolean}) {
  return <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', opacity: light ? 0.065 : 0.09}}>
    {grain.map((dot, index) => <circle key={index} cx={dot.x} cy={dot.y} r={dot.r} fill={light ? ink : paper}/>)}
  </svg>;
}

const frameLabel: CSSProperties = {position: 'absolute', left: 96, right: 96, top: 205, display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 25, letterSpacing: '0.12em', fontWeight: 700};
const textBlock: CSSProperties = {position: 'absolute', left: 96, right: 96, top: 660};

export function MotionBiblePilot() {
  const frame = useCurrentFrame();
  const rule = revealProgress(frame, 5, 24);
  const wipe = easeInOutCubic(linearProgress(frame, 75, 18));

  return (
    <AbsoluteFill style={{background: ink, color: paper, fontFamily: sans, overflow: 'hidden'}}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 49% 76%, #42231F 0%, #201718 35%, #141316 75%)'}}/>
      <Grain/>
      <div style={frameLabel}>
        <span>MOTIONSTUDIO / LAB</span>
        <span style={{color: accent}}>01</span>
      </div>
      <div style={{position: 'absolute', left: 96, top: 604, width: 112 * rule, height: 5, background: accent}}/>
      <div style={textBlock}>
        <MaskedLine frame={frame} start={9} duration={21} style={{fontSize: 150, fontWeight: 900, letterSpacing: '-0.065em'}}>MOTION.</MaskedLine>
        <MaskedLine frame={frame} start={22} duration={20} style={{fontSize: 86, fontFamily: serif, fontStyle: 'italic', color: accent, letterSpacing: '-0.055em'}}>Con intención.</MaskedLine>
        <MaskedLine frame={frame} start={36} duration={15} style={{fontSize: 30, marginTop: 38, letterSpacing: '0.035em'}}>Diseño, ritmo y significado.</MaskedLine>
      </div>
      <div style={{position: 'absolute', left: 96, right: 96, bottom: 240, borderTop: '1px solid #65504C', paddingTop: 22, fontSize: 23, color: '#C1B6AE', letterSpacing: '0.08em'}}>01 — TIPOGRAFÍA CINÉTICA</div>

      <AbsoluteFill style={{background: paper, color: ink, clipPath: `inset(${(1 - wipe) * 100}% 0 0 0)`}}>
        <Grain light/>
        <div style={frameLabel}>
          <span>MOTIONSTUDIO / LAB</span>
          <span style={{color: '#AD3420'}}>01</span>
        </div>
        <div style={{position: 'absolute', left: 96, top: 604, width: 112, height: 5, background: accent}}/>
        <div style={textBlock}>
          <MaskedLine frame={frame} start={82} duration={18} style={{fontSize: 89, fontWeight: 900, letterSpacing: '-0.055em'}}>No es mover.</MaskedLine>
          <MaskedLine frame={frame} start={94} duration={19} style={{fontSize: 90, fontFamily: serif, fontStyle: 'italic', letterSpacing: '-0.055em', color: '#AD3420'}}>Es comunicar.</MaskedLine>
          <MaskedLine frame={frame} start={108} duration={14} style={{fontSize: 30, marginTop: 38, letterSpacing: '0.035em'}}>Cada gesto tiene un propósito.</MaskedLine>
        </div>
        <div style={{position: 'absolute', left: 96, right: 96, bottom: 240, borderTop: '1px solid #B9AEA3', paddingTop: 22, fontSize: 23, color: '#5D514C', letterSpacing: '0.08em'}}>01 — TIPOGRAFÍA CINÉTICA</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
