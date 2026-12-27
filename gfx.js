// Görüntü: üretilen dokular, ışıklandırma ve ışıma.
'use strict';
const V3 = THREE.Vector3;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const hex = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
const hash = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177); h = Math.imul(h ^ h >>> 13, 1103515245); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const rngOf = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const smooth = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
// yumuşak 3B gürültü
function noise3(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); x -= X; y -= Y; z -= Z; const u = x * x * (3 - 2 * x), v = y * y * (3 - 2 * y), w = z * z * (3 - 2 * z);
  return lerp(lerp(lerp(hash(X, Y, Z), hash(X + 1, Y, Z), u), lerp(hash(X, Y + 1, Z), hash(X + 1, Y + 1, Z), u), v), lerp(lerp(hash(X, Y, Z + 1), hash(X + 1, Y, Z + 1), u), lerp(hash(X, Y + 1, Z + 1), hash(X + 1, Y + 1, Z + 1), u), v), w);
}

/* ---- döşenebilir dokular: rg = yüzey eğimi, b = yükseklik, a = renk değişimi ---- */
const TS = 512;
function vnoise(cells, seed) {
  const g = new Float32Array(cells * cells); for (let i = 0; i < g.length; i++) g[i] = hash(i, seed, 7);
  const o = new Float32Array(TS * TS), s = cells / TS;
  for (let y = 0; y < TS; y++) { const fy = y * s, Y = fy | 0, v = fy - Y, vv = v * v * (3 - 2 * v), r0 = Y * cells, r1 = (Y + 1) % cells * cells; for (let x = 0; x < TS; x++) { const fx = x * s, X = fx | 0, u = fx - X, uu = u * u * (3 - 2 * u), X1 = (X + 1) % cells, a = g[r0 + X], b = g[r0 + X1], c = g[r1 + X], d = g[r1 + X1]; o[y * TS + x] = a + (b - a) * uu + (c - a + (a - b - c + d) * uu) * vv; } }
  return o;
}
function worley(cells, seed, warp, amt) {
  const f1 = new Float32Array(TS * TS), ed = new Float32Array(TS * TS), id = new Float32Array(TS * TS), sl = new Float32Array(TS * TS), px = [], py = []; for (let i = 0; i < cells * cells; i++) { px.push(hash(i, seed, 1)); py.push(hash(i, seed, 2)); }
  for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) {
    const i = y * TS + x, w = warp ? (warp[i] - .5) * amt : 0, fx = x / TS * cells + w, fy = y / TS * cells - w, X = Math.floor(fx), Y = Math.floor(fy); let a = 9, b = 9, q = 0, ox = 0, oy = 0;
    for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) { const c = ((Y + j + cells) % cells) * cells + (X + k + cells) % cells, dx = X + k + px[c] - fx, dy = Y + j + py[c] - fy, d = dx * dx + dy * dy; if (d < a) { b = a; a = d; q = c; ox = dx; oy = dy; } else if (d < b) b = d; }
    a = Math.sqrt(a); f1[i] = a; ed[i] = Math.sqrt(b) - a; id[i] = px[q]; sl[i] = ox * (hash(q, seed, 8) - .5) * 2 + oy * (hash(q, seed, 9) - .5) * 2;
  }
  return { f1, ed, id, sl };
}
function pack(h, c, k) {
  const d = new Uint8Array(TS * TS * 4), m = TS - 1;
  for (let y = 0; y < TS; y++) for (let x = 0; x < TS; x++) { const i = y * TS + x, dx = h[y * TS + (x + 1 & m)] - h[y * TS + (x - 1 & m)], dy = h[(y + 1 & m) * TS + x] - h[(y - 1 & m) * TS + x]; d[i * 4] = clamp(128 - dx * k, 0, 255); d[i * 4 + 1] = clamp(128 - dy * k, 0, 255); d[i * 4 + 2] = clamp(h[i] * 255, 0, 255); d[i * 4 + 3] = clamp(c[i] * 255, 0, 255); }
  const t = new THREE.DataTexture(d, TS, TS, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
const TEX = (() => {
  const o = [4, 8, 16, 32, 64, 128].map((c, i) => vnoise(c, i + 1)), n = TS * TS, h = new Float32Array(n), c = new Float32Array(n), h2 = new Float32Array(n), c2 = new Float32Array(n);
  const w1 = worley(7, 3, o[3], .5), w2 = worley(19, 4, o[4], .4), w3 = worley(52, 9, o[5], .5), g1 = worley(12, 5, o[2], .3), g2 = worley(34, 6, null, 0), m1 = worley(15, 5, o[3], .55), m2 = worley(40, 6, o[4], .4), h4 = new Float32Array(n), c4 = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const f = o[0][i] * .4 + o[1][i] * .25 + o[2][i] * .15 + o[3][i] * .1 + o[4][i] * .06 + o[5][i] * .04, rid = 1 - Math.abs(o[2][i] - .5) * 2;
    // kaya: kırık levhalar, ince çatlak ağı, taneli kırık yüzey
    const gr = hash(i, 5, 3) - .5, cr = (1 - smooth(0, .05 + o[4][i] * .06, w1.ed[i])) * smooth(.35, .6, o[2][i]);
    h[i] = clamp(.3 + w1.id[i] * .15 + w1.sl[i] * .3 + w2.id[i] * .08 + w2.sl[i] * .19 + w3.sl[i] * .075 + w3.id[i] * .035 + (f - .5) * .34 + rid * .04 + (o[5][i] - .5) * .035 + gr * .012 - (1 - smooth(0, .03, w1.ed[i])) * .07 - cr * .06, 0, 1);
    c[i] = clamp(.14 + f * .5 + w2.id[i] * .15 + w3.id[i] * .12 + o[5][i] * .1 + gr * .1 - cr * .2, 0, 1);
    // çakıl: kumaş, sıva ve boya dokusu
    const p = g1.id[i] > .45 ? Math.max(0, 1 - g1.f1[i] * 2.1) : 0, q = Math.max(0, 1 - g2.f1[i] * 1.7); h2[i] = clamp(Math.sqrt(p) * .42 + Math.sqrt(q) * .16 * g2.id[i] + f * .34 + o[5][i] * .08, 0, 1);
    c2[i] = clamp(.18 + f * .45 + (p > 0 ? g1.id[i] * .28 : 0) + q * g2.id[i] * .14 + o[5][i] * .1, 0, 1);
    // moloz: köşeli taşlar, aralarında toprak
    const p1 = m1.id[i] > .52 ? smooth(.03, .22, m1.ed[i]) : 0, q1 = m2.id[i] > .3 ? smooth(.02, .3, m2.ed[i]) : 0, k = p1; h4[i] = clamp(f * .3 + .1 + k * (.26 + m1.sl[i] * .3) + (1 - k) * q1 * (.13 + m2.sl[i] * .16) + (w3.sl[i] * .05 + gr * .02) + (o[5][i] - .5) * .06, 0, 1);
    c4[i] = clamp(.2 + f * .4 + k * (m1.id[i] - .72) * .5 + (1 - k) * q1 * (m2.id[i] - .6) * .3 + w3.id[i] * .08 + gr * .1 - (p1 > 0 && p1 < .6 ? .1 : 0), 0, 1);
  }
  // çim: üst üste binen kısa yapraklar
  const h3 = new Float32Array(n), c3 = new Float32Array(n), R = rngOf(12); for (let i = 0; i < n; i++) { h3[i] = o[4][i] * .12 + o[5][i] * .08; c3[i] = .2 + o[3][i] * .12 + o[5][i] * .1; }
  for (let k = 0; k < 11000; k++) { const x = R() * TS, y = R() * TS, a = R() * 6.283, l = 9 + R() * 17, q = o[2][(y | 0) * TS + (x | 0)], H = .3 + R() * .5 + q * .2, C = .3 + R() * .34 + q * .22, bd = (R() - .5) * .09, m = TS - 1; let X = x, Y = y, A = a; for (let j = 0; j < l; j++) { const t = j / l, v = H * (.45 + .55 * t), w = t < .7 ? 1 : 0; for (let e = 0; e <= w; e++) { const i = ((Y + (Math.abs(Math.cos(A)) > .7 ? e : 0)) & m) * TS + ((X + (Math.abs(Math.cos(A)) > .7 ? 0 : e)) & m); if (v > h3[i]) { h3[i] = v; c3[i] = C * (.62 + .5 * t) * (e ? .8 : 1); } } X += Math.cos(A); Y += Math.sin(A); A += bd; } }
  return { rock: pack(h, c, 820), ground: pack(h2, c2, 780), rubble: pack(h4, c4, 780), turf: pack(h3, c3, 190) };
})();

/* ---- ortak gölgelendirici. aM = (malzeme, köşe karanlığı, gökyüzü payı) ----
   0 kaya, 1 ahşap, 2 metal, 3 deri ve kumaş, 4 kristal, 5 canlı, 6 ot */
const SUN = new V3(-.28, .42, -.86).normalize();
const U = { uT: { value: 0 }, uLamp: { value: new V3() }, uLR: { value: 10 }, uLC: { value: new V3(1, .7, .4) }, uAmb: { value: new V3() }, uFog: { value: new THREE.Color() }, uFar: { value: 20 }, uCam: { value: new V3() }, uGlow: { value: 0 }, uSun: { value: SUN }, tR: { value: TEX.rock }, tG: { value: TEX.ground }, tO: { value: TEX.turf }, tM: { value: TEX.rubble }, uCut: { value: 0 }, uHP: { value: new V3(0, -99, 0) }, uHD: { value: new V3(0, 0, -1) }, uHead: { value: 0 }, tSM: { value: null }, uSMM: { value: new THREE.Matrix4() }, uSMk: { value: 0 }, tSD: { value: null }, uSDM: { value: new THREE.Matrix4() }, uSDk: { value: 0 }, uTint: { value: new THREE.Vector4(1, 1, 1, 0) }, uSh: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, -999, 0, 1)) } };
const VERT = `attribute vec3 aC,aG,aM;attribute float aE;varying vec3 vC,vG,vW,vP,vN,vM,vQ;varying float vE;
void main(){vQ=normal;vC=aC;vG=aG;vE=aE;vM=aM;vP=position;mat4 m=modelMatrix;
#ifdef USE_INSTANCING
m=modelMatrix*instanceMatrix;
#endif
vec4 w=m*vec4(position,1.);vW=w.xyz;vN=mat3(m)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`;
// filmsel ton: parlak yerler beyaza yumuşak kayar, renkler hafif solar
const TONE = `vec3 tone(vec3 x){float l=dot(x,vec3(.3,.55,.15));x=mix(vec3(l),x,.93-.3*smoothstep(1.8,8.,l))*.92;x=pow(clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.),vec3(.4545));return x*.975+vec3(.012,.012,.017)*(1.-x);}`;
/* gölge: tSM duran güneş haritası, tSD her karede çizilen küçük harita (uSDk<0 madencinin güneş gölgesi, >0 baret feneri).
   shadow(w) güneş payı, spotSh(w) fener payı; w yüzeyden normal yönünde biraz kaydırılmış dünya konumu */
