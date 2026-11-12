import type {FC, ReactNode} from 'react';
import {Audio} from '@remotion/media';
import {
  AbsoluteFill,
  CanvasImage,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

/**
 * El Tigre de Álica — documental breve, 80 s / 30 fps.
 * Cada plano se anima con el número de fotograma. No se fabrican documentos
 * ni se presenta un mapa decorativo como una ruta histórica exacta.
 *
 * La fotografía de dominio público fue catalogada por la Library of Congress:
 * https://www.loc.gov/pictures/item/2005678211/
 */
export type TigreDeAlicaProps = {
  readonly showArchivePortrait: boolean;
  readonly portraitSrc: string;
  readonly narrationSrc: string;
  readonly musicSrc: string;
  readonly accentColor: string;
};

const INK = '#090d0e';
const PAPER = '#efe3ce';
const MUTED = '#b1ab9d';
const TEAL = '#112b2a';
const GOLD = '#d4ad76';
const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = 'Arial, Helvetica, sans-serif';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);

const useLayout = () => {
  const {width, height, fps} = useVideoConfig();
  return {width, height, fps, vertical: height > width, pad: height > width ? 86 : 148};
};

const SceneFade: FC<{duration: number; children: ReactNode; final?: boolean}> = ({
  duration,
  children,
  final,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const fadeIn = interpolate(frame, [0, 0.63 * fps], [0, 1], {...clamp, easing: ease});
  const fadeOut = final ? interpolate(frame, [duration - 0.8 * fps, duration], [1, 0], clamp)
    : interpolate(frame, [duration - 0.6 * fps, duration], [1, 0], clamp);
  return <AbsoluteFill style={{opacity: fadeIn * fadeOut}}>{children}</AbsoluteFill>;
};

const Grain: FC = () => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden'}}>
      {Array.from({length: 32}, (_, i) => {
        const x = (i * 187 + 53) % 101;
        const y = (i * 61 + 29) % 101;
        const drift = Math.sin(i * 2.28 + frame / (fps * 2.5));
        return (
          <div key={i} style={{
            position: 'absolute',
            width: i % 5 === 0 ? 3 : 1,
            height: i % 5 === 0 ? 3 : 1,
            borderRadius: '50%',
            left: (x / 100) * width + drift * 9,
            top: (y / 100) * height + (frame / fps * (i % 3 + 1) * 6) % height,
            backgroundColor: PAPER,
            opacity: i % 4 === 0 ? 0.16 : 0.07,
          }}/>
        );
      })}
      <AbsoluteFill style={{
        opacity: 0.12,
        backgroundImage: 'repeating-linear-gradient(0deg, transparent 0px, transparent 4px, #ffffff07 5px)',
      }}/>
    </AbsoluteFill>
  );
};

const MountainRelief: FC<{strength?: number}> = ({strength = 1}) => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const drift = interpolate(frame, [0, 14 * fps], [-40, 70], clamp);
  return (
    <AbsoluteFill style={{overflow: 'hidden', opacity: strength, pointerEvents: 'none'}}>
      <svg viewBox="0 0 1000 690" preserveAspectRatio="xMidYMax slice" style={{
        position: 'absolute', width: width * 1.16, height: height * 0.93,
        left: -width * 0.08, bottom: -height * 0.22, translate: drift + 'px 0px',
      }}>
        <path d="M-50 520L110 383L165 418L300 227L355 279L438 184L532 317L614 235L688 321L812 151L940 301L1040 215L1100 620L-50 620Z"
          fill="#183a37" opacity="0.5"/>
        <path d="M-30 590L145 457L295 508L409 353L516 422L624 315L719 390L828 288L1000 385L1070 665L-30 665Z"
          fill="#102522" opacity="0.93"/>
        <path d="M-30 590L145 457L295 508L409 353L516 422L624 315L719 390L828 288L1000 385"
          fill="none" stroke={GOLD} strokeWidth="1.6" opacity="0.22"/>
        <path d="M-20 616L120 520L264 568L392 451L490 486L592 404L711 482L810 398L1010 475L1110 700L-20 700Z"
          fill="#0a1716"/>
      </svg>
    </AbsoluteFill>
  );
};

