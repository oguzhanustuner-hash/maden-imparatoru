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
  const w1 = worley(7, 3, o[3], .5), w2 = worley(19, 4, o[4], .4), g1 = worley(12, 5, o[2], .3), g2 = worley(34, 6, null, 0);
  for (let i = 0; i < n; i++) {
    const f = o[0][i] * .4 + o[1][i] * .25 + o[2][i] * .15 + o[3][i] * .1 + o[4][i] * .06 + o[5][i] * .04, rid = 1 - Math.abs(o[2][i] - .5) * 2;
    // kaya: kırık levhalar, çatlaklar, pürüz
    h[i] = clamp(.3 + w1.id[i] * .16 + w1.sl[i] * .36 + w2.id[i] * .07 + w2.sl[i] * .16 + (f - .5) * .5 + rid * .05 + (o[4][i] - .5) * .05 + (o[5][i] - .5) * .05 - (1 - smooth(0, .035, w1.ed[i])) * .06, 0, 1);
    c[i] = clamp(.12 + f * .62 + w2.id[i] * .16 + o[5][i] * .12, 0, 1);
    // zemin: çakıl ve toprak
    const p = g1.id[i] > .45 ? Math.max(0, 1 - g1.f1[i] * 2.1) : 0, q = Math.max(0, 1 - g2.f1[i] * 1.7); h2[i] = clamp(Math.sqrt(p) * .42 + Math.sqrt(q) * .16 * g2.id[i] + f * .34 + o[5][i] * .08, 0, 1);
    c2[i] = clamp(.18 + f * .45 + (p > 0 ? g1.id[i] * .28 : 0) + q * g2.id[i] * .14 + o[5][i] * .1, 0, 1);
  }
  return { rock: pack(h, c, 820), ground: pack(h2, c2, 780) };
})();

/* ---- ortak gölgelendirici. aM = (malzeme, köşe karanlığı, gökyüzü payı) ----
   0 kaya, 1 ahşap, 2 metal, 3 deri ve kumaş, 4 kristal, 5 canlı, 6 ot */
