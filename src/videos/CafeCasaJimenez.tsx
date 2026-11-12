import type {FC, ReactNode} from 'react';
import {Audio, Video} from '@remotion/media';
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
 * Café Casa Jiménez — "La tradición tiene un aroma".
 * Five independently editable scenes, 25 s at 30 fps.
 *
 * The photo-backed version uses exact photographic assets generated
 * from the user-provided package photograph. Until those assets have
 * been added to public/images/casa-jimenez, the built-in preview
 * displays a clearly illustrative fallback, not the actual packaging.
 */
export type CafeCasaJimenezProps = {
  readonly usePhotographs: boolean;
  readonly assetFolder: string;
  readonly musicSrc: string;
  readonly brandName: string;
  readonly tagline: string;
  /** Enable live-action footage for the opening once the MP4 is present in public/. */
  readonly useVideoOpening?: boolean;
  /** Path relative to public/, e.g. videos/casa-jimenez/01-aroma.mp4. */
  readonly aromaVideoSrc?: string;
  /** 0 = still, 1 = cinematic default, up to 1.4 = stronger travel. */
  readonly motionIntensity?: number;
};

type CameraShot = 'aroma' | 'zipper' | 'identity' | 'hero' | 'closing';

type StageProps = Pick<CafeCasaJimenezProps, 'usePhotographs' | 'assetFolder' | 'motionIntensity'> & {
  readonly shot: CameraShot;
  readonly durationInFrames: number;
  readonly photo: string;
  readonly portraitPhoto: string;
  readonly fallback: ReactNode;
};

const palette = {
  ink: '#080809',
  ivory: '#F0E9DD',
  champagne: '#BFA88F',
};

const Beans: FC = () => {
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {Array.from({length: 17}, (_, i) => {
        const angle = (i * 67) % 360;
        const size = width * (0.10 + ((i * 11) % 9) / 100);
        const x = width * (0.18 + ((i * 17) % 75) / 100);
        const y = height * (0.65 + ((i * 13) % 27) / 100);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x - size / 2,
              top: y - size / 2,
              width: size,
              height: size * 0.64,
              borderRadius: '55% 48% 54% 44%',
              transform: 'rotate(' + angle + 'deg)',
              background:
                'radial-gradient(ellipse at 32% 26%, #6B422D 0%, #382115 42%, #120E0B 78%)',
              boxShadow: 'inset 9px 6px 22px #B7885430, 0 32px 42px #000000C2',
              opacity: 0.55,
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: '49%',
                width: '4%',
                top: '10%',
                bottom: '11%',
                transform: 'rotate(15deg)',
                borderRadius: 18,
                background: '#150E0A',
                boxShadow: '1px 0 2px #AD795A52',
              }}
            />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const SampleBag: FC<{final?: boolean; brandName: string; tagline: string}> = ({
  final = false,
  brandName,
  tagline,
}) => {
  const {width, height} = useVideoConfig();
  const portrait = height > width;
  const bagHeight = portrait ? height * (final ? 0.56 : 0.62) : height * (final ? 0.76 : 0.82);
  const bagWidth = bagHeight * 0.575;
  const left = portrait
    ? (width - bagWidth) / 2
    : final
      ? width * 0.72 - bagWidth / 2
      : (width - bagWidth) / 2;
  const top = portrait ? height * (final ? 0.38 : 0.29) : (height - bagHeight) / 2;
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left,
        height: bagHeight,
        width: bagWidth,
        color: palette.ivory,
        background:
          'linear-gradient(102deg, #0C0C0D 7%, #262426 48%, #101011 79%, #292828 97%)',
        border: '1px solid #4B4948',
        borderTop: '12px solid #080808',
        borderRadius: '28px 28px 29px 29px',
        boxShadow: '33px 43px 72px #000000D1, inset -24px 0 36px #00000080',
        textAlign: 'center',
        overflow: 'hidden',
        fontFamily: 'Georgia, Times New Roman, serif',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: '3%',
          height: '8%',
          width: '100%',
          borderTop: '5px double #3F3D3E',
          borderBottom: '5px solid #151515',
          background: 'repeating-linear-gradient(0deg, #151515, #151515 5px, #282626 6px)',
        }}
      />
      <div style={{position: 'absolute', top: '41%', left: '6%', right: '6%'}}>
        <div style={{letterSpacing: '0.35em', fontSize: bagHeight * 0.033}}>CAFÉ</div>
        <div
          style={{
            marginTop: bagHeight * 0.018,
            padding: bagHeight * 0.012 + 'px 0',
            borderTop: '1px solid #C7C3BD',
            borderBottom: '1px solid #C7C3BD',
            fontSize: bagHeight * 0.056,
            whiteSpace: 'nowrap',
          }}
        >
          {brandName}
        </div>
        <div style={{marginTop: bagHeight * 0.03, fontSize: bagHeight * 0.034}}>
          {tagline}
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: '12%',
          left: 0,
          right: 0,
          fontSize: bagHeight * 0.025,
        }}
      >
        Cont. Neto 500 g
      </div>
    </div>
  );
};