const SHF = `uniform sampler2D tSM,tSD;uniform mat4 uSMM,uSDM;uniform float uSMk,uSDk;const vec4 UPK=vec4(1.,1./255.,1./65025.,1./16581375.);
float pcf(sampler2D t,vec3 p,float z){vec2 q=p.xy*z-.5,f=fract(q),b=(floor(q)+.5)/z;float e=1./z,s=0.;vec3 X=vec3(1.-f.x,1.,f.x),Y=vec3(1.-f.y,1.,f.y);
#define TP(i,j) step(p.z,dot(texture2D(t,b+vec2(i,j)*e),UPK))
s+=Y.x*dot(X,vec3(TP(-1.,-1.),TP(0.,-1.),TP(1.,-1.)));s+=Y.y*dot(X,vec3(TP(-1.,0.),TP(0.,0.),TP(1.,0.)));s+=Y.z*dot(X,vec3(TP(-1.,1.),TP(0.,1.),TP(1.,1.)));return s*.25;}
float shStat(vec3 w){if(uSMk<.5)return 1.;vec3 p=(uSMM*vec4(w,1.)).xyz*.5+.5;vec2 e=abs(p.xy-.5);float m=max(e.x,e.y);if(m>.495||p.z>1.)return 1.;p.z-=.0002;return mix(pcf(tSM,p,2048.),1.,smoothstep(.44,.49,m));}
float shDyn(vec3 w){if(uSDk>-.01)return 1.;vec3 p=(uSDM*vec4(w,1.)).xyz*.5+.5;vec2 e=abs(p.xy-.5);if(max(e.x,e.y)>.495||p.z>1.)return 1.;p.z-=.001;return mix(1.,pcf(tSD,p,768.),-uSDk);}
float shadow(vec3 w){float s=shStat(w);return s>0.?s*shDyn(w):0.;}
float spotSh(vec3 w){if(uSDk<.01)return 1.;vec4 q=uSDM*vec4(w,1.);if(q.w<.05)return 1.;vec3 p=vec3(q.xy/q.w*.5+.5,q.z*.5+.5);vec2 e=abs(p.xy-.5);if(max(e.x,e.y)>.495||p.z>1.)return 1.;p.z-=.0014;return mix(1.,pcf(tSD,p,768.),uSDk);}`;
// güneş ve gök renkleri: karakter gölgelendiricisi de kullanabilir
const SUNC = 'vec3(2.45,1.8,1.2)', SKYC = 'mix(vec3(.2,.17,.13),vec3(.4,.49,.64),.5+.5*N.y)';
const FRAG = `precision highp float;varying vec3 vC,vG,vW,vP,vN,vM,vQ;varying float vE;uniform float uT,uLR,uFar,uGlow;uniform vec3 uLamp,uLC,uAmb,uFog,uCam,uSun,uHP,uHD;uniform float uCut,uHead,uSkyA;uniform vec4 uTint;uniform vec4 uSh[4];uniform sampler2D tR,tG,tO,tM;${TONE}${SHF}
void main(){float SK=vM.z+uSkyA;
 vec3 vv=uCam-vW;float vd=length(vv);vec3 V=vv/vd;float fog=smoothstep(uFar*.12,uFar,vd);vec3 al=pow(vC,vec3(2.2));
 float pulse=.86+.14*sin(uT*2.4+vW.x*1.7+vW.z);
 if(vM.x<.5&&vd<uCut&&!gl_FrontFacing||vM.x>.5&&uCut>0.&&vd<uCut-.5)discard;
 if(uGlow>.5){gl_FragColor=vec4(al*vE*pulse*(1.-fog)*1.5,1.);return;}
 float far1=1.-smoothstep(5.,16.,vd);
 vec3 N=normalize(vN),N0=N;float M=vM.x,ao=vM.y,sp=.12,sh=16.,wr=0.;vec3 em=al*vE*pulse*(vE>.9?1.5:2.2);vec3 env=vec3(0.),sc=vec3(1.);
 if(M<.5){ // kaya ve toprak: payı sıfır olan yön okunmaz
  vec3 w=pow(abs(normalize(vQ)),vec3(5.));w=max(w/(w.x+w.y+w.z)-.05,0.);w/=w.x+w.y+w.z;float up=smoothstep(.45,.8,N.y),dt=far1*1.1,hh=0.,cv=0.,cd=0.,gs=smoothstep(.005,.05,vC.g-vC.r)*smoothstep(.3,.7,SK)*up;vec3 dn=vec3(0.);
  float big=texture2D(tR,vec2(vP.x+vP.z*.6,vP.y*1.6+vP.z*.7)*.055).w;
  if(w.x>0.){vec4 t=texture2D(tR,vP.zy*.31);vec2 n=t.xy*2.-1.;float d=.52;if(far1>0.){vec4 e=texture2D(tR,vP.zy*1.13+.2);n+=(e.xy-.5)*dt;d=mix(d,e.w,far1);}dn+=vec3(0.,n.y,n.x)*w.x;hh+=t.z*w.x;cv+=t.w*w.x;cd+=d*w.x;}
  if(w.z>0.){vec4 t=texture2D(tR,vP.xy*.31+.71);vec2 n=t.xy*2.-1.;float d=.52;if(far1>0.){vec4 e=texture2D(tR,vP.xy*1.13+.5);n+=(e.xy-.5)*dt;d=mix(d,e.w,far1);}dn+=vec3(n.x,n.y,0.)*w.z;hh+=t.z*w.z;cv+=t.w*w.z;cd+=d*w.z;}
  if(w.y>0.){vec4 t=vec4(0.);float d=0.;vec2 r=vec2(vP.x*.8-vP.z*.6,vP.x*.6+vP.z*.8);float k=smoothstep(.48,.62,big);
   if(up<1.){vec4 e=texture2D(tR,vP.xz*.31+.37);t+=e*(1.-up);d+=.52*(1.-up);}
   if(up>gs){vec4 e=vec4(0.);if(k<1.)e+=texture2D(tM,vP.xz*.42)*(1.-k);if(k>0.){vec4 q=texture2D(tM,r*.29+.3);vec2 n=q.xy-.5;q.xy=vec2(n.x*.8+n.y*.6,n.y*.8-n.x*.6)+.5;e+=q*k;}float f=.52;if(far1>0.){vec4 q=texture2D(tM,vP.xz*1.37);e.xy+=(q.xy-.5)*dt*.5;f=mix(f,q.w,far1);}t+=e*(up-gs);d+=f*(up-gs);}
   if(gs>0.){vec4 e=mix(texture2D(tO,vP.xz*.62),texture2D(tO,r*.23+.4),.35+.4*k);e.xy=(e.xy-.5)*.8+.5;float f=smoothstep(9.,45.,vd);e.zw=mix(e.zw,vec2(.5,.46),f*.55);t+=e*gs;d+=.52*gs;}
   vec2 n=t.xy*2.-1.;dn+=vec3(n.x,0.,n.y)*w.y;hh+=t.z*w.y;cv+=t.w*w.y;cd+=d*w.y;}
  N=normalize(N+dn);
  float gr=dot(al,vec3(.3,.5,.2));al=mix(vec3(gr)*vec3(1.1,1.,.88),al,mix(.12+.34*big,.86,gs));al=mix(al,al*vec3(1.35,1.03,.72),gs*smoothstep(.46,.74,big+cv*.3-.12)*.7);if(gs>0.){vec2 r2=vec2(vP.x*.8-vP.z*.6,vP.x*.6+vP.z*.8);float q=texture2D(tR,vP.xz*.017+.2).w*texture2D(tR,r2*.041).w*2.;al*=1.+(q*2.-1.)*gs*.75;}
  al*=(.3+1.25*cv)*(.55+.9*cd)*(.66+.68*big)*(.8+.2*SK);ao*=smoothstep(-.08,.5,hh);
  float wet=smoothstep(.5,.7,big+.18*(1.-hh))*(1.-SK*.8);sp=mix(.04,.24,wet);sh=mix(9.,36.,wet);sp*=.35+.65*far1;al*=mix(1.,.7,wet);
 }else{ if(dot(N,V)<0.)N=-N;
 if(M<1.5){vec4 g=texture2D(tR,vec2((vP.x+vP.z)*1.9,vP.y*.22)),k=texture2D(tR,vec2((vP.x-vP.z)*7.,vP.y*.5));al=mix(vec3(dot(al,vec3(.33))),al,.9)*(.5+.75*g.w)*(.6+.7*k.w);N=normalize(N+vec3(g.x-.5,0.,k.x-.5)*.25);ao*=.7+.45*g.z;sp=.1;}
 else if(M<2.5){ // metal: ufuk çizgili yansıma, çizik ve kir
  vec4 s=texture2D(tR,(vP.xy+vP.zz*.7)*2.3);float gm=texture2D(tR,(vP.xz+vP.yy*.6)*.43).w;N=normalize(N+vec3(s.xy-.5,0.)*.3);vec3 r=reflect(-V,N);float f=pow(1.-max(dot(N,V),0.),4.),rg=smoothstep(.34,.66,gm+s.w*.4-.14);al=mix(al,al*vec3(.5,.42,.36),rg*.7);
  vec3 sk=mix(vec3(.16,.13,.1),mix(vec3(.95,.86,.76),vec3(.34,.46,.62),smoothstep(.0,.6,r.y)),smoothstep(-.12,.14,r.y+(s.z-.5)*.3))*SK+vec3(1.6,1.2,.8)*SK*pow(max(dot(r,uSun),0.),14.);
  env=mix(al,vec3(1.),f*.5)*(vec3(.07,.065,.07)+uLC*.4*smoothstep(-.3,.9,r.y)+sk*1.1)*mix(1.,.38,rg)*(.55+.7*s.w);al*=mix(.22,.5,rg)*(.4+s.w);sc=al*1.6+.12;sp=mix(1.8,.35,rg);sh=mix(60.,18.,rg);}
 else if(M<3.5){vec4 s=texture2D(tG,(vP.xy+vP.zz)*5.);float b=texture2D(tR,(vP.xy+vP.zz*.8)*.33).w;N=normalize(N+vec3(s.xy-.5,0.)*.7);al*=(.45+.95*s.w)*(.66+.66*b);ao*=.55+.6*s.z;sp=.12;sh=14.;}
 else if(M<4.5){ // kristal: içeriden gelen damarlar, kenarda ışık kırılması
  float nv=abs(dot(N,V)),f=pow(1.-nv,2.5);vec2 u=(vP.xy+vP.zx*.6)*1.7;vec4 a=texture2D(tR,u+V.xy*.1),b=texture2D(tR,u*.6-V.xz*.22+N.xy*.3);float i=a.w*b.w*2.;vec3 r=reflect(-V,N);
  em*=.2+1.5*i*i+f*.6;al=mix(al*al*.7,al,i)*(.18+.75*i);env=(al+.12)*f*(.5+uLC)+al*uLC*smoothstep(.2,.9,b.x)*.5+vec3(.5,.6,.72)*SK*(.08+f)*smoothstep(-.1,.5,r.y);N=normalize(N+vec3(a.xy-.5,0.)*.18);sc=al*2.+.15;sp=2.2;sh=110.;wr=.35;}
 else if(M>8.5){ // havuz suyu
  vec2 u=vW.xz*.4;vec4 a=texture2D(tR,u+uT*.02),b=texture2D(tR,u.yx*1.7-uT*.03);N=normalize(vec3(a.x+b.x-1.,2.2,a.y+b.y-1.));vec3 r=reflect(-V,N);float f=.05+.95*pow(1.-max(dot(N,V),0.),4.);al*=.35+.6*b.w;env=mix(vec3(.7,.66,.6),vec3(.3,.44,.62),smoothstep(.1,.7,r.y))*SK*(f+.06);sp=2.6;sh=120.;}
 else if(M>7.5){ // pencere: koyu cam, gök yansıması, içeride sıcak ışık
  vec3 r=reflect(-V,N);float f=.07+.93*pow(1.-abs(dot(N,V)),4.),g=texture2D(tR,(vP.xy+vP.zz)*.31).w;float in1=smoothstep(.52,.72,texture2D(tR,(vP.xz+vP.yy*.3)*.21-V.xz*.05).w+.04);em=al*vE*(.25+3.4*in1);env=mix(vec3(.16,.14,.11),mix(vec3(.75,.72,.68),vec3(.3,.42,.6),smoothstep(.05,.6,r.y)),smoothstep(-.35,.1,r.y+(g-.5)*.3))*SK*(f+.09)*(.6+.7*g);al=vec3(.018,.02,.024);sp=2.;sh=120.;}
 else if(M>6.5){float s=texture2D(tG,(vP.xy+vP.zz)*3.).w,e=texture2D(tR,(vP.xy+vP.zz)*6.).w,b=texture2D(tR,(vP.xz+vP.yy)*.43).w;al*=(.55+.45*s)*(.7+.5*b);al=mix(al,vec3(.17,.13,.1)*s,smoothstep(.6,.72,e+b*.18-.09)*.8);sp=.55;sh=40.;vec3 r=reflect(-V,N);env=vec3(.4,.48,.6)*SK*(.03+.4*pow(1.-max(dot(N,V),0.),4.))*smoothstep(-.1,.5,r.y);}
 else if(M<5.5){float s=texture2D(tG,(vP.xy+vP.zz)*2.1).w,b=texture2D(tR,(vP.xz+vP.yy)*.9).w,f=1.-max(dot(N,V),0.);al*=(.5+.85*s)*(.6+.75*b);al+=al*f*f*.5;wr=.3;sp=.3;sh=28.;}
 else{wr=.8;sp=.08;ao*=smoothstep(-.02,.3,fract(vP.y)+step(1.,abs(vP.y)))*.7+.3;} }
 if(vM.z>.9&&(M<.5||M>5.5&&M<6.5)&&uTint.w>0.)al=mix(al,vec3(dot(al,vec3(.35,.5,.15)))*uTint.xyz,uTint.w*smoothstep(-.1,.4,N.y+wr));
 for(int i=0;i<4;i++){vec3 q=vW-uSh[i].xyz;float r=uSh[i].w;ao*=1.-.68*exp(-dot(q.xz,q.xz)/(r*r))*smoothstep(.5,0.,abs(q.y))*max(N0.y,0.);}
 // sırt feneri: yakın, yumuşak; duvara yapışınca patlamaz
 vec3 L=uLamp-vW;float d=length(L);L/=max(d,.01);float at=3./(1.+d*d*.17)*smoothstep(uLR*1.25,uLR*.35,d)*(.6+.4*smoothstep(.2,2.6,d));
 float nl=max(dot(N,L)+wr,0.)/(1.+wr);float ss=pow(max(dot(N,normalize(L+V)),0.),sh)*sp*(sh+8.)*.035*smoothstep(0.,.1,nl);vec3 lamp=uLC*at;
 // baret feneri: gölge düşüren ana ışık
 vec3 hl=vW-uHP;float hd=length(hl);hl/=max(hd,.01);float hn=max(dot(N,-hl)+wr,0.)/(1.+wr),cn=dot(hl,uHD);vec3 head=vec3(0.);float hs=0.;
 cn=uHead*(smoothstep(.72,.97,cn)*.8+.2*smoothstep(.95,.995,cn))*(.4+.6*smoothstep(.4,3.4,hd))*10.5/(1.+hd*hd*.08)*smoothstep(uLR*2.4,uLR*.7,hd);
 if(cn>.004){cn*=spotSh(vW+N0*(.025+hd*.006));head=vec3(1.,.87,.68)*cn*hn;hs=cn*pow(max(dot(N,normalize(V-hl)),0.),sh)*sp*(sh+8.)*.03*smoothstep(0.,.1,hn);}
 // maden ışıması: soluk, aşağıdan ve yandan; fenerin duvarlardan dönen ışığı
 vec3 g0=mix(vec3(dot(vG,vec3(.4,.4,.2)))*vec3(1.06,1.,.9),vG,.3);vec3 gl=g0*g0*.36*(.72+.28*N.y*sign(uCam.y-vW.y+.01))+uLC*.11*smoothstep(uLR*1.5,0.,d)*(.7+.3*N.y);
 vec3 sun=vec3(0.),s2=sun,sky=sun;if(SK>.02){float sn=max(dot(N,uSun)+wr,0.)/(1.+wr);if(sn>0.){sn*=shadow(vW+N0*.055+uSun*.02);sun=SK*${SUNC}*sn;s2=vec3(2.2,1.7,1.15)*(pow(max(dot(N,normalize(uSun+V)),0.),sh)*sp*SK*step(.001,sn));}sky=SK*${SKYC};}
 vec3 c=al*((uAmb+gl+sky)*ao+sun*(.7+.3*ao)+(lamp*nl+head)*(.35+.65*ao))+(lamp*ss+vec3(1.,.9,.75)*hs+s2)*sc*ao+env*(.3+.7*ao)*min(at*.4+cn*.25+.2+SK,1.3)+em;
 c=mix(tone(c),uFog,fog);c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)-.5)*.006;gl_FragColor=vec4(c,1.);}`;
