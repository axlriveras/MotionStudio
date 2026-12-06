import type {FC} from 'react';
import type {Caption} from '@remotion/captions';
import {useCurrentFrame,useVideoConfig} from 'remotion';
import data from './opening-captions.json';

const cues:Caption[]=data;

/** Una narración continua, con límites de frase tomados del ASR.
 * La preposición omitida no tiene una marca individual inventada.
 * El texto es editorial y debe revisarse escuchando el MP3 aprobado.
 */
export const OpeningCaptions:FC=()=>{
  const frame=useCurrentFrame(),{fps}=useVideoConfig();
  const ms=frame*1000/fps;
  const cue=cues.find(c=>ms>=c.startMs&&ms<c.endMs);
  if(!cue)return null;
  return <div style={{position:'absolute',left:45,right:45,top:1110,height:92,display:'flex',alignItems:'center',justifyContent:'center',pointerEvents:'none'}}>
    <div style={{maxWidth:630,padding:'8px 20px',background:'rgba(12,14,14,.94)',color:'#F7F0E1',borderBottom:'3px solid #BD9B65',fontFamily:'Arial, sans-serif',fontSize:30,fontWeight:600,lineHeight:1.12,textAlign:'center',whiteSpace:'pre-line'}}>
      {cue.text}
    </div>
  </div>;
};
