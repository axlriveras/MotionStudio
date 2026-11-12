import type {CSSProperties, FC, ReactNode} from 'react';
import {Audio} from '@remotion/media';
import {
  AbsoluteFill,
  AnimatedImage,
  CanvasImage,
  Easing,
  interpolate,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

/**
 * El Tigre de Álica — animación ilustrada para Remotion Studio.
 *
 * El personaje antropomorfo es una METÁFORA del apodo histórico de
 * Manuel Lozada, no un retrato literal ni un documento de época.
 *
 * La animación del personaje es 100% determinista según el fotograma:
 * movimiento de cabeza, pestañeo, boca, cola y brazo. Opcionalmente
 * se puede usar el GIF original que el usuario generó en conversación.
 */
export type TigreCaricaturaProps = {
  readonly accentColor: string;
  readonly characterLabel: string;
  readonly useCharacterGif: boolean;
  readonly characterGifSrc: string;
  readonly historicalPortraitSrc: string;
  readonly showHistoricalPortrait: boolean;
  readonly musicSrc: string;
  readonly narrationSrc: string;
};

type Pose = 'hero' | 'talk' | 'point' | 'think' | 'serious' | 'wave' | 'surprised' | 'determined' | 'present';
const NIGHT = '#151515';
const INK = '#292320';
const CREAM = '#f3e6d2';
const PARCHMENT = '#d8b990';
const BURGUNDY = '#8b302e';
const GOLD = '#d5a165';
const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = 'Arial, Helvetica, sans-serif';
const MONO = '"Courier New", Courier, monospace';
const LIMIT = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const EASE = Easing.bezier(0.16, 1, 0.3, 1);

const useCanvas = () => {
  const {width, height, fps} = useVideoConfig();
  return {
    width,
    height,
    fps,
    portrait: height > width,
    safe: height > width ? 78 : 148,
  };
};

const tween = (frame: number, fps: number, from: number, to: number, begin: number, end: number) =>
  interpolate(frame, [begin * fps, end * fps], [from, to], {...LIMIT, easing: EASE});

/**
 * A new piece of motion is introduced every ~2.4 seconds without reducing
 * the educational 80-second runtime. Camera pulses are subtle enough not
 * to overwhelm the illustrated historical context.
 */
const Stage: FC<{children: ReactNode; duration: number; bright?: boolean}> = ({
  children,
  duration,
  bright = false,
}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const fade = interpolate(
    frame, [0, 0.38 * fps, duration - 0.48 * fps, duration],
    [0, 1, 1, 0], LIMIT,
  );
  const beatFrames = Math.max(1, Math.round(2.4 * fps));
  const beatPhase = (frame % beatFrames) / beatFrames;
  const kick = Math.max(0, 1 - beatPhase / 0.28);
  const cameraScale = 1.012 + Math.sin(frame / (fps * 2.8)) * 0.012 + kick * 0.012;
  const cameraX = Math.sin(frame / (fps * 1.3)) * width * 0.007;
  const cameraY = Math.cos(frame / (fps * 1.8)) * height * 0.005;
  const wipe = interpolate(
    frame, [0, 0.6 * fps], [-0.18 * width, 1.17 * width], LIMIT,
  );

  return (
    <AbsoluteFill style={{
      overflow: 'hidden',
      opacity: fade,
      color: bright ? INK : CREAM,
      background: bright
        ? 'radial-gradient(ellipse at 55% 35%, #efe1c7, #c9a779 80%, #99734e)'
        : 'radial-gradient(ellipse at 55% 30%, #46352d, #221c1b 57%, #111314)',
    }}>
      <AbsoluteFill style={{
        pointerEvents: 'none',
        opacity: 0.30,
        backgroundImage: 'radial-gradient(#f4dbb323 1px, transparent 1.5px)',
        backgroundSize: '13px 13px',
      }}/>
      <AbsoluteFill style={{
        scale: cameraScale,
        translate: cameraX + 'px ' + cameraY + 'px',
        overflow: 'hidden',
      }}>
        {children}
      </AbsoluteFill>
      <div style={{
        position: 'absolute', pointerEvents: 'none', zIndex: 25,
        left: wipe, top: -height * 0.15,
        width: 13, height: height * 1.3,
        background: bright ? '#9a35314a' : '#d5a16563',
        rotate: '-18deg',
        boxShadow: '24px 0px 0px #f5dfb022',
      }}/>
      <AbsoluteFill style={{
        pointerEvents: 'none',
        boxShadow: 'inset 0 0 145px #090a0b80',
        opacity: 0.9,
      }}/>
    </AbsoluteFill>
  );
};

/** Light, playful annotation stamps; a new visual beat every few seconds. */
const Stamps: FC<{
  items: readonly {at: number; text: string}[];
  bright?: boolean;
}> = ({items, bright = false}) => {
  const frame = useCurrentFrame();
  const {fps, portrait, width, height, safe} = useCanvas();
  return (
    <AbsoluteFill style={{pointerEvents: 'none', zIndex: 12}}>
      {items.map((item, i) => {
        const appear = tween(frame, fps, 0, 1, item.at, item.at + 0.38);
        const disappear = interpolate(frame,
          [(item.at + 1.6) * fps, (item.at + 2.05) * fps],
          [1, 0], LIMIT);
        const visibility = appear * disappear;
        const rotation = (i % 2 ? -7 : 6) * visibility;
        return (
          <div key={item.at} style={{
            position: 'absolute',
            right: portrait ? safe * 0.8 : safe,
            top: portrait ? height * 0.345 : height * 0.445,
            background: bright ? '#7d3431' : '#f5dfb8',
            color: bright ? '#fff5e9' : INK,
            border: '3px solid ' + (bright ? '#492524' : '#d3a269'),
            boxShadow: '8px 12px 0px #15100d65',
            padding: portrait ? '15px 21px' : '15px 25px',
            maxWidth: portrait ? width * 0.55 : width * 0.36,
            textAlign: 'center',
            fontFamily: MONO,
            fontWeight: 900,
            fontSize: portrait ? 26 : 29,
            lineHeight: 1.2,
            letterSpacing: 0.8,
            rotate: rotation + 'deg',
            scale: 0.72 + visibility * 0.28,
            opacity: visibility,
            translate: '0px ' + ((1 - visibility) * 24) + 'px',
          }}>{item.text}</div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Fictional mountain landscape, not a geographic reconstruction. */
const Mountains: FC<{red: string; dark?: boolean}> = ({red, dark = false}) => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const travel = tween(frame, fps, -32, 45, 0, 16);
  return (
    <div style={{
      position: 'absolute', bottom: -height * 0.02, left: -width * 0.1,
      width: width * 1.2, height: height * 0.38,
      translate: travel + 'px 0px',
      opacity: dark ? 0.78 : 0.62,
    }}>
      <svg viewBox="0 0 1100 390" preserveAspectRatio="none" width="100%" height="100%">
        <path d="M0 390V260L125 115L220 210L360 66L480 189L565 95L660 238L835 86L930 163L1100 104V390Z"
          fill={dark ? '#302820' : '#644936'}/>
        <path d="M0 390V313L170 190L285 301L395 163L530 279L680 174L820 312L958 180L1100 300V390Z"
          fill={dark ? '#231e1b' : '#3c2f27'}/>
        <path d="M0 390V353L160 296L295 348L425 276L590 359L710 290L830 350L1010 276L1100 332V390Z"
          fill={dark ? '#151514' : '#211d1b'}/>
        <path d="M360 66L480 189M835 86L930 163" fill="none"
          stroke={red} opacity="0.32" strokeWidth="2"/>
      </svg>
    </div>
  );
};

const OpeningHeader: FC<{accent: string}> = ({accent}) => {
  const {portrait, safe} = useCanvas();
  return (
    <div style={{
      position: 'absolute', left: safe, right: safe,
      top: portrait ? 85 : 58,
      display: 'flex', justifyContent: 'space-between',
      alignItems: 'center',
      fontFamily: MONO, fontSize: portrait ? 19 : 18,
      fontWeight: 700, letterSpacing: 1.5, color: '#f0d8b7',
      zIndex: 20,
    }}>
      <span>CUENTOS DE LA HISTORIA</span>
      <span style={{color: accent}}>NAYARIT · S. XIX</span>
    </div>
  );
};

const Kinetic: FC<{
  children: ReactNode;
  at?: number;
  style?: CSSProperties;
  dx?: number;
  dy?: number;
}> = ({children, at = 0, style, dx = 0, dy = 46}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = tween(frame, fps, 0, 1, at, at + 0.75);
  return (
    <div style={{
      opacity: p,
      translate: ((1 - p) * dx) + 'px ' + ((1 - p) * dy) + 'px',
      ...style,
    }}>{children}</div>
  );
};

const Eyebrow: FC<{children: ReactNode; color?: string}> = ({children, color = GOLD}) => (
  <div style={{
    fontFamily: MONO,
    color,
    fontWeight: 700,
    fontSize: 22,
    letterSpacing: 3.0,
    textTransform: 'uppercase',
  }}>{children}</div>
);

const Title: FC<{children: ReactNode; at?: number; color?: string; size?: number}> = ({
  children, at, color = CREAM, size,
}) => {
  const {portrait} = useCanvas();
  return (
    <Kinetic at={at} dy={58} style={{
      color,
      fontFamily: SERIF,
      fontWeight: 700,
      fontSize: size || (portrait ? 112 : 146),
      lineHeight: 1.02,
      letterSpacing: -4,
      textShadow: '0px 12px 40px #120c0acc',
    }}>{children}</Kinetic>
  );
};

const Explanation: FC<{children: ReactNode; at?: number; color?: string}> = ({
  children, at = 2.0, color = '#f1ddc3',
}) => {
  const {portrait} = useCanvas();
  return (
    <Kinetic at={at} dy={25} style={{
      maxWidth: portrait ? '90%' : '73%',
      marginTop: 34,
      fontFamily: SERIF,
      fontSize: portrait ? 38 : 43,
      lineHeight: 1.25,
      color,
    }}>{children}</Kinetic>
  );
};

/**
 * Original Remotion vector animation inspired by the cartoon concept:
 * hat, tiger markings, dark jacket, red sash. It is NOT a digital portrait
 * of the human Manuel Lozada.
 */
const TigerRig: FC<{pose: Pose; accent: string}> = ({pose, accent}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const speaking = pose === 'talk' || pose === 'point' || pose === 'present';
  const wave = pose === 'wave';
  const nod = Math.sin(frame / (fps * 1.05)) * (pose === 'serious' ? 1.0 : 2.5);
  const breath = Math.sin(frame / (fps * 1.7)) * 5.5;
  const blinkPhase = frame % Math.round(fps * 3.2);
  const blink = pose === 'surprised' ? 1.1 :
    blinkPhase >= Math.round(fps * 3.2) - 4 ? 0.12 : pose === 'determined' ? 0.7 : 1;
  const openMouth = pose === 'surprised' ? 16 :
    speaking ? 4 + Math.abs(Math.sin(frame / 3.5)) * 10 : 2.4;
  const arm = wave ? Math.sin(frame / 6) * 15 - 32 :
    pose === 'present' ? -52 + Math.sin(frame / 9) * 7 :
    pose === 'point' ? -38 + Math.sin(frame / 10) * 4 :
    pose === 'surprised' ? -16 : -4 + Math.sin(frame / 20) * 1.5;
  const tail = Math.sin(frame / 12) * 5.0;
  const headTurn = pose === 'think' ? -5 :
    pose === 'determined' ? 3 : pose === 'surprised' ? -5 :
    pose === 'serious' ? 1.8 : nod;
  const idleShift = pose === 'hero' ? 0 : Math.sin(frame / 18) * 2.8;

  return (
    <svg viewBox="0 0 720 980" width="100%" height="100%"
      preserveAspectRatio="xMidYMax meet" style={{overflow: 'visible'}}>
      <defs>
        <linearGradient id="tig-fur" x1="0%" y1="0%" x2="90%" y2="100%">
          <stop offset="0%" stopColor="#efb65c"/>
          <stop offset="56%" stopColor="#bd712d"/>
          <stop offset="100%" stopColor="#7e401c"/>
        </linearGradient>
        <linearGradient id="tig-coat" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4c3b31"/>
          <stop offset="53%" stopColor="#2e2522"/>
          <stop offset="100%" stopColor="#161719"/>
        </linearGradient>
        <linearGradient id="tig-hat" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#aa8060"/>
          <stop offset="75%" stopColor="#66503b"/>
          <stop offset="100%" stopColor="#342b25"/>
        </linearGradient>
        <radialGradient id="tig-face-light">
          <stop offset="0%" stopColor="#f2c37c" stopOpacity="0.65"/>
          <stop offset="100%" stopColor="#e08c35" stopOpacity="0"/>
        </radialGradient>
        <filter id="tig-shadow" x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="2" dy="22" stdDeviation="19" floodColor="#080807" floodOpacity="0.7"/>
        </filter>
      </defs>
      <g filter="url(#tig-shadow)" transform={'translate(' + idleShift + ' ' + breath + ')'}>
        {/* Tail: sways independently, behind the coat */}
        <path d="M559 736C679 766 677 854 603 882" fill="none" stroke="#bb7134"
          strokeWidth="44" strokeLinecap="round" transform={'rotate(' + tail + ' 557 745)'}/>
        <path d="M637 843C634 853 621 874 603 882" fill="none" stroke="#241c1a"
          strokeWidth="18" strokeLinecap="round" transform={'rotate(' + tail + ' 557 745)'}/>

        {/* Back shoulder and legs */}
        <path d="M229 733L286 900L446 907L510 729" fill="#292326"
          stroke="#151414" strokeWidth="10"/>
        <path d="M234 898L220 971H347L360 901M413 899L445 972H566L510 879"
          fill="#231e1f" stroke="#18191a" strokeWidth="9"/>

        {/* Coated torso */}
        <path d="M158 532C176 467 240 457 299 465L422 454C506 445 562 505 578 581L606 862L480 919L206 909L102 848Z"
          fill="url(#tig-coat)" stroke="#151515" strokeWidth="11"/>
        <path d="M293 491L347 604L403 491L420 863L263 861Z" fill="#d6b997"
          stroke="#5c4539" strokeWidth="7"/>
        <path d="M299 490L344 572L369 619L402 489" fill="#6c4a37"
          stroke="#49382e" strokeWidth="5"/>
        <path d="M299 470L343 603L272 672L203 530Z" fill="#3c302d"
          stroke="#8b6a52" strokeWidth="4"/>
        <path d="M407 464L352 603L438 677L517 517Z" fill="#342a27"
          stroke="#745c4b" strokeWidth="4"/>

        {/* Broad diagonal burgundy band */}
        <path d="M231 460L293 450L515 908L439 907Z" fill={accent}
          stroke="#5b2629" strokeWidth="7" opacity="0.91"/>
        <path d="M243 478L449 900" fill="none" stroke="#f7d6a247" strokeWidth="3"/>
        <path d="M256 485L462 903" fill="none" stroke="#f7d6a229" strokeWidth="2"/>
        <path d="M470 851L484 921L503 884" fill="#bc6454" stroke="#582528" strokeWidth="5"/>

        {/* Left resting arm */}
        <path d="M190 520C137 555 108 652 112 741L136 850L229 847L216 710L256 605Z"
          fill="#332a27" stroke="#171818" strokeWidth="10"/>
        <path d="M131 821L231 811L242 848L138 869Z" fill="#d9c3a7"
          stroke="#4d3e30" strokeWidth="6"/>
        <path d="M159 863C170 838 205 838 219 858L225 903Q199 935 171 907Z"
          fill="url(#tig-fur)" stroke="#54321f" strokeWidth="8"/>

        {/* Right arm: puppeted independently, the hand can gesture */}
        <g transform={'rotate(' + arm + ' 506 539)'}>
          <path d="M499 526C544 535 585 592 596 674L620 779L554 797L511 675L474 614Z"
            fill="#352b29" stroke="#181818" strokeWidth="10"/>
          <path d="M550 763L623 752L640 790L566 808Z" fill="#d1baa0"
            stroke="#554637" strokeWidth="7"/>
          <path d="M559 804Q550 775 579 772Q601 761 621 788L637 831Q616 865 580 846Z"
            fill="url(#tig-fur)" stroke="#573720" strokeWidth="9"/>
          <path d="M595 785L624 812M590 799L613 825" fill="none"
            stroke="#85451f" strokeWidth="6" strokeLinecap="round"/>
          {pose === 'point' && (
            <path d="M612 811Q659 797 685 782" fill="none" stroke="#cf8a47"
              strokeWidth="13" strokeLinecap="round"/>
          )}
        </g>

        {/* Belt, button & sash */}
        <path d="M232 857Q364 883 524 862L528 900Q355 924 223 896Z"
          fill="#241d1d" stroke="#745a46" strokeWidth="8"/>
        <ellipse cx="373" cy="880" rx="40" ry="24" fill="#a78c64"
          stroke="#332a25" strokeWidth="8"/>
        <ellipse cx="373" cy="880" rx="29" ry="15" fill="none" stroke="#674d34" strokeWidth="3"/>

        {/* Neck, behind the head */}
        <path d="M287 429L320 531L394 525L432 425" fill="#b56e35"
          stroke="#6d3e22" strokeWidth="7"/>
        <path d="M298 476Q349 522 417 469" fill="none"
          stroke="#f3d4a6" strokeWidth="18"/>

        {/* Head pivot and breathing, including hat and face */}
        <g transform={'rotate(' + headTurn + ' 357 330)'}>
          {/* Ears */}
          <path d="M218 218Q168 169 183 132Q213 100 265 197Z" fill="#bd7938"
            stroke="#493020" strokeWidth="11"/>
          <path d="M485 211Q529 166 516 132Q482 104 442 188Z" fill="#bd7938"
            stroke="#493020" strokeWidth="11"/>
          <path d="M215 191Q191 152 213 147Q245 164 243 194Z" fill="#81564e"/>
          <path d="M491 190Q506 156 484 150Q460 162 460 195Z" fill="#81564e"/>

          {/* Head outline, orange fur */}
          <path d="M223 208C182 239 193 326 211 397C223 452 267 499 344 512C421 519 481 465 498 391C519 312 509 236 474 207C407 150 285 146 223 208Z"
            fill="url(#tig-fur)" stroke="#33241e" strokeWidth="13"/>
          <ellipse cx="355" cy="309" rx="155" ry="153"
            fill="url(#tig-face-light)"/>

          {/* Cheek stripes */}
          <path d="M204 260L254 286L217 305M203 319L267 336L219 359M496 260L447 286L485 305M504 320L441 338L483 360"
            fill="#28221e" stroke="#30221e" strokeWidth="6"/>
          <path d="M270 179L303 254L329 190M365 177L357 256L392 186M432 187L405 257L463 224"
            fill="#28221d" stroke="#2e231f" strokeWidth="5"/>

          {/* Brows and blinking eyes */}
          <path d="M256 300Q289 275 323 294M387 295Q420 272 450 301" fill="none"
            stroke="#241a18" strokeWidth="20" strokeLinecap="round"/>
          <ellipse cx="288" cy="315" rx="32" ry={15*blink} fill="#e3c49a"
            stroke="#4b2d1c" strokeWidth="5"/>
          <ellipse cx="418" cy="315" rx="32" ry={15*blink} fill="#e3c49a"
            stroke="#4b2d1c" strokeWidth="5"/>
          <ellipse cx="295" cy="314" rx="8" ry={10*blink} fill="#1d1917"/>
          <ellipse cx="412" cy="314" rx="8" ry={10*blink} fill="#1d1917"/>

          {/* White muzzle / chin; the lower lip animates */}
          <path d="M273 363Q318 344 357 371Q397 348 448 362L473 422Q431 476 357 484Q280 475 238 421Z"
            fill="#d7c4a5" stroke="#47342a" strokeWidth="7"/>
          <path d="M319 376L393 376L356 408Z" fill="#3c2a28"
            stroke="#2e1d1b" strokeWidth="6"/>
          <path d="M357 409L356 428" stroke="#382824" strokeWidth="5"/>
          <path d="M321 438Q357 454 389 437" fill="none" stroke="#382824"
            strokeWidth={openMouth*0.8+2} strokeLinecap="round"/>
          <path d="M264 397L220 392M265 415L214 428M450 396L498 395M447 416L498 433"
            fill="none" stroke="#f5e5cf" strokeWidth="3.5" strokeLinecap="round"/>
          <path d="M296 457Q357 475 413 453L396 494Q358 510 317 493Z"
            fill="#e1d0b5"/>
          <path d="M298 491Q353 515 412 491" fill="none"
            stroke="#b8aa8f" strokeWidth="6"/>

          {/* Historical wide hat with rope brim */}
          <path d="M223 191Q220 83 283 68Q373 31 448 72Q489 113 494 197Z"
            fill="url(#tig-hat)" stroke="#302720" strokeWidth="10"/>
          <path d="M230 162Q365 117 492 169L489 202Q352 185 218 210Z"
            fill="#594637" stroke="#2b251f" strokeWidth="6"/>
          <path d="M229 132Q315 112 473 148" fill="none" stroke="#c0a383"
            strokeWidth="5" opacity=".42"/>
          <ellipse cx="359" cy="199" rx="312" ry="72" fill="url(#tig-hat)"
            stroke="#342b24" strokeWidth="11"/>
          <path d="M66 205Q359 135 651 208" fill="none" stroke="#dcc39c"
            strokeWidth="4" opacity=".48"/>
          <path d="M77 226Q356 266 640 225" fill="none" stroke="#3f332c"
            strokeWidth="8" opacity=".78"/>
        </g>
      </g>
    </svg>
  );
};

const Actor: FC<{
  pose: Pose;
  poses?: readonly Pose[];
  props: TigreCaricaturaProps;
  style?: CSSProperties;
}> = ({pose, poses, props, style}) => {
  const frame = useCurrentFrame();
  const {fps, portrait, width, height} = useCanvas();
  const comeIn = tween(frame, fps, 0, 1, 0.05, 0.76);
  const entrance = (1 - comeIn) * (portrait ? 220 : 175);
  const effectivePose = poses && poses.length
    ? poses[Math.floor(frame / (fps * 2.35)) % poses.length]
    : pose;
  const shiftX = Math.sin(frame / (fps * 1.16)) * (portrait ? 9 : 11);
  const shiftY = Math.sin(frame / (fps * 0.74)) * 6;
  const tilt = Math.sin(frame / (fps * 1.6)) * 1.15;
  const emphasis = Math.max(0, 1 - (frame % Math.round(fps * 2.35)) / (fps * 0.31));

  return (
    <div style={{
      position: 'absolute',
      left: portrait ? width*0.12 : width*0.565,
      width: portrait ? width*.77 : width*.4,
      height: portrait ? height*.56 : height*.91,
      top: portrait ? height*.405 : height*.075,
      opacity: comeIn,
      translate: (entrance + shiftX) + 'px ' + shiftY + 'px',
      scale: 1 + emphasis * 0.028,
      rotate: tilt + 'deg',
      transformOrigin: '50% 82%',
      zIndex: 5,
      ...style,
    }}>
      {props.useCharacterGif && props.characterGifSrc.trim() ? (
        <div style={{
          height: '100%', border: '4px solid #c9a27766',
          boxShadow: '8px 18px 60px #000000ad',
          overflow: 'hidden', borderRadius: 9,
        }}>
          <AnimatedImage
            src={staticFile(props.characterGifSrc)}
            style={{width:'100%',height:'100%',objectFit:'cover'}}
          />
        </div>
      ) : (
        <TigerRig pose={effectivePose} accent={props.accentColor || BURGUNDY}/>
      )}
    </div>
  );
};

/**
 * Unlike a static lower-third, each chapter displays 3-5 successive
 * narrative beats, timed independently, every 2-3 seconds.
 */
const StoryCaption: FC<{
  text?: string;
  beats?: readonly {at: number; text: string}[];
  time?: number;
  bright?: boolean;
}> = ({text = '', beats, time = 2.6, bright = false}) => {
  const frame = useCurrentFrame();
  const {portrait, height, safe, fps} = useCanvas();
  const script = beats && beats.length > 0 ? beats : [{at: time, text}];
  const bg = bright ? '#f4ebd9ed' : '#131313ed';
  return (
    <div style={{
      position: 'absolute',
      left: safe, right: safe,
      bottom: portrait ? height*.118 : height*.107,
      zIndex: 16,
      background: bg,
      borderLeft: '7px solid ' + GOLD,
      padding: portrait ? '22px 25px' : '19px 32px',
      height: portrait ? 137 : 102,
      color: bright ? '#29221c' : CREAM,
      boxShadow: '0 12px 43px #0b0a0a77',
    }}>
      {script.map((item, i) => {
        const next = script[i+1];
        const enter = tween(frame, fps, 0, 1, item.at, item.at + 0.38);
        const leave = next
          ? interpolate(frame, [(next.at - 0.32)*fps, next.at*fps], [1,0], LIMIT)
          : 1;
        const visible = enter * leave;
        return (
          <div key={i} style={{
            position: 'absolute',
            left: portrait ? 25 : 32, right: portrait ? 25 : 32,
            top: portrait ? 19 : 17,
            opacity: visible,
            translate: '0px ' + ((1-visible)*24) + 'px',
            fontFamily: SERIF,
            fontSize: portrait ? 30 : 35,
            fontWeight: 500,
            lineHeight: 1.27,
          }}>{item.text}</div>
        );
      })}
    </div>
  );
};

/** 0–4s: a punchy question and immediate answer before the historical setup. */
const Opening: FC<{props: TigreCaricaturaProps}> = ({props}) => {
  const frame = useCurrentFrame();
  const {portrait, height, safe, fps} = useCanvas();
  const question = interpolate(frame, [0, 2.7*fps, 3.3*fps], [1, 1, 0], LIMIT);
  const reveal = tween(frame, fps, 0, 1, 2.9, 3.35);
  const burst = tween(frame, fps, 0.7, 1, .1, .6);
  return (
    <Stage duration={10*fps}>
      <Mountains red={props.accentColor}/>
      <div style={{
        position:'absolute',top:portrait?height*.15:height*.19,
        left:safe,right:safe,zIndex:9,
        opacity:question,
      }}>
        <Kinetic at={.08}><Eyebrow>UN MISTERIO DEL SIGLO XIX...</Eyebrow></Kinetic>
        <div style={{height:portrait?25:20}}/>
        <div style={{
          scale:burst,
          rotate: '-2deg',
          transformOrigin: '0% 0%',
          fontFamily: SERIF,
          fontSize:portrait?144:162,
          fontWeight:900,
          lineHeight:.96,
          letterSpacing:-5,
          color:CREAM,
          textShadow:'7px 9px 0px #09090982',
        }}>¿UN TIGRE?</div>
        <Kinetic at={1.15} style={{
          display:'inline-block',marginTop:36,
          padding:'15px 25px',background:GOLD,color:INK,
          rotate:'4deg',fontFamily:MONO,fontSize:portrait?27:34,
          fontWeight:900,boxShadow:'8px 9px 0px #191511a6',
        }}>¡SÍ, PERO ES UN APODO!</Kinetic>
      </div>
      <div style={{
        position:'absolute',top:portrait?height*.17:height*.215,
        left:safe,right:portrait?safe:undefined,zIndex:8,
        opacity:reveal,
      }}>
        <Kinetic at={3.15}><Eyebrow>CONOCE AL HOMBRE DETRÁS DEL NOMBRE</Eyebrow></Kinetic>
        <div style={{height:28}}/>
        <Title at={3.45} size={portrait?127:153}>EL TIGRE</Title>
        <Title at={3.9} color={GOLD} size={portrait?135:158}>DE ÁLICA</Title>
        <Explanation at={4.7}>Su nombre real: Manuel Lozada.</Explanation>
      </div>
      <Stamps items={[
        {at:3.8,text:'MANUEL LOZADA'},
        {at:6.4,text:'EL PERSONAJE'},
      ]}/>
      <StoryCaption beats={[
        {at:.35,text:'¿Por qué a un hombre le decían «el Tigre»?'},
        {at:2.85,text:'No era un animal: era un apodo de Manuel Lozada.'},
        {at:5.6,text:'Su poder y sus decisiones marcaron una época.'},
        {at:8.0,text:'Y aquí comienza la historia.'},
      ]}/>
    </Stage>
  );
};

const Origins: FC<{props: TigreCaricaturaProps}> = ({props}) => {
  const {width,height,portrait,safe,fps} = useCanvas();
  return (
    <Stage duration={12*fps} bright>
      <Mountains red={props.accentColor} dark/>
      <div style={{position:'absolute',left:safe,top:portrait?height*.17:height*.22,zIndex:7}}>
        <Kinetic at={.25}><Eyebrow color={BURGUNDY}>CAPÍTULO I · EL ORIGEN</Eyebrow></Kinetic>
        <div style={{height:25}}/>
        <Title at={.6} color={INK}>LA</Title>
        <Title at={.9} color={BURGUNDY}>TIERRA</Title>
        <Title at={1.2} color={INK}>EN DISPUTA</Title>
        <Explanation color={INK} at={2}>Un tiempo de haciendas y conflictos por la tierra.</Explanation>
      </div>
      <Stamps bright items={[
        {at:3.3,text:'¿DE QUIÉN ERA LA TIERRA?'},
        {at:6.4,text:'HACIENDAS Y PUEBLOS'},
        {at:9.0,text:'EL CONFLICTO CRECE'},
      ]}/>
      <StoryCaption bright beats={[
        {at:1.25,text:'En el siglo XIX había grandes disputas por la tierra.'},
        {at:3.9,text:'Haciendas y comunidades tenían intereses enfrentados.'},
        {at:6.8,text:'La defensa de los bienes colectivos era una demanda.'},
        {at:9.35,text:'En ese escenario creció el liderazgo de Lozada.'},
      ]}/>
    </Stage>
  );
};

const Peoples: FC<{props: TigreCaricaturaProps}> = ({props}) => {
  const frame=useCurrentFrame();
  const {width,height,portrait,safe,fps}=useCanvas();
  const cards = [
    ['1858', 'PUEBLOS UNIDOS'],
    ['TIERRA', 'BIENES COLECTIVOS'],
    ['REGIÓN', 'AUTONOMÍA'],
  ] as const;
  return (
    <Stage duration={12*fps}>
      <div style={{position:'absolute',left:safe,top:portrait?height*.15:height*.22,zIndex:6}}>
        <Kinetic at={.25}><Eyebrow>CAPÍTULO II · COMUNIDADES</Eyebrow></Kinetic>
        <Title at={.62} size={portrait?109:137}>PUEBLOS</Title>
        <Title at={.94} color={GOLD} size={portrait?118:142}>UNIDOS</Title>
      </div>
      <div style={{
        position:'absolute',
        top:portrait?height*.375:height*.55,
        left:safe,
        width:portrait?width*.73:width*.53,
        display:'flex',
        flexDirection:'column',gap:portrait?21:18,
        zIndex:7,
      }}>
        {cards.map(([big,small],i)=>{
          const p=tween(frame,fps,0,1,1.2+i*.48,2+i*.48);
          return (
            <div key={big} style={{
              opacity:p,translate:((1-p)*-70)+'px 0px',
              padding:portrait?'16px 22px':'16px 26px',
              borderLeft:'5px solid ' + GOLD,
              background:'#151b1bdc',
              boxShadow:'0 12px 25px #00000066',
            }}>
              <span style={{fontFamily:SERIF,fontSize:portrait?49:47,color:GOLD}}>{big}</span>
              <span style={{
                fontFamily:MONO,fontSize:portrait?20:22,color:CREAM,
                marginLeft:18,
              }}>{small}</span>
            </div>
          );
        })}
      </div>
      <Stamps items={[
        {at:3.8,text:'DESDE 1858'},
        {at:6.3,text:'DIVERSAS COMUNIDADES'},
        {at:9.2,text:'NO UN SOLO LÍDER'},
      ]}/>
      <StoryCaption beats={[
        {at:1.4,text:'Los Pueblos Unidos reunieron fuerzas desde 1858.'},
        {at:3.65,text:'Pueblos de la región apoyaron distintas reivindicaciones.'},
        {at:6.1,text:'La organización tenía varios dirigentes y alianzas.'},
        {at:9.0,text:'No fue un movimiento uniforme ni sin conflictos.'},
      ]}/>
    </Stage>
  );
};

const Alliances: FC<{props: TigreCaricaturaProps}> = ({props}) => {
  const frame=useCurrentFrame();
  const {width,height,portrait,safe,fps}=useCanvas();
  return (
    <Stage duration={12*fps}>
      <Mountains red={props.accentColor}/>
      <div style={{position:'absolute',left:safe,top:portrait?height*.18:height*.19,zIndex:9}}>
        <Kinetic at={.2}><Eyebrow>CAPÍTULO III · PODER Y POLÍTICA</Eyebrow></Kinetic>
        <div style={{height:24}}/>
        <Title at={.55} size={portrait?110:137}>ALIANZAS</Title>
        <Title at={.92} color={GOLD} size={portrait?110:137}>COMPLEJAS</Title>
      </div>
      <div style={{
        position:'absolute',left:safe,top:portrait?height*.38:height*.58,
        right:portrait?safe:width*.46,zIndex:8,
      }}>
        {['CONSERVADORES','SEGUNDO IMPERIO'].map((label,i)=>{
          const p=tween(frame,fps,0,1,1.4+i*.8,2.2+i*.8);
          return (
            <div key={label} style={{
              padding:portrait?'19px 23px':'22px 26px',
              marginBottom:23,
              background:'#d7bc97',
              color:INK,
              rotate:(i===0?-2:2)+'deg',
              border:'2px solid #7b5d43',
              boxShadow:'7px 10px 0 #0000005c',
              fontFamily:MONO,
              fontSize:portrait?28:30,fontWeight:'bold',
              opacity:p,
              translate:((1-p)*50)+'px 0px',
            }}>{label}</div>
          );
        })}
      </div>
      <Stamps items={[
        {at:4.0,text:'¿HÉROE O CAUDILLO?'},
        {at:7.1,text:'HISTORIA COMPLEJA'},
      ]}/>
      <StoryCaption beats={[
        {at:1.35,text:'Aquí viene el giro: no todas sus alianzas fueron iguales.'},
        {at:3.95,text:'Se relacionó con fuerzas conservadoras.'},
        {at:6.6,text:'También se vinculó con el Segundo Imperio.'},
        {at:9.3,text:'Por eso su papel político continúa en debate.'},
      ]}/>
    </Stage>
  );
};

const Plan: FC<{props: TigreCaricaturaProps}> = ({props}) => {
  const frame=useCurrentFrame();
  const {width,height,portrait,safe,fps}=useCanvas();
  const reveal=tween(frame,fps,0,1,.6,1.8);
  return (
    <Stage duration={12*fps} bright>
      <div style={{position:'absolute',left:safe,top:portrait?height*.145:height*.16,zIndex:6}}>
        <Kinetic at={.1}><Eyebrow color={BURGUNDY}>17 ENERO 1873</Eyebrow></Kinetic>
        <div style={{height:25}}/>
        <Title color={INK} at={.4} size={portrait?99:133}>EL PLAN</Title>
        <Title color={BURGUNDY} at={.8} size={portrait?107:140}>LIBERTADOR</Title>
      </div>
      <div style={{
        position:'absolute',
        left:portrait?width*.11:width*.15,
        top:portrait?height*.41:height*.465,
        width:portrait?width*.60:width*.43,
        minHeight:portrait?height*.21:height*.33,
        padding:portrait?'45px 33px':'38px 40px',
        background:'#f5e5c8',
        border:'10px solid #baa27f',
        boxShadow:'16px 25px 75px #34231677',
        rotate:'-5deg',
        scale:.89+.11*reveal,
        opacity:reveal,
        zIndex:8,
      }}>
        <div style={{border:'2px solid #877255',padding:'24px 13px',textAlign:'center'}}>
          <div style={{fontFamily:MONO,fontSize:portrait?17:18,color:'#69513a'}}>SIERRA DE ÁLICA · 1873</div>
          <div style={{
            fontFamily:SERIF,fontSize:portrait?43:52,
            color:'#423027',fontWeight:800,marginTop:15,
          }}>PLAN LIBERTADOR</div>
          <div style={{fontFamily:SERIF,fontSize:portrait?23:23,color:'#5f4a3a',marginTop:18}}>
            PUEBLOS UNIDOS DEL NAYARIT
          </div>
          <div style={{
            fontFamily:MONO,fontSize:portrait?13:14,
            color:'#8a7762',marginTop:24,
          }}>RECREACIÓN GRÁFICA, NO DOCUMENTO ORIGINAL</div>
        </div>
      </div>
      <Stamps bright items={[
        {at:3.9,text:'17 DE ENERO'},
        {at:6.5,text:'PUEBLOS UNIDOS'},
        {at:9.2,text:'DESAFÍO POLÍTICO'},
      ]}/>
      <StoryCaption bright beats={[
        {at:1.2,text:'El 17 de enero de 1873 se proclamó el Plan Libertador.'},
        {at:3.9,text:'Los Pueblos Unidos se pronunciaron desde la sierra.'},
        {at:6.5,text:'El movimiento volvió a desafiar al poder federal.'},
        {at:9.25,text:'Pero la campaña pronto tomaría otro rumbo.'},
      ]}/>
    </Stage>
  );
};

const End: FC<{props: TigreCaricaturaProps}> = ({props}) => {
  const frame=useCurrentFrame();
  const {width,height,portrait,safe,fps}=useCanvas();
  return (
    <Stage duration={14*fps}>
      <Mountains red={props.accentColor} dark/>
      <div style={{position:'absolute',left:safe,top:portrait?height*.17:height*.18,zIndex:8}}>
        <Kinetic at={.2}><Eyebrow>CAPÍTULO FINAL · 1873</Eyebrow></Kinetic>
        <Title at={.4} size={portrait?127:156}>EL FINAL</Title>
        <Title at={.75} color={GOLD} size={portrait?127:156}>DEL TIGRE</Title>
      </div>
      <div style={{
        position:'absolute',left:safe,top:portrait?height*.39:height*.59,
        zIndex:10,width:portrait?width*.77:width*.5,
      }}>
        {[['28 ENE','DERROTA EN LA MOJONERA'],['19 JUL','FUSILAMIENTO']].map(([date,name],i)=>{
          const p=tween(frame,fps,0,1,1.5+i*1.9,2.2+i*1.9);
          return (
            <div key={date} style={{
              display:'flex',gap:26,alignItems:'center',
              background:'#131313d8',
              borderBottom:'2px solid '+GOLD,
              marginBottom:28,padding:portrait?'17px 12px':'18px 27px',
              opacity:p,translate:'0px '+((1-p)*45)+'px',
            }}>
              <span style={{fontFamily:SERIF,fontSize:portrait?56:58,color:GOLD,whiteSpace:'nowrap'}}>{date}</span>
              <span style={{fontFamily:MONO,fontSize:portrait?19:24,color:CREAM,fontWeight:700}}>{name}</span>
            </div>
          );
        })}
      </div>
      <Stamps items={[
        {at:4.2,text:'28 DE ENERO'},
        {at:8.1,text:'19 DE JULIO'},
      ]}/>
      <StoryCaption beats={[
        {at:1.4,text:'En La Mojonera, sus fuerzas sufrieron una derrota.'},
        {at:4.0,text:'El ejército del gobierno frenó su campaña de 1873.'},
        {at:7.15,text:'Meses después, Lozada fue capturado.'},
        {at:10.35,text:'Fue fusilado el 19 de julio de 1873.'},
      ]}/>
    </Stage>
  );
};

const Legacy: FC<{props: TigreCaricaturaProps}> = ({props}) => {
  const {width,height,portrait,safe,fps}=useCanvas();
  const frame=useCurrentFrame();
  const reveal=tween(frame,fps,0,1,1.3,2.4);
  return (
    <Stage duration={14*fps} bright>
      <div style={{position:'absolute',left:safe,top:portrait?height*.14:height*.21,zIndex:9}}>
        <Kinetic at={.1}><Eyebrow color={BURGUNDY}>EL HOMBRE DETRÁS DE LA CARICATURA</Eyebrow></Kinetic>
        <Title at={.55} color={INK} size={portrait?117:142}>MANUEL</Title>
        <Title at={.9} color={BURGUNDY} size={portrait?124:147}>LOZADA</Title>
        <Explanation at={2} color={INK}>Su legado todavía genera debate.</Explanation>
      </div>
      <div style={{
        position:'absolute',
        left:portrait?width*.11:width*.42,
        top:portrait?height*.50:height*.30,
        width:portrait?width*.39:width*.23,
        height:portrait?height*.27:height*.51,
        background:'#9e876b',
        border:'13px solid #eee2c8',
        rotate:'-5deg',
        boxShadow:'10px 25px 58px #4433217a',
        overflow:'hidden',
        opacity:reveal,
        zIndex:7,
      }}>
        {props.showHistoricalPortrait && props.historicalPortraitSrc.trim() ? (
          <CanvasImage src={staticFile(props.historicalPortraitSrc)} style={{
            width:'100%',height:'100%',objectFit:'cover',
            filter:'sepia(0.4) contrast(1.12)',
            scale:1.04,
          }}/>
        ) : (
          <div style={{
            fontFamily:SERIF,fontSize:110,textAlign:'center',
            paddingTop:100,color:INK,
          }}>M.L.</div>
        )}
      </div>
      <div style={{
        position:'absolute',
        left:portrait?width*.11:width*.42,
        top:portrait?height*.78:height*.84,
        fontFamily:MONO,fontSize:portrait?16:19,
        color:'#3e3229',zIndex:9,
      }}>RETRATO DOCUMENTAL / LIBRARY OF CONGRESS</div>
      <Stamps bright items={[
        {at:3.8,text:'¿DEFENSOR?'},
        {at:6.5,text:'¿CAUDILLO?'},
        {at:9.7,text:'¿QUÉ PIENSAS?'},
      ]}/>
      <StoryCaption bright beats={[
        {at:1.3,text:'Este tigre animado representa un apodo, no un retrato.'},
        {at:4.0,text:'Lozada fue una persona real con una historia compleja.'},
        {at:6.95,text:'Para algunos, defensor de tierras; para otros, caudillo.'},
        {at:10.1,text:'Su legado sigue abierto al debate histórico.'},
      ]}/>
    </Stage>
  );
};

/**
 * El presentador NO pertenece a ninguna escena. Su única instancia
 * queda visible encima de todas las transiciones durante 80 segundos.
 */
const PersistentTigre: FC<{props: TigreCaricaturaProps}> = ({props}) => {
  const frame = useCurrentFrame();
  const {fps, width, height, portrait} = useCanvas();
  const second = frame / fps;
  const chapters: ReadonlyArray<{from: number; poses: readonly Pose[]}> = [
    {from: 0, poses: ['surprised', 'talk', 'present', 'hero']},
    {from: 9, poses: ['think', 'talk', 'point', 'present']},
    {from: 20, poses: ['point', 'present', 'talk', 'hero']},
    {from: 31, poses: ['think', 'serious', 'point', 'determined']},
    {from: 42, poses: ['present', 'point', 'talk', 'determined']},
    {from: 53, poses: ['serious', 'determined', 'think', 'serious']},
    {from: 66, poses: ['think', 'present', 'talk', 'wave']},
  ];
  const chapter = [...chapters].reverse().find((part) => second >= part.from) ?? chapters[0];
  const pose = chapter.poses[
    Math.floor((second - chapter.from) / 2.35) % chapter.poses.length
  ];

  return (
    <AbsoluteFill style={{zIndex: 100, pointerEvents: 'none', overflow: 'hidden'}}>
      <Actor
        pose={pose}
        props={props}
        style={{
          left: portrait ? width * 0.32 : width * 0.605,
          top: portrait ? height * 0.395 : height * 0.105,
          width: portrait ? width * 0.69 : width * 0.36,
          height: portrait ? height * 0.61 : height * 0.89,
          opacity: 1,
          zIndex: 101,
        }}
      />
    </AbsoluteFill>
  );
};

const Footer: FC = () => {
  const frame=useCurrentFrame();
  const {width,height,fps,portrait,safe}=useCanvas();
  const pct=interpolate(frame,[0,80*fps],[0,100],LIMIT);
  return (
    <AbsoluteFill style={{pointerEvents:'none',zIndex:30}}>
      <div style={{
        position:'absolute',top:portrait?116:101,
        left:safe,right:safe,height:3,
        background:'#eddbbe44',
      }}>
        <div style={{height:'100%',width:pct+'%',background:GOLD}}/>
      </div>
      <div style={{
        position:'absolute',right:safe,bottom:portrait?75:52,
        fontFamily:MONO,fontSize:portrait?17:18,color:'#f2e6d1bb',
        textShadow:'0 1px 9px #00000099',
      }}>{String(Math.floor(frame/fps)).padStart(2,'0')} / 80 s</div>
    </AbsoluteFill>
  );
};

export const TigreDeAlicaCaricatura: FC<TigreCaricaturaProps> = (props) => {
  const {fps}=useVideoConfig();
  return (
    <AbsoluteFill style={{backgroundColor:NIGHT}}>
      <Sequence name="01 · La leyenda cobra vida" from={0} durationInFrames={10*fps} premountFor={fps}>
        <Opening props={props}/>
      </Sequence>
      <Sequence name="02 · La tierra en disputa" from={9*fps} durationInFrames={12*fps} premountFor={fps}>
        <Origins props={props}/>
      </Sequence>
      <Sequence name="03 · Los Pueblos Unidos" from={20*fps} durationInFrames={12*fps} premountFor={fps}>
        <Peoples props={props}/>
      </Sequence>
      <Sequence name="04 · Alianzas políticas" from={31*fps} durationInFrames={12*fps} premountFor={fps}>
        <Alliances props={props}/>
      </Sequence>
      <Sequence name="05 · El Plan Libertador" from={42*fps} durationInFrames={12*fps} premountFor={fps}>
        <Plan props={props}/>
      </Sequence>
      <Sequence name="06 · El desenlace" from={53*fps} durationInFrames={14*fps} premountFor={fps}>
        <End props={props}/>
      </Sequence>
      <Sequence name="07 · El hombre real" from={66*fps} durationInFrames={14*fps} premountFor={fps}>
        <Legacy props={props}/>
      </Sequence>
      {/* Una sola capa visible durante toda la historia. */}
      <PersistentTigre props={props}/>
      <Footer/>
      {props.musicSrc.trim() && (
        <Audio src={staticFile(props.musicSrc)} volume={0.19} premountFor={fps}/>
      )}
      {props.narrationSrc.trim() && (
        <Audio src={staticFile(props.narrationSrc)} volume={1} premountFor={fps}/>
      )}
    </AbsoluteFill>
  );
};
