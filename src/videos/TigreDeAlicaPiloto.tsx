import type {FC} from 'react';
import {
  AbsoluteFill,
  interpolate,
  Easing,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {TigreAnimado} from './TigreNuevoPersonaje';

/**
 * REINICIO — PASO 1.
 * Prueba de personaje de 8 segundos.
 * No se montan escenas del documental hasta validar este plano en Studio.
 */
export const TigreDeAlicaPiloto: FC = () => {
  const frame = useCurrentFrame();
  const {width, height, fps} = useVideoConfig();
  const portrait = height > width;
  const duration = 8 * fps;

  const beats = [
    {from: 0, kicker: 'HISTORIAS DE NAYARIT', line1: '¿UN', line2: 'TIGRE?', detail: 'Sí, pero espera…'},
    {from: 2, kicker: 'UN APODO CON HISTORIA', line1: 'NO ERA', line2: 'UN FELINO.', detail: 'Era un personaje del siglo XIX.'},
    {from: 4, kicker: 'SU NOMBRE VERDADERO', line1: 'MANUEL', line2: 'LOZADA.', detail: 'Una figura controvertida de la región.'},
    {from: 6, kicker: 'PRÓXIMAMENTE: SU HISTORIA', line1: 'EL TIGRE', line2: 'DE ÁLICA.', detail: 'Y esta vez sí lo vamos a contar bien.'},
  ] as const;

  const index = Math.min(3, Math.floor(frame / (2 * fps)));
  const beat = beats[index];
  const phase = frame - index * 2 * fps;
  const visibility = interpolate(
    phase, [0, 11, 2 * fps - 10, 2 * fps - 1],
    [0, 1, 1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.16, 1, 0.3, 1)},
  );
  const titleMovement = interpolate(
    phase, [0, 15], [48, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );
  const slowShift = Math.sin(frame / (fps * 1.8)) * 12;
  const progress = (frame + 1) / duration * 100;

  return (
    <AbsoluteFill style={{
      backgroundColor: '#181919',
      overflow: 'hidden',
      color: '#f5e7d2',
      fontFamily: 'Arial, Helvetica, sans-serif',
    }}>
      {/* Ilustración de un ambiente, no documentación histórica */}
      <AbsoluteFill style={{
        background: 'radial-gradient(ellipse at 68% 37%, #594536 0%, #292523 37%, #141716 85%)',
      }}/>
      <div style={{
        position: 'absolute', bottom: -25,
        left: -50 + slowShift, right: -50, height: height * 0.29,
        opacity: .35,
      }}>
        <svg width="100%" height="100%" viewBox="0 0 1100 300" preserveAspectRatio="none">
          <path d="M0 300V220L120 105L230 196L345 73L500 227L640 94L750 203L900 70L1030 171L1100 117V300Z"
            fill="#957350"/>
          <path d="M0 300V266L130 182L270 265L415 153L565 251L720 160L850 260L995 180L1100 234V300Z"
            fill="#3a312c"/>
        </svg>
      </div>

      {/* Título en capa separada; nunca cubre u oculta al personaje */}
      <div style={{
        position: 'absolute',
        zIndex: 2,
        left: portrait ? 78 : 130,
        top: portrait ? height * 0.145 : height * 0.23,
        width: portrait ? width * 0.83 : width * 0.57,
        opacity: visibility,
        translate: '0px ' + titleMovement + 'px',
      }}>
        <div style={{
          fontFamily: '"Courier New", monospace',
          letterSpacing: 2.6, fontSize: portrait ? 22 : 24,
          color: '#ffcf84', fontWeight: 800, marginBottom: 30,
        }}>{beat.kicker}</div>
        <div style={{
          fontFamily: 'Georgia, "Times New Roman", serif',
          fontSize: portrait ? 110 : 142,
          fontWeight: 900, letterSpacing: -4.5,
          lineHeight: .98,
          textShadow: '0 4px 30px #090909a0',
        }}>
          <div>{beat.line1}</div>
          <div style={{color: '#ffb858'}}>{beat.line2}</div>
        </div>
        <div style={{
          marginTop: 32, fontSize: portrait ? 27 : 35,
          fontFamily: 'Georgia, serif', fontStyle: 'italic',
          maxWidth: portrait ? width * .82 : width * .5,
        }}>{beat.detail}</div>
      </div>

      {/* Esta figura se monta UNA SOLA VEZ y permanece visible durante 240 frames */}
      <div style={{
        position: 'absolute',
        zIndex: 12,
        right: portrait ? -width * .045 : width * .02,
        bottom: portrait ? height * .048 : height * .005,
        width: portrait ? width * .84 : width * .47,
        height: portrait ? height * .75 : height * .96,
        pointerEvents: 'none',
      }}>
        <TigreAnimado/>
      </div>

      {/* Barra inferior de prueba, por encima del ambiente pero debajo del tigre */}
      <div style={{
        position: 'absolute', left: portrait ? 78 : 130, right: portrait ? 78 : 130,
        top: portrait ? 98 : 72, zIndex: 20,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        fontFamily: '"Courier New", monospace',
        fontSize: portrait ? 19 : 21,
        color: '#f4e0c4', letterSpacing: 1.7,
      }}>
        <span>PRUEBA 01 / REINICIO</span>
        <span>8 SEGUNDOS</span>
      </div>
      <div style={{
        position: 'absolute', top: portrait ? 148 : 122,
        left: portrait ? 78 : 130, right: portrait ? 78 : 130,
        height: 3, backgroundColor: '#b99c7358', zIndex: 20,
      }}>
        <div style={{height: '100%', width: progress + '%', backgroundColor: '#ffb858'}}/>
      </div>
      <div style={{
        position: 'absolute',
        left: portrait ? 78 : 130,
        bottom: portrait ? 58 : 54,
        fontSize: portrait ? 18 : 19,
        color: '#e7c8a1', zIndex: 25,
        letterSpacing: 1.6, fontFamily: '"Courier New", monospace',
      }}>ILUSTRACIÓN FICTICIA DEL APODO · NO ES UN RETRATO DE LOZADA</div>
    </AbsoluteFill>
  );
};