const Backdrop: FC<{mountains?: boolean}> = ({mountains}) => (
  <AbsoluteFill style={{
    background: 'radial-gradient(ellipse at 70% 29%, #263735 0%, #0c1515 43%, #070a0b 92%)',
  }}>
    {mountains && <MountainRelief strength={0.9}/>}
    <AbsoluteFill style={{
      background: 'linear-gradient(116deg, #080b0b66, transparent 43%, #070a0b88 100%)',
    }}/>
    <Grain/>
  </AbsoluteFill>
);

const DocumentaryChrome: FC = () => {
  const frame = useCurrentFrame();
  const {fps, width, height, vertical, pad} = useLayout();
  const percent = interpolate(frame, [0, 80 * fps], [0, 100], clamp);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', color: GOLD, fontFamily: SANS}}>
      <div style={{
        position: 'absolute', left: pad, top: vertical ? 106 : 72,
        fontSize: vertical ? 20 : 18, letterSpacing: 5, fontWeight: 700,
      }}>ARCHIVO / HISTORIA</div>
      <div style={{
        position: 'absolute', right: pad, top: vertical ? 105 : 71,
        fontSize: vertical ? 19 : 17, letterSpacing: 3, color: MUTED,
      }}>NAYARIT · SIGLO XIX</div>
      <div style={{
        position: 'absolute', left: pad, right: pad, bottom: vertical ? 94 : 62,
        height: 2, backgroundColor: '#c4a57833',
      }}>
        <div style={{height: '100%', width: percent + '%', backgroundColor: GOLD}}/>
      </div>
      <div style={{
        position: 'absolute', right: pad, bottom: vertical ? 115 : 82,
        fontSize: vertical ? 18 : 17, letterSpacing: 2, color: '#decaa8',
      }}>{String(Math.min(80, Math.floor(frame / fps))).padStart(2, '0')} / 80</div>
      <div style={{
        position: 'absolute', left: pad - 1, top: vertical ? 184 : 132,
        height: vertical ? 60 : 45, width: 2, backgroundColor: GOLD, opacity: 0.55,
      }}/>
    </AbsoluteFill>
  );
};

const Rise: FC<{
  children: ReactNode;
  delay?: number;
  size: number;
  serif?: boolean;
  color?: string;
  weight?: number;
  spacing?: number;
  maxWidth?: string;
}> = ({children, delay = 0, size, serif, color = PAPER, weight = 600, spacing, maxWidth}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = interpolate(frame, [(delay + 0.1) * fps, (delay + 0.85) * fps], [0, 1], {
    ...clamp, easing: ease,
  });
  return (
    <div style={{
      fontFamily: serif ? SERIF : SANS,
      fontSize: size,
      fontWeight: weight,
      letterSpacing: spacing ?? (serif ? -2 : -1),
      lineHeight: serif ? 1.02 : 1.05,
      color,
      opacity: p,
      translate: '0px ' + ((1 - p) * 48) + 'px',
      maxWidth,
    }}>{children}</div>
  );
};

const SmallCaps: FC<{children: ReactNode; color?: string; fontSize?: number}> = ({
  children, color = GOLD, fontSize = 23,
}) => (
  <div style={{
    fontFamily: SANS, letterSpacing: 4, color, fontSize, fontWeight: 700,
    lineHeight: 1.3, textTransform: 'uppercase',
  }}>{children}</div>
);

