// Analytical 3D extrusion of the original logo alpha. No recreated typography.
export const macroVertex = `
varying vec2 vUv;
void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}
`;

export const macroFragment = `
precision highp float;
uniform vec2 uResolution;
uniform float uTime;
uniform sampler2D uDistance;
uniform vec3 uEye,uForward,uRight,uUp;
varying vec2 vUv;

float sd2(vec2 p){
 vec2 q=vec2(p.x*200.+768.,465.-p.y*200.)/vec2(1536.,930.);
 if(min(q.x,q.y)<0.||max(q.x,q.y)>1.)return max(.025,length(max(abs(p)-vec2(3.6,2.085),0.)));
 return (texture2D(uDistance,q).r*255.-128.)*.002;
}
float sdf(vec3 p){
 float bevel=.021;
 vec2 q=vec2(sd2(p.xy)+bevel,abs(p.z)-.085+bevel);
 return min(max(q.x,q.y),0.)+length(max(q,0.))-bevel;
}
vec3 normalAt(vec3 p){
 vec2 uv=vec2(p.x*200.+768.,465.-p.y*200.)/vec2(1536.,930.);
 vec2 grad=(texture2D(uDistance,uv).gb*2.-1.)*1.5;
 float a=sd2(p.xy)+.021,b=abs(p.z)-.085+.021;
 vec3 n;
 if(a>0.&&b>0.)n=vec3(grad*a,b*sign(p.z));
 else if(a>b)n=vec3(grad,0.);
 else n=vec3(0.,0.,sign(p.z));
 return normalize(n+vec3(1e-7));
}
float sq(float a){return a*a;}
vec3 metal(vec3 p,vec3 d){
 vec3 n=normalAt(p);
 float grain=.005*sin(p.y*370.+p.x*2.1+sin(p.x*31.))+.0015*sin(p.x*193.+p.y*241.);
 n=normalize(n+vec3(grain*.18,grain,0.));
 vec3 r=reflect(d,n);
 float strip=exp(-sq((r.x+.37+.13*p.x)/.25)-sq((r.y-.46+.11*p.y)/.70))*max(0.,r.z+.23);
 float soft=exp(-sq((r.x+.05+.05*p.x)/.85)-sq((r.y-.25+.08*p.y)/.53))*max(0.,r.z+.2);
 float rim=exp(-sq((r.x-.77)/.22)-sq((r.y-.15)/.85));
 float lower=exp(-sq((r.y+.68)/.23)-sq((r.x+.12)/.95))*max(0.,r.z+.12);
 float travel=-2.85+6.7*smoothstep(.1,4.9,uTime);
 float front=max(0.,n.z);
 float sweep=exp(-sq((p.x+.36*p.y-travel)/.63))*(.35+.65*front);
 float key=max(0.,dot(n,vec3(-.42,.55,.72)));
 float fres=pow(1.-clamp(-dot(d,n),0.,1.),3.);
 float panel=exp(-sq((p.x+.62*p.y-travel-.1)/.29))*(.25+.75*front);
 float rolloff=exp(-sq((p.y+.1*p.x-.75)/1.45));
 float fill=smoothstep(3.2,5.1,uTime);
 float base=.004+.014*key+.065*soft+.32*strip+.12*rim+.024*lower+.065*fres+.24*sweep+.38*panel+.32*fill*front*(.45+.55*rolloff);
 float edge=exp(-sq((sd2(p.xy)+.018)/.013))*front;
 base+=edge*(.11+.38*strip+.20*sweep);
 base*=front<.85?.63+.37*front:1.;
 base+=grain*.15;
 float warm=.040*sweep+.065*strip+.03*panel,cool=.045*rim+.015*soft;
 vec3 linear=max(vec3(base*1.04+warm,base*1.02+warm*.55,base*1.04+cool),0.);
 return pow(linear/(1.+linear),vec3(.46));
}
void main(){
 vec2 p=(vUv-.5)*2.;p.x*=uResolution.x/uResolution.y;
 vec3 d=normalize(uForward+.3443276*(p.x*uRight+p.y*uUp));
 float bg=2.+8.*exp(-8.*sq(vUv.x-.49)-12.*sq(vUv.y-.53));
 vec3 col=bg/255.*vec3(.86,.95,1.11);
 vec3 ext=vec3(3.66,2.15,.095);
 vec3 safeD=vec3(abs(d.x)<1e-7?1e-7:d.x,abs(d.y)<1e-7?1e-7:d.y,abs(d.z)<1e-7?1e-7:d.z);
 vec3 a=(-ext-uEye)/safeD,b=(ext-uEye)/safeD,nearV=min(a,b),farV=max(a,b);
 float lo=max(0.,max(nearV.x,max(nearV.y,nearV.z))),hi=min(farV.x,min(farV.y,farV.z));
 float t=lo;
 for(int i=0;i<80;i++){
   if(t>hi)break;
   vec3 hit=uEye+d*t;float ds=sdf(hit);
   if(ds<.0012){col=metal(hit,d);break;}
   t+=max(.001,.8*ds);
 }
 gl_FragColor=vec4(col,1.);
}
`;
