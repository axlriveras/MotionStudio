import type {FC} from 'react';
import {AbsoluteFill,useCurrentFrame,useVideoConfig} from 'remotion';
import {nepTheme as P} from './theme';
import {beatAt,cameraAt,progress,reveal,previewCamera,previewBeats,PREVIEW_SECONDS} from './motion';
import {ResearchBoard,Paper,BoardText,Mono,Rule,Tape,Pin,Thread,Underline,DocumentCard,TimelineCard,EditorialOverlay,EditorialCaption,ClosingSignature} from './ResearchBoard';

/** Opt-in visual reference: not a published story; owner-supplied logo, no third-party assets or paid audio. */
export const ResearchBoardPreview: FC = () => {
  const frame=useCurrentFrame(),{fps}=useVideoConfig(),time=frame/fps;
  const caption=beatAt(time,previewBeats);
  const final=progress(time,12.55,13.35);
  const c=progress(time,10,11.1);
  return <AbsoluteFill style={{backgroundColor:P.ink}}>
    <ResearchBoard camera={cameraAt(time,previewCamera)} overlay={
      <EditorialOverlay label="NAYARIT EN PUNTO  /  PRUEBA VISUAL" series="DISEÑO EDITORIAL EN MOVIMIENTO" range="01—05" completion={time/PREVIEW_SECONDS} logoOpacity={1-final}>
        {caption&&<EditorialCaption {...caption.beat} opacity={caption.opacity}/>}
        <ClosingSignature label="NUESTRA FORMA DE INFORMAR" lines={['Las piezas','se conectan.']} progress={final}/>
      </EditorialOverlay>}>
      <Mono x={120} y={65} fontSize={18} fill="#a0a9a4">ARCHIVO EDITORIAL  /  001</Mono>
      <Rule x1={120} y1={76} x2={930} y2={76} stroke="#8f9994" opacity=".45"/>
      <Paper x={125} y={105} width={800} height={418} angle={-2.5} {...reveal(time,-.2,.65)}>
        <rect width={800} height={50} fill={P.ink}/>
        <Mono x={25} y={32} fontSize={17} fill={P.cream}>MÉTODO  /  INVESTIGACIÓN VISUAL</Mono>
        <Mono x={657} y={32} fontSize={16} fill={P.cream}>NEP / 01</Mono>
        <BoardText x={42} y={151} fontSize={83} fontWeight={800}>Una noticia.</BoardText>
        <BoardText x={42} y={242} fontSize={77} fontWeight={800}>Muchas piezas.</BoardText>
        <Underline path="M43 261 Q290 251 597 268" progress={progress(time,1.05,1.75)}/>
        <BoardText x={44} y={320} fontSize={28} fill="#565d58" fontWeight={500}>Lo que sabemos. Lo que falta.</BoardText>
        <Rule x1={42} y1={355} x2={758} y2={355} stroke="#9d9d8f"/>
        <Mono x={42} y={389} fontSize={19} fill="#555d58">01 HECHOS     02 CONTEXTO     03 CONEXIONES</Mono>
        <Tape x={350} y={-15} angle={-5}/>
      </Paper>
      <DocumentCard x={110} y={565} width={410} height={405} angle={-4} {...reveal(time,2.6,3.3)}
        label="FICHA 01 / HECHOS" title="La evidencia" subtitle="Antes de afirmar, verificar."
        source="DOCUMENTO DE MUESTRA" excerpt={['Consultar el documento original','Fuente y fecha comprobables','Separar hechos de opiniones','Contrastar lo que falta']}
        highlightIndex={1} highlightProgress={progress(time,3.8,4.5)} status="COMPROBAR" editorialLogo/>
      <TimelineCard x={560} y={557} width={387} height={405} angle={4} {...reveal(time,5.8,6.6)}
        label="FICHA 02 / CONTEXTO" titleLines={['¿Qué pasó','antes?']}
        events={[{date:'01 / ANTECEDENTE',title:'Antes'},{date:'02 / HECHO',title:'Ahora'},{date:'03 / CONSECUENCIA',title:'Después'}]} progress={progress(time,7,7.8)}/>
      <Thread path="M514 523 C489 552 466 568 451 596" progress={progress(time,3.1,3.8)}/>
      <Thread path="M777 518 C804 540 801 555 804 582" progress={progress(time,6.2,7)}/>
      <Thread path="M305 959 C330 1004 372 1029 436 1041" progress={progress(time,9,9.75)}/>
      <Thread path="M757 968 C731 1005 675 1033 617 1041" progress={progress(time,9.2,9.95)}/>
      <Paper x={192} y={1052} width={664} height={416} angle={-2} {...reveal(time,8.65,9.5)}>
        <Mono x={25} y={32} fontSize={17} fill={P.red} fontWeight={700}>FICHA 03 / CONEXIONES</Mono>
        <Rule x1={25} y1={49} x2={638} y2={49} stroke="#8d9187"/>
        <BoardText x={26} y={105} fontSize={40} fontWeight={800}>Las piezas se conectan.</BoardText>
        <BoardText x={26} y={140} fontSize={25} fill="#62665f" fontWeight={500}>Explicar no es suponer.</BoardText>
        <rect x={24} y={166} width={615} height={174} rx={1} fill="#e1ddcf"/>
        <rect x={47} y={196} width={176} height={55} rx={1} fill={P.ink}/>
        <BoardText x={135} y={230} fontSize={20} fill={P.cream} fontWeight={700} textAnchor="middle">HECHOS</BoardText>
        <rect x={438} y={196} width={176} height={55} rx={1} fill={P.ink}/>
        <BoardText x={526} y={230} fontSize={19} fill={P.cream} fontWeight={700} textAnchor="middle">CONTEXTO</BoardText>
        <rect x={244} y={272} width={172} height={49} rx={1} fill={P.red}/>
        <BoardText x={330} y={304} fontSize={18} fill={P.cream} fontWeight={800} textAnchor="middle">EXPLICACIÓN</BoardText>
        <Thread path="M135 252 L135 295 L244 295" progress={c}/>
        <Thread path="M526 252 L526 295 L416 295" progress={c}/>
        <Mono x={26} y={384} fontSize={16} fill="#585f55">RELACIONES SUSTENTADAS EN FUENTES</Mono>
        <Pin x={332} y={4}/>
      </Paper>
      {progress(time,2.6,3.3)>.4&&<Pin x={451} y={596}/>}
      {progress(time,5.8,6.6)>.4&&<Pin x={804} y={582}/>}
      {progress(time,8.65,9.5)>.6&&<><Pin x={436} y={1041}/><Pin x={617} y={1041}/></>}
    </ResearchBoard>
  </AbsoluteFill>;
};