const Portrait: FC<{src: string; enabled: boolean; scale?: number}> = ({src, enabled, scale = 1}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const zoom = interpolate(frame, [0, 14 * fps], [1.11, 1.02], clamp);
  const shift = interpolate(frame, [0, 14 * fps], [19, -8], clamp);
  return (
    <AbsoluteFill style={{
      background: '#bcaa87',
      overflow: 'hidden',
      boxShadow: '0 30px 130px #000000aa, inset 0 0 80px #00000088',
    }}>
      {enabled && src.trim() ? (
        <CanvasImage src={staticFile(src)} style={{
          width: '100%', height: '100%', objectFit: 'cover',
          filter: 'sepia(0.48) grayscale(0.30) contrast(1.13) brightness(0.83)',
          scale: zoom * scale, translate: '0px ' + shift + 'px',
        }}/>
      ) : (
        <AbsoluteFill style={{
          background: 'radial-gradient(ellipse at 45% 35%, #887653, #493d30 50%, #171b19 95%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <div style={{
            color: '#dfd0ae', fontFamily: SERIF, fontSize: 230,
            fontStyle: 'italic', opacity: 0.85, letterSpacing: -15,
          }}>ML</div>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{
        pointerEvents: 'none',
        background: 'linear-gradient(0deg, #090b09d1 0%, transparent 28%, transparent 70%, #090b0966 100%)',
        boxShadow: 'inset 0px 0px 28px #070807bb',
      }}/>
    </AbsoluteFill>
  );
};

const Intro: FC = () => {
  const {width, height, vertical, pad, fps} = useLayout();
  const frame = useCurrentFrame();
  return (
    <SceneFade duration={11 * fps}>
      <Backdrop mountains/>
      <AbsoluteFill style={{paddingLeft: pad, paddingRight: pad, justifyContent: 'center'}}>
        <div style={{marginTop: vertical ? -130 : 20}}>
          <Rise delay={0.2} size={vertical ? 31 : 31} color={GOLD} spacing={6}>
            ¿QUIÉN FUE...
          </Rise>
          <div style={{height: vertical ? 38 : 26}}/>
          <Rise delay={0.65} size={vertical ? 129 : 159} serif color={PAPER}>
            EL TIGRE
          </Rise>
          <Rise delay={1.15} size={vertical ? 133 : 166} serif color={GOLD}>
            DE ÁLICA?
          </Rise>
          <div style={{
            width: interpolate(frame, [1.15 * fps, 2.5 * fps], [0, vertical ? 500 : 770], {
              ...clamp, easing: ease,
            }), height: 3, backgroundColor: GOLD, marginTop: 36, marginBottom: 35,
          }}/>
          <Rise delay={2.1} size={vertical ? 29 : 32} color={MUTED} weight={400} spacing={1}>
            Poder, rebelión y memoria en el occidente de México.
          </Rise>
        </div>
      </AbsoluteFill>
    </SceneFade>
  );
};

const Identity: FC<TigreDeAlicaProps> = ({portraitSrc, showArchivePortrait}) => {
  const {width, height, vertical, pad, fps} = useLayout();
  const photoWidth = vertical ? width * 0.72 : width * 0.40;
  const photoHeight = vertical ? height * 0.48 : height * 0.78;
  const photoLeft = vertical ? width * 0.14 : width * 0.54;
  const photoTop = vertical ? height * 0.20 : height * 0.13;
  return (
    <SceneFade duration={13 * fps}>
      <Backdrop/>
      <div style={{
        position: 'absolute', left: photoLeft, top: photoTop,
        width: photoWidth, height: photoHeight,
        border: '1px solid #d4ad7655', padding: vertical ? 17 : 16,
        background: '#6d5a4233', rotate: vertical ? '-2deg' : '2deg',
      }}>
        <div style={{width: '100%', height: '100%', position: 'relative'}}>
          <Portrait src={portraitSrc} enabled={showArchivePortrait}/>
        </div>
      </div>
      <div style={{
        position: 'absolute', left: pad,
        top: vertical ? height * 0.715 : height * 0.33,
        zIndex: 3, textShadow: '0 8px 40px #050707d8',
      }}>
        <SmallCaps>EL HOMBRE DETRÁS DEL MITO</SmallCaps>
        <div style={{height: 22}}/>
        <Rise size={vertical ? 86 : 116} delay={0.35} serif>MANUEL</Rise>
        <Rise size={vertical ? 97 : 132} delay={0.65} serif color={GOLD}>LOZADA</Rise>
        <div style={{height: 30}}/>
        <Rise size={vertical ? 27 : 27} delay={1.2} color={PAPER} weight={400}>
          Surgió de un mundo de haciendas,
        </Rise>
        <Rise size={vertical ? 27 : 27} delay={1.45} color={PAPER} weight={400}>
          desigualdad y conflictos por la tierra.
        </Rise>
      </div>
      <div style={{
        position: 'absolute', top: photoTop + photoHeight - 37,
        right: vertical ? width * 0.16 : width * 0.075,
        fontFamily: SANS, fontSize: 17, color: '#f2dcc6', letterSpacing: 1,
      }}>RETRATO HISTÓRICO · LIBRARY OF CONGRESS</div>
    </SceneFade>
  );
};

const Land: FC = () => {
  const frame = useCurrentFrame();
  const {width, height, vertical, pad, fps} = useLayout();
  const p = interpolate(frame, [0.6 * fps, 7.5 * fps], [0, 1], {...clamp, easing: ease});
  return (
    <SceneFade duration={14 * fps}>
      <Backdrop mountains/>
      <div style={{
        position: 'absolute',
        left: vertical ? pad : width * 0.42,
        top: vertical ? height * 0.40 : height * 0.12,
        width: vertical ? width * 0.8 : width * 0.54,
        height: vertical ? height * 0.26 : height * 0.72,
        opacity: 0.56,
      }}>
        <svg viewBox="0 0 800 700" style={{width: '100%', height: '100%'}}>
          <g fill="none" stroke={GOLD} strokeWidth="2" strokeDasharray="3100"
            strokeDashoffset={3100 * (1 - p)}>
            <path d="M70 175L305 75L558 140L733 330L600 589L330 650L95 507Z"/>
            <path d="M305 75L275 325L95 507M275 325L500 312L733 330M500 312L600 589M275 325L330 650"/>
            <path d="M70 175L275 325L558 140M330 650L500 312"/>
          </g>
          <circle cx="275" cy="325" r={7 + p * 20} stroke={GOLD} strokeWidth="2" fill="none"
            opacity={0.8 - 0.4 * p}/>
        </svg>
        <div style={{
          position: 'absolute', right: 30, bottom: 10,
          fontSize: 15, letterSpacing: 2, color: MUTED, fontFamily: SANS,
        }}>GRÁFICO CONCEPTUAL · NO ES UN MAPA A ESCALA</div>
      </div>
      <div style={{position: 'absolute', left: pad, top: vertical ? height * 0.22 : height * 0.27}}>
        <SmallCaps>1858–1873 · LOS PUEBLOS UNIDOS</SmallCaps>
        <div style={{height: 34}}/>
        <Rise delay={0.35} size={vertical ? 110 : 144} serif>LA TIERRA</Rise>
        <Rise delay={0.68} size={vertical ? 110 : 144} serif color={GOLD}>EN DISPUTA</Rise>
        <div style={{height: 30}}/>
        <Rise delay={1.15} size={vertical ? 32 : 36} weight={400} color={PAPER}>
          Comunidades, autonomía y defensa
        </Rise>
        <Rise delay={1.45} size={vertical ? 32 : 36} weight={400} color={PAPER}>
          de los bienes colectivos.
        </Rise>
      </div>
    </SceneFade>
  );
};

const Alliances: FC = () => {
  const {width, height, vertical, pad, fps} = useLayout();
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0.4 * fps, 5.3 * fps], [0, 1], {...clamp, easing: ease});
  return (
    <SceneFade duration={14 * fps}>
      <Backdrop/>
      <div style={{position: 'absolute', left: pad, top: vertical ? height * 0.22 : height * 0.23}}>
        <SmallCaps>LA POLÍTICA DEL SIGLO XIX</SmallCaps>
        <div style={{height: 24}}/>
        <Rise delay={0.2} size={vertical ? 93 : 132} serif>ALIANZAS</Rise>
        <Rise delay={0.55} size={vertical ? 93 : 132} serif color={GOLD}>Y PODER</Rise>
      </div>
      <div style={{
        position: 'absolute', left: pad, right: pad,
        top: vertical ? height * 0.48 : height * 0.60,
        display: 'flex', flexDirection: vertical ? 'column' : 'row',
        gap: vertical ? 24 : 28,
      }}>
        {[
          ['01', 'CONSERVADORES', 'Guerra de Reforma'],
          ['02', 'SEGUNDO IMPERIO', 'Alianza con Maximiliano'],
        ].map(([number, name, note], i) => (
          <div key={number} style={{
            position: 'relative', flex: 1, minHeight: vertical ? 154 : 164,
            padding: vertical ? 26 : 32,
            border: '1px solid #d4ad7675',
            background: 'linear-gradient(120deg,#182c2bcc,#080d0ccc)',
            opacity: interpolate(frame, [(0.45 + i * 0.38) * fps, (1.55 + i * 0.38) * fps], [0, 1], clamp),
            translate: '0px ' + ((1 - p) * (40 + i * 20)) + 'px',
          }}>
            <div style={{color: GOLD, fontSize: 19, fontFamily: SANS, letterSpacing: 2}}>{number}</div>
            <div style={{
              color: PAPER, fontSize: vertical ? 31 : 33,
              fontFamily: SANS, fontWeight: 800, letterSpacing: 1, marginTop: 12,
            }}>{name}</div>
            <div style={{color: MUTED, fontSize: 21, fontFamily: SERIF, marginTop: 8}}>{note}</div>
          </div>
        ))}
      </div>
      <div style={{
        position: 'absolute', bottom: vertical ? 245 : 122, left: pad, color: GOLD,
        fontFamily: SERIF, fontStyle: 'italic', fontSize: vertical ? 31 : 35,
      }}>Su historia no cabe en una sola etiqueta.</div>
    </SceneFade>
  );
};

