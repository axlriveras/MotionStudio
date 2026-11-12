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
 * El Tigre de Álica — edición editorial, inspirada en la gramática visual de
 * ensayos documentales: papel, diagramas, fechas, subtítulos y tipografía.
 *
 * El material de referencia no se inserta en esta composición.
 * Las figuras y la tipografía son construidas aquí para este documental.
 */
export type TigreEditorialProps = {
  readonly portraitSrc: string;
  readonly musicSrc: string;
  readonly narrationSrc: string;
  readonly accentColor: string;
  readonly showPortrait: boolean;
};

const INK = '#171717';
const DEEP = '#111111';
const PAPER = '#eeeae1';
const MUTED = '#a8a49a';
const RED = '#dd4739';
const MONO = '"Courier New", Courier, monospace';
const SERIF = 'Georgia, "Times New Roman", serif';
const UI = 'Arial, Helvetica, sans-serif';
const LIMIT = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const EASE = Easing.bezier(0.16, 1, 0.3, 1);
const dot = 'radial-gradient(#dddddd10 0.7px, transparent 0.8px)';

const useScale = () => {
  const {width, height, fps} = useVideoConfig();
  const portrait = height > width;
  return {
    width, height, fps, portrait,
    pad: portrait ? 78 : 148,
    eyebrow: portrait ? 20 : 19,
    headline: portrait ? 113 : 153,
    body: portrait ? 39 : 47,
  };
};

const progress = (frame: number, fps: number, delay = 0, span = 0.65) =>
  interpolate(frame, [delay * fps, (delay + span) * fps], [0, 1], {
    ...LIMIT,
    easing: EASE,
  });

const Paper: FC<{children: ReactNode; style?: React.CSSProperties; dark?: boolean}> = ({
  children, style, dark,
}) => (
  <div style={{
    color: dark ? PAPER : '#272420',
    background: dark
      ? 'linear-gradient(135deg,#33302a,#24221e)'
      : 'linear-gradient(127deg,#f3eee1,#dcd3c5)',
    boxShadow: '6px 13px 0px #08080850, 0 24px 58px #0000006a',
    border: '1px solid #f1e5d52e',
    ...style,
  }}>
    {children}
  </div>
);

const Surface: FC<{light?: boolean; children: ReactNode}> = ({light, children}) => (
  <AbsoluteFill style={{
    overflow: 'hidden',
    background: light ? '#e7e1d6' : INK,
    color: light ? '#272421' : PAPER,
    backgroundImage: light
      ? 'radial-gradient(#342c2412 0.8px, transparent 1px)'
      : dot,
    backgroundSize: '7px 7px',
  }}>
    <AbsoluteFill style={{
      pointerEvents: 'none',
      background: light
        ? 'radial-gradient(ellipse at 45% 22%,#ffffff54,transparent 75%)'
        : 'radial-gradient(ellipse at 46% 12%,#42403930,transparent 75%)',
      boxShadow: light ? 'inset 0px 0px 150px #827d6a26' : 'inset 0px 0px 150px #00000068',
    }}/>
    {children}
  </AbsoluteFill>
);

const Enter: FC<{
  children: ReactNode;
  at?: number;
  x?: number;
  y?: number;
  style?: React.CSSProperties;
}> = ({children, at = 0, x = 0, y = 42, style}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const p = progress(frame, fps, at, 0.7);
  return (
    <div style={{
      opacity: p,
      translate: ((1-p) * x) + 'px ' + ((1-p) * y) + 'px',
      ...style,
    }}>{children}</div>
  );
};