const SUN = new V3(-.28, .42, -.86).normalize();
const U = { uT: { value: 0 }, uLamp: { value: new V3() }, uLR: { value: 10 }, uLC: { value: new V3(1, .7, .4) }, uAmb: { value: new V3() }, uFog: { value: new THREE.Color() }, uFar: { value: 20 }, uCam: { value: new V3() }, uGlow: { value: 0 }, uSun: { value: SUN }, tR: { value: TEX.rock }, tG: { value: TEX.ground }, uCut: { value: 0 }, uHP: { value: new V3(0, -99, 0) }, uHD: { value: new V3(0, 0, -1) }, uHead: { value: 0 }, tSM: { value: null }, uSMM: { value: new THREE.Matrix4() }, uSMk: { value: 0 }, uTint: { value: new THREE.Vector4(1, 1, 1, 0) }, uSh: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, -999, 0, 1)) } };
const VERT = `attribute vec3 aC,aG,aM;attribute float aE;varying vec3 vC,vG,vW,vP,vN,vM,vQ;varying float vE;
void main(){vQ=normal;vC=aC;vG=aG;vE=aE;vM=aM;vP=position;mat4 m=modelMatrix;
#ifdef USE_INSTANCING
m=modelMatrix*instanceMatrix;
#endif
vec4 w=m*vec4(position,1.);vW=w.xyz;vN=mat3(m)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`;
const TONE = `vec3 tone(vec3 x){x*=1.05;return pow(clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.),vec3(.4545));}`;
const SHF = `uniform sampler2D tSM;uniform mat4 uSMM;uniform float uSMk;float shT(vec2 u,float z){return step(z,dot(texture2D(tSM,u),vec4(1.,1./255.,1./65025.,1./16581375.)));}
float shadow(vec3 w){if(uSMk<.5)return 1.;vec3 p=(uSMM*vec4(w,1.)).xyz*.5+.5;if(p.x<.005||p.y<.005||p.x>.995||p.y>.995||p.z>1.)return 1.;float s=0.,z=p.z-.0012;for(int i=0;i<3;i++)for(int j=0;j<3;j++)s+=shT(p.xy+(vec2(float(i),float(j))-1.)*.0007,z);return s/9.;}`;
const FRAG = `precision highp float;varying vec3 vC,vG,vW,vP,vN,vM,vQ;varying float vE;uniform float uT,uLR,uFar,uGlow;uniform vec3 uLamp,uLC,uAmb,uFog,uCam,uSun,uHP,uHD;uniform float uCut,uHead,uSkyA;uniform vec4 uTint;uniform vec4 uSh[4];uniform sampler2D tR,tG;${TONE}${SHF}
void main(){float SK=vM.z+uSkyA;
 vec3 vv=uCam-vW;float vd=length(vv);vec3 V=vv/vd;float fog=smoothstep(uFar*.12,uFar,vd);vec3 al=pow(vC,vec3(2.2));
 float pulse=.86+.14*sin(uT*2.4+vW.x*1.7+vW.z);
 if(vM.x<.5&&vd<uCut&&!gl_FrontFacing||vM.x>.5&&uCut>0.&&vd<uCut-.5)discard;
 if(uGlow>.5){gl_FragColor=vec4(al*vE*pulse*(1.-fog)*1.5,1.);return;}
 float far1=1.-smoothstep(5.,16.,vd);
 vec3 N=normalize(vN);float M=vM.x,ao=vM.y,sp=.12,sh=16.,wr=0.;vec3 em=al*vE*pulse*2.2;vec3 env=vec3(0.);
 if(M<.5){
  vec3 w=pow(abs(normalize(vQ)),vec3(5.));w/=w.x+w.y+w.z;
  vec4 x=texture2D(tR,vP.zy*.31),y=texture2D(tR,vP.xz*.31+.37),z=texture2D(tR,vP.xy*.31+.71);
  float up=smoothstep(.45,.8,N.y);vec4 g=texture2D(tG,vP.xz*.42);y=mix(y,g,up);
  vec4 x2=texture2D(tR,vP.zy*1.13+.2),y2=mix(texture2D(tR,vP.xz*1.13),texture2D(tG,vP.xz*1.37),up),z2=texture2D(tR,vP.xy*1.13+.5);
  vec2 a=(x.xy-.5)*2.+(x2.xy-.5)*.9*far1,b=(y.xy-.5)*2.+(y2.xy-.5)*.9*far1,c=(z.xy-.5)*2.+(z2.xy-.5)*.9*far1;
  N=normalize(N+vec3(0.,a.y,a.x)*w.x+vec3(b.x,0.,b.y)*w.y+vec3(c.x,c.y,0.)*w.z);
  float hh=x.z*w.x+y.z*w.y+z.z*w.z,cv=x.w*w.x+y.w*w.y+z.w*w.z,cd=x2.w*w.x+y2.w*w.y+z2.w*w.z;
  float big=texture2D(tR,vec2(vP.x+vP.z*.6,vP.y*1.6+vP.z*.2)*.055).w;
  float gr=dot(al,vec3(.3,.5,.2));al=mix(vec3(gr)*vec3(1.08,1.,.9),al,.3+.5*big);
  al*=(.35+1.15*cv)*(.6+.8*cd)*(.72+.6*big);ao*=smoothstep(-.05,.55,hh);
  float wet=smoothstep(.5,.72,big+.16*(1.-hh));sp=mix(.04,.24,wet);sh=mix(9.,30.,wet);sp*=.35+.65*far1;al*=mix(1.,.78,wet);
 }else{ if(dot(N,V)<0.)N=-N;
 if(M<1.5){float g=texture2D(tR,vec2((vP.x+vP.z)*1.9,vP.y*.22)).w,k=texture2D(tR,vec2((vP.x-vP.z)*7.,vP.y*.5)).w;al*=(.35+1.*g)*(.55+.8*k);sp=.1;}
 else if(M<2.5){vec4 s=texture2D(tR,(vP.xy+vP.zz*.7)*2.3);N=normalize(N+vec3(s.xy-.5,0.)*.35);vec3 r=reflect(-V,N);env=al*(vec3(.10,.09,.10)+uLC*.35*smoothstep(-.3,.9,r.y)+vec3(.5,.55,.6)*SK*smoothstep(-.1,.7,r.y))*(.5+s.w);al*=.35*(.4+s.w);sp=1.6;sh=46.;}
 else if(M<3.5){vec4 s=texture2D(tG,(vP.xy+vP.zz)*5.);N=normalize(N+vec3(s.xy-.5,0.)*.7);al*=.45+.95*s.w;ao*=.55+.6*s.z;sp=.22;sh=14.;}
 else if(M<4.5){float f=pow(1.-abs(dot(N,V)),2.5),i=texture2D(tR,(vP.xy+vP.zz+V.xy*.12)*1.7).w;em*=.45+1.1*i;al*=.35+.9*i;env=al*f*1.2+uLC*f*.12;sp=2.4;sh=90.;wr=.4;}
 else if(M>6.5){float s=texture2D(tG,(vP.xy+vP.zz)*3.).w,e=texture2D(tR,(vP.xy+vP.zz)*6.).w;al*=.62+.5*s;al=mix(al,vec3(.2,.16,.13)*s,smoothstep(.62,.7,e)*.7);sp=.7;sh=44.;}
 else if(M<5.5){float s=texture2D(tG,(vP.xy+vP.zz)*2.1).w;al*=.55+.8*s;wr=.35;sp=.35;sh=28.;}
 else{wr=.8;sp=.08;ao*=smoothstep(-.02,.3,fract(vP.y)+step(1.,abs(vP.y)))*.7+.3;} }
 if(vM.z>.9&&(vM.x<.5||vM.x>5.5&&vM.x<6.5)&&uTint.w>0.)al=mix(al,vec3(dot(al,vec3(.35,.5,.15)))*uTint.xyz,uTint.w*smoothstep(-.1,.4,N.y+wr));vec3 L=uLamp-vW;float d=length(L);L/=max(d,.01);float at=3.0/(1.+d*d*.17)*smoothstep(uLR*1.25,uLR*.35,d);
 float nl=max(dot(N,L)+wr,0.)/(1.+wr);vec3 H=normalize(L+V);float ss=pow(max(dot(N,H),0.),sh)*sp*(sh+8.)*.035;
 vec3 lamp=uLC*at;vec3 g0=mix(vec3(dot(vG,vec3(.4,.4,.2)))*vec3(1.05,1.,.92),vG,.62);vec3 gl=g0*g0*1.15*(.62+.38*N.y*sign(uCam.y-vW.y+.01));
 for(int i=0;i<4;i++){vec3 q=vW-uSh[i].xyz;float r=uSh[i].w;ao*=1.-.62*exp(-dot(q.xz,q.xz)/(r*r))*smoothstep(.5,0.,abs(q.y))*max(N.y,0.);}
 vec3 hl=vW-uHP;float hd=length(hl);hl/=max(hd,.01);float hn=max(dot(N,-hl)+wr,0.)/(1.+wr);lamp*=1.;vec3 head=vec3(1.,.93,.8)*uHead*smoothstep(.78,.985,dot(hl,uHD))*(.35+.65*smoothstep(.2,2.2,hd))*6.5/(1.+hd*hd*.16)*smoothstep(uLR*2.4,uLR*.6,hd)*hn;
 float sn=max(dot(N,uSun)+wr,0.)/(1.+wr);float shd=shadow(vW+normalize(vN)*.05);sn*=shd;vec3 sky=SK*(vec3(2.5,1.62,.95)*sn+vec3(.42,.5,.66)*(.6+.4*N.y));
 float s2=pow(max(dot(N,normalize(uSun+V)),0.),sh)*sp*SK*shd;
 vec3 c=al*((uAmb+gl+sky)*ao+(lamp*nl+head)*(.45+.55*ao))+(lamp*ss*smoothstep(0.,.1,nl)+vec3(2.2,1.6,1.)*s2)*ao+env*(.4+ao*.6)*min(at*.5+.35+SK,1.4)+em;
 c=mix(tone(c),uFog,fog);c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)-.5)*.006;gl_FragColor=vec4(c,1.);}`;