const Plan: FC = () => {
  const {width, height, vertical, pad, fps} = useLayout();
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0.1 * fps, 1.3 * fps], [0, 1], {...clamp, easing: ease});
  return (
    <SceneFade duration={14 * fps}>
      <Backdrop/>
      <div style={{
        position: 'absolute', left: vertical ? width * 0.12 : width * 0.50,
        top: vertical ? height * 0.30 : height * 0.14,
        width: vertical ? width * 0.76 : width * 0.39,
        height: vertical ? height * 0.45 : height * 0.72,
        background: 'linear-gradient(160deg,#f0e4c9,#b9a783)',
        border: '13px solid #dbc9a7',
        boxShadow: '20px 32px 80px #00000099',
        rotate: vertical ? '2deg' : '3deg',
        scale: 0.91 + 0.09 * p,
        translate: '0px ' + ((1 - p) * 75) + 'px',
      }}>
        <div style={{
          position: 'absolute', inset: 42, border: '2px solid #51463b5c',
          padding: 40, fontFamily: SERIF, color: '#352923',
          display: 'flex', flexDirection: 'column',
        }}>
          <div style={{textAlign: 'center', fontSize: 24, letterSpacing: 4}}>MÉXICO · 1873</div>
          <div style={{height: 2, background: '#5b4638', marginTop: 30, marginBottom: 50}}/>
          <div style={{textAlign: 'center', fontSize: vertical ? 38 : 50, fontWeight: 700}}>
            PLAN LIBERTADOR
          </div>
          <div style={{textAlign: 'center', marginTop: 26, fontSize: vertical ? 23 : 30}}>
            DE LOS PUEBLOS DEL NAYARIT
          </div>
          <div style={{marginTop: 45, fontSize: vertical ? 25 : 27, textAlign: 'center'}}>
            17 de enero de 1873
          </div>
          <div style={{flex: 1}}/>
          <div style={{height: 1, background: '#5b463877'}}/>
          <div style={{marginTop: 24, textAlign: 'center', fontSize: 17, letterSpacing: 1}}>
            RECREACIÓN GRÁFICA · NO ES FACSIMILAR
          </div>
        </div>
      </div>
      <div style={{
        position: 'absolute', left: pad,
        top: vertical ? height * 0.15 : height * 0.28,
      }}>
        <SmallCaps>17 ENERO 1873</SmallCaps>
        <div style={{height: 22}}/>
        <Rise delay={0.24} size={vertical ? 78 : 112} serif>EL ÚLTIMO</Rise>
        <Rise delay={0.57} size={vertical ? 91 : 127} serif color={GOLD}>LEVANTAMIENTO</Rise>
        <div style={{height: 28}}/>
        <Rise delay={1} size={vertical ? 27 : 30} color={MUTED} weight={400}>
          Los Pueblos Unidos desafían al gobierno federal.
        </Rise>
      </div>
    </SceneFade>
  );
};