/**
 * Camera movement is intentionally performed on the original photo as a single
 * layer: no warping of the pouch, artwork, zipper, or brand typography.
 * Parameters are distinct per shot to avoid a repeating slideshow zoom.
 * The overscan minimizes visible edges during lateral tracking.
 */
const cameraShots: Record<
  CameraShot,
  {
    readonly scale: readonly [number, number];
    readonly x: readonly [number, number];
    readonly y: readonly [number, number];
    readonly angle: readonly [number, number];
    readonly highlight: number;
  }
> = {
  aroma: {
    scale: [1.16, 1.33],
    x: [0.035, -0.035],
    y: [-0.02, 0.025],
    angle: [-0.45, 0.35],
    highlight: 0.055,
  },
  zipper: {
    scale: [1.27, 1.16],
    x: [0.038, -0.028],
    y: [-0.028, 0.026],
    angle: [0, 0],
    highlight: 0.105,
  },
  identity: {
    scale: [1.16, 1.27],
    x: [-0.026, 0.035],
    y: [0.016, -0.022],
    angle: [0, 0],
    highlight: 0.072,
  },
  hero: {
    scale: [1.24, 1.055],
    x: [0.012, 0],
    y: [0.014, 0],
    angle: [0, 0],
    highlight: 0.055,
  },
  closing: {
    scale: [1.075, 1.15],
    x: [0, -0.015],
    y: [0, -0.01],
    angle: [0, 0],
    highlight: 0.065,
  },
};

const StudioStage: FC<StageProps> = ({
  usePhotographs,
  assetFolder,
  photo,
  portraitPhoto,
  fallback,
  shot,
  durationInFrames,
  motionIntensity,
}) => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const portrait = height > width;
  const camera = cameraShots[shot];
  const intensity = Math.min(1.4, Math.max(0, motionIntensity ?? 1));
  const total = Math.max(1, durationInFrames - 1);
  const tween = (begin: number, end: number) =>
    interpolate(frame, [0, total], [begin, end], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: Easing.bezier(0.32, 0.04, 0.52, 1),
    });
  const zoom = tween(
    1 + (camera.scale[0] - 1) * intensity,
    1 + (camera.scale[1] - 1) * intensity,
  );
  const translateX = tween(camera.x[0], camera.x[1]) * width * intensity;
  const translateY = tween(camera.y[0], camera.y[1]) * height * intensity;
  const rotation = tween(camera.angle[0], camera.angle[1]) * intensity;
  const focus = interpolate(frame, [0, Math.min(total, 16)], [2.1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.bezier(0.18, 0.65, 0.3, 1),
  });
  const beamTravel = tween(-0.23, 0.24) * width;

  return (
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(ellipse at 69% 52%, #33251F 0%, #141313 42%, #060607 83%)',
        overflow: 'hidden',
        color: palette.ivory,
      }}
    >
      <AbsoluteFill
        style={{
          scale: zoom,
          translate: `${translateX}px ${translateY}px`,
          rotate: `${rotation}deg`,
          overflow: 'hidden',
        }}
      >
        {usePhotographs ? (
          <CanvasImage
            src={staticFile(
              assetFolder.replace(/\/+$/, '') + '/' + (portrait ? portraitPhoto : photo),
            )}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              filter: `blur(${focus}px)`,
            }}
          />
        ) : (
          fallback
        )}
      </AbsoluteFill>

      {/* A very soft moving reflection creates life on the matte packaging
          without repainting the label or changing the image geometry. */}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          opacity: camera.highlight * intensity,
          background:
            'linear-gradient(103deg, transparent 18%, #F5D4A200 36%, #FCE4C8 49%, #E0B68100 60%, transparent 80%)',
          translate: `${beamTravel}px 0px`,
          mixBlendMode: 'screen',
        }}
      />

      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background:
            'radial-gradient(ellipse at 53% 42%, transparent 35%, #0303045C 100%)',
          opacity: portrait ? 0.25 : 0.34,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(90deg, #020203B0 0%, transparent 62%), linear-gradient(0deg, #02020348, transparent 35%)',
          opacity: usePhotographs && portrait ? 0.24 : 0.82,
        }}
      />
    </AbsoluteFill>
  );
};