const shader = u => new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, vertexShader: VERT, fragmentShader: FRAG });
U.uSkyA = { value: 0 }; const MAT = shader(U); let GM = MAT;
const CHU = { uFill: { value: new V3(.1, .1, .11) }, uSkyA: { value: 0 }, uLamp: { value: new V3() }, uLC: { value: new V3(.6, .5, .4) }, uLR: { value: 12 }, uCut: { value: 0 } }, CHMAT = shader({ ...U, ...CHU });

/* ---- gölge haritaları: duran güneş haritası yalnız sahne değişince, küçük harita her karede çizilir ---- */
const Shadow = (() => {
  const PK = 'precision highp float;vec4 pk(float d){vec4 e=fract(min(d,.9999)*vec4(1.,255.,65025.,16581375.));e-=e.yzww*vec4(1./255.,1./255.,1./255.,0.);return e;}', FAR = 26, Z = ['gl_FragCoord.z', '1./gl_FragCoord.w/' + FAR + '.'];
  const mt = (v, f, u) => new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, vertexShader: v, fragmentShader: PK + f }), VS0 = 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', D = Z.map(z => mt(VS0, `void main(){gl_FragColor=pk(${z});}`, {}));
  // yaprak kartları deliklidir, madenciler iskeletle bükülür: her malzemenin derinlik eşi bir kez üretilir
  const alt = [new WeakMap(), new WeakMap()], depthOf = (o, k) => { const m = o.material, u = m.uniforms; if (!u || !u.t && !u.B) return D[k]; let q = alt[k].get(m); if (!q) alt[k].set(m, q = u.B ? mt(m.vertexShader, `void main(){gl_FragColor=pk(${Z[k]});}`, u) : mt('varying vec2 u;void main(){u=uv;' + VS0.slice(12), `varying vec2 u;uniform sampler2D t;void main(){if(texture2D(t,u).a<.5)discard;gl_FragColor=pk(${Z[k]});}`, { t: u.t })); return q; };
  // çizilecekler 5. katmana alınır; roots sahneden koparılmadan ortak listeyle çizilir
  const cs = new THREE.Scene(), roots = [], list = [], mats = []; cs.autoUpdate = false; cs.children = roots;
  const take = (o, skip) => { if (!o.visible || skip && skip.includes(o)) return; if (o.isMesh && !o.isInstancedMesh && !o.noSh && o.material.uniforms) { list.push(o); o.layers.enable(5); } for (const c of o.children) take(c, skip); }, add = (o, skip) => { roots.push(o); take(o, skip); };
  const pass = (R, rt, cam, k) => { const ac = R.autoClear; for (let i = 0; i < list.length; i++) { mats[i] = list[i].material; list[i].material = depthOf(list[i], k); } R.autoClear = false; R.setRenderTarget(rt); R.setClearColor(0xffffff, 1); R.clear(); R.render(cs, cam); R.setRenderTarget(null); R.autoClear = ac; for (let i = 0; i < list.length; i++) { list[i].material = mats[i]; list[i].layers.disable(5); } list.length = mats.length = roots.length = 0; };
  const mk = n => new THREE.WebGLRenderTarget(n, n, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, stencilBuffer: false }), sc = new THREE.OrthographicCamera(-34, 34, 34, -34, 1, 140), dc = new THREE.OrthographicCamera(-3.2, 3.2, 3.2, -3.2, 1, 44), pc = new THREE.PerspectiveCamera(92, 1, .12, FAR), v = new V3(), O = new V3(); let rs = null, rd = null; for (const c of [sc, dc, pc]) c.layers.set(5);
  return {
    own: 0, add, // own: haritadaki sahne (1 köy, 2 yeryüzü, 0 yok)
    run(R, scn, hide, sun, own = 1, at = O) { rs ||= mk(2048); if (scn) { scn.updateMatrixWorld(); add(scn, hide); } else for (const o of roots) o.updateWorldMatrix(true, true); sc.position.copy(sun).multiplyScalar(70).add(at); sc.lookAt(at); sc.updateMatrixWorld(); pass(R, rs, sc, 0); U.tSM.value = rs.texture; U.uSMM.value.multiplyMatrices(sc.projectionMatrix, sc.matrixWorldInverse); this.own = own; },
    // madencinin güneş gölgesi: önce add ile parçalar verilir; kutu doku adımlarıyla kayar, kenar titremez
    man(R, at, sun, k, h = 3.2) { rd ||= mk(768); if (dc.top !== h) { dc.top = dc.right = h; dc.left = dc.bottom = -h; dc.updateProjectionMatrix(); } for (const o of roots) o.updateWorldMatrix(true, true); dc.position.copy(sun).multiplyScalar(20).add(at); dc.lookAt(at); dc.updateMatrixWorld(); const e = h / 384; v.setFromMatrixPosition(dc.matrixWorld).applyQuaternion(dc.quaternion.conjugate()); dc.quaternion.conjugate(); v.set(Math.round(v.x / e) * e - v.x, Math.round(v.y / e) * e - v.y, 0).applyQuaternion(dc.quaternion); dc.position.add(v); dc.updateMatrixWorld(); pass(R, rd, dc, 0); U.tSD.value = rd.texture; U.uSDM.value.multiplyMatrices(dc.projectionMatrix, dc.matrixWorldInverse); U.uSDk.value = -k; },
    // baret feneri: derinlik doğrusal, z satırı buna göre değiştirilir
    lamp(R, at, dir, k) { rd ||= mk(768); for (const o of roots) o.updateMatrixWorld(); pc.position.copy(at); pc.lookAt(v.copy(at).add(dir)); pc.updateMatrixWorld(); pass(R, rd, pc, 1); U.tSD.value = rd.texture; const m = U.uSDM.value.multiplyMatrices(pc.projectionMatrix, pc.matrixWorldInverse), e = m.elements; for (let i = 0; i < 4; i++) e[i * 4 + 2] = e[i * 4 + 3] * 2 / FAR - (i === 3 ? 1 : 0); U.uSDk.value = k; },
  };
})();