const Fall: FC = () => {
  const frame = useCurrentFrame();
  const {width, height, vertical, pad, fps} = useLayout();
  const progress = interpolate(frame, [1 * fps, 7 * fps], [0, 1], {...clamp, easing: ease});
  return (
    <SceneFade duration={12 * fps}>
      <Backdrop mountains/>
      <div style={{position: 'absolute', left: pad, top: vertical ? height * 0.22 : height * 0.25}}>
        <SmallCaps>1873 · EL FINAL DE LA CAMPAÑA</SmallCaps>
        <div style={{height: 26}}/>
        <Rise delay={0.2} size={vertical ? 92 : 125} serif>LA MOJONERA</Rise>
        <div style={{height: 16}}/>
        <Rise delay={0.6} size={vertical ? 37 : 48} color={MUTED} weight={400}>28 DE ENERO · DERROTA</Rise>
      </div>
      <svg viewBox="0 0 1000 300" style={{
        position: 'absolute', left: width * 0.08, top: vertical ? height * 0.43 : height * 0.51,
        width: width * 0.84, height: vertical ? 360 : 290,
      }}>
        <path d="M150 150 C300 35 550 258 850 150" stroke="#8d7757" strokeWidth="3"
          strokeDasharray="12 18" fill="none"/>
        <path d="M150 150 C300 35 550 258 850 150" stroke={GOLD} strokeWidth="8"
          strokeLinecap="round" fill="none" strokeDasharray="1100"
          strokeDashoffset={1100 * (1 - progress)}/>
        <circle cx="150" cy="150" r="19" fill={GOLD}/>
        <circle cx="850" cy="150" r="19" fill={progress > 0.8 ? GOLD : '#5a5b4e'}/>
        <text x="150" y="232" textAnchor="middle" fontSize="32" fill={PAPER} fontFamily={SANS}>LA MOJONERA</text>
        <text x="850" y="232" textAnchor="middle" fontSize="32" fill={PAPER} fontFamily={SANS}>TEPIC</text>
      </svg>
      <div style={{
        position: 'absolute', left: pad, top: vertical ? height * 0.65 : height * 0.73,
      }}>
        <Rise delay={1.4} size={vertical ? 32 : 32} color={GOLD}>19 DE JULIO DE 1873</Rise>
        <div style={{height: 15}}/>
        <Rise delay={1.9} size={vertical ? 76 : 98} serif>FUSILADO</Rise>
        <Rise delay={2.4} size={vertical ? 27 : 29} weight={400} color={MUTED}>
          Cerca de Tepic, tras su captura.
        </Rise>
        <div style={{marginTop: 22, fontSize: 16, color: GOLD, fontFamily: SANS, letterSpacing: 1}}>
          SECUENCIA DE LUGARES · NO REPRESENTA UNA RUTA REAL
        </div>
      </div>
    </SceneFade>
  );
};

