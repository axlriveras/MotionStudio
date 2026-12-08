/** Orbital procedural background and perspective-projected brand silhouette.
 * Coordinates in aspect-corrected screen space; seconds from the Remotion frame.
 * Display-referred RGB output, intentionally no additional tone mapping.
 * Planet is fictional procedural terrain, not cartographic evidence.
 */
export const orbitalVertex = `
varying vec2 vUv;
void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}
`;
export const orbitalFragment = `
precision highp float;
uniform vec2 uResolution;
uniform float uTime;
uniform sampler2D uLogo;
varying vec2 vUv;
float s(float a,float b,float t){return smoothstep(a,b,t);}
float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float noise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return .52*noise(p)+.27*noise(p*2.04+7.1)+.13*noise(p*4.13+17.3)+.08*noise(p*8.3+27.2);}
mat2 rot(float a){float c=cos(a),sn=sin(a);return mat2(c,-sn,sn,c);}
float star(vec2 p,float scale,float seed){vec2 cell=floor(p*scale);vec2 f=fract(p*scale)-.5;float h=hash(vec3(cell,seed));vec2 off=vec2(hash(vec3(cell,seed+7.)),hash(vec3(cell,seed+9.)))-.5;float d=length(f-off*.7);return s(.986,1.,h)*exp(-d*d*185.)*(.35+.65*h);}
float alphaAt(vec2 uv){if(min(uv.x,uv.y)<0.||max(uv.x,uv.y)>1.)return 0.;return texture2D(uLogo,uv).a;}
void main(){
 float t=uTime; vec2 p=(vUv-.5)*2.;p.x*=uResolution.x/uResolution.y;
 float pull=s(.15,5.15,t), end=s(4.1,6.05,t), reveal=s(1.35,3.9,t), arrival=s(1.45,5.55,t);
 float radius=mix(2.18,.79,pull); vec2 center=mix(vec2(-.30,-2.01),vec2(-.14,-.16),pull);
 vec2 q=(p-center)/radius;float d=length(q);vec2 sun=center+radius*vec2(.72,.694);float ds=length(p-sun);
 vec3 col=vec3(.003,.006,.015)+vec3(.012,.020,.040)*exp(-dot(p,p)*.70);
 float stars=star(p+vec2(.012*t,0.),49.,8.)*.60+star(p+vec2(.005*t,0.),91.,13.)*.32;col+=vec3(.70,.83,1.)*stars*(.35+.65*pull);
 float sunGain=(.45+.55*s(.25,1.9,t))*(1.-.63*end);
 col+=vec3(.13,.25,.48)*exp(-max(0.,d-1.)*27.)*s(.89,1.01,d)*sunGain;
 col+=vec3(.54,.22,.055)*exp(-ds*9.)*sunGain;
 if(d<1.){
  vec3 n=vec3(q,sqrt(max(0.,1.-d*d)));vec3 m=n;m.xz=rot(-.95+1.04*pull+.028*t)*m.xz;m.xy=rot(-.23)*m.xy;
  float continent=fbm(m*3.15+vec3(8.2,4.7,1.2))+.085*fbm(m*13.);
  float land=s(.49,.55,continent);float detail=fbm(m*32.+21.);float mountains=s(.56,.78,fbm(m*15.+9.));
  vec3 ocean=mix(vec3(.009,.035,.071),vec3(.022,.104,.155),detail);
  vec3 earth=mix(vec3(.034,.078,.074),vec3(.19,.22,.19),detail);earth=mix(earth,vec3(.32,.30,.25),mountains*.68);
  float clouds=s(.50,.69,fbm(m*10.+vec3(2.4,11.,3.2))+.065*sin(m.y*37.+5.*noise(m*6.)));
  vec3 surf=mix(ocean,earth,land);surf=mix(surf,vec3(.46,.56,.64),clouds*.77);
  vec3 L=normalize(vec3(.77,.62,-.34));float diff=max(0.,dot(n,L));float fill=.15+.28*max(0.,dot(n,normalize(vec3(-.42,.35,1.))));
  vec3 lit=surf*(fill+1.45*diff);lit+=vec3(.055,.105,.19)*pow(max(0.,1.-n.z),3.)*(.24+.9*diff);
  float city=pow(noise(m*160.+4.),12.)*land*(1.-s(.05,.5,diff))*(1.-clouds);lit+=vec3(1.,.55,.14)*city*.5;
  float atm=pow(max(0.,1.-n.z),4.)*(.19+.9*max(0.,dot(n,L)));lit+=vec3(.10,.29,.63)*atm;
  col=mix(col,lit,1.-s(.996,1.,d));
 }
 float rim=exp(-abs(d-1.)*155.);float sunSide=.18+.82*s(-.7,.8,dot(q/max(.0001,d),vec2(.72,.694)));
 col+=rim*sunSide*vec3(.16,.42,.90)*(.55-.21*end);
 col+=sunGain*(vec3(1.,.64,.22)*exp(-ds*21.)*.55+vec3(1.,.9,.63)*exp(-ds*102.)*2.6);
 col+=vec3(.29,.14,.055)*exp(-abs(p.y-sun.y)*260.)*exp(-abs(p.x-sun.x)*1.85)*sunGain;
 col*=1.-.27*end;
 if(t>1.1){
  float yaw=mix(1.34,0.,arrival), roll=mix(-.15,0.,arrival);vec3 N=vec3(sin(yaw),0.,cos(yaw)), U=vec3(cos(yaw),0.,-sin(yaw)), V=vec3(0.,1.,0.);
  vec3 U2=U*cos(roll)+V*sin(roll),V2=V*cos(roll)-U*sin(roll);U=U2;V=V2;
  vec3 C=vec3(mix(1.73,0.,arrival),mix(-.30,.04,arrival),mix(-.20,.56,arrival));
  vec3 O=vec3(0.,0.,4.4),D=normalize(vec3(p,-3.25));float den=dot(D,N);float w=2.63,h=w*417./720.;
  if(abs(den)>.018){
   float td=dot(C-O,N)/den;vec3 hit=O+D*td-C;vec2 uv=vec2(dot(hit,U)/w+.5,dot(hit,V)/h+.5);
   float face=alphaAt(uv);float side=0.;
   for(int k=1;k<=20;k++){float z=-float(k)*.0065;vec3 hp=O+D*((dot(C-O,N)+z)/den)-C;vec2 uv2=vec2(dot(hp,U)/w+.5,dot(hp,V)/h+.5);side=max(side,alphaAt(uv2));}
   float show=s(1.2,2.9,t);float illumination=.16+.84*s(2.0,4.7,t);
   float edge=max(0.,face-min(min(alphaAt(uv+vec2(.002,0.)),alphaAt(uv-vec2(.002,0.))),min(alphaAt(uv+vec2(0.,.003)),alphaAt(uv-vec2(0.,.003)))));
   float glint=exp(-pow(abs((uv.x+.20*uv.y-mix(-.6,1.65,s(2.0,4.8,t)))*11.),2.));
   vec3 metal=mix(vec3(.32,.37,.45),vec3(.91,.94,.98),s(0.,1.,uv.y))*.86+vec3(.10,.065,.025)*(.7+.3*sin(uv.y*8.));
   metal*=illumination*1.18;metal+=vec3(.35,.31,.23)*glint*(.35+.65*reveal);metal+=edge*vec3(.18,.24,.32)*illumination;
   vec3 sideColor=mix(vec3(.055,.079,.12),vec3(.44,.31,.15),s(.06,.95,sin(yaw)))*(.45+.55*illumination);
   col=mix(col,sideColor,side*show*.98);col=mix(col,metal,face*show);
  }
 }
 float vig=1.-.30*s(.5,1.94,length(p*vec2(.72,1.)));col*=vig;
 col=col/(1.+col*.34);float grain=(hash(vec3(gl_FragCoord.xy,floor(t*30.)+3.))-.5)*.011;col+=grain;
 gl_FragColor=vec4(clamp(col,0.,1.),1.);
}
`;
