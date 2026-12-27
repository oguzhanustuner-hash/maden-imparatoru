// Madenciler: iskelet, ters kinematik, giysi gölgelendirmesi, el aletleri.
'use strict';
const b64 = (s, T) => { const r = atob(s), u = new Uint8Array(r.length); for (let i = 0; i < r.length; i++) u[i] = r.charCodeAt(i); return new T(u.buffer); };
const CHV = `attribute vec4 bi,bw;attribute float fl;uniform vec4 B[81];varying vec3 vW,vN,vB;varying vec2 vU;varying float vF;
void main(){vec4 p=vec4(position,1.);vec3 q=vec3(0.),n=vec3(0.);for(int i=0;i<4;i++){float w=i==0?bw.x:i==1?bw.y:i==2?bw.z:bw.w;if(w<.004)continue;int k=int((i==0?bi.x:i==1?bi.y:i==2?bi.z:bi.w)+.5)*3;q+=w*vec3(dot(B[k],p),dot(B[k+1],p),dot(B[k+2],p));n+=w*vec3(dot(B[k].xyz,normal),dot(B[k+1].xyz,normal),dot(B[k+2].xyz,normal));}
vec4 o=modelMatrix*vec4(q,1.);vW=o.xyz;vN=mat3(modelMatrix)*n;vB=position;vU=uv;vF=fl;gl_Position=projectionMatrix*viewMatrix*o;}`;
const CHF = `precision highp float;varying vec3 vW,vN,vB;varying vec2 vU;varying float vF;uniform sampler2D tA,tN,tG;uniform vec3 uLamp,uLC,uAmb,uFog,uCam,uSun,cO,cS,uFill,uHP,uHD;uniform float uLR,uFar,uGlow,uSkyA,uEx,uFade,uHead;${TONE}
void main(){float M=floor(vF+.5);vec4 nx=texture2D(tN,vU);if((M==4.||M==8.)&&nx.b<.42)discard;
 if(uFade<.98&&fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))>uFade)discard;
 if(uGlow>.5){gl_FragColor=vec4(0.,0.,0.,1.);return;}
 vec3 V=normalize(uCam-vW),N=normalize(vN);if(dot(N,V)<0.&&(M==4.||M==8.))N=-N;
 vec3 dp=dFdx(vW),dq=dFdy(vW);vec2 du=dFdx(vU),dv=dFdy(vU);vec3 a=cross(dq,N),b=cross(N,dp),Tn=a*du.x+b*dv.x,Bn=a*du.y+b*dv.y;float im=inversesqrt(max(dot(Tn,Tn),dot(Bn,Bn))+1e-12);vec2 t=(nx.xy-.502)*2.;
 vec3 al=texture2D(tA,vU).rgb;float sp=.12,sh=14.,wr=.12,band=0.;vec4 g=texture2D(tG,vec2(vB.x+vB.z,vB.y)*5.);float dirt=texture2D(tG,vec2(vB.x*1.3+vB.z,vB.y)*1.1).w;
 if(M==1.||M==2.||M==7.){N=normalize(N+(Tn*t.x-Bn*t.y)*im*1.25+(vec3(g.xy-.5,0.))*.16);
  if(M==1.)al=al*al*cO*1.7;else if(M==2.)al=al*cS*(.72+.4*g.w);else al=vec3(.13);al*=mix(1.,.5,smoothstep(.4,.75,dirt)*.75)*(.8+.3*g.w);
  float y=vB.y/uH0;}
 else if(M==0.){al=pow(al,vec3(1.12));sp=.4;sh=22.;wr=.3;al*=mix(1.,.62,smoothstep(.35,.8,dirt)*.3);}
 else if(M==3.){float l=dot(al,vec3(.33));al=vec3(.36,.24,.15)*(.35+l*.9);sp=.35;sh=24.;N=normalize(N+vec3(g.xy-.5,0.)*.4);}
 else if(M==4.){sp=.55;sh=20.;wr=.25;}
 else if(M==5.){sp=2.5;sh=120.;}
 else if(M==6.){al=vec3(.62,.42,.24)*(.45+.85*g.w);N=normalize(N+vec3(g.xy-.5,0.)*.55);sp=.25;}
 al=pow(al,vec3(2.2));
 vec3 L=uLamp-vW;float d=length(L);L/=max(d,.01);float at=3./(1.+d*d*.17)*smoothstep(uLR*1.25,uLR*.35,d);float nl=max(dot(N,L)+wr,0.)/(1.+wr);vec3 H=normalize(L+V);
 float rim=pow(1.-max(dot(N,V),0.),3.);float ao=smoothstep(-.9,.5,N.y)*.45+.55;
 vec3 c=al*(uAmb*2.+uFill*(.45+.55*max(dot(N,normalize(V+vec3(0.,.55,0.))),0.)))*ao+al*uLC*at*nl;c+=uLC*at*pow(max(dot(N,H),0.),sh)*sp*(sh+8.)*.03*nl;
 vec3 hl=vW-uHP;float hd=length(hl);hl/=max(hd,.01);float cn=smoothstep(.8,.97,dot(hl,uHD))*uHead/(1.+hd*hd*.05)*step(.5,hd);c+=al*vec3(1.,.95,.85)*cn*max(dot(N,-hl),0.)*2.;
 float sn=max(dot(N,uSun)+wr,0.)/(1.+wr);c+=uSkyA*al*(vec3(2.5,1.62,.95)*sn+vec3(.46,.54,.7)*(.6+.4*N.y));c+=rim*(uFill*.35+uSkyA*vec3(.5,.36,.24))*(.3+al);
 // yansıtıcı şeritler
 BANDS
 float vd=length(uCam-vW);gl_FragColor=vec4(mix(tone(c*uEx),uFog,smoothstep(uFar*.12,uFar,vd)),1.);}`;