const Legacy: FC = () => {
  const frame = useCurrentFrame();
  const {width, height, vertical, pad, fps} = useLayout();
  const words = [
    ['¿REBELDE?', 0.15], ['¿BANDOLERO?', 0.6], ['¿CAUDILLO?', 1.05],
  ] as const;
  return (
    <SceneFade duration={8 * fps} final>
      <Backdrop mountains/>
      <div style={{
        position: 'absolute', left: pad, top: vertical ? height * 0.20 : height * 0.18,
      }}>
        <SmallCaps>MANUEL LOZADA · 1828–1873</SmallCaps>
        <div style={{height: vertical ? 52 : 32}}/>
        {words.map(([word, at]) => (
          <Rise key={word} size={vertical ? 92 : 127} delay={at} serif
            color={word === '¿CAUDILLO?' ? GOLD : PAPER}>{word}</Rise>
        ))}
        <div style={{
          height: 2, background: GOLD, marginTop: 34, marginBottom: 31,
          width: interpolate(frame, [1 * fps, 3 * fps], [0, vertical ? 540 : 690], clamp),
        }}/>
        <Rise delay={1.75} size={vertical ? 32 : 35} color={MUTED} weight={400}>
          Una historia que todavía se debate.
        </Rise>
      </div>
      <div style={{
        position: 'absolute', bottom: vertical ? 270 : 140, left: pad, right: pad,
        fontFamily: SERIF, fontStyle: 'italic', color: GOLD,
        fontSize: vertical ? 26 : 24,
      }}>EL TIGRE DE ÁLICA · HISTORIA DE NAYARIT</div>
    </SceneFade>
  );
};

