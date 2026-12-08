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
 vec2 q=vec2(p.x*100.+384.,232.5-p.y*100.)/vec2(768.,465.);
 if(min(q.x,q.y)<0.||max(q.x,q.y)>1.)return max(.025,length(max(abs(p)-vec2(3.6,2.085),0.)));
 return (texture2D(uDistance,q).r*255.-128.)*.002;
}
float sdf(vec3 p){
 float bevel=.009;
 vec2 q=vec2(sd2(p.xy)+bevel,abs(p.z)-.085+bevel);
 return min(max(q.x,q.y),0.)+length(max(q,0.))-bevel;
}
vec3 normalAt(vec3 p){
 float e=.008;
 vec3 n=vec3(sdf(p+vec3(e,0,0))-sdf(p-vec3(e,0,0)),sdf(p+vec3(0,e,0))-sdf(p-vec3(0,e,0)),sdf(p+vec3(0,0,e))-sdf(p-vec3(0,0,e)));
 return normalize(n+vec3(1e-7));
}
float sq(float a){return a*a;}
vec3 metal(vec3 p,vec3 d){
 vec3 n=normalAt(p);
 float fine=.004*sin(p.x*220.+sin(p.y*67.)*.7)*sin(p.y*178.+sin(p.x*51.));
 n=normalize(n+vec3(fine,fine*.3,0.));
 vec3 r=reflect(d,n);
 float broad=exp(-sq((r.x+.48)/.72)-sq((r.y-.40)/.58))*max(0.,r.z+.23);
 float strip=exp(-sq((r.x-.48)/.18)-sq((r.y-.53)/.82))*max(0.,r.z+.3);
 float bottom=exp(-sq((r.y+.72)/.20)-sq((r.x+.12)/.84))*max(0.,r.z+.4);
 float front=exp(-sq(r.x)-sq((r.y+.02)/.8))*max(0.,r.z);
 float travel=-3.9+8.*clamp((uTime-.6)/3.8,0.,1.);
 float sweep=exp(-sq((p.x+.23*p.y-travel)/.48))*(.22+.45*max(0.,n.z));
 float key=max(0.,dot(n,vec3(-.35,.65,.67)));
 float rim=max(0.,dot(n,vec3(.7,.4,-.25)));
 float panel=exp(-sq((p.x+.43*p.y+2.6)/.48))*max(0.,n.z);
 float grain=.0015*sin(p.x*990.+p.y*253.)*sin(p.y*643.-p.x*179.);
 float base=.007+.028*key+.07*broad+.034*front+.07*bottom+.28*strip+.18*rim+.09*pow(1.-clamp(-dot(d,n),0.,1.),3.)+.23*sweep+.17*panel*(1.-clamp((uTime-1.)/2.,0.,1.))+grain;
 float fill=smoothstep(3.2,5.,uTime);
 base+=.25*fill*max(0.,n.z)+.055*fill*key;
 return pow(clamp(vec3(base*1.015+.040*strip+.016*sweep,base*1.035+.032*strip,base*1.10+.027*broad),0.,1.),vec3(.59));
}
void main(){
 vec2 p=(vUv-.5)*2.;p.x*=uResolution.x/uResolution.y;
 vec3 d=normalize(uForward+.3443276*(p.x*uRight+p.y*uUp));
 float bg=2.+7.*exp(-7.*dot(vUv-.5,vUv-.5));
 vec3 col=bg/255.*vec3(.88,.96,1.13);
 vec3 ext=vec3(3.66,2.15,.095);
 vec3 safeD=vec3(abs(d.x)<1e-7?1e-7:d.x,abs(d.y)<1e-7?1e-7:d.y,abs(d.z)<1e-7?1e-7:d.z);
 vec3 a=(-ext-uEye)/safeD,b=(ext-uEye)/safeD,nearV=min(a,b),farV=max(a,b);
 float lo=max(0.,max(nearV.x,max(nearV.y,nearV.z))),hi=min(farV.x,min(farV.y,farV.z));
 float t=lo;
 for(int i=0;i<80;i++){
   if(t>hi)break;
   vec3 hit=uEye+d*t;float ds=sdf(hit);
   if(ds<.0018){col=metal(hit,d);break;}
   t+=max(.0013,.76*ds);
 }
 gl_FragColor=vec4(col,1.);
}
`;