// ışık yardımcıları: tüm gölgelendiricilerle ortak
U.uEx = { value: 1 };
const SKIN = {};
function skinGeo(sex) {
  if (SKIN[sex]) return SKIN[sex]; const D = MINERS[sex], g = new THREE.BufferGeometry(), A = (n, a, s, N1) => g.setAttribute(n, new THREE.BufferAttribute(a, s, N1)), p = b64(D.p, Int16Array), P = new Float32Array(p.length); for (let i = 0; i < p.length; i++) P[i] = p[i] / 16000; const bw = b64(D.w, Uint8Array);
  for (let i = 0; i < D.nv; i++) { const s = bw[i * 4] + bw[i * 4 + 1] + bw[i * 4 + 2] + bw[i * 4 + 3]; bw[i * 4] += 255 - s; }
  { const F = b64(D.f, Uint8Array), bi = b64(D.b, Uint8Array), hx = {}; D.bones.forEach((b, i) => { if (/^(hand|fore|f1|f2|thumb)/.test(b)) hx[i] = 1; }); for (let i = 0; i < D.nv; i++) if (F[i] === 6) { let s = 0; for (let j = 0; j < 4; j++) { if (!hx[bi[i * 4 + j]]) bw[i * 4 + j] = 0; s += bw[i * 4 + j]; } if (s) for (let j = 0; j < 4; j++) bw[i * 4 + j] = Math.round(bw[i * 4 + j] / s * 255); else { let best = 8; for (const k in hx) if (Math.hypot(P[i * 3] - D.piv[k][0], P[i * 3 + 1] - D.piv[k][1], P[i * 3 + 2] - D.piv[k][2]) < (hx.d || 9)) { hx.d = Math.hypot(P[i * 3] - D.piv[k][0], P[i * 3 + 1] - D.piv[k][1], P[i * 3 + 2] - D.piv[k][2]); best = +k; } delete hx.d; bi[i * 4] = best; bw[i * 4] = 255; } } D.bi = bi; }
  A('position', P, 3); A('normal', b64(D.n, Int8Array), 3, true); A('uv', b64(D.u, Uint16Array), 2, true); A('bi', D.bi, 4); A('bw', bw, 4, true); A('fl', b64(D.f, Uint8Array), 1); g.setIndex(new THREE.BufferAttribute(b64(D.i, Uint16Array), 1));
  const l = new THREE.TextureLoader(), T = f => { const t = l.load(f); t.flipY = false; t.anisotropy = 4; return t; };
  return SKIN[sex] = { g, D, a: T(D.tex[0]), n: T(D.tex[1]) };
}
const Qn = () => new THREE.Quaternion(), X3 = new V3(1, 0, 0), Y3 = new V3(0, 1, 0), Z3 = new V3(0, 0, 1);
const qAxis = (ax, a) => Qn().setFromAxisAngle(ax, a), basisQ = (f, k) => { const a = f.clone().normalize(), c = a.clone().cross(k).normalize(), b = c.clone().cross(a); return Qn().setFromRotationMatrix(new THREE.Matrix4().makeBasis(a, b, c)); };
class Miner {
  constructor(sex, look = {}) {
    const S = skinGeo(sex), D = S.D; this.sex = sex; this.D = D; this.root = new THREE.Group(); this.ix = {}; D.bones.forEach((b, i) => this.ix[b] = i); this.piv = D.piv.map(q => new V3(...q)); this.k = D.h / 1.74;
    this.q = D.bones.map(Qn); this.p = D.bones.map(() => new V3()); this.loc = {}; this.B = Array.from({ length: 81 }, () => new THREE.Vector4()); const h = D.h;
    const y = v => (v * h).toFixed(3), band = (a, b) => `(smoothstep(${y(a)},${y(a + .003)},vB.y)*(1.-smoothstep(${y(b)},${y(b + .003)},vB.y)))`;
    const bands = `if(M==1.||M==2.){float e=max(max(${band(.655, .69)},${band(.745, .775)}),max(${band(.15, .178)},${band(.205, .233)}));vec2 cl=fract(vec2(vB.x+vB.z,vB.y)*70.);float hx=.82+.18*step(.12,min(cl.x,cl.y));vec3 sv=vec3(.42,.44,.44)*hx*(.7+.4*g.w);vec3 rr=sv*(uAmb*2.+uFill*2.2+uLC*at*nl+uSkyA*(vec3(1.5,1.1,.8)*sn+.35))+vec3(.9,.95,1.)*hx*(at*.05*pow(max(dot(L,V),0.),2.)+uFill*pow(max(dot(N,V),0.),2.)*2.);c=mix(c,rr,e);}`;
    this.mat = new THREE.ShaderMaterial({ uniforms: { ...U, ...CHU, uFade: { value: 1 }, tA: { value: S.a }, tN: { value: S.n }, B: { value: this.B }, cO: { value: new V3(...(look.o || [.2, .26, .36])) }, cS: { value: new V3(...(look.s || [1, .42, .1])) } }, side: THREE.DoubleSide, vertexShader: CHV, fragmentShader: CHF.replace('float y=vB.y/uH0;', '').replace('BANDS', bands) });
    this.mesh = new THREE.Mesh(S.g, this.mat); this.mesh.frustumCulled = false; this.root.add(this.mesh); this.att = [];
    this.handN = {}; for (const s of 'LR') { const w = this.pv('hand' + s), f = this.pv('f1' + s).sub(w), t = this.pv('thumb' + s).sub(w); this.handN[s] = { f: f.clone().normalize(), t: t.addScaledVector(f, -t.dot(f) / f.lengthSq()).normalize(), len: f.length() }; }
    this.gear(look); this.t = Math.random() * 9; this.walk = 0; this.sp = 0; this.pose({ dt: 0 });
  }
  pv(b) { return this.piv[this.ix[b]].clone(); }
  attach(bone, parts, bright = [.05, .05, .05]) { const p = this.piv[this.ix[bone]], g = new THREE.Group(), m = model(parts, bright, CHMAT, 0); m.position.copy(p).negate(); g.add(m); this.root.add(g); this.att.push([this.ix[bone], g]); return m; }
  gear(look) {
    const D = this.D, h = D.h, hd = this.piv[this.ix.head], ty = D.top, c = look.helm || 0xe8a81e, sh = .118, cy = ty - .105, cz = hd.z + .012 + (this.sex === 'f' ? .004 : 0);
    const dome = G.lathe([[.128, -.012], [.132, -.004], [.13, .01], [.127, .04], [.116, .078], [.094, .109], [.06, .13], [.02, .138], [0, .139]], 30), rim = G.lathe([[.126, -.012], [.15, -.014], [.158, -.02], [.156, -.025], [.126, -.02]], 30);
    const P = [[dome, c, 0, [0, cy, cz], [0, 0, 0], [1, 1, 1.2], 7], [rim, c, 0, [0, cy, cz], [.06, 0, 0], [.98, 1, 1.24], 7], [G.box(.022, .02, .26), c, 0, [0, cy + .13, cz], [0, 0, 0], 1, 7], [G.box(.014, .016, .22), c, 0, [.05, cy + .117, cz], [0, 0, -.4], 1, 7], [G.box(.014, .016, .22), c, 0, [-.05, cy + .117, cz], [0, 0, .4], 1, 7],
      [G.cyl(.032, .036, .05, 18), 0x2a2a2c, 0, [0, cy + .05, cz + .163], [1.45, 0, 0], 1, 3], [G.cyl(.026, .026, .01, 18), 0xfff0d0, 1.6, [0, cy + .054, cz + .192], [1.45, 0, 0]], [G.tor(.129, .006, 6, 30), 0x2a2a2c, 0, [0, cy + .022, cz], [1.57, 0, 0], [1, 1.2, 1], 3], [G.box(.05, .035, .03), 0x2a2a2c, 0, [0, cy + .03, cz - .16], [0, 0, 0], 1, 3]];
    { const q = this.attach('head', P).geometry.attributes.position; for (let i = 0; i < q.count; i++) q.setXYZ(i, q.getX(i) * .9, cy + .024 + (q.getY(i) - cy) * .9, cz + (q.getZ(i) - cz) * .9); } this.lampAt = new V3(0, cy + .06, cz + .22);
    const ch = this.piv[this.ix.chest], bz = -.17 * h / 1.74, by = ch.y + .1, bag = look.bag || 0x4c4a38, r = (w, hh, d, col, at, rot, m = 3) => [new THREE.BoxGeometry(w, hh, d, 6, 6, 4), col, 0, at, rot, 1, m];
    const soft = (w, hh, d, col, at, rot = [0, 0, 0]) => { const g = new THREE.SphereGeometry(1, 22, 16), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)].map(q => Math.sign(q) * Math.pow(Math.abs(q), .42)), n = 1 + (noise3(v[0] * 2.2, v[1] * 2.6, v[2] * 2.2 + w * 9) - .5) * .09; p.setXYZ(i, v[0] * w / 2 * n, v[1] * hh / 2 * n, v[2] * d / 2 * n); } g.computeVertexNormals(); return [g, col, 0, at, rot, 1, 3]; };
    this.attach('chest', [soft(.31, .36, .15, bag, [0, by, bz - .055]), soft(.25, .13, .07, bag, [0, by - .08, bz - .14]), soft(.3, .1, .17, bag, [0, by + .15, bz - .058]), [G.cyl(.062, .062, .4, 16), 0x7a6a4e, 0, [0, by + .245, bz - .04], [0, 0, 1.57], 1, 3], r(.022, .1, .01, 0x2a2622, [-.08, by + .1, bz - .145]), r(.022, .1, .01, 0x2a2622, [.08, by + .1, bz - .145]), [G.tor(.155, .014, 6, 20, 3.4), 0x3a342c, 0, [.1, by + .06, bz + .1], [0, 1.57, 1.5], [1, .85, 1.6], 3], [G.tor(.155, .014, 6, 20, 3.4), 0x3a342c, 0, [-.1, by + .06, bz + .1], [0, 1.57, 1.5], [1, .85, 1.6], 3],
      [G.tor(.03, .012, 6, 14), 0x8a7a50, 0, [.05, by + .2, bz - .13], [0, 0, 0], [1, 1.8, 1], 3]]);
    // sırt çantasına asılı fener
    const L = [.2, by - .09, bz - .085]; this.attach('chest', [[G.cyl(.04, .046, .025, 16), 0xa87c3a, 0, [L[0], L[1] - .075, L[2]], [0, 0, 0], 1, 2], [G.lathe([[.04, 0], [.044, .012], [.02, .035], [.012, .05]], 16), 0xa87c3a, 0, [L[0], L[1] + .05, L[2]], [0, 0, 0], 1, 2], [G.cyl(.028, .032, .11, 14), 0xffc27a, .9, [L[0], L[1] - .008, L[2]]], ...[0, 1, 2, 3].map(i => [G.cyl(.0035, .0035, .12, 5), 0x4a4034, 0, [L[0] + Math.cos(i * 1.57 + .7) * .039, L[1] - .008, L[2] + Math.sin(i * 1.57 + .7) * .039], [0, 0, 0], 1, 2]), [G.tor(.022, .003, 5, 14), 0x4a4034, 0, [L[0], L[1] + .115, L[2]], [0, 0, 0], 1, 2]], [.5, .36, .2]); this.lanternAt = new V3(...L);
    const rt = this.piv[this.ix.root]; this.attach('root', [[G.tor(.15 * h / 1.74, .022, 8, 26), 0x3a2618, 0, [0, rt.y + .09, .0], [1.57, 0, 0], [1.08, .84, 1.4], 3], soft(.09, .11, .06, 0x5a4026, [.16, rt.y + .03, -.05], [0, .9, 0]), soft(.08, .1, .06, 0x5a4026, [-.16, rt.y + .03, -.05], [0, -.9, 0])]);
  }
  // yerel dönüşleri dünya dönüşlerine çevir
  fk(from = 0) { for (let i = from; i < this.q.length; i++) { const p = this.D.par[i]; if (p < 0) continue; const l = this.loc[this.D.bones[i]]; this.q[i].copy(this.q[p]); if (l) this.q[i].multiply(l); this.p[i].copy(this.piv[i]).sub(this.piv[p]).applyQuaternion(this.q[p]).add(this.p[p]); } }
  sub(name) { let on = false; const i0 = this.ix[name]; const set = new Set([i0]); for (let i = i0 + 1; i < this.q.length; i++) if (set.has(this.D.par[i])) { set.add(i); const p = this.D.par[i], l = this.loc[this.D.bones[i]]; this.q[i].copy(this.q[p]); if (l) this.q[i].multiply(l); this.p[i].copy(this.piv[i]).sub(this.piv[p]).applyQuaternion(this.q[p]).add(this.p[p]); } }
  ik(a, b, c, T, pole, pole0) {
    const A = this.ix[a], B = this.ix[b], C = this.ix[c], S = this.p[A], l1 = this.piv[B].distanceTo(this.piv[A]), l2 = this.piv[C].distanceTo(this.piv[B]), v = T.clone().sub(S), d = clamp(v.length(), .12, (l1 + l2) * .995); v.normalize(); const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), n = pole.clone().addScaledVector(v, -pole.dot(v)).normalize(), E = S.clone().addScaledVector(v, x).addScaledVector(n, h), W = S.clone().addScaledVector(v, d);
    const b1 = this.piv[B].clone().sub(this.piv[A]), b2 = this.piv[C].clone().sub(this.piv[B]); this.q[A].copy(basisQ(E.clone().sub(S), n)).multiply(basisQ(b1, pole0).invert()); this.p[B].copy(E); this.q[B].copy(basisQ(W.clone().sub(E), n)).multiply(basisQ(b2, pole0).invert()); this.p[C].copy(W); return W;
  }
  // eli sapa yerleştir: P sap üstü nokta, ax sapın yönü (başparmak tarafı)
  grip(s, P, ax, away, curl = 1) {
    const H = this.handN[s], fdir = away.clone().addScaledVector(ax, -away.dot(ax)).normalize(), qh = basisQ(fdir, ax).multiply(basisQ(H.f, H.t).invert()), pn = H.f.clone().cross(H.t).multiplyScalar(s === 'L' ? 1 : -1).applyQuaternion(qh), side = s === 'L' ? 1 : -1, wrist = P.clone().addScaledVector(fdir, -H.len * .92).addScaledVector(pn, -.035);
    this.ik('arm' + s, 'fore' + s, 'hand' + s, wrist, new V3(side * .75, -.8, -.45), new V3(side * .2, -.2, -1)); this.q[this.ix['hand' + s]].copy(qh);
    const kn = H.t.clone(), sg = side; this.loc['f1' + s] = qAxis(kn, sg * 1.05 * curl); this.loc['f2' + s] = qAxis(kn, sg * 1.45 * curl); this.loc['thumb' + s] = qAxis(H.f.clone(), -sg * .55 * curl); this.sub('hand' + s);
  }
  // durum: sp hız, aim bakış eğimi, tool, sw (0-1 vuruş evresi), sit, look
  pose(o) {
    const L = this.loc, dt = o.dt || 0, k = this.k; this.t += dt; const t = this.t, sp = this.sp += ((o.sp || 0) - this.sp) * Math.min(1, dt * 9); this.walk += dt * (3.2 + sp * 1.75) * (sp > .05 ? 1 : 0); const w = this.walk, m = Math.min(1, sp / 1.6), aim = clamp(o.aim || 0, -1.3, .9), dig = this.dg = lerp(this.dg || 0, o.dig ? 1 : 0, Math.min(1, dt * 9)), br = Math.sin(t * 1.5) * .012, sw = o.sw || 0;
    for (const b of this.D.bones) L[b] = null; const bend = (aim < 0 ? -aim * .5 : -aim * .25) * dig + .05 + m * .07 + (o.lean || 0), tw = o.twist || 0; let ry = 0;
    if (o.sit) { this.p[0].copy(this.piv[0]).add(new V3(0, o.sit[1], o.sit[2])); this.q[0].copy(qAxis(X3, -.06)); } else { ry = Math.sin(w * 2 + .6) * .022 * m - .012 - Math.abs(dig * bend) * .07 - (o.crouch || 0) * .2; this.p[0].copy(this.piv[0]).add(new V3(Math.sin(w) * .018 * m, ry * k, -bend * .1 * dig)); this.q[0].copy(qAxis(Y3, Math.sin(w) * -.1 * m + tw * .35)).multiply(qAxis(Z3, Math.sin(w) * .035 * m)).multiply(qAxis(X3, bend * .35)); }
    L.spine = qAxis(X3, bend * .5 + br).multiply(qAxis(Y3, tw * .35 + Math.sin(w) * .07 * m)); L.chest = qAxis(X3, bend * .45 - br).multiply(qAxis(Y3, tw * .4 + Math.sin(w) * .08 * m)); L.neck = qAxis(X3, -bend * .55 - aim * .25).multiply(qAxis(Y3, -tw * .4 + (o.look || 0) * .4)); L.head = qAxis(X3, -bend * .5 - aim * .3).multiply(qAxis(Y3, -tw * .4 + (o.look || 0) * .5 + Math.sin(t * .43) * .06 * (1 - m)));
    L.clavL = L.clavR = null; const arm = (s, a) => { const g = s === 'L' ? 1 : -1; const ad = this.pv('fore' + s).sub(this.pv('arm' + s)).normalize(); L['arm' + s] = qAxis(Z3, -g * .56).multiply(qAxis(ad, -g * 1.15)).premultiply(qAxis(X3, -Math.sin(w + a) * .5 * m)); L['fore' + s] = qAxis(Z3, g * (.1 + .3 * m + Math.max(0, Math.sin(w + a)) * .25 * m)); L['f1' + s] = qAxis(this.handN[s].t, g * .55); L['f2' + s] = qAxis(this.handN[s].t, g * .75); }; arm('L', 0); arm('R', Math.PI);
    this.fk();
    for (const [s, a] of [['L', Math.PI], ['R', 0]]) {
      const g = s === 'L' ? 1 : -1, f = this.pv('foot' + s); let T, pitch = 0; if (o.sit) { T = new V3(g * .16, this.p[0].y - .36, this.p[0].z + .44); }
      else { const c = Math.sin(w + a), u = Math.max(0, Math.cos(w + a)), st = .34 * m * Math.min(1.3, .6 + sp * .22); T = new V3(g * lerp(.115, .09, m) * (1 + dig * .5), f.y + u * .13 * m, c * st + (dig * (s === 'L' ? .17 : -.15)) * (1 - m) + .015); pitch = (c < 0 ? -c * .5 : 0) * m * (1 - u * .3) - Math.max(0, c) * .28 * m; if (o.air) { T.y += .1; T.z += g * .1; } }
      this.ik('leg' + s, 'shin' + s, 'foot' + s, T, new V3(g * .12, .1, 1), new V3(0, 0, 1)); this.q[this.ix['foot' + s]].copy(qAxis(Y3, g * -.05)).multiply(qAxis(X3, pitch)); L['toe' + s] = qAxis(X3, -pitch * .6); this.sub('foot' + s);
    }
    const tl = o.tool, r = (tl && tl(this, { t, w, m, aim, dig, sw, o })) || []; { for (const [s, a] of [['L', 0], ['R', Math.PI]]) if (!r.some(q => q[0] === s)) { const g = s === 'L' ? 1 : -1, u = Math.sin(w + a) * m, S = this.p[this.ix['arm' + s]], l = .5 * k; this.grip(s, new V3(S.x + g * .1, S.y - l * (1.08 - Math.abs(u) * .12), S.z - bend * .1 + .06 + u * .3), new V3(-g * .35, .25 * u, 1).normalize(), new V3(g * .02, -1, .12 + u * .5), .42); } for (const [s, P, ax, aw, cu] of r) this.grip(s, P, ax, aw, cu); }
    for (let i = 0; i < 27; i++) { const q = this.q[i], p = this.p[i], b = this.piv[i], x = q.x, y = q.y, z = q.z, W = q.w, r = [1 - 2 * (y * y + z * z), 2 * (x * y - z * W), 2 * (x * z + y * W), 2 * (x * y + z * W), 1 - 2 * (x * x + z * z), 2 * (y * z - x * W), 2 * (x * z - y * W), 2 * (y * z + x * W), 1 - 2 * (x * x + y * y)]; for (let j = 0; j < 3; j++) this.B[i * 3 + j].set(r[j * 3], r[j * 3 + 1], r[j * 3 + 2], p.getComponent(j) - r[j * 3] * b.x - r[j * 3 + 1] * b.y - r[j * 3 + 2] * b.z); }
    for (const [i, g] of this.att) { g.position.copy(this.p[i]); g.quaternion.copy(this.q[i]); }
  }
  at(bone, v) { const i = this.ix[bone]; return v.clone().sub(this.piv[i]).applyQuaternion(this.q[i]).add(this.p[i]); }
}