export const TigreDeAlica: FC<TigreDeAlicaProps> = (props) => {
  const {fps} = useVideoConfig();
  return (
    <AbsoluteFill style={{backgroundColor: INK, overflow: 'hidden'}}>
      <Sequence name="01 · ¿Quién fue el Tigre?" from={0} durationInFrames={11 * fps} premountFor={fps}>
        <Intro/>
      </Sequence>
      <Sequence name="02 · Manuel Lozada" from={10 * fps} durationInFrames={13 * fps} premountFor={fps}>
        <Identity {...props}/>
      </Sequence>
      <Sequence name="03 · Tierra y Pueblos Unidos" from={22 * fps} durationInFrames={14 * fps} premountFor={fps}>
        <Land/>
      </Sequence>
      <Sequence name="04 · Alianzas y poder" from={35 * fps} durationInFrames={14 * fps} premountFor={fps}>
        <Alliances/>
      </Sequence>
      <Sequence name="05 · Plan Libertador de 1873" from={48 * fps} durationInFrames={14 * fps} premountFor={fps}>
        <Plan/>
      </Sequence>
      <Sequence name="06 · Derrota y fusilamiento" from={61 * fps} durationInFrames={12 * fps} premountFor={fps}>
        <Fall/>
      </Sequence>
      <Sequence name="07 · Legado en disputa" from={72 * fps} durationInFrames={8 * fps} premountFor={fps}>
        <Legacy/>
      </Sequence>
      <DocumentaryChrome/>
      {props.musicSrc.trim() && (
        <Audio src={staticFile(props.musicSrc)} premountFor={fps} volume={0.22}/>
      )}
      {props.narrationSrc.trim() && (
        <Audio src={staticFile(props.narrationSrc)} premountFor={fps} volume={1}/>
      )}
    </AbsoluteFill>
  );
};
