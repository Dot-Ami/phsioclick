// How the 3D human looks: every program that runs on the graphics chip, and the small noise volume they share.
// human.js draws with these. Lengths are metres on the resting body, colours are squared (close to linear) until the last line.
{
// ---------- pieces used by several programs
const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler2D; precision highp sampler3D; precision highp sampler2DShadow;
`;
const POLY = 'const float PI=3.14159265;\n';
// Octahedral directions, two bytes each.
const OCT = `vec3 oct(vec2 a){ vec3 n=vec3(a,1.-abs(a.x)-abs(a.y)); if(n.z<0.) n.xy=(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.); return normalize(n); }
`;
// Seen from the side, the near arm covers waist and hip, so it can fade. uArm: which arm (1 left, -1 right, 0 both), how far it is gone, what to draw (0 what is quite solid, 2 the rest, see-through), and how high above the floor it is all gone.
// vA: how much this point belongs to an arm, from the bones it hangs on (left above 0, right below). It fades softly below the shoulder, so nothing ends in a stump.
const ARM = `uniform vec4 uArm; in float vA; float faded(vec3 p){ if(uArm.y<=0.) return 0.; float w=uArm.x==0.?abs(vA):vA*uArm.x; return smoothstep(.25,.62,w)*(1.-smoothstep(uArm.w,uArm.w+.16,p.y))*uArm.y; }
`;
// ---------- the body, bent by its skeleton (dual quaternions)
// With CAST only the place is worked out: for the shade and for depth.
// arms: the first and last bone of the left and of the right arm. cut: also for the shade, which then leaves the faded arm out.
const vertex = (NB, cast, arms = [99, 99, 99, 99], cut) => HEAD + (cast ? '#define CAST\n' : '') + (cut || !cast ? '#define ARMS\n' : '') + OCT + `
layout(location=0) in vec3 aP; layout(location=1) in vec2 aN; layout(location=2) in uint aI; layout(location=3) in vec2 aT; layout(location=4) in uvec4 aB; layout(location=5) in vec4 aW;
layout(location=6) in vec2 aD; layout(location=7) in float aS; layout(location=8) in vec4 aX;
invariant gl_Position; uniform mat4 uVP; uniform vec3 uLo; uniform float uS; uniform vec4 uD[${NB * 2}]; uniform highp sampler2D uPart; uniform float uPulse; uniform float uGrow; uniform float uPull; uniform vec3 uEye; uniform int uNF; uniform vec4 uFc[4], uFk[4], uFn[4], uFq[4]; uniform float uOnly;
flat out int vI;
#ifdef ARMS
out float vA; out vec3 vR;
#endif
#ifndef CAST
out vec3 vN; out vec3 vP; out vec3 vRN; out vec2 vT; out float vK; out vec3 vD; out float vS; out vec4 vX;
#endif
vec3 rq(vec4 q, vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
vec3 mv(vec4 q, vec4 d, vec3 v){return rq(q,v)+2.*(q.w*d.xyz-d.w*q.xyz+cross(q.xyz,d.xyz));}
void main(){ vI=int(aI); vec4 e=texelFetch(uPart,ivec2(vI,1),0);
 float al=texelFetch(uPart,ivec2(vI,0),0).a; if(al<.02||uOnly>0.&&e.a<.95||uOnly<-1.5&&al>.98||uOnly>-1.5&&uOnly<0.&&al<.98){ gl_Position=vec4(2.,2.,2.,1.); return; } // hidden parts never reach the picture. uOnly: above 0 only what is lit, -1 only what is solid, -2 only what is made of glass
 vec3 p=uLo+aP*uS*65535., n=oct(aN), p0=p; p+=n*(e.a*uPulse*.004+uGrow); float c=smoothstep(1.4,1.32,p0.y)*smoothstep(1.13,1.2,p0.y)*smoothstep(.09,.13,abs(p0.x)); // c: the armpit stretches in a straight line from trunk to arm
 vec4 q0=uD[int(aB.x)*2],r=vec4(0.),d=vec4(0.); vec3 s=vec3(0.),m=vec3(0.); float bend=0.; for(int i=0;i<4;i++){ float w=aW[i]; if(w<=0.) continue; int b=int(aB[i])*2; vec4 q=uD[b],k=uD[b+1]; float a=dot(q,q0),g=a<0.?-w:w; r+=g*q; d+=g*k; bend+=w*(1.-abs(a)); if(c>0.){ s+=w*mv(q,k,p); m+=w*rq(q,n); } }
 float l=length(r); r/=l; d/=l; p=mix(mv(r,d,p),s,c);
#ifdef ARMS
 vA=0.; for(int i=0;i<4;i++){ int b=int(aB[i]); if(b>=${arms[0]}&&b<=${arms[1]}) vA+=aW[i]; else if(b>=${arms[2]}&&b<=${arms[3]}) vA-=aW[i]; } vR=p0;
#endif
#ifndef CAST
 vRN=n; vN=rq(r,n); vD=rq(r,oct(aD)); if(c>0.) vN=mix(vN,normalize(m+vN*.05),c); vK=bend*c*smoothstep(1.35,1.29,p0.y); vT=aT; vS=aS*2.; vX=aX;
#endif
 for(int i=0;i<uNF;i++){ vec4 t=vec4(-uFq[i].xyz,uFq[i].w); vec3 q=abs(rq(t,p-uFc[i].xyz)),m=uFn[i].xyz; float s=dot(p,m)-uFn[i].w; vec3 k=q-mix(uFk[i].xyz,vec3(9.),abs(rq(t,m))); float e=max(k.x,max(k.y,k.z)),g=1.-smoothstep(0.,.05,e); if(e>0.) g*=1.-smoothstep(.035,.065,-s); if(s<uFc[i].w&&s>-.1) p+=m*(uFc[i].w-s)*g; } // flesh goes flat where it rests on a seat, a wall or the floor
 gl_Position=uVP*vec4(p+normalize(uEye-p)*uPull,1.);
#ifndef CAST
 vP=p;
#endif
 }`;

// ---------- light
// A small photo studio that turns with the eye: a large soft light high on the left, a paler one on the right, two tall strips behind the figure, a bright floor.
// Directions in here are the picture's own: x right, y up, z to the eye.
const LIGHT = `
uniform vec3 uEye, uCx, uCy, uCz, uKey; uniform highp sampler2DShadow uSh; uniform mat4 uSM; uniform vec4 uShK; // uShK: how strong (0 off), texel, bias, softness
const vec3 KEY=vec3(-.5095,.6117,.6049), RIML=vec3(-.7746,.3098,-.5514), RIMR=vec3(.8018,.2673,-.5345), FILL=vec3(.8533,.2133,.4759);
vec3 cam(vec3 d){ return vec3(dot(d,uCx),dot(d,uCy),dot(d,uCz)); }
float box(vec3 r, vec3 c, vec2 h, float b){ float d=dot(r,c); if(d<.02) return 0.; vec3 x=normalize(vec3(c.z,0.,-c.x)),y=cross(c,x); vec2 p=abs(vec2(dot(r,x),dot(r,y)))/d; vec2 q=smoothstep(h+b,h-b,p); vec2 s=h/(h+b*.6); return q.x*q.y*s.x*s.y; }
vec3 studio(vec3 r, float ro, float sh){ float b=.04+ro*1.15; vec3 c=mix(vec3(.16,.15,.15),vec3(.36,.39,.45),smoothstep(-.7-ro*.3,.5+ro*.4,r.y))*mix(.62,1.,smoothstep(-1.,.6,r.z));
 c+=vec3(1.,.97,.92)*6.*sh*box(r,KEY,vec2(.42,.55),b); c+=vec3(.86,.92,1.)*1.9*box(r,FILL,vec2(.16,.85),b); c+=vec3(.90,.95,1.)*4.6*box(r,RIML,vec2(.17,.95),b)+vec3(1.,.96,.92)*3.4*box(r,RIMR,vec2(.17,.95),b); return c; }
// Light that arrives from all sides on a matt surface. w: how far it creeps round the edge into the shade, per colour (skin and flesh let red through).
vec3 around(vec3 n, vec3 w, vec3 sh){ vec3 k=clamp((dot(n,KEY)+w)/(1.+w),0.,1.); k=k*k*(1.+w*.4)*.55+k*.55; float f=clamp(dot(n,FILL)*.6+.4,0.,1.),a=clamp(dot(n,RIML)*.75+.25,0.,1.),b=clamp(dot(n,RIMR)*.75+.25,0.,1.);
 return vec3(1.06,1.01,.93)*1.42*k*sh+vec3(.72,.80,.95)*.26*f*f+(vec3(.8,.88,1.)*a*a+vec3(1.,.95,.9)*b*b)*.30+mix(vec3(.30,.255,.235),vec3(.50,.53,.60),n.y*.5+.5)*.50; }
// How much of the big light reaches this point: twelve looks into the shadow picture, spread by a turn that differs from dot to dot.
float shade(vec3 p, vec3 n, float turn){ if(uShK.x<=0.) return 1.; vec4 q=uSM*vec4(p+n*uShK.z,1.); vec3 c=q.xyz*.5+.5; if(any(greaterThan(abs(q.xyz),vec3(.995)))) return 1.; float s=0.,cs=cos(turn),sn=sin(turn); mat2 m=mat2(cs,sn,-sn,cs);
 for(int i=0;i<8;i++){ float r=sqrt((float(i)+.5)/8.),a=float(i)*2.39996; s+=texture(uSh,vec3(c.xy+m*vec2(cos(a),sin(a))*r*uShK.w,c.z)); } s/=8.; vec2 e=smoothstep(vec2(.995),vec2(.9),abs(q.xy)); return mix(1.,s,e.x*e.y*uShK.x); }
float dith(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
// Film curve: contrast in the middle, highlights roll off and keep their hue.
vec3 film(vec3 c){ c=max(c,0.); c=mix(c,c*c*(3.-2.*min(c,1.)),.16*(1.-smoothstep(.8,1.2,max(c.r,max(c.g,c.b))))); float p=max(c.r,max(c.g,c.b)); const float s=.70; if(p>s){ float d=1.-s,n=1.-d*d/(p+d-s); c*=n/p; c=mix(c,vec3(n),1.-1./(.14*(p-n)+1.)); } return c; }
`;
// Shades one point. alb: colour, N: slope with fine detail, S: smooth slope for the wet film, ro: roughness, f0: shine face on, wet: strength of the film, wrap: how far light creeps, ao: open sky, T/an: direction and strength of a silky streak.
const SHADE = `
vec3 lit(vec3 alb, vec3 N, vec3 S, vec3 V, float ro, float f0, float wet, vec3 wrap, float ao, vec3 T, float an, float sh){
 vec3 n=cam(N), v=cam(V); float nv=max(dot(N,V),.02); vec3 shc=pow(vec3(sh),vec3(1.)/(1.+wrap*2.2)); vec3 aoc=mix(vec3(ao),vec3(1.),alb*.55*(1.-ao)); // light bounces between coloured walls, so folds stay warm
 vec3 dif=alb*around(n,wrap,shc)*aoc; vec3 M=N; if(an>0.){ vec3 b=cross(T,V); M=normalize(mix(N,cross(b,T)/max(dot(b,b),.04),an)); } vec3 r=cam(reflect(-V,M)); float so=clamp(pow(nv+ao,2.)-1.+ao,0.,1.);
 float fr=pow(1.-nv,5.); vec3 sp=studio(r,ro,sh)*(f0+(max(1.-ro,f0)-f0)*fr)*mix(1.,.45,ro)*so;
 if(wet>0.){ float nw=max(dot(S,V),.02); sp+=studio(cam(reflect(-V,S)),.10,sh)*(.035+.5*pow(1.-nw,5.))*wet*so; } return dif+sp; }
`;
// The noise volume: r and g soft noise, b distance to the nearest cell middle, a distance to the nearest cell wall. It repeats, and far away its smaller copies are read, so nothing glitters.
const NOISE = `uniform sampler3D uNz; vec4 nz(vec3 p){ return texture(uNz,p); }
vec3 bump(vec3 N, vec3 P, float h, float k){ vec3 x=dFdx(P),y=dFdy(P),a=cross(y,N),b=cross(N,x); float d=dot(x,a); vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b); return normalize(abs(d)*N-k*g); }
float hash(float a){ return fract(sin(a*12.9898)*43758.5453); }
`;
const IN = `in vec3 vN; in vec3 vP; in vec3 vR; in vec3 vRN; in vec2 vT; in float vK; in vec3 vD; in float vS; in vec4 vX; flat in int vI;
`;
// ---------- the body's surface. KIND 0: organs, nerves, vessels, fascia. 1: muscles. 2: bones. 3: skin, shorts, hair, eyes. With CUT the near arm can fade.
const surface = (kind, cut) => HEAD + `#define KIND ${kind}\n` + (cut ? '#define CUT\n' : '') + POLY + IN + `out vec4 o;
uniform sampler2D uPart; uniform float uA, uGhost, uDim, uX, uNear, uBaked, uOnly; uniform vec2 uTop; uniform vec3 uTen; uniform int uNS; uniform vec4 uSp[24], uSc[24];
` + (cut ? ARM : '') + LIGHT + NOISE + SHADE + `
void main(){ vec4 c=texelFetch(uPart,ivec2(vI,0),0);
#ifdef CUT
 float gone=faded(vR); if((uArm.z<1.5&&uA>.99?gone>.01:gone>.99||uArm.z>1.5&&gone<=.01)||gone>.01&&!gl_FrontFacing) discard; // never the inside of what fades
#endif
 vec4 e=texelFetch(uPart,ivec2(vI,1),0), own=texelFetch(uPart,ivec2(vI,2),0); int mat=int(e.r*255.+.5); float seed=e.g;
 if(uNear>0.&&e.a<.95){ float q=0.; for(int i=0;i<uNS;i++) q=max(q,smoothstep(uNear*1.5,uNear*.7,distance(vR,uSp[i].xyz))); c.rgb=mix(own.rgb,c.rgb,mix(.22,1.,q)); e.a*=mix(.25,1.,q); } // a long muscle is lit where the spot is, and pale further away
 vec3 N=normalize(vN), V=normalize(uEye-vP), G=normalize(cross(dFdx(vP),dFdy(vP))); if(dot(G,V)<0.) G=-G; if(dot(N,V)<0.&&!gl_FrontFacing) N=-N;
 float bad=smoothstep(.3,-.2,dot(N,V))*smoothstep(.1,.4,dot(G,V)); N=normalize(mix(N,G,max(smoothstep(.7,0.,dot(N,G))*smoothstep(.02,.12,vK)*.85,bad*.5))+N*.001); // where skin is stretched, trust the real slope
 vec3 S=N, T=normalize(vD+1e-5), wrap=vec3(.12,.05,.04); vec3 alb=c.rgb*c.rgb; float ao=vT.y, ro=.45, f0=.04, wet=0., an=0., px=length(fwidth(vR)); // px: how many metres one dot covers
 float turn=dith(gl_FragCoord.xy)*6.2832, sh=shade(vP,N,turn);
#if KIND==1
@MUSCLE@
#elif KIND==2
@BONE@
#elif KIND==3
@SKIN@
#else
@SOFT@
#endif
 float gs=0.; for(int i=0;i<uNS;i++){ float d=distance(vR,uSp[i].xyz)/uSp[i].w; if(uSc[i].a>1.5){ float r=smoothstep(1.,.72,d),st=smoothstep(-.25,.25,sin(dot(vR,vec3(1.,.6,.3))*330.)); alb=mix(alb,uSc[i].rgb*uSc[i].rgb,r*mix(.25,.85,st)*(uSc[i].a-2.)); } else { float g=exp(-d*d*2.2); alb=mix(alb,uSc[i].rgb*uSc[i].rgb,clamp(g*1.25,0.,1.)*uSc[i].a); gs=max(gs,g*uSc[i].a); } }
 float on=max(e.a,gs); vec3 L=lit(alb,N,S,V,ro,f0,wet,wrap,ao,T,an,sh); L+=alb*on*.16; L=mix(L,L*vec3(.62,.66,.75)+.02,uDim*(1.-on)); L=film(L);
 float a=uA*c.a;
#if KIND==0 || KIND==3
 if(uGhost>0.){ float q=1.,fr=pow(1.-max(dot(S,V),0.),3.)*(1.-bad); if(uGhost>.75){ if(abs(vR.x)<.23) q=smoothstep(.01,.075,abs(vR.y-.632)); if(abs(vR.x)<.17) q*=smoothstep(.005,.035,abs(vR.y-.99)); } a=clamp(uA*(.30+3.4*fr)*q+gs*.55*(uGhost>.75&&abs(vR.x)<.23?mix(.35,1.,smoothstep(0.,.06,abs(vR.y-.632))):1.),0.,1.); L=mix(L,vec3(.80,.86,.97)*(.55+.45*ao),uGhost*.55*(1.-gs)); } // see-through skin and shorts fade out where they meet, so no edge runs across thigh and waist
#endif
 if(uX>0.) a=uX;
 else if(uOnly<-1.5){ float fr=1.-max(dot(S,V),0.); a=clamp(c.a*(.42+3.4*fr*fr),0.,.9)*(1.-smoothstep(uTop.x,uTop.y,vR.y)); L=mix(L,vec3(.44,.51,.70)*(.5+.5*ao),(.45+.3*fr)*(1.-on)); } // glass: clear in the middle, a line round the edge. uTop: from this height it fades, up to that height it is gone
#ifdef CUT
 a*=1.-gone;
#endif
 o=vec4(sqrt(L)*a,a); }`;
const PART = {
MUSCLE: `
 float ten=vT.x; vec3 X=normalize(cross(S,T)); float hue=seed*2.-1.; alb*=vec3(1.+hue*.09,1.-hue*.05,1.-hue*.10)*(1.+.10*sin(seed*37.)); vec3 flesh=alb;
 vec4 z1=nz(vR*9.), z2=nz(vR*41.); alb*=.90+.22*z1.r;
 // Bundles of fibres. vS is the place across the fibres in turns; it is cut into 2^n strips, and n grows where the muscle is wide, so strips stay about as wide everywhere and none ever ends in a step.
 float den=exp2(vX.x*10.-1.), wide=mat==2?.0020:.0034, lv=clamp(log2(1./(den*wide)),0.,11.), k=floor(lv), f=lv-k, n=exp2(k); f=smoothstep(.15,.85,f);
 float th=vS+(z2.r-.5)*.0004*den+(z1.g-.5)*.0016*den, fw=max(fwidth(vS),den*px*.5), x1=th*n, x2=x1*2., x8=x1*8.;
 float a1=clamp(1.35-fw*n*2.2,0.,1.), a2=clamp(1.35-fw*n*4.4,0.,1.), a8=clamp(1.3-fw*n*17.,0.,1.);
 float u1=fract(x1), u2=fract(x2), c1=abs(u1-.5)*2., c2=abs(u2-.5)*2.; float soft1=max(.10,fw*n*2.5), soft2=max(.12,fw*n*5.);
 float g1=smoothstep(1.-soft1*1.6,1.,c1)*a1, g2=smoothstep(1.-soft2*1.6,1.,c2)*a2*f, gr=max(g1,g2)*(.45+.75*z1.a);
 float h1=hash(mod(floor(x1),n)+seed*91.), h2=hash(mod(floor(x2),n*2.)+seed*57.+3.), h=mix(h1,h2,f)-.5; float bead=mix((u1*2.-1.)*a1,(u2*2.-1.)*a2,f);
 float w8=(hash(mod(floor(x8),n*8.)+seed*13.)-.5)*a8+(sin(x8*6.2832)*.35)*a8;
 float t=clamp(ten+(h*.9*a2+w8*.35+(z2.g-.5)*.2)*4.*ten*(1.-ten),0.,1.); t=smoothstep(.18,.82,t); if(mat==2) t=1.;
 float m=1.-t; vec3 pale=mix(alb,vec3(dot(alb,vec3(.5,.35,.15)))+vec3(.16,.10,.08),.55);
 alb*=1.+(h*.36*a2+w8*.42)*m; alb=mix(alb,pale,gr*.34*m); ao*=1.-.18*gr*m*(1.-e.a);
 // Tendon: pearly bands, thin lines, a silky streak across the fibres.
 vec3 tn=uTen*uTen*(.84+.16*z1.r); tn*=1.+(h*.26*a2+w8*.34); tn=mix(tn,tn*vec3(.93,.80,.72),gr*.35); { float s=vX.z*(1.-e.a*.7); alb=mix(alb,mix(tn,alb,.30)*(1.+h*.22*a2+w8*.2),s*.62); t=max(t,s*.5); } alb=mix(alb,mix(tn,alb,e.a*.5),t*t*(3.-2.*t)*(1.-vX.z)+t*vX.z*.35);
 N=normalize(S+X*(bead*(.17*m+.07*t)+w8*.16)); if(dot(N,V)<.05) N=normalize(N+V*(.05-dot(N,V)));
 ao=mix(.16,1.,ao)*mix(.72,1.,vX.y); an=.55*t+.25*m; ro=mix(.46+(z2.g-.5)*.16,.34,t); f0=mix(.030,.045,t); wet=mix(.62*smoothstep(.25,.75,z1.g+.2*z2.r),.30,t)*(1.-e.a*.35); wrap=mix(vec3(.16,.04,.03),vec3(.16,.12,.09),t); if(mat==2) ao=mix(.60,1.,ao);`,
BONE: `
 vec4 z1=nz(vR*6.), z2=nz(vR*47.), z3=nz(vR*171.); float w=clamp(1.3-px*900.,0.,1.), w2=clamp(1.3-px*2600.,0.,1.), hol=vX.y;
 bool lig=mat==2; float K=lig?95.:130.; vec2 d=lig?vec2(.12,.28):vec2(.10,.22); vec3 q=vR*K; float ln=(nz(q+T*d.x).r+nz(q-T*d.x).r+nz(q+T*d.y).r+nz(q-T*d.y).r)*.25-.5; // fine lines along the bone or the ligament
 if(mat==4||mat==5){ // ivory: darker and warmer in every hollow, fine pits, faint lines along the shaft
  alb*=1.30*mix(vec3(.62,.50,.37),vec3(1.),smoothstep(.12,.80,hol))*mix(vec3(.90,.85,.77),vec3(1.05,1.04,1.02),smoothstep(.3,.7,z1.r)); 
  if(mat==4){ alb*=1.+(z2.r-.5)*.16+ln*.45*w; float pit=smoothstep(.34,.10,z3.b)*smoothstep(.45,.75,z2.g+.25*(1.-hol)); alb*=1.-pit*.35*w2; N=bump(N,vP,((z2.g-.5)*.0007+ln*.0008-pit*.00035)*w,.5); ro=.50+(z2.g-.5)*.2; f0=.034; wrap=vec3(.22,.15,.10);
   float t=vT.x*smoothstep(.2,.6,vT.x+(z2.r-.5)*.5); vec3 ca=vec3(.70,.80,.84); alb=mix(alb,ca*ca*(1.02+.1*(z1.g-.5)),t*.85*(1.-e.a)); ro=mix(ro,.20,t); wet=t*.55; N=normalize(mix(N,S,t)); }
  else { alb=mix(alb,alb*vec3(1.,.93,.78),smoothstep(.5,.0,hol)); ro=.16; wet=.7; f0=.05; wrap=vec3(.35,.28,.2); }
 } else if(mat==3){ alb*=1.+(z1.g-.5)*.16+(z2.r-.5)*.08; alb*=mix(vec3(.62,.70,.74),vec3(1.),smoothstep(.2,.9,hol)); ro=.24; wet=.5; wrap=vec3(.30,.32,.34); f0=.035; }
 else if(lig){ float a=ln, b=z3.r-.5; alb*=(1.+a*1.3*w+b*.7*w2)*mix(vec3(.80,.76,.72),vec3(1.),smoothstep(.1,.8,hol)); ao=mix(.45,1.,ao); N=bump(N,vP,(a*.0014*w+b*.0004*w2),.5); an=.6; ro=.34; f0=.045; wet=.25; wrap=vec3(.2,.15,.1); }
 else { float l=smoothstep(.05,.30,z2.a); alb*=.72+.34*l; alb*=1.+(z2.r-.5)*.25; N=bump(N,vP,l*.0012*w,.6); ro=.28; wet=.6; wrap=vec3(.35,.25,.12); }
 ao=mix(.24,1.,ao);`,
SKIN: `
 vec4 z1=nz(vR*5.5), z2=nz(vR*33.); float w=clamp(1.35-px*1300.,0.,1.); vec2 F=vec2(abs(vR.x),vR.y); ao=mix(.20,1.,ao); float head=smoothstep(1.47,1.50,vR.y)*smoothstep(.02,.05,vR.z);
 // One set of fine samples, placed by what the surface is: pores and creases, the hairs of a brow, strands, cloth, the threads of the iris.
 float u=(F.x-.0145)/.0375, yc=1.6105+.0034*sin(clamp(u*1.35,0.,1.45))-.0040*smoothstep(.55,1.,u), bh=.0042*(1.-.62*u)*smoothstep(-.06,.16,u), bv=(vR.y-yc)/max(bh,1e-4), up=smoothstep(.45,.85,S.y); bool brow=mat==26&&head>.01&&abs(bv)<2.4&&u>-.06&&u<1.05; vec2 dir=normalize(vec2(1.,mix(1.1,-.35,smoothstep(0.,.55,u)))), hp=vec2(dot(F,dir),dot(F,vec2(-dir.y,dir.x))), ed=F-vec2(.0308,1.5916); float er=length(ed), ea=atan(ed.y,ed.x);
 vec3 q=vR+(z1.rgb-.5)*.010+(z2.rgb-.5)*.0016, pa=vR*172., pb=vR*vec3(105.,140.,105.); if(brow){ pa=vec3(hp.x*42.,hp.y*330.,.37+hp.x*8.); pb=vec3(hp.x*70.,hp.y*700.,.71); } else if(mat==28){ pa=q*mix(vec3(120.,9.,120.),vec3(120.,120.,9.),up); pb=q*mix(vec3(330.,20.,330.),vec3(330.,330.,20.),up); } else if(mat==29) pa=vR*2.1; else if(mat==27) pa=vR*90.; else if(mat>=30) pa=vec3(cos(ea)*.55,sin(ea)*.55,er*26.); vec4 A=nz(pa), D=nz(pb);
 if(mat==26||mat==27){ vec3 tn=vX.xyz*(255./128.); if(uBaked<.5) tn=vec3(1.); alb*=tn*tn; alb=mix(vec3(dot(alb,vec3(.30,.59,.11))),alb,.80)*1.02; wrap=vec3(.38,.19,.13); f0=.028;
  if(mat==26){ alb*=1.+(z1.r-.5)*vec3(.12,.20,.22)+(z2.r-.5)*vec3(.06,.12,.12); float pore=brow?0.:smoothstep(.30,.06,A.b), line=brow?0.:smoothstep(.10,.0,D.a); alb*=1.-(pore*.13+line*.05)*w; N=bump(N,vP,(z2.g-.5)*.00022*clamp(1.3-px*500.,0.,1.)-(pore*.00012+line*.00006)*w,.8);
   ro=mix(.50,.40,head*smoothstep(.028,.010,F.x))+(z2.g-.5)*.16; wet=.10+.12*head*smoothstep(.035,.012,F.x);
   if(head>.01){ float me=clamp(1.2-px*700.,0.,1.);
    // lips
    float x=F.x/.0262, e2=max(1.-x*x,0.), mid=1.5322-.0010*exp(-x*x*30.)+.0008*x*x, hi=mid+.0074*pow(e2,.75)*(1.-.24*exp(-x*x*70.)), lo=mid-.0100*pow(e2,.62), l=smoothstep(-.0012,.0012,min(hi-vR.y,vR.y-lo))*step(x,1.)*head, se=smoothstep(.0011,.0002,abs(vR.y-mid))*smoothstep(1.06,.9,x)*head;
    vec3 lip=alb*vec3(1.00,.62,.60)*(1.+.10*sin(vR.x*5200.+z2.r*9.)*me*w); alb=mix(alb,lip,l*.75); ro=mix(ro,.33,l); wet=mix(wet,.32,l); alb*=1.-se*.62; ao=max(ao,mix(0.,.62,smoothstep(.012,.006,abs(vR.y-mid))*smoothstep(1.35,1.,x)));
    // brows: short hairs that lean outwards
    if(brow){ float st=A.r+.5*(D.r-.5), br=smoothstep(1.25,.35,abs(bv)+(st-.5)*1.3)*smoothstep(1.03,.8,u)*head; br*=mix(.72,smoothstep(.34,.56,st)*.75+.25,me); alb=mix(alb,vec3(.018,.012,.010),br*.88); ro=mix(ro,.6,br); }
    // lids: a soft fold above the eye, shade between the lashes
    alb*=mix(vec3(.80,.68,.66),vec3(1.),smoothstep(.95,1.7,length(ed/vec2(.0150,.0090)))); }
  } else { ro=.24; wet=.35; f0=.045; alb*=1.+(A.r-.5)*.08; } }
 else if(mat==28){ vec3 d=normalize(vec3(.12*sign(vR.x),-1.,-.35+.9*smoothstep(1.64,1.72,vR.y))); T=normalize(d-S*dot(d,S)+1e-4); float a=A.r-.5, b=D.r-.5, wh=clamp(1.3-px*600.,0.,1.); alb*=max(.25,1.+(a*2.2*wh+b*1.6*w)); alb*=mix(.45,1.25,smoothstep(.1,.95,ao)); N=bump(N,vP,(a*.0022*wh+b*.0006*w),.6); an=.75; ro=.40; f0=.05; wrap=vec3(.1); }
 else if(mat==29){ float g=(vR.y+vR.x*.25)*1450., we=clamp(1.2-px*2600.,0.,1.), wv=sin(vR.x*2900.+step(0.,sin(g))*3.14)*.5+.5; alb*=1.+(A.r-.5)*.16; alb*=1.-.22*(1.-wv)*we;
  float th=atan(vR.x,vR.z), dn=smoothstep(.96,.66,vR.y), fo=sin(th*8.+sin(vR.y*21.+vR.x*8.)*.9+smoothstep(-.05,.05,vR.x)*1.4)*.0034*dn+sin(th*13.-vR.y*9.)*.0015*dn+sin(vR.y*75.+F.x*30.+sin(vR.x*22.))*.0005*smoothstep(.10,.0,F.x)*smoothstep(.70,.80,vR.y)*(1.-smoothstep(.86,.95,vR.y)); N=bump(N,vP,wv*.00012*we+fo,.6); ao=mix(ao,1.,.88);
  float band=smoothstep(.9655,.9675,vR.y), rib=sin(th*420.)*.5+.5; alb*=mix(1.,.62+.22*rib*clamp(1.3-px*900.,0.,1.),band); alb*=1.-.45*smoothstep(.0012,.0004,abs(vR.y-.9665)); alb*=1.-.3*smoothstep(.0016,.0004,abs(vR.z+.012))*smoothstep(.10,.13,F.x)*(1.-band);
  ro=.86; f0=.02; wrap=vec3(.12); alb+=pow(1.-max(dot(N,V),0.),3.)*.05; }
 else { // the eye, drawn round its middle
  float ir=.0059; vec3 wh=vec3(.80,.77,.73)*mix(vec3(1.),vec3(1.,.66,.60),smoothstep(.0085,.0125,abs(ed.x)+z2.r*.002)*.55), brn=vec3(.125,.055,.022)*(.65+.9*A.r)*(.7+.8*smoothstep(.0052,.0026,er));
  float iq=smoothstep(ir+.0004,ir-.0004,er), pu=max(smoothstep(.0030,.0025,er),mat==30?smoothstep(ir+.0003,ir-.0003,er):0.); alb=mix(wh,brn*(1.-.7*smoothstep(ir-.0014,ir,er)),iq); alb*=1.-pu*.985; float lid=smoothstep(.0062,.0012,ed.y); ao=max(ao,.65)*mix(.38,1.,lid); N=normalize(N*.4+normalize(vec3(sign(vR.x)*ed.x*55.,ed.y*55.,1.))*.6); S=N; ro=.10; f0=.040; wet=.55; wrap=vec3(.2,.14,.12); }`,
SOFT: `
 vec4 z1=nz(vR*9.), z2=nz(vR*44.); float w=clamp(1.3-px*700.,0.,1.), hol=uBaked<.5?1.:vX.y; ao=mix(.14,1.,ao); ro=.32; wet=.55; f0=.035; wrap=vec3(.26,.12,.09);
 bool gut=mat>=14&&mat<=17, ves=mat==9||mat==10; vec3 g=mat==7?vec3(210.,.20,.45):ves?vec3(150.,.20,.40):mat==11?vec3(70.,.20,.42):vec3(38.,.15,.30); vec2 k=mat==22?vec2(17.,58.):gut?vec2(26.,150.):mat==8?vec2(21.,58.):vec2(31.,62.);
 vec3 q=vR*g.x; float fl=(nz(q+T*g.y).r+nz(q-T*g.y).r+nz(q+T*g.z).r+nz(q-T*g.z).r)*.25-.5; vec4 c1=nz(vR*k.x), c2=nz(vR*k.y); // fine lines along it, and two sizes of cells
 if(mat==7){ alb=mix(alb,vec3(.86,.70,.36),.30*(1.-e.a)); alb*=(1.+fl*1.1*w)*(1.+(z1.r-.5)*.14)*mix(vec3(.72,.56,.40),vec3(1.),smoothstep(.1,.8,hol)); N=bump(N,vP,fl*.0014*w,.6); an=.45; ro=.36; wet=.35; wrap=vec3(.34,.24,.12); }
 else if(mat==8){ float ve=smoothstep(.055,.0,c1.a)*smoothstep(.45,.65,z1.r); alb*=1.12*mix(vec3(.52,.28,.27),vec3(1.04,1.02,1.),smoothstep(.40,.95,hol))*(1.+(z2.r-.5)*.14); alb=mix(alb,vec3(.42,.07,.08),ve*.45*w); N=bump(N,vP,(z2.g-.5)*.0009,.6); ro=.26; wet=.8; wrap=vec3(.34,.20,.17); }
 else if(ves){ alb*=1.+fl*.5*w+(z1.r-.5)*.24; alb*=mix(.55,1.,smoothstep(.0,.7,hol)); N=bump(N,vP,fl*.0005*w,.5); ro=.20; wet=.95; f0=.045; wrap=vec3(.28,.10,.10); }
 else if(mat==11){ float fa=smoothstep(.52,.68,z1.r*.75+c1.g*.35-.05); alb*=1.+fl*1.1; alb=mix(alb,vec3(.72,.50,.24)*(.8+.4*z2.r),fa*.62*(1.-e.a)); alb*=mix(vec3(.45,.30,.30),vec3(1.),smoothstep(.2,.95,hol)); N=bump(N,vP,fl*.0022+fa*.0010+(z2.g-.5)*.0008,.6); wet=.85; ro=.24; }
 else if(mat==18||mat==13){ float lo=smoothstep(.0,.16,c2.a); alb*=(1.+(z1.r-.5)*.40)*mix(1.,.80+.24*lo,w); alb*=mix(.5,1.,smoothstep(.2,.9,hol)); N=bump(N,vP,lo*.00018*w+(z1.g-.5)*.0040,.6); ro=.16; wet=1.; wrap=vec3(.20,.06,.05); }
 else if(mat==22){ float l1=smoothstep(.0,.075,c1.a), l2=smoothstep(.0,.14,c2.a); alb*=1.+(z1.r-.5)*.30; alb*=mix(vec3(.45,.32,.40),vec3(1.05),mix(1.,l1,.80))*mix(vec3(.78,.70,.74),vec3(1.06),smoothstep(.36,.62,z1.g))*mix(1.,.80+.22*l2,w); N=bump(N,vP,l1*.0009+l2*.00030*w+(z2.g-.5)*.0010,.6); ro=.30; wet=.7; wrap=vec3(.34,.18,.17); }
 else if(gut){ float fo=(z2.r-.5)*.5+(z1.r-.5)*.5, ve=smoothstep(.040,.0,c1.a)*smoothstep(.40,.62,z1.g); alb*=mix(vec3(.55,.30,.27),vec3(1.04),smoothstep(.25,1.,hol))*(1.+fo*.30); alb=mix(alb,vec3(.50,.07,.07),ve*.42*w); N=bump(N,vP,fo*.0032+(z2.g-.5)*.0010,.55); if(mat==14) ao=mix(.45,1.,ao); if(mat==15){ float pa=smoothstep(.36,.12,c2.b); alb*=1.+pa*.18*w; N=bump(N,vP,pa*.0003*w,.6); } ro=.24; wet=.85; wrap=vec3(.32,.14,.11); }
 else if(mat==12||mat==20||mat==6){ float lo=smoothstep(.0,.13,c1.a); alb*=(.70+.36*lo)*(1.+(z2.r-.5)*.22); N=bump(N,vP,lo*.0016,.6); ro=.30; wet=.6; wrap=vec3(.30,.18,.09); }
 else if(mat==23){ float ve=smoothstep(.035,.0,c1.a); alb*=(1.+(z1.r-.5)*.30+(z2.r-.5)*.12)*(1.-.25*ve); N=bump(N,vP,(z1.g-.5)*.0030,.6); ro=.17; wet=1.; }
 else if(mat==21){ float ri=sin(vR.y*1250.)*.5+.5; alb*=mix(.80,1.04,ri)*(1.+(z2.r-.5)*.1)*mix(.55,1.,smoothstep(.1,.8,hol)); N=bump(N,vP,ri*.0004*w,.5); ro=.25; wet=.6; wrap=vec3(.28,.28,.30); }
 else if(mat==32){ alb*=1.+fl*.5; ro=.36; wet=.5; wrap=vec3(.2); }
 else { alb*=1.+(z1.r-.5)*.25+(z2.r-.5)*.12; N=bump(N,vP,(z2.g-.5)*.0014,.6); ro=.22; wet=.85; }`,
};
// ---------- which part is under the finger
const id = HEAD + IN + `layout(location=0) out vec4 o; layout(location=1) out vec4 o1; layout(location=2) out vec4 o2; uniform sampler2D uPart; uniform int uLay; ` + ARM + `
vec2 en(float v){ float x=floor(clamp((v+2.)/4.,0.,1.)*65535.+.5); return vec2(floor(x/256.),mod(x,256.))/255.; }
void main(){ if(texelFetch(uPart,ivec2(vI,0),0).a<.02||faded(vR)>.5) discard; o=vec4(float(vI&255)/255.,float(vI>>8)/255.,float(uLay)/255.,1.); o1=vec4(en(vR.x),en(vR.y)); o2=vec4(en(vR.z),0.,1.); }`;
const cast = HEAD + 'void main(){}', castArm = HEAD + 'in vec3 vR; ' + ARM + 'void main(){ if(faded(vR)>.5) discard; }'; // castArm: the same without the arm that has faded
// ---------- things to hold, and the room
// Flat things show every grain of a shade that flesh hides, so they take 20 looks. The middle and the five widest come first: when those six agree, the rest is spared.
const FINE = LIGHT.replace('for(int i=0;i<8;i++){ float r=sqrt((float(i)+.5)/8.),a=float(i)*2.39996;', 'for(int k=0;k<20;k++){ if(k==6&&(s<.01||s>5.99)){ s*=20./6.; break; } int i=k==0?0:20-k; float r=sqrt((float(i)+.5)/20.),a=float(i)*2.39996;').replace('s/=8.', 's/=20.');
// Plain shapes are one metre big: uK stretches them and uR rounds their edges (below 0: a ball or a cone, nothing to round). Shapes from gear.js come in metres, uK is then 1.
const thing = HEAD + `layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aC; uniform mat4 uVP, uM; uniform vec3 uK; uniform float uR; out vec3 vN, vP, vO; out vec4 vC;
void main(){ vec3 q=aP*uK, n=aN; if(uR>0.) q+=(normalize(aN)-2.*aP)*uR; else if(uR<0.) n=aN/uK; vec4 p=uM*vec4(q,1.); vP=p.xyz; vN=mat3(uM)*n; vO=q; vC=aC; gl_Position=uVP*p; }`;
// What a surface is made of (GEAR.STUFF): 1 rubber, 2 chrome, 3 chrome with a grip cut into it, 4 cast iron, 5 seat cover, 6 paint, 7 band, 8 wood, 9 foam, 10 cloth, 11 board, 12 mat. Fine grain fades out before it gets smaller than a dot.
const thingFace = HEAD + POLY + `in vec3 vN, vP, vO; in vec4 vC; uniform vec4 uC; uniform vec2 uMt; uniform float uMa; uniform vec3 uK; uniform sampler3D uNz; out vec4 o; ` + FINE + SHADE + `
vec3 grain(float f){ vec4 a=texture(uNz,vO*f); return vec3(a.r,a.g,texture(uNz,vO*f+.37).r)-.5; }
void main(){ vec3 N=normalize(vN), V=normalize(uEye-vP); if(dot(N,V)<0.) N=-N; vec3 S=N; int k=int(vC.a*255.+.5); vec3 c=uC.rgb; if(k==0) k=int(uMa+.5); else c=vC.rgb; c*=c; vec3 w=fwidth(vO); float px=max(w.x,max(w.y,w.z)), ro=uMt.x, f0=uMt.y, wet=0., wr=.06, ao=1.;
 if(k==1){ ro=.52; f0=.035; N=normalize(N+grain(45.)*.10*smoothstep(.006,.001,px)); c*=.92+.3*texture(uNz,vO*8.).r; }
 else if(k==2){ ro=.24; f0=.60; c*=.10; N=normalize(N+grain(6.)*.03); }
 else if(k==3){ ro=.40; f0=.50; float u=vO.x*420.,v=atan(vO.z,vO.y)*6.; float g=max(abs(sin(u+v)),abs(sin(u-v))),d=smoothstep(.0024,.0007,px); ro=mix(.44,.34+.2*g,d); c*=.13*mix(1.,.45+.9*g,d); f0*=mix(.86,.55+.5*g,d); }
 else if(k==4){ ro=.46; f0=.045; N=normalize(N+grain(30.)*.22*smoothstep(.008,.0015,px)); }
 else if(k==5){ ro=.44; f0=.045; vec4 a=texture(uNz,vO*38.); N=normalize(N+(grain(38.)*.12+vec3(0.,.0,.0))*smoothstep(.005,.0012,px)+grain(3.)*.05); c*=.94+.12*a.r; wr=.12; }
 else if(k==6){ ro=.34; f0=.05; wet=.5; }
 else if(k==7){ ro=.40; f0=.04; wr=.35; wet=.25; }
 else if(k==8){ vec3 ax=step(max(uK.yzx,uK.zxy),uK),q=vO*mix(vec3(34.),vec3(2.2),ax); float g=texture(uNz,q).r*.65+texture(uNz,q*2.3+.2).g*.35; c*=mix(vec3(.62,.55,.48),vec3(1.22,1.18,1.12),smoothstep(.25,.75,g)); ro=.46; f0=.04; wet=.35; }
 else if(k==9){ ro=.72; f0=.03; float d=smoothstep(.012,.003,px); vec3 g=grain(26.); N=normalize(N+g*.16*d); if(uK.y>.2){ vec2 r=vec2(atan(vO.z,vO.x)*2.8648,vO.y*22.); vec2 f=abs(fract(r)-.5); float t=smoothstep(.36,.45,max(f.x,f.y)); c*=mix(1.,.62,t*smoothstep(.02,.006,px)); ao*=1.-.25*t; } }
 else if(k==10){ ro=.95; f0=.02; wr=.25; vec2 r=vO.xz*520.+vO.y*300.; c*=mix(1.,.90+.1*sin(r.x)*sin(r.y),smoothstep(.0035,.001,px)); N=normalize(N+grain(7.)*.16); }
 else if(k==11){ ro=.46; f0=.04; wr=.10; c=mix(vec3(dot(c,vec3(.3,.5,.2))),c,.55)*1.05+.02; float g=texture(uNz,vO*vec3(3.,3.,3.)).r; c*=.985+.03*g; ro+=.06*(g-.5); }
 else if(k==12){ ro=.85; f0=.03; wr=.15; c*=.96+.10*texture(uNz,vO*60.).r*smoothstep(.006,.002,px); N=normalize(N+grain(50.)*.10*smoothstep(.006,.0015,px)); }
 ao*=1.-.42*exp(-max(vP.y,0.)*16.)*(.62-.38*S.y); // little light comes in where a thing stands on the floor
 vec3 L=film(lit(c,N,S,V,ro,f0,wet,vec3(wr),ao,vec3(0.,1.,0.),0.,shade(vP,S,dith(gl_FragCoord.xy)*6.2832))); o=vec4(sqrt(L)*uC.a,uC.a); }`;
// The room behind and under an exercise: a studio with a rounded back, so floor and wall run into each other. uWa: wall low, wall high, floor near, floor far. Only the empty dots of the picture are filled.
const back = HEAD + `out vec2 vU; void main(){ vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); vU=p; gl_Position=vec4(p,1.,1.); }`;
const backFace = HEAD + POLY + `in vec2 vU; uniform vec3 uEye, uCx, uCy, uCz, uAt; uniform vec2 uHalf; uniform vec3 uWa[4]; uniform float uNi; uniform sampler3D uNz; out vec4 o; float dith(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
void main(){ vec3 d=normalize(uCx*vU.x*uHalf.x+uCy*vU.y*uHalf.y-uCz); vec2 mid=uAt.xz; float dn=min(d.y,-1e-4), t=-uEye.y/dn; vec2 p=uEye.xz+d.xz*t-mid; float r=d.y<0.?length(p):1e3, far=smoothstep(1.1,4.2,r);
 vec3 fl=mix(uWa[2],uWa[3],smoothstep(.2,2.6,r)); // the floor, brightest round the figure
 float px=max(fwidth(p.x),fwidth(p.y)); vec2 g=abs(fract((p+mid)/.75+.5)-.5)*.75; float ln=1.-smoothstep(.0035,.0035+px*1.2,min(g.x,g.y)); fl*=1.-ln*mix(.045,.16,uNi)*smoothstep(3.2,.6,r)*min(1.,.007/px); // joints between big floor tiles lead the eye into the depth
 vec3 e=uEye+d*7.; float h=clamp((e.y+.2)/3.4,0.,1.); vec3 wa=mix(uWa[0],uWa[1],h); vec2 q=vec2(vU.x*.8,(vU.y-.12)); wa+=(uWa[0]-uWa[1])*.55*exp(-dot(q,q)*1.6); // a lamp's glow on the wall behind the figure
 vec3 c=mix(fl,wa,far); c*=1.-.10*smoothstep(.7,1.5,length(vU*vec2(.75,.8))); o=vec4(c+(dith(gl_FragCoord.xy)-.5)/200.,1.); }`;
// From the picture taken from below (how high the nearest thing hangs over each spot) to how dark the floor is there: x close by, y wide around. Blurred across, then down.
const near = HEAD + `uniform sampler2D uAo; uniform vec2 uDi; uniform float uFi; out vec4 o; void main(){ vec2 z=vec2(textureSize(uAo,0)), c=gl_FragCoord.xy/z; vec2 s=vec2(0.),w=vec2(0.); for(int i=-8;i<=8;i++){ float x=float(i)*.014; vec4 t=texture(uAo,c+uDi*x); vec2 v; if(uFi>0.){ float h=max(t.r*.5-.034,0.); v=vec2(exp(-h*30.),exp(-h*9.)*smoothstep(.45,.2,h)); } else v=t.rg; vec2 g=vec2(exp(-x*x/.00026),exp(-x*x/.0052)); s+=v*g; w+=g; } o=vec4(s/w,0.,1.); }`;
// The floor: a pale disc, dark where the body is near it, and the long soft shadow of the big light. uCm: how much stands on or hangs low over each spot, sharp and wide (uCk: middle, size, on).
const floorFace = HEAD + POLY + `in vec3 vN, vP; uniform vec4 uF[20]; uniform vec3 uFc; uniform float uFa, uFr, uSk, uNi, uBot; uniform sampler2D uCm; uniform vec4 uCk; out vec4 o; ` + FINE + `
vec2 under(vec2 p){ vec2 c=(p-uCk.xy)*uCk.z*.5+.5, e=smoothstep(vec2(.499),vec2(.40),abs(c-.5)); return texture(uCm,c).rg*e.x*e.y; }
void main(){ float s=0.,tn=dith(gl_FragCoord.xy)*6.2832; for(int i=0;i<20;i++){ if(uF[i].w<=0.) continue; vec2 d=(vP.xz-uF[i].xy)/(uF[i].z); s=1.-(1.-s)*(1.-uF[i].w*exp(-dot(d,d)*2.)); }
 float r=length(vP.xz), k=r<max(1.35,uFr*1.3)?1.-shade(vP,vec3(0.),tn):0.; s=1.-(1.-s*.92)*(1.-k*.44*uSk*smoothstep(1.35,.40,r)); // uNi: how dark the page is. A light page gets a soft grey shadow, a dark one a faint pool of light with a real shadow in it.
 if(uCk.w>0.){ vec2 u=under(vP.xz); s=1.-(1.-s*.5)*(1.-min(.95,u.x*mix(1.,.62,uNi)))*(1.-min(.8,u.y*mix(.85,.5,uNi))); if(uFr>1.15) s=max(s,k*.42*uSk*smoothstep(uFr*1.3,uFr*.5,r)); }
 float pool=max(uFa*(1.-smoothstep(uFr*.45,uFr,r)),uFa<0.?0.:.17*uNi*uSk*exp(-r*r*2.6)), q=min(.85,s*mix(.55,1.5,uNi))*(1.-smoothstep(uFr,uFr*1.4,r)); if(uFa<0.) pool=0.; vec3 c=mix(uFc,sqrt(mix(uFc*uFc,vec3(.42,.50,.72),uFa>0.?.5:1.)),uNi);
 o=vec4(mix(c*pool,mix(vec3(.17,.19,.31),vec3(.012,.016,.04),uNi),q),1.-(1.-pool)*(1.-q)); if(uBot>0.) o*=smoothstep(0.,uBot,gl_FragCoord.y); }`;
// ---------- the print: soft dark in the folds, worked out from the depth picture, then the finished picture
const screen = HEAD + `out vec2 vU; void main(){ vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.); vU=p*.5+.5; gl_Position=vec4(p,0.,1.); }`;
// uPj: x,y half size of the picture at one metre, z near, w far. uSz: used size of the depth picture in dots.
const DEPTH = `uniform highp sampler2D uDp; uniform vec4 uPj; uniform vec2 uSz, uOf; float far(float d){ float z=d*2.-1.; return 2.*uPj.z*uPj.w/(uPj.w+uPj.z-z*(uPj.w-uPj.z)); }
float zat(ivec2 p){ return far(texelFetch(uDp,clamp(p,ivec2(0),ivec2(uSz)-1),0).r); } vec3 pos(ivec2 p){ float z=zat(p); vec2 n=(vec2(p)+.5)/uSz*2.-1.+uOf; return vec3(n*uPj.xy*z,z); }
`;
const fold = HEAD + POLY + DEPTH + `uniform vec2 uRd; out vec4 o; void main(){ ivec2 q=ivec2(gl_FragCoord.xy)*2; float d0=texelFetch(uDp,min(q,ivec2(uSz)-1),0).r; if(d0>=1.){ o=vec4(1.,1.,1.,1.); return; } vec3 P=pos(q);
 vec3 x1=pos(q+ivec2(2,0))-P,x0=P-pos(q-ivec2(2,0)),y1=pos(q+ivec2(0,2))-P,y0=P-pos(q-ivec2(0,2)); vec3 dx=abs(x1.z)<abs(x0.z)?x1:x0,dy=abs(y1.z)<abs(y0.z)?y1:y0; vec3 N=normalize(cross(dy,dx)); if(dot(N,P)>0.) N=-N;
 float rp=min(uRd.x/(uPj.y*P.z)*uSz.y*.5,uSz.y*.12),s=0.; float t=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.2832; float R2=uRd.x*uRd.x;
 if(rp>1.5) for(int i=0;i<12;i++){ float a=(float(i)+.5)/12.,g=a*6.2832*3.+t; ivec2 w=q+ivec2(vec2(cos(g),sin(g))*a*rp); vec3 v=pos(w)-P; float vv=dot(v,v),vn=dot(v,N)-.0004*P.z; float f=max(R2-vv,0.)/R2; s+=f*f*max(vn/sqrt(vv+1e-7)-.06,0.); }
 float a=clamp(1.-s*uRd.y/12.,0.,1.); float z=clamp((P.z-uPj.z)/(uPj.w-uPj.z),0.,1.)*255.; o=vec4(a,floor(z)/255.,fract(z),1.); }`;
const soften = HEAD + `uniform sampler2D uAo; uniform ivec2 uDi, uMx; out vec4 o; float zz(vec4 c){ return c.g*255.+c.b; } void main(){ ivec2 p=ivec2(gl_FragCoord.xy); vec4 c=texelFetch(uAo,p,0); float z=zz(c),s=c.r*.28,w=.28; for(int i=-3;i<=3;i++){ if(i==0) continue; vec4 q=texelFetch(uAo,clamp(p+uDi*i,ivec2(0),uMx),0); float k=exp(-float(i*i)*.14)*.28*max(0.,1.-abs(zz(q)-z)*1.6); s+=q.r*k; w+=k; } o=vec4(s/w,c.gba); }`;
const print = HEAD + DEPTH + `uniform sampler2D uCo, uAo; uniform float uK; uniform vec2 uOr; out vec4 o; void main(){ ivec2 p=ivec2(gl_FragCoord.xy-uOr); vec4 c=texelFetch(uCo,p,0); if(uK>0.&&c.a>0.){ float d=texelFetch(uDp,p,0).r; if(d<1.){ float z=clamp((far(d)-uPj.z)/(uPj.w-uPj.z),0.,1.)*255.; vec2 h=vec2(p)*.5-.25; ivec2 b=ivec2(floor(h)); vec2 f=fract(h); float s=0.,w=0.; ivec2 mx=ivec2((uSz+1.)*.5)-1;
 for(int i=0;i<4;i++){ ivec2 k=ivec2(i&1,i>>1); vec4 q=texelFetch(uAo,clamp(b+k,ivec2(0),mx),0); float g=(k.x==1?f.x:1.-f.x)*(k.y==1?f.y:1.-f.y)*max(.002,1.-abs(q.g*255.+q.b-z)*1.6)+1e-4; s+=q.r*g; w+=g; } float a=mix(1.,s/w,uK); vec3 l=c.rgb/c.a; l*=l; l*=mix(vec3(a),vec3(1.),l*.45*(1.-a)); c.rgb=sqrt(l)*c.a; } }
 float n=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5; c.rgb+=n/255.*c.a; o=clamp(c,0.,1.); }`;

// ---------- the noise volume, made once on the phone
function noise(n = 64) {
  let s = 7; const rnd = () => (s = Math.imul(s ^ s >>> 15, 0x2c1b3c6d) + 0x9e3779b9 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296), out = new Uint8Array(n * n * n * 4);
  const soft = (m, ch, amp) => { const g = Float32Array.from({ length: m * m * m }, rnd), k = n / m, e = t => t * t * (3 - 2 * t); for (let z = 0, o = ch; z < n; z++) { const c = Math.floor(z / k), fz = e(z / k - c), c1 = (c + 1) % m; for (let y = 0; y < n; y++) { const b = Math.floor(y / k), fy = e(y / k - b), b1 = (b + 1) % m, r0 = (c * m + b) * m, r1 = (c * m + b1) * m, r2 = (c1 * m + b) * m, r3 = (c1 * m + b1) * m; for (let x = 0; x < n; x++, o += 4) { const a = Math.floor(x / k), fx = e(x / k - a), a1 = (a + 1) % m, q = r => g[r + a] + (g[r + a1] - g[r + a]) * fx, u = q(r0) + (q(r1) - q(r0)) * fy, v = q(r2) + (q(r3) - q(r2)) * fy; out[o] += (u + (v - u) * fz) * 255 * amp; } } } };
  soft(8, 0, .55); soft(16, 0, .3); soft(32, 0, .15); soft(16, 1, .6); soft(32, 1, .4);
  const m = 8, k = n / m, P = Float32Array.from({ length: m * m * m * 3 }, () => .12 + .76 * rnd());
  for (let z = 0, o = 2; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++, o += 4) { const p = [(x + .5) / k, (y + .5) / k, (z + .5) / k], c = p.map(Math.floor); let a = 9, b = 9; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let l = -1; l < 2; l++) { const X = c[0] + l, Y = c[1] + j, Z = c[2] + i, q = (((Z + m) % m * m + (Y + m) % m) * m + (X + m) % m) * 3, d = (X + P[q] - p[0]) ** 2 + (Y + P[q + 1] - p[1]) ** 2 + (Z + P[q + 2] - p[2]) ** 2; if (d < a) { b = a; a = d; } else if (d < b) b = d; } a = Math.sqrt(a); b = Math.sqrt(b); out[o] = Math.min(1, a) * 255; out[o + 1] = Math.min(1, (b - a) * 1.6) * 255; }
  return { n, data: out };
}
window.LOOK = { vertex, castArm, surface: (k, cut, ghost) => surface(k, cut).replace(/@([A-Z]+)@/g, (_, n) => ghost && (n === 'SKIN' || n === 'SOFT') ? ' ao=mix(.4,1.,ao); ro=.5; f0=.03;' : PART[n]), PART, id, cast, thing, thingFace, floorFace, near, back, backFace, screen, fold, soften, print, noise };
}