/* ---- parça geometrileri ---- */
const flatN = g => { const q = g.index ? g.toNonIndexed() : g; q.computeVertexNormals(); return q; };
const G = {
  box: (x, y, z) => new THREE.BoxGeometry(x, y, z), cyl: (a, b, h, s = 12) => new THREE.CylinderGeometry(a, b, h, s), cone: (r, h, s = 10) => new THREE.ConeGeometry(r, h, s),
  ico: (r, d = 2) => new THREE.IcosahedronGeometry(r, d), oct: r => new THREE.OctahedronGeometry(r), sph: (r, a = 18, b = 12, ...q) => new THREE.SphereGeometry(r, a, b, ...q),
  tor: (r, t, a = 8, b = 24, arc) => new THREE.TorusGeometry(r, t, a, b, arc), lathe: (p, s = 22) => new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), s),
  // altıgen kristal: gövde ve sivri uç
  cry: (r, h) => flatN(new THREE.LatheGeometry([[r * .75, 0], [r, h * .15], [r * .86, h * .72], [0, h]].map(q => new THREE.Vector2(...q)), 6)),
  // pürüzlü taş
  stone: (r, s = 1) => { const g = new THREE.IcosahedronGeometry(r, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i) / r, y = p.getY(i) / r, z = p.getZ(i) / r, k = .72 + .5 * noise3(x * 1.4 + s * 7, y * 1.4 + 3, z * 1.4 + s) + .12 * noise3(x * 4 + s, y * 4, z * 4); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } return g; },
  // daralan yay (kazma başı): kesiti dikdörtgen
  arc: (R, a0, a1, w, h) => { const p = [], S = 14, ring = i => { const t = i / S, a = lerp(a0, a1, t), W = w(t), H = h(t), y = Math.cos(a), z = Math.sin(a); return [[-W, (R + H) * y, (R + H) * z], [W, (R + H) * y, (R + H) * z], [W, (R - H) * y, (R - H) * z], [-W, (R - H) * y, (R - H) * z]]; }; for (let i = 0; i < S; i++) { const A = ring(i), B = ring(i + 1); for (let j = 0; j < 4; j++) { const k = (j + 1) % 4; p.push(...A[j], ...B[j], ...B[k], ...A[j], ...B[k], ...A[k]); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g; },
};
// parça: [geometri, renk, ışıma, [x,y,z], [rx,ry,rz], ölçek, malzeme]
function tpl(parts) {
  const o = { p: [], n: [], c: [], e: [], m: [] };
  for (const [g0, col, em = 0, at = [0, 0, 0], rot = [0, 0, 0], sc = 1, mt = 5] of parts) {
    const g = g0.index ? g0.toNonIndexed() : g0, s = Array.isArray(sc) ? sc : [sc, sc, sc];
    g.applyMatrix4(new THREE.Matrix4().compose(new V3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new V3(...s)));
    const a = g.attributes.position.array, b = g.attributes.normal.array, k = hex(col);
    for (let i = 0; i < a.length; i++) { o.p.push(a[i]); o.n.push(b[i]); }
    for (let i = 0; i < a.length / 3; i++) { o.c.push(...k); o.e.push(em); o.m.push(mt); }
  }
  return o;
}
const buf = () => ({ p: [], n: [], c: [], g: [], e: [], m: [], i: [] });
function toGeo(b) {
  const g = new THREE.BufferGeometry(), f = (n, a, s) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), s));
  f('position', b.p, 3); f('normal', b.n, 3); f('aC', b.c, 3); f('aG', b.g, 3); f('aE', b.e, 1); f('aM', b.m, 3);
  if (b.i && b.i.length) g.setIndex(new THREE.BufferAttribute(b.p.length > 196000 ? new Uint32Array(b.i) : new Uint16Array(b.i), 1)); return g;
}
// şablonu ağa ekle (y ekseninde döndürür, isteğe bağlı eğim ekseni)
function emit(b, T, x, y, z, s, ry, g, sky = 0, ao = 0) {
  const dip = !ao; ao ||= .92; // yere oturan parçanın dibi karanlık
  const c = Math.cos(ry), d = Math.sin(ry), o = b.p.length / 3, k = T.e.length;
  for (let i = 0; i < k; i++) { const X = T.p[i * 3], Y = T.p[i * 3 + 1], Z = T.p[i * 3 + 2], A = T.n[i * 3], C = T.n[i * 3 + 2]; b.p.push(x + (X * c + Z * d) * s, y + Y * s, z + (Z * c - X * d) * s); b.n.push(A * c + C * d, T.n[i * 3 + 1], C * c - A * d); b.c.push(T.c[i * 3], T.c[i * 3 + 1], T.c[i * 3 + 2]); b.g.push(g[0], g[1], g[2]); b.e.push(T.e[i]); b.m.push(T.m[i], dip ? ao * (.38 + .62 * smooth(-.05, .42, Y * s)) : sky && ao === 1 ? .7 + .3 * smooth(0, 1.4, Y) : ao, sky); b.i.push(o + i); }
}
function model(parts, glow = [0, 0, 0], mat = GM, sky = 0) {
  const b = buf(); emit(b, tpl(parts), 0, 0, 0, 1, 0, glow, sky, 1); return new THREE.Mesh(toGeo(b), mat);
}