const Copy: FC<{text: string; durationInFrames: number; isLast?: boolean}> = ({
  text,
  durationInFrames,
  isLast,
}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const portrait = height > width;
  const depart = interpolate(
    frame,
    [durationInFrames - 0.55 * fps, durationInFrames],
    [1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );
  const baseSize = portrait ? 87 : isLast ? 110 : 91;

  return (
    <div
      style={{
        position: 'absolute',
        left: portrait ? 90 : 132,
        top: portrait ? (isLast ? 270 : 285) : isLast ? 394 : 365,
        maxWidth: portrait ? width * 0.85 : isLast ? width * 0.56 : width * 0.47,
        fontSize: baseSize,
        fontFamily: 'Georgia, Times New Roman, serif',
        fontStyle: isLast ? 'normal' : 'italic',
        lineHeight: 1.14,
        letterSpacing: isLast ? '-0.055em' : '-0.025em',
        whiteSpace: 'pre-line',
        color: palette.ivory,
        textShadow: '0 4px 18px #000000A8',
      }}
    >
      {!isLast && (
        <div
          style={{
            height: 3,
            background: palette.champagne,
            width: interpolate(frame, [0.2 * fps, 0.85 * fps], [0, 65], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: Easing.bezier(0.16, 1, 0.3, 1),
            }),
            opacity: depart,
            marginBottom: 35,
          }}
        />
      )}

      {text.split('\n').map((line, i) => (
        <span
          key={i}
          style={{
            display: 'block',
            opacity:
              interpolate(
                frame,
                [(0.22 + i * 0.14) * fps, (0.85 + i * 0.14) * fps],
                [0, 1],
                {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                  easing: Easing.bezier(0.18, 0.65, 0.3, 1),
                },
              ) * depart,
            translate: `${interpolate(frame, [(0.22 + i * 0.14) * fps, (1 + i * 0.14) * fps], [46, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1)})}px 0px`,
          }}
        >
          {line}
        </span>
      ))}
    </div>
  );
};

const AromaScene: FC<CafeCasaJimenezProps> = (props) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const fade = interpolate(frame, [0, 0.55 * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill style={{opacity: fade}}>
      {props.useVideoOpening && props.aromaVideoSrc?.trim() ? (
        <AbsoluteFill>
          <Video
            src={staticFile(props.aromaVideoSrc)}
            muted
            objectFit="cover"
            premountFor={fps}
            style={{width: '100%', height: '100%'}}
          />
          <AbsoluteFill
            style={{
              pointerEvents: 'none',
              background: 'linear-gradient(90deg, #020203BD, #02020340 55%, transparent 85%)',
            }}
          />
        </AbsoluteFill>
      ) : (
        <StudioStage
          {...props}
          shot="aroma"
          durationInFrames={4 * fps + 8}
          photo="01-aroma.jpg"
          portraitPhoto="v01-aroma.jpg"
          fallback={<Beans />}
        />
      )}
      <Copy text={'Hay aromas\nque permanecen.'} durationInFrames={4 * fps} />
    </AbsoluteFill>
  );
};

const ZipperScene: FC<CafeCasaJimenezProps> = (props) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const portrait = height > width;
  const fade = interpolate(frame, [0, 0.75 * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill style={{opacity: fade}}>
      <StudioStage
        {...props}
        shot="zipper"
        durationInFrames={5 * fps + 23}
        photo="02-cierre.jpg"
        portraitPhoto="v02-cierre.jpg"
        fallback={
          <div
            style={{
              position: 'absolute',
              top: portrait ? '48%' : '12%',
              left: portrait ? '5%' : '45%',
              right: portrait ? '-70%' : '-15%',
              height: portrait ? '53%' : '92%',
              background: 'linear-gradient(95deg,#0C0C0C,#4B4A48,#090909)',
              borderTop: '45px double #1B1B1B',
              borderRadius: 56,
              boxShadow: '-45px 45px 90px #000',
            }}
          />
        }
      />
      <Copy
        text={'Historias que\nse transmiten\nde generación\nen generación.'}
        durationInFrames={5 * fps}
      />
    </AbsoluteFill>
  );
};