const Line: FC<{at?: number; width?: number|string; red?: string}> = ({
  at = 0, width = '100%', red = RED,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (
    <div style={{
      height: 2, width, transformOrigin: 'left',
      scale: progress(frame, fps, at, 0.75) + ' 1',
      background: red,
    }}/>
  );
};

const Cap: FC<{children: ReactNode; red?: string; ink?: boolean; size?: number}> = ({
  children, red, ink, size,
}) => {
  const {eyebrow} = useScale();
  return (
    <div style={{
      color: red || (ink ? '#5f554d' : MUTED),
      fontFamily: MONO, fontSize: size || eyebrow,
      letterSpacing: 2.1, lineHeight: 1.42,
      fontWeight: 700, textTransform: 'uppercase',
    }}>{children}</div>
  );
};

const Headline: FC<{
  children: ReactNode;
  at?: number;
  size?: number;
  color?: string;
  italic?: boolean;
  style?: React.CSSProperties;
}> = ({children, at = 0, size, color, italic, style}) => {
  const {headline} = useScale();
  return (
    <Enter at={at} y={64} style={{
      fontFamily: SERIF, fontSize: size || headline, lineHeight: 0.99,
      letterSpacing: -3.5, color: color || PAPER,
      fontStyle: italic ? 'italic' : 'normal', ...style,
    }}>{children}</Enter>
  );
};

const Scene: FC<{children: ReactNode; length: number; light?: boolean}> = ({
  children, length, light,
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const opacity = interpolate(
    frame, [0, 0.55*fps, length - 0.56*fps, length],
    [0, 1, 1, 0], LIMIT,
  );
  return (
    <AbsoluteFill style={{opacity}}>
      <Surface light={light}>{children}</Surface>
    </AbsoluteFill>
  );
};

const Caption: FC<{
  parts: readonly [string, string, string?];
  at?: number;
  light?: boolean;
  red: string;
}> = ({parts, at = 0.5, light, red}) => {
  const frame = useCurrentFrame();
  const {width, height, fps, portrait, pad} = useScale();
  const p = progress(frame, fps, at, 0.6);
  return (
    <div style={{
      position: 'absolute',
      left: pad, right: pad,
      bottom: portrait ? height*0.146 : height*0.151,
      maxWidth: portrait ? width*0.84 : width*0.73,
      fontFamily: SERIF,
      fontSize: portrait ? 41 : 47,
      lineHeight: 1.32,
      color: light ? '#272421' : PAPER,
      opacity: p,
      translate: '0px ' + (18*(1-p)) + 'px',
      textShadow: light ? 'none' : '0 2px 15px #00000090',
    }}>
      {parts[0]}
      <span style={{borderBottom: '2px solid '+red, color: light ? '#b44236' : '#ff968b'}}>
        {parts[1]}
      </span>
      {parts[2] || ''}
    </div>
  );
};

const FrameLines: FC<{red: string}> = ({red}) => {
  const frame = useCurrentFrame();
  const {width, height, fps, portrait, pad} = useScale();
  const percent = interpolate(frame, [0, 80*fps], [0, 100], LIMIT);
  return (
    <AbsoluteFill style={{pointerEvents:'none',fontFamily:MONO}}>
      <div style={{
        position:'absolute', left:pad, right:pad,
        top: portrait ? 78 : 48, display:'flex', justifyContent:'space-between',
        color:'#dfd8cb', fontSize:portrait?17:16, letterSpacing:1.6,
      }}>
        <span>EXPEDIENTE 01</span>
        <span>MANUEL LOZADA · 1828—1873</span>
      </div>
      <div style={{
        position:'absolute', top:portrait?123:90, left:pad, right:pad,
        height:2, background:'#b9b6ac40',
      }}>
        <div style={{width:percent+'%',height:'100%',background:red}}/>
      </div>
      <div style={{
        position:'absolute', left:pad, bottom:portrait?80:50,
        color:'#beb8aa', fontSize:portrait?15:16,
      }}>HISTORIA DE NAYARIT / SIGLO XIX</div>
      <div style={{
        position:'absolute', right:pad, bottom:portrait?80:50,
        color:'#beb8aa', fontSize:portrait?15:16,
      }}>{String(Math.floor(frame/fps)).padStart(2,'0')} : 80</div>
    </AbsoluteFill>
  );
};

/** Opening: the typography itself is the visual event. */
const Open: FC<{red:string}> = ({red}) => {
  const {width,height,portrait,pad,fps} = useScale();
  const frame = useCurrentFrame();
  return (
    <Scene length={9*fps}>
      <div style={{position:'absolute', left:pad,top:portrait?height*.22:height*.24,right:pad}}>
        <Enter at={0.1} y={17}><Cap red={red}>UNA HISTORIA EN DISPUTA</Cap></Enter>
        <div style={{height:portrait?42:25}}/>
        <Headline at={0.32}>No fue solo</Headline>
        <Headline at={0.83} color={red} italic>una leyenda.</Headline>
        <div style={{marginTop:portrait?48:28,width:portrait?width*.60:width*.42}}>
          <Line at={1.2} red={red}/>
        </div>
        <Enter at={2.3} style={{marginTop:33}}>
          <Cap>EL TIGRE DE ÁLICA / MANUEL LOZADA</Cap>
        </Enter>
        <Enter at={3.2} style={{
          fontFamily:SERIF,fontStyle:'italic',fontSize:portrait?32:37,
          marginTop:45,color:'#ddd6c9',
        }}>¿Quién fue realmente?</Enter>
      </div>
      <div style={{
        position:'absolute',right:pad,bottom:portrait?height*.28:height*.27,
        opacity: progress(frame,fps,1.5,1)*0.5,
        fontFamily:MONO,fontSize:portrait?110:150,color:red,
        rotate:'-14deg',
      }}>01</div>
      <Caption red={red} at={3.5} parts={['Una figura que todavía divide ', 'la memoria.', '']}/>
    </Scene>
  );
};

/** Uses a catalogued historical portrait, not a generated likeness. */
const PortraitScene: FC<TigreEditorialProps> = (props) => {
  const {width,height,portrait,pad,fps} = useScale();
  const frame = useCurrentFrame();
  const p = progress(frame,fps,0.3,1.1);
  const pw = portrait ? width*0.76 : width*.36;
  const ph = portrait ? height*.43 : height*.74;
  return (
    <Scene length={13*fps}>
      <div style={{position:'absolute',left:pad,top:portrait?height*.18:height*.18,zIndex:4}}>
        <Enter at={0}><Cap red={props.accentColor}>FICHA / 001</Cap></Enter>
        <div style={{height:19}}/>
        <Headline at={0.3} size={portrait?100:123}>MANUEL</Headline>
        <Headline at={0.65} size={portrait?106:127}>LOZADA<span style={{color:props.accentColor}}>.</span></Headline>
        <Enter at={1.6} style={{marginTop:22}}>
          <Cap>CAUDILLO DEL OCCIDENTE MEXICANO</Cap>
        </Enter>
      </div>
      <div style={{
        position:'absolute',width:pw,height:ph,
        left:portrait?width*.13:width*.57,top:portrait?height*.36:height*.15,
        rotate:portrait?'-3deg':'2deg',
        opacity:p, translate:'0px '+((1-p)*65)+'px',
        zIndex:2,
      }}>
        <Paper style={{height:'100%',padding:portrait?18:14}}>
          <div style={{height:'87%',width:'100%',overflow:'hidden',position:'relative',background:'#4b453e'}}>
            {props.showPortrait&&props.portraitSrc ? (
              <CanvasImage
                src={staticFile(props.portraitSrc)}
                style={{
                  width:'100%',height:'100%',objectFit:'cover',
                  filter:'grayscale(1) contrast(1.16) sepia(.19)',
                  scale:interpolate(frame,[0,13*fps],[1.14,1.02],LIMIT),
                }}/>
            ) : (
              <div style={{
                display:'flex',alignItems:'center',justifyContent:'center',
                height:'100%',color:'#dec4a7',fontSize:155,fontFamily:SERIF,
              }}>ML</div>
            )}
          </div>
          <div style={{
            color:'#2a251e',fontFamily:MONO,fontSize:portrait?19:17,
            textAlign:'center',marginTop:16,letterSpacing:1,
          }}>RETRATO HISTÓRICO / LIBRARY OF CONGRESS</div>
        </Paper>
      </div>
      <div style={{
        position:'absolute',left:pad,top:portrait?height*.74:height*.58,
        zIndex:3,maxWidth:portrait?width*.82:width*.49,
      }}>
        <Enter at={2.7}>
          <div style={{
            background:props.accentColor,color:'#fff',
            padding:'14px 20px',fontFamily:MONO,
            fontSize:portrait?22:23,display:'inline-block',rotate:'-2deg',
          }}>APODO: «EL TIGRE DE ÁLICA»</div>
        </Enter>
      </div>
      <Caption red={props.accentColor} at={4.3} parts={['Detrás del apodo había ', 'un líder regional.', '']}/>
    </Scene>
  );
};

const LandScene: FC<{red:string}> = ({red}) => {
  const {width,height,portrait,pad,fps} = useScale();
  const frame = useCurrentFrame();
  return (
    <Scene length={12*fps}>
      <div style={{position:'absolute',left:pad,top:portrait?height*.19:height*.2,zIndex:3}}>
        <Enter at={0}><Cap>EL ORIGEN DEL CONFLICTO</Cap></Enter>
        <div style={{height:25}}/>
        <Headline at={0.2}>La tierra.</Headline>
        <Headline at={0.65} italic color={red}>El poder.</Headline>
      </div>
      <div style={{
        position:'absolute',left:portrait?pad:width*.52,
        top:portrait?height*.39:height*.23,
        width:portrait?width-2*pad:width*.37,
        height:portrait?height*.33:height*.54,
        border:'1px solid #aaaaaa55',background:'#292727',
        overflow:'hidden',
      }}>
        <svg viewBox="0 0 600 490" style={{width:'100%',height:'100%'}}>
          {Array.from({length:8},(_,i)=> (
            <line key={'h'+i} x1="0" y1={i*70} x2="600" y2={i*70} stroke="#726c6266" strokeWidth="1"/>
          ))}
          {Array.from({length:10},(_,i)=> (
            <line key={'v'+i} x1={i*68} y1="0" x2={i*68} y2="490" stroke="#726c6266" strokeWidth="1"/>
          ))}
          <path d="M40 70L218 45L271 150L418 132L520 217L492 426L243 414L62 304Z"
            fill="#e1dbc60f" stroke="#c7c1ac" strokeWidth="3" strokeDasharray="12 11"/>
          <path d="M218 45L243 414 M62 304L418 132 M271 150L492 426" stroke="#c7c1ac88" strokeWidth="3"/>
          <path d="M40 70L218 45L271 150L418 132L520 217L492 426L243 414L62 304Z"
            fill="none" stroke={red} strokeWidth="8"
            strokeDasharray="2000"
            strokeDashoffset={interpolate(frame,[1*fps,7*fps],[2000,0],LIMIT)}/>
          <circle cx="243" cy="414" r={interpolate(frame,[1.2*fps,5*fps],[3,17],LIMIT)} fill={red}/>
        </svg>
        <div style={{
          position:'absolute',bottom:14,right:15,
          fontFamily:MONO,fontSize:portrait?15:12,color:'#ddd7c7',
          letterSpacing:1,
        }}>DIAGRAMA CONCEPTUAL · NO ES UN MAPA</div>
      </div>
      <div style={{
        position:'absolute',top:portrait?height*.76:height*.62,left:pad,
        color:PAPER,fontFamily:MONO,
      }}>
        <Enter at={2.2} style={{fontSize:portrait?23:25}}>
          COMUNIDADES → TIERRAS EN DISPUTA
        </Enter>
        <Enter at={2.8} style={{marginTop:17,fontSize:portrait?21:22,color:'#a7a196'}}>
          RECLAMOS DE AUTONOMÍA Y PROPIEDAD
        </Enter>
      </div>
      <Caption red={red} at={4.2} parts={['La lucha también fue por ', 'los bienes colectivos.', '']}/>
    </Scene>
  );
};

const OrganizeScene: FC<{red:string}> = ({red}) => {
  const {width,height,portrait,pad,fps} = useScale();
  const frame = useCurrentFrame();
  const cards = [
    ['1858','MOVIMIENTO','PUEBLOS UNIDOS'],
    ['1860s','ORGANIZACIÓN','LIDERAZGOS REGIONALES'],
    ['1873','PROCLAMA','PLAN LIBERTADOR'],
  ];
  return (
    <Scene length={11*fps}>
      <div style={{position:'absolute',left:pad,top:portrait?height*.19:height*.2,right:pad}}>
        <Enter><Cap>EXPEDIENTE / 02 · ORGANIZACIÓN</Cap></Enter>
        <div style={{height:18}}/>
        <Headline at={.3} size={portrait?93:142}>Pueblos</Headline>
        <Headline at={.64} color={red} size={portrait?102:149}>Unidos.</Headline>
      </div>
      <div style={{
        position:'absolute',
        left:pad,right:pad,
        top:portrait?height*.42:height*.54,
        display:'flex',flexDirection:portrait?'column':'row',
        gap:portrait?23:28,
      }}>
        {cards.map(([year,label,detail],i)=>{
          const p=progress(frame,fps,1.2+i*.48,.62);
          return (
            <Paper key={year} style={{
              flex:1,padding:portrait?'24px 28px':'24px 28px',
              borderLeft:'6px solid '+red,opacity:p,
              translate:'0px '+((1-p)*45)+'px',
              minHeight:portrait?145:180,
            }}>
              <div style={{fontFamily:SERIF,fontSize:portrait?67:69,lineHeight:.96}}>
                {year}
              </div>
              <div style={{fontFamily:MONO,fontSize:portrait?19:18,marginTop:14,fontWeight:'bold'}}>
                {label}
              </div>
              <div style={{fontFamily:MONO,fontSize:portrait?16:16,marginTop:7,color:'#645b52'}}>
                {detail}
              </div>
            </Paper>
          );
        })}
      </div>
      <Caption red={red} at={4.25} parts={['Fue un movimiento de ', 'diversos pueblos y líderes.', '']}/>
    </Scene>
  );
};

const PoliticsScene: FC<{red:string}> = ({red}) => {
  const {width,height,portrait,pad,fps} = useScale();
  const frame = useCurrentFrame();
  const tags = [
    {id:'01',heading:'CONSERVADORES',sub:'GUERRA DE REFORMA',at:1.2},
    {id:'02',heading:'SEGUNDO IMPERIO',sub:'MAXIMILIANO',at:2.2},
  ];
  return (
    <Scene length={11*fps}>
      <div style={{position:'absolute',left:pad,top:portrait?height*.18:height*.22}}>
        <Enter><Cap red={red}>NINGUNA HISTORIA ES LINEAL</Cap></Enter>
        <div style={{height:22}}/>
        <Headline at={.27} size={portrait?91:130}>Alianzas</Headline>
        <Headline at={.63} size={portrait?94:132} italic color={red}>incómodas.</Headline>
      </div>
      <div style={{
        position:'absolute',left:pad,right:pad,top:portrait?height*.41:height*.60,
        display:'flex',flexDirection:portrait?'column':'row',gap:portrait?30:31,
      }}>
        {tags.map(tag=>{
          const p=progress(frame,fps,tag.at,.65);
          return (
            <Paper key={tag.id} dark style={{
              padding:portrait?'26px 30px':'30px 35px',flex:1,minHeight:portrait?165:165,
              borderTop:'4px solid '+red,opacity:p,
              translate:((1-p)*52)+'px 0px',
            }}>
              <div style={{display:'flex',justifyContent:'space-between'}}>
                <Cap red={red} size={18}>{tag.id} / ARCHIVO</Cap>
                <Cap size={17}>SIGLO XIX</Cap>
              </div>
              <div style={{
                fontFamily:SERIF,fontSize:portrait?49:50,marginTop:15,
                letterSpacing:-1.2,
              }}>{tag.heading}</div>
              <Cap size={16}>{tag.sub}</Cap>
            </Paper>
          );
        })}
      </div>
      <Enter at={4.2} style={{
        position:'absolute',left:pad,top:portrait?height*.72:height*.82,
        fontFamily:MONO,fontSize:portrait?18:20,color:'#d9cfbb',
        rotate:'-1deg',
      }}>
        <span style={{color:red}}>● </span> UNA FIGURA CON CONTRADICCIONES POLÍTICAS
      </Enter>
      <Caption red={red} at={5} parts={['También se vinculó con ', 'los conservadores y el Imperio.', '']}/>
    </Scene>
  );
};

const PlanScene: FC<{red:string}> = ({red}) => {
  const {width,height,portrait,pad,fps} = useScale();
  const frame = useCurrentFrame();
  const reveal=progress(frame,fps,.6,1.2);
  return (
    <Scene length={12*fps}>
      <div style={{position:'absolute',left:pad,top:portrait?height*.17:height*.23,zIndex:3}}>
        <Enter><Cap red={red}>DOCUMENTO / 17 ENERO 1873</Cap></Enter>
        <div style={{height:22}}/>
        <Headline at={.25} size={portrait?110:142}>El Plan</Headline>
        <Headline at={.57} size={portrait?97:137} italic color={red}>Libertador.</Headline>
      </div>
      <Paper style={{
        position:'absolute',left:portrait?width*.12:width*.55,
        width:portrait?width*.76:width*.34,
        height:portrait?height*.43:height*.76,
        top:portrait?height*.39:height*.12,
        rotate:portrait?'2.5deg':'3deg',
        scale:.92+.08*reveal,
        opacity:reveal,
        padding:portrait?'38px 42px':'43px 40px',
        overflow:'hidden',
      }}>
        <div style={{border:'2px solid #b7ac9d',height:'100%',padding:portrait?'38px 27px':'48px 28px',textAlign:'center'}}>
          <div style={{fontFamily:MONO,fontSize:18,letterSpacing:2}}>SIERRA DE ÁLICA · 1873</div>
          <div style={{marginTop:44,marginBottom:25,height:2,background:'#867867'}}/>
          <div style={{fontFamily:SERIF,fontSize:portrait?52:55,lineHeight:1.08,fontWeight:'bold'}}>
            PLAN LIBERTADOR
          </div>
          <div style={{fontFamily:SERIF,fontSize:portrait?27:30,lineHeight:1.22,marginTop:20}}>
            DE LOS PUEBLOS UNIDOS DEL NAYARIT
          </div>
          <div style={{fontFamily:SERIF,fontSize:portrait?28:32,marginTop:66}}>
            17 DE ENERO DE 1873
          </div>
          <div style={{marginTop:55,height:1,background:'#928677'}}/>
          <div style={{fontFamily:MONO,fontSize:portrait?19:17,marginTop:33,color:'#6a594e'}}>
            RECREACIÓN TIPOGRÁFICA · NO ES UN FACSIMILAR
          </div>
        </div>
      </Paper>
      <div style={{position:'absolute',top:portrait?height*.78:height*.67,left:pad}}>
        <Enter at={2.5}><Cap>ÚLTIMA CAMPAÑA DEL MOVIMIENTO</Cap></Enter>
      </div>
      <Caption red={red} at={4.5} parts={['En 1873 proclamaron ', 'un nuevo levantamiento.', '']}/>
    </Scene>
  );
};

const EndOfCampaign: FC<{red:string}> = ({red}) => {
  const {width,height,portrait,pad,fps} = useScale();
  const frame = useCurrentFrame();
  const p=progress(frame,fps,1.7,3.8);
  return (
    <Scene length={12*fps}>
      <div style={{position:'absolute',left:pad,top:portrait?height*.16:height*.20}}>
        <Enter><Cap red={red}>1873 / DEL AVANCE A LA DERROTA</Cap></Enter>
        <div style={{height:27}}/>
        <Headline at={.2} size={portrait?100:145}>El final</Headline>
        <Headline at={.5} size={portrait?105:148} italic color={red}>del Tigre.</Headline>
      </div>
      <div style={{
        position:'absolute',left:pad,right:pad,
        top:portrait?height*.40:height*.54,
      }}>
        <div style={{position:'relative',display:'flex',justifyContent:'space-between',alignItems:'center',gap:24}}>
          <div style={{position:'absolute',top:'50%',left:'7%',right:'7%',height:3,background:'#ded7c54f'}}/>
          <div style={{position:'absolute',top:'50%',left:'7%',width:(p*86)+'%',height:3,background:red}}/>
          {[
            ['28','ENE','LA MOJONERA','DERROTA MILITAR'],
            ['19','JUL','LOMAS DE LOS METALES','FUSILAMIENTO'],
          ].map(([day,month,place,detail],i)=>{
            const show=progress(frame,fps,.65+i*2.3,.65);
            return (
              <Paper key={day} style={{
                position:'relative',zIndex:1,flex:1,maxWidth:portrait?'48%':'42%',
                padding:portrait?'24px':'29px',
                opacity:show,translate:'0px '+((1-show)*30)+'px',
                borderBottom:'7px solid '+red,
              }}>
                <div style={{fontFamily:SERIF,fontSize:portrait?112:124,lineHeight:1}}>{day}</div>
                <div style={{fontFamily:MONO,fontSize:22,letterSpacing:2,marginBottom:29}}>{month} / 1873</div>
                <div style={{fontFamily:MONO,fontWeight:'bold',fontSize:portrait?24:24,minHeight:42}}>{place}</div>
                <div style={{fontFamily:MONO,fontSize:portrait?18:19,color:'#6d5e51',marginTop:14}}>{detail}</div>
              </Paper>
            );
          })}
        </div>
        <Enter at={5.5} style={{
          textAlign:'center',marginTop:45,fontFamily:MONO,
          fontSize:portrait?19:23,color:'#b2ada0',
        }}>SECUENCIA CRONOLÓGICA · NO REPRESENTA UNA RUTA REAL</Enter>
      </div>
      <Caption red={red} at={6.2} parts={['Fue fusilado el ', '19 de julio de 1873.', '']}/>
    </Scene>
  );
};

const Closing: FC<{red:string}> = ({red}) => {
  const {width,height,portrait,pad,fps} = useScale();
  const frame = useCurrentFrame();
  const scale=progress(frame,fps,2.9,.8);
  return (
    <Scene length={7*fps} light>
      <div style={{position:'absolute',left:pad,top:portrait?height*.22:height*.25,right:pad}}>
        <Enter at={.1}><Cap ink>LA HISTORIA NO ES UN VEREDICTO</Cap></Enter>
        <div style={{height:portrait?45:32}}/>
        <Headline at={.3} color="#22201d" size={portrait?114:163}>¿Héroe?</Headline>
        <Headline at={.85} color="#22201d" size={portrait?114:163}>¿Villano?</Headline>
        <div style={{marginTop:32,width:portrait?width*.54:width*.36}}>
          <Line at={1.4} red={red}/>
        </div>
        <Enter at={2.1} style={{
          marginTop:37,fontFamily:SERIF,fontSize:portrait?36:44,
          color:'#514a42',fontStyle:'italic',
        }}>Una historia más compleja.</Enter>
      </div>
      <div style={{
        position:'absolute',top:portrait?height*.63:height*.56,left:pad,
        opacity:scale,rotate:'-3deg',
      }}>
        <div style={{
          border:'3px solid '+red,color:red,padding:'19px 27px',
          fontFamily:MONO,fontWeight:800,
          fontSize:portrait?32:35,letterSpacing:2,
          scale:.90+.1*scale,
        }}>MANUEL LOZADA / 1828–1873</div>
      </div>
      <Caption red={red} light at={3.4} parts={['Su legado todavía está ', 'en discusión.', '']}/>
      <div style={{
        position:'absolute',bottom:portrait?height*.109:height*.116,
        left:pad,fontFamily:MONO,color:'#645e55',fontSize:portrait?16:16,
      }}>FUENTES: UNAM · LIBRARY OF CONGRESS · SEDENA</div>
    </Scene>
  );
};

export const TigreDeAlicaEditorial: FC<TigreEditorialProps> = (props) => {
  const {fps} = useVideoConfig();
  const red=props.accentColor || RED;
  return (
    <AbsoluteFill style={{backgroundColor:DEEP}}>
      <Sequence name="01 · Apertura: la leyenda" from={0} durationInFrames={9*fps} premountFor={fps}>
        <Open red={red}/>
      </Sequence>
      <Sequence name="02 · Retrato de Manuel Lozada" from={8*fps} durationInFrames={13*fps} premountFor={fps}>
        <PortraitScene {...props}/>
      </Sequence>
      <Sequence name="03 · La tierra en disputa" from={20*fps} durationInFrames={12*fps} premountFor={fps}>
        <LandScene red={red}/>
      </Sequence>
      <Sequence name="04 · Los Pueblos Unidos" from={31*fps} durationInFrames={11*fps} premountFor={fps}>
        <OrganizeScene red={red}/>
      </Sequence>
      <Sequence name="05 · Alianzas incómodas" from={41*fps} durationInFrames={11*fps} premountFor={fps}>
        <PoliticsScene red={red}/>
      </Sequence>
      <Sequence name="06 · Plan Libertador" from={51*fps} durationInFrames={12*fps} premountFor={fps}>
        <PlanScene red={red}/>
      </Sequence>
      <Sequence name="07 · La Mojonera y fusilamiento" from={62*fps} durationInFrames={12*fps} premountFor={fps}>
        <EndOfCampaign red={red}/>
      </Sequence>
      <Sequence name="08 · La historia en debate" from={73*fps} durationInFrames={7*fps} premountFor={fps}>
        <Closing red={red}/>
      </Sequence>
      <FrameLines red={red}/>
      {props.musicSrc.trim() && (
        <Audio src={staticFile(props.musicSrc)} premountFor={fps} volume={0.2}/>
      )}
      {props.narrationSrc.trim() && (
        <Audio src={staticFile(props.narrationSrc)} premountFor={fps} volume={1}/>
      )}
    </AbsoluteFill>
  );
};