/* ---- el aletleri: her biri kendi modelini konumlar ve ellerin yerini döndürür ---- */
const toolQ = (d, up) => { const y = d.clone().normalize(), x = y.clone().cross(up).normalize(), z = x.clone().cross(y); return Qn().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
const TIERC = [0xa9b0b8, 0xc98a5e, 0xe4e8f0, 0xf0bc4a, 0xe04a7c, 0x5fcfe8, 0xa27cf0];
function pickTool(t = 0) {
  const c = TIERC[t % 7], cr = t > 3, W = q => lerp(.03, .006, q ** 1.3), H = q => lerp(.032, .005, q ** 1.6), m = model([[G.lathe([[.0, -.03], [.02, -.03], [.024, .02], [.017, .2], [.0165, .55], [.021, .78], [.023, .86]], 14), 0x9a6a42, 0, [0, 0, 0], [0, 0, 0], 1, 1], [G.arc(.36, 0, .95, W, H), c, cr ? .08 : 0, [0, .44, .012], [0, 0, 0], 1, cr ? 4 : 2], [G.arc(.36, 0, -.8, W, H), c, cr ? .08 : 0, [0, .44, -.012], [0, 0, 0], 1, cr ? 4 : 2], [G.box(.056, .085, .075), 0x4b4a50, 0, [0, .8, 0], [0, 0, 0], 1, 2]], [.05, .05, .05]);
  const f = (M, s) => {
    const { dig, sw, aim, m: mv, w } = s, k = M.k, e = sw < .4 ? (sw / .4) ** 1.7 : 1 - smooth(.4, 1, sw), hit = lerp(1.5, 1.55, 1) - aim * .85, a = lerp(-.75, hit, e), cy = Math.cos(a), sy = Math.sin(a);
    const d1 = new V3(-.16 * (1 - e), cy, sy).normalize(), g1 = new V3(lerp(-.1, .02, e), lerp(1.28, 1.02 + aim * .3, e) * k, lerp(.2, .4 + Math.max(0, aim) * .1, e)), d0 = new V3(.62, .7, .16).normalize(), g0 = new V3(-.2, (.9 + Math.sin(w * 2) * .012 * mv) * k, .24);
    const d = d0.lerp(d1, dig).normalize(), g = g0.lerp(g1, dig), up = new V3(0, 0, 1).lerp(new V3(0, 1, 0), clamp(e * dig, 0, 1)); up.addScaledVector(d, -up.dot(d)); if (up.lengthSq() < .01) up.set(0, 0, 1); m.position.copy(g); m.quaternion.copy(toolQ(d, new V3(1, 0, 0).cross(d).lengthSq() > .02 ? d.clone().cross(new V3(-1, 0, 0)).multiplyScalar(-1).cross(d).lengthSq() ? up : up : up));
    const slide = lerp(.46, .2, e * dig), aw = new V3(.35, .1, .9); return [['R', g.clone().addScaledVector(d, .06), d, new V3(.5, -.1, .85)], ['L', g.clone().addScaledVector(d, slide), d, new V3(-.55, .05, .8)]];
  }; f.m = m; f.tip = () => m.localToWorld(new V3(0, .8, .3)); return f;
}
function hoseGeo(a, b, c, d, r = .014) { return new THREE.TubeGeometry(new THREE.CubicBezierCurve3(new V3(...a), new V3(...b), new V3(...c), new V3(...d)), 24, r, 8); }
// kırıcı ve matkap: gövde +y yönünde uzanır, iki tutamak
function drillTool(kind) {
  const g = new THREE.Group(), big = kind === 'matkap', yl = big ? 0x2f6fa8 : 0xd8a020, st = 0x8a8c92, dk = 0x2b2b2e;
  const P = [[G.lathe([[0, -.02], [.05, -.02], [.062, 0], [.066, .06], [.07, .2], [.062, .3], [.05, .34], [.046, .42], [0, .42]], 24), yl, 0, [0, 0, 0], [0, 0, 0], 1, 7], [G.cyl(.05, .05, .06, 20), dk, 0, [0, .1, 0], [0, 0, 0], 1.42, 3], [G.cyl(.075, .075, .025, 20), st, 0, [0, .29, 0], [0, 0, 0], 1, 2], [G.box(.05, .16, .06), dk, 0, [0, .18, -.085], [0, 0, 0], 1, 3], [G.cyl(.018, .018, .3, 12), dk, 0, [0, .01, -.05], [0, 0, 1.57], 1, 3], [G.cyl(.02, .02, .1, 12), dk, 0, [.12, .3, 0], [0, 0, 1.57], 1, 3], [G.cyl(.012, .012, .12, 10), st, 0, [.06, .3, 0], [0, 0, 1.57], 1, 2], ...[0, 1, 2, 3, 4].map(i => [G.tor(.071, .004, 6, 24), st, 0, [0, .15 + i * .02, 0], [1.57, 0, 0], 1, 2])];
  if (big) P.push([G.cyl(.09, .09, .12, 24), 0xb8bcc4, 0, [0, .17, 0], [0, 0, 0], 1, 2]); g.add(model(P, [.05, .05, .05])); const bit = big ? model([[G.cyl(.075, .075, .3, 26), 0xaab0b8, 0, [0, .57, 0], [0, 0, 0], 1, 2], ...[0, 1, 2, 3, 4, 5].map(i => [G.tor(.078, .008, 6, 18, 2.6), 0x6f747c, 0, [0, .47 + i * .045, 0], [1.75, 0, i * 1.1], 1, 2]), ...Array.from({ length: 10 }, (_, i) => [G.cry(.013, .04), 0x9fe8ff, .5, [Math.cos(i * .628) * .068, .71, Math.sin(i * .628) * .068], [0, 0, 0], 1, 4])], [.05, .05, .05]) : model([[G.lathe([[.024, .4], [.022, .72], [.02, .8], [.003, .92], [0, .925]], 12), 0x9a9ca2, 0, [0, 0, 0], [0, 0, 0], 1, 2], [G.cyl(.034, .034, .06, 14), st, 0, [0, .45, 0], [0, 0, 0], 1, 2]], [.05, .05, .05]); g.add(bit);
  const f = (M, s) => { const { dig, aim, t, m: mv, w } = s, k = M.k, on = s.o.dig ? 1 : 0, vb = on * (big ? .004 : .012), a = lerp(1.95, 1.5 - aim * .8, dig), d = new V3(lerp(.12, .02, dig), Math.cos(a), Math.sin(a)).normalize(), p = new V3(-.1, lerp(.98, 1.0 + aim * .26, dig) * k + Math.sin(w * 2) * .012 * mv, lerp(.14, .24, dig)).addScaledVector(d, Math.sin(t * (big ? 90 : 62)) * vb); const q = toolQ(d, new V3(0, 1, 0).cross(d).lengthSq() < .05 ? Z3 : Y3); g.position.copy(p); g.quaternion.copy(q); if (big) bit.rotation.y += on ? .55 : 0; else bit.position.y = on * Math.sin(t * 62) * .02; const X = X3.clone().applyQuaternion(q), up = Z3.clone().applyQuaternion(q); return [['R', p.clone().addScaledVector(X, -.1).addScaledVector(up, -.05).addScaledVector(d, .01), X.clone().multiplyScalar(1), d.clone().addScaledVector(up, .5)], ['L', p.clone().addScaledVector(X, .125).addScaledVector(d, .3), X.clone().multiplyScalar(-1), d.clone().addScaledVector(up, .4)]]; };
  f.m = g; return f;
}