const BrandScene: FC<CafeCasaJimenezProps> = (props) => {
  const frame = useCurrentFrame();
  const {fps, height, width} = useVideoConfig();
  const fade = interpolate(frame, [0, 0.75 * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill style={{opacity: fade}}>
      <StudioStage
        {...props}
        shot="identity"
        durationInFrames={5 * fps + 23}
        photo="03-identidad.jpg"
        portraitPhoto="v03-identidad.jpg"
        fallback={
          <div
            style={{
              position: 'absolute',
              left: width * 0.52,
              top: height * 0.55,
              fontFamily: 'Georgia, serif',
              fontSize: width * 0.065,
              color: palette.ivory,
              whiteSpace: 'nowrap',
            }}
          >
            {props.brandName}
          </div>
        }
      />
      <Copy
        text={'Y tradiciones\nque se disfrutan\nen cada taza.'}
        durationInFrames={5 * fps}
      />
    </AbsoluteFill>
  );
};

const HeroScene: FC<CafeCasaJimenezProps> = (props) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const fade = interpolate(frame, [0, 0.75 * fps], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill style={{opacity: fade}}>
      <StudioStage
        {...props}
        shot="hero"
        durationInFrames={7 * fps + 23}
        photo="04-producto.jpg"
        portraitPhoto="v04-producto.jpg"
        fallback={
          <>
            <Beans />
            <SampleBag brandName={props.brandName} tagline={props.tagline} />
          </>
        }
      />
      <Copy text={'El sabor de\nnuestra historia.'} durationInFrames={7 * fps} />
    </AbsoluteFill>
  );
};

const ClosingScene: FC<CafeCasaJimenezProps> = (props) => {
  const frame = useCurrentFrame();
  const {fps, height, width} = useVideoConfig();
  const portrait = height > width;
  const fade = interpolate(frame, [0, 0.75 * fps, 3.82 * fps, 4.5 * fps], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  return (
    <AbsoluteFill style={{opacity: fade}}>
      <StudioStage
        {...props}
        shot="closing"
        durationInFrames={4.5 * fps}
        photo="05-cierre-marca.jpg"
        portraitPhoto="v05-cierre-marca.jpg"
        fallback={<SampleBag final brandName={props.brandName} tagline={props.tagline} />}
      />
      <Copy text={props.brandName} durationInFrames={4 * fps} isLast />
      <div
        style={{
          opacity: interpolate(frame, [0.8 * fps, 1.55 * fps, 3.8 * fps, 4.5 * fps], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
          translate: `0px ${interpolate(frame, [0.8 * fps, 1.55 * fps], [20, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}px`,
          position: 'absolute',
          left: portrait ? 94 : 145,
          top: portrait ? 465 : 570,
          fontFamily: 'Georgia, Times New Roman, serif',
          fontSize: portrait ? 53 : 52,
          color: palette.champagne,
          letterSpacing: '-0.025em',
        }}
      >
        {props.tagline}
      </div>
    </AbsoluteFill>
  );
};

/**
 * Solapamiento de 23 fotogramas entre escenas: el plano siguiente entra
 * mientras el anterior todavía se mueve. Los cinco planos terminan
 * exactamente en el fotograma 750 (25 s a 30 fps).
 *
 * No añadimos dependencias externas de transiciones: las entradas por
 * opacidad ocurren dentro de cada escena y son totalmente deterministas.
 */
export const CafeCasaJimenez: FC<CafeCasaJimenezProps> = (props) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  return (
    <AbsoluteFill style={{backgroundColor: palette.ink}}>
      <Sequence name="01 Aroma — travelling macro" from={0} durationInFrames={4 * fps + 8} premountFor={fps}>
        <AromaScene {...props} />
      </Sequence>
      <Sequence name="02 El cierre — retroceso" from={3.5 * fps} durationInFrames={5 * fps + 23} premountFor={fps}>
        <ZipperScene {...props} />
      </Sequence>
      <Sequence name="03 La identidad — desplazamiento" from={8.5 * fps} durationInFrames={5 * fps + 23} premountFor={fps}>
        <BrandScene {...props} />
      </Sequence>
      <Sequence name="04 El protagonista — revelación" from={13.5 * fps} durationInFrames={7 * fps + 23} premountFor={fps}>
        <HeroScene {...props} />
      </Sequence>
      <Sequence name="05 Cierre — acercamiento" from={20.5 * fps} durationInFrames={4.5 * fps} premountFor={fps}>
        <ClosingScene {...props} />
      </Sequence>

      {props.musicSrc.trim() && (
        <Audio
          src={staticFile(props.musicSrc)}
          premountFor={fps}
          volume={interpolate(frame, [0, 0.8 * fps, 24 * fps, 25 * fps], [0, 0.64, 0.64, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
        />
      )}
    </AbsoluteFill>
  );
};