const shader = u => new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, vertexShader: VERT, fragmentShader: FRAG });
U.uSkyA = { value: 0 }; const MAT = shader(U); let GM = MAT;
const CHU = { uFill: { value: new V3(.1, .1, .11) }, uSkyA: { value: 0 }, uLamp: { value: new V3() }, uLC: { value: new V3(.6, .5, .4) }, uLR: { value: 12 }, uCut: { value: 0 } }, CHMAT = shader({ ...U, ...CHU });

/* ---- köy için güneş gölgesi: yapılar değişince bir kez çizilen derinlik haritası ---- */
const Shadow = (() => {
  const P = 'vec4 pk(float d){vec4 e=fract(d*vec4(1.,255.,65025.,16581375.));e-=e.yzww*vec4(1./255.,1./255.,1./255.,0.);return e;}', mt = (v, f, u) => new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, vertexShader: v, fragmentShader: 'precision highp float;' + P + f });
  const D = mt('varying float z;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);z=gl_Position.z*.5+.5;}', 'varying float z;void main(){gl_FragColor=pk(min(z,.9999));}', {}), cam = new THREE.OrthographicCamera(-34, 34, 34, -34, 1, 140); let rt = null;
  return { run(R, sc, hide, sun) {
    rt ||= new THREE.WebGLRenderTarget(2048, 2048, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); cam.position.copy(sun).multiplyScalar(70); cam.lookAt(0, 0, 0); cam.updateMatrixWorld(); const was = hide.map(h => h.visible), leaf = []; hide.forEach(h => h.visible = false);
    sc.traverse(o => { if (o.isMesh && o.material.uniforms?.t) leaf.push([o, o.material]); }); for (const q of leaf) q[0].visible = false; U.uSMk.value = 0; const ac = R.autoClear; R.autoClear = false; R.setRenderTarget(rt); R.setClearColor(0xffffff, 1); R.clear(); sc.overrideMaterial = D; R.render(sc, cam); sc.overrideMaterial = null;
    if (leaf.length) { const vis = []; for (const o of sc.children) { vis.push([o, o.visible]); o.visible = false; } for (const [o, m] of leaf) { o.visible = true; let p = o; while (p.parent && p.parent !== sc) p = p.parent; p.visible = true; for (const c of p.children) if (c !== o && p !== o) { vis.push([c, c.visible]); c.visible = false; } o.material = mt('varying float z;varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);z=gl_Position.z*.5+.5;}', 'varying float z;varying vec2 u;uniform sampler2D t;void main(){if(texture2D(t,u).a<.5)discard;gl_FragColor=pk(min(z,.9999));}', { t: m.uniforms.t }); } R.render(sc, cam); for (const [o, v] of vis.reverse()) o.visible = v; for (const [o, m] of leaf) { o.material.dispose(); o.material = m; o.visible = true; } }
    R.setRenderTarget(null); R.autoClear = ac; hide.forEach((h, i) => h.visible = was[i]); U.tSM.value = rt.texture; U.uSMM.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  } };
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
function emit(b, T, x, y, z, s, ry, g, sky = 0, ao = .85) {
  const c = Math.cos(ry), d = Math.sin(ry), o = b.p.length / 3, k = T.e.length;
  for (let i = 0; i < k; i++) { const X = T.p[i * 3], Y = T.p[i * 3 + 1], Z = T.p[i * 3 + 2], A = T.n[i * 3], C = T.n[i * 3 + 2]; b.p.push(x + (X * c + Z * d) * s, y + Y * s, z + (Z * c - X * d) * s); b.n.push(A * c + C * d, T.n[i * 3 + 1], C * c - A * d); b.c.push(T.c[i * 3], T.c[i * 3 + 1], T.c[i * 3 + 2]); b.g.push(g[0], g[1], g[2]); b.e.push(T.e[i]); b.m.push(T.m[i], ao, sky); b.i.push(o + i); }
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