/* ---- ışıma geçişi: çeyrek çözünürlükte yalnız parlayan yüzeyler, bulanık, üste eklenir ---- */
const Bloom = (() => {
  const q = new THREE.PlaneGeometry(2, 2), c = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), s = new THREE.Scene(), v = 'varying vec2 u;void main(){u=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
  const bl = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, d: { value: new THREE.Vector2() } }, vertexShader: v, fragmentShader: 'precision mediump float;varying vec2 u;uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,u).rgb*.2;c+=(texture2D(t,u+d*1.4).rgb+texture2D(t,u-d*1.4).rgb)*.18;c+=(texture2D(t,u+d*3.3).rgb+texture2D(t,u-d*3.3).rgb)*.13;c+=(texture2D(t,u+d*5.4).rgb+texture2D(t,u-d*5.4).rgb)*.09;gl_FragColor=vec4(c,1.);}', depthTest: false, depthWrite: false });
  const ad = new THREE.ShaderMaterial({ uniforms: { t: { value: null }, k: { value: .9 } }, vertexShader: v, fragmentShader: 'precision mediump float;varying vec2 u;uniform sampler2D t;uniform float k;void main(){vec3 c=texture2D(t,u).rgb;gl_FragColor=vec4(sqrt(c)*c*k+c*.45*k,1.);}', depthTest: false, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcColorFactor, transparent: true });
  const m = new THREE.Mesh(q, bl); m.frustumCulled = false; s.add(m); let a, b;
  return {
    size(w, h) { a?.dispose(); b?.dispose(); const o = { depthBuffer: true, stencilBuffer: false }; a = new THREE.WebGLRenderTarget(Math.max(8, w >> 2), Math.max(8, h >> 2), o); b = new THREE.WebGLRenderTarget(a.width, a.height, { ...o, depthBuffer: false }); },
    run(R, scene, cam, hide) {
      const was = hide.map(h => h.visible); hide.forEach(h => h.visible = false); U.uGlow.value = 1; R.setClearColor(0, 1); R.setRenderTarget(a); R.clear(); R.render(scene, cam); U.uGlow.value = 0; hide.forEach((h, i) => h.visible = was[i]);
      m.material = bl; for (let i = 0; i < 2; i++) { const k = 1 + i * 1.4; bl.uniforms.t.value = a.texture; bl.uniforms.d.value.set(k / a.width, 0); R.setRenderTarget(b); R.render(s, c); bl.uniforms.t.value = b.texture; bl.uniforms.d.value.set(0, k / a.height); R.setRenderTarget(a); R.render(s, c); } R.setRenderTarget(null);
    },
    add(R) { m.material = ad; ad.uniforms.t.value = a.texture; R.render(s, c); },
  };
})();
