// Madenciler: iskelet, ters kinematik, giysi gölgelendirmesi, el aletleri.
'use strict';
const b64 = (s, T) => { const r = atob(s), u = new Uint8Array(r.length); for (let i = 0; i < r.length; i++) u[i] = r.charCodeAt(i); return new T(u.buffer); };
/* ---- parlaklık ayarı: insanlar sahneye göre açık ya da koyu kalırsa yalnız burası değişir ---- */
const CHK = { sun: [1.75, 1.36, 1.0], sky: [.36, .42, .52], ground: [.2, .17, .12], lamp: 1.15, fill: 1, rim: .5, skin: .68 };
const vec = a => `vec3(${a.map(v => v.toFixed(3)).join()})`;
/* ---- malzeme kimliği (fl): 0 ten, 1 tulum, 2 tişört, 3 bot, 4 saç, 5 göz, 6 eldiven, 7 toka, 8 kaş ve kirpik,
   9 baret, 10 siyah kauçuk, 11 çanta bezi, 12 deri kemer, 13 pirinç, 14 baret lambası, 15 fener camı ---- */
const CHV = `attribute vec4 bi,bw;attribute float fl,ao;attribute vec3 mo;uniform vec4 B[81];uniform float uMo;varying vec3 vW,vN,vB;varying vec2 vU,vF;
void main(){vec4 p=vec4(position+mo*uMo,1.);vec3 q=vec3(0.),n=vec3(0.);for(int i=0;i<4;i++){float w=i==0?bw.x:i==1?bw.y:i==2?bw.z:bw.w;if(w<.004)continue;int k=int((i==0?bi.x:i==1?bi.y:i==2?bi.z:bi.w)+.5)*3;q+=w*vec3(dot(B[k],p),dot(B[k+1],p),dot(B[k+2],p));n+=w*vec3(dot(B[k].xyz,normal),dot(B[k+1].xyz,normal),dot(B[k+2].xyz,normal));}
vec4 o=modelMatrix*vec4(q,1.);vW=o.xyz;vN=mat3(modelMatrix)*n;vB=position;vU=uv;vF=vec2(fl,ao);gl_Position=projectionMatrix*viewMatrix*o;}`;
const CHF = `precision highp float;varying vec3 vW,vN,vB;varying vec2 vU,vF;uniform sampler2D tA,tN,tG;uniform vec3 uLamp,uLC,uAmb,uFog,uCam,uSun,cO,cS,cK,cH,cE,cM,cC,cG,uFill,uHP,uHD,uKD,uKH;uniform vec4 uOc[7],uHm;uniform vec3 uEy;uniform float uLR,uFar,uGlow,uSkyA,uEx,uFade,uHead,uBd,uGr,uBk;${TONE}${SHF}
float sm(float a,float b,float x){return smoothstep(a,b,x);}
void main(){float M=floor(vF.x+.5),ao=vF.y;vec4 nx=texture2D(tN,vU);vec3 tx=texture2D(tA,vU).rgb;vec3 V=uCam-vW;float vd=length(V);V/=vd;
 if((M==4.||M==8.)&&nx.b<(M==4.?.45:.34+vd*.04))discard;
 if(uFade<.98&&fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))>uFade)discard;
 if(uGlow>.5){gl_FragColor=vec4(M==14.?vec3(1.5,1.35,1.):M==15.?vec3(1.,.5,.18):vec3(0.),1.);return;}
 vec3 N=normalize(vN);bool bk=!gl_FrontFacing;if(dot(N,V)<0.&&(M==1.||M==2.||M==4.||M==9.||M==8.)){N=-N;}
 vec3 dp=dFdx(vW),dq=dFdy(vW);vec2 du=dFdx(vU),dv=dFdy(vU);vec3 a=cross(dq,N),b=cross(N,dp),Tn=a*du.x+b*dv.x,Bn=a*du.y+b*dv.y;float im=inversesqrt(max(dot(Tn,Tn),dot(Bn,Bn))+1e-12);vec2 t=(nx.xy-.502)*2.;
 vec4 g=texture2D(tG,vec2(vB.x+vB.z,vB.y-vB.z*.35)*(M==0.?19.:M==6.||M==12.?9.:6.));float nr=1.-sm(1.2,4.5,vd),gm=texture2D(tG,vec2(vB.x*1.3+vB.z,vB.y)*1.7).w;
 vec3 al,wr=vec3(.12),sc=vec3(1.),em=vec3(0.);float sp=.04,sh=12.,fz=0.,tape=0.,cl=0.;
 if(M<3.&&M>.5||M==7.){
  N=normalize(N+(Tn*t.x-Bn*t.y)*im*1.35+vec3(g.xy-.5,0.)*.1*nr);float r=tx.r*tx.r;
  vec2 w=vU*950.;float fw=1.-sm(.25,.6,abs(du.x)*950.+abs(dv.y)*950.+abs(du.y)*950.);float tw=M==1.?abs(fract(w.x+w.y)-.5)*2.:abs(fract(w.x)-.5)*2.;
  if(M==7.){al=vec3(.02)+r*.05;sp=.3;sh=30.;}else{al=(M==1.?cO*2.1:cS*1.45)*r*mix(1.,.72+.56*tw,fw*(M==1.?.5:.0));fz=M==1.?.25:.35;}
  if(M==1.)al=mix(al,al*1.7+.012,sm(.62,.78,tx.r)*.5);
  float d=tx.b*uGr*(.55+.9*gm);al=mix(al,vec3(.27,.2,.13)*(.55+.45*g.w),clamp(d*.75,0.,.8));
  tape=sm(.62,.74,tx.g)*step(M,2.5);float tb=sm(.3,.42,tx.g)*step(M,2.5);
  al=mix(al,vec3(.5,.62,.05)*(.7+.3*g.w),tb);if(tape>0.){vec2 c=fract(vec2(vB.x+vB.z*.8,vB.y)*vec2(150.,150.)+vec2(floor(vB.y*150.)*.5,0.));float hx=mix(1.,.8+.2*sm(.0,.22,min(c.x,c.y)),nr);al=mix(al,vec3(.22,.23,.235)*hx*(1.-.45*tx.b),tape);sp=mix(sp,.22,tape);sh=mix(sh,16.,tape);}
 }else if(M==0.){
  N=normalize(N+(Tn*t.x-Bn*t.y)*im*.75+vec3(g.xy-.5,0.)*.13*nr);al=pow(tx,vec3(2.1))*cK*${CHK.skin.toFixed(2)};
  float bd=nx.b*uBd;al=mix(al,mix(cH*.6,al*.42,.35),clamp(bd,0.,1.)*.85);
  al=mix(al,al*vec3(.45,.4,.36),clamp(uGr*sm(.35,.95,gm)*.3,0.,1.));
  wr=vec3(.42,.2,.12);sc=vec3(.72,1.,1.08);sp=.13*(.55+.75*g.w)*(1.-bd*.6);sh=14.;cl=.07;
 }else if(M==3.){N=normalize(N+(Tn*t.x-Bn*t.y)*im*.9);al=pow(tx,vec3(1.9))*vec3(.95,.72,.5)*.42+.006;float d=1.-sm(.0,.075,vB.y);al=mix(al,vec3(.25,.185,.12)*(.4+.6*g.w),clamp((d*.75+.18)*uGr*(.4+gm),0.,.85));sp=.2;sh=22.;}
 else if(M==4.){N=normalize(N+(Tn*t.x-Bn*t.y)*im*.8);al=cH*(.25+1.5*tx.r*tx.r);sp=.0;ao*=.55+.45*tx.r;}
 else if(M==5.){vec2 e=(vU-.5)*8.,q=e-uEy.xy;float r=length(q),an=atan(q.y,q.x),aa=fwidth(e.y)*1.2+.02;
  al=vec3(.56,.5,.46)*mix(vec3(1.),vec3(.85,.55,.48),sm(1.2,2.1,abs(e.x)));float ir=sm(1.+aa,1.-aa,r);
  vec3 ic=cE*(.55+.5*sin(an*31.+sin(an*7.)*3.)*.35+.7*sm(.35,.8,r)*(.6-.5*q.y));ic*=.62*(1.-.8*sm(.74,1.,r));ic*=sm(.4-aa,.45+aa,r);al=mix(al,ic,ir);
  float ld=mix(1.75,-1.3,uEy.z)-e.x*e.x*.12;al*=1.-.62*sm(ld-1.15,ld+.1,e.y);float li=sm(-aa,aa,e.y-ld);al=mix(al,pow(vec3(.62,.42,.33),vec3(2.))*cK,li*step(.02,uEy.z));
  sp=.0;wr=vec3(.3);em=vec3(1.)*(1.-li)*sm(.2+aa,.13,length(q-vec2(-.3,.36)))*(uAmb.g*3.+uFill.g*2.+uSkyA*.8)*.55;cl=1.-li;}
 else if(M==6.){N=normalize(N+vec3(g.xy-.5,0.)*.42);al=cG*(.5+.75*g.w);al=mix(al,vec3(.05,.04,.035),clamp(uGr*sm(.4,.7,gm)*.5,0.,.7));sp=.1;sh=14.;fz=.2;}
 else if(M==8.){al=mix(vec3(.24,.135,.09)*cK,cH*.6,sm(.25,.85,nx.b)*.9);}
 else if(M==9.){float s=sm(.6,.72,g.w),ds=sm(.35,.75,gm);al=cM*(.66+.2*gm);al=mix(al,al*.55+vec3(.03,.022,.015),s*.5*uGr);al=mix(al,vec3(.2,.15,.1),ds*.28*uGr);N=normalize(N+vec3(g.xy-.5,0.)*.035);sp=.42*(1.-.6*ds);sh=42.;cl=.35*(1.-ds*.7);if(bk)al*=.12;}
 else if(M==10.){al=vec3(.018,.018,.02)*(.7+.6*g.w)*vU.x*2.;sp=.12;sh=20.;}
 else if(M==11.){vec2 w=vec2(vB.x+vB.z,vB.y)*420.;float fw=1.-sm(.3,.7,length(vec2(dp.x+dp.z,dq.y))*420.),cr=mix(1.,.72+.28*step(.25,fract(w.x))*step(.25,fract(w.y))+.1,fw);N=normalize(N+vec3(g.xy-.5,0.)*.3);al=cC*(.7+.45*g.w)*cr*vU.x*2.;al=mix(al,vec3(.2,.15,.1),clamp(uGr*sm(.2,1.,gm)*.3,0.,.6));fz=.2;}
 else if(M==12.){al=vec3(.075,.036,.017)*(.45+.95*g.w)*vU.x*2.;N=normalize(N+vec3(g.xy-.5,0.)*.3);sp=.2;sh=24.;}
 else if(M==13.){al=vec3(.3,.19,.07)*(.35+.6*g.w)*vU.x*2.;sp=1.4;sh=44.;cl=.5;}
 else if(M==14.){al=vec3(.5);em=vec3(1.6,1.42,1.1)*(uSkyA>.5?.55:1.);sp=.6;sh=60.;}
 else{al=vec3(.4,.2,.08);em=vec3(1.1,.55,.2);}
 // tek baskın yönden gölge: baret siperi, baş, gövde ve eller birbirine gölge düşürür
 float sd=1.;if(vB.y>uHm.w){float tt=max(uHm.x-vB.y,0.)/max(uKH.y,.04);if(M!=9.&&M!=14.&&M!=10.){vec2 q=vB.xz+uKH.xz*tt-vec2(0.,uHm.y);float fr=q.y>0.?.186:.168;sd=1.-.8*sm(1.07,.93,length(q/vec2(.143,fr)))*sm(-.02,.1,uKH.y);}}
 for(int i=0;i<7;i++){if(i==0&&vB.y>uHm.w)continue;vec3 c=uOc[i].xyz-vW;float tt=dot(c,uKD),r=uOc[i].w,d=sqrt(max(dot(c,c)-tt*tt,0.));sd*=1.-.8*sm(r*1.3,r*.7,d)*sm(r*.35,r*1.3,tt);}
 float ns=max(dot(N,uSun),-1.);vec3 L=uLamp-vW;float d=length(L);L/=max(d,.01);float at=3./(1.+d*d*.17)*sm(uLR*1.25,uLR*.35,d)*${CHK.lamp.toFixed(2)};
 vec3 sS=pow(vec3(sd),sc),nl=clamp((dot(N,L)+wr)/(1.+wr),0.,1.);nl*=nl*.35+.65;vec3 nS=clamp((ns+wr)/(1.+wr),0.,1.)*sS*(uSkyA>.05&&ns>-.3?shadow(vW+normalize(vN)*.04):1.),nL=nl*mix(vec3(1.),sS,.75*(1.-uSkyA));
 float nv=max(dot(N,V),0.),fr=pow(1.-nv,4.);ao=mix(ao*ao,ao,.45);vec3 aoc=pow(vec3(ao),vec3(1.)/(wr*.8+1.));
 vec3 am=uAmb*2.+uFill*${CHK.fill.toFixed(2)}*(.42+.58*max(dot(N,normalize(V+vec3(0.,.55,0.))),0.))+uSkyA*mix(${vec(CHK.ground)},${vec(CHK.sky)},N.y*.5+.5);
 vec3 lS=${vec(CHK.sun)}*uSkyA,lL=uLC*at;vec3 c=al*(am*aoc+(lS*nS+lL*nL)*mix(vec3(1.),aoc,.55));
 // yansıma: iki lob; saçta tel boyunca
 vec3 hs=normalize(uSun+V),hl=normalize(L+V);
 if(M==4.){vec3 td=normalize(Bn*im+N*(tx.r-.5)*.5);float q=dot(td,hs),w=dot(td,hl);c+=(lS*sS*pow(max(1.-q*q,0.),26.)*nS+lL*pow(max(1.-w*w,0.),26.)*nL)*(cH*1.1+.012)*tx.r*ao*1.6;}
 else{float e=(sh+8.)*.04,f1=pow(max(dot(N,hs),0.),sh),f2=pow(max(dot(N,hl),0.),sh);vec3 k=M==13.?al*3.:vec3(1.);c+=k*sp*e*(lS*f1*nS+lL*f2*nL)*ao*.5;
  if(cl>0.){float q=sh*7.;c+=cl*(q+8.)*.02*(lS*pow(max(dot(N,hs),0.),q)*sd+lL*pow(max(dot(N,hl),0.),q))*ao;vec3 r=reflect(-V,N);c+=cl*(.06+.6*fr)*(uSkyA*mix(vec3(.16,.14,.1),vec3(.55,.68,.85),sm(-.15,.45,r.y))+uFill*1.2+uLC*.1)*ao*sm(.05,.6,ao);}}
 c+=(fr*(1.-sp)+fz*pow(1.-nv,2.)*.5)*(uFill*.7+uSkyA*vec3(.42,.42,.44)*(.5+.5*N.y))*(al*1.6+.03)*${CHK.rim.toFixed(2)}*2.*ao;
 if(tape>0.)c+=tape*vec3(.92,.97,1.)*(uLC*at*.16*pow(max(dot(L,V),0.),6.)+uFill*.5)*(.6+.4*nv);
 vec3 h2=vW-uHP;float hd=length(h2);h2/=max(hd,.01);float cn=sm(.8,.97,dot(h2,uHD))*uHead/(1.+hd*hd*.05)*step(.5,hd);c+=(al*max(dot(N,-h2),0.)*2.+tape*.5)*vec3(1.,.95,.85)*cn;c+=em;
 gl_FragColor=vec4(mix(tone(c*uEx),uFog,sm(uFar*.12,uFar,vd)),1.);}`;
// ışık yardımcıları: tüm gölgelendiricilerle ortak
U.uEx = { value: 1 };
const SKIN = {};
/* ---- donanım: baret, çanta, kemer. Hepsi iskeletli ağın içine katılır, kişi başı tek çizim ---- */
function gearGeo(D, P, F, W4, I4) {
  const o = { p: [], n: [], u: [], b: [], w: [], f: [], o: [], i: [] }, ix = {}; D.bones.forEach((b, i) => ix[b] = i); const pv = b => new V3(...D.piv[ix[b]]), k = D.h / 1.74;
  const near = v => { let b = 0, bd = 9; for (let i = 0; i < D.nv; i++) if (F[i] === 1 || F[i] === 2) { const d = (P[i * 3] - v.x) ** 2 + (P[i * 3 + 1] - v.y) ** 2 + (P[i * 3 + 2] - v.z) ** 2; if (d < bd) { bd = d; b = i; } } return b; };
  // bone: kemik adı ya da null (en yakın giysi köşesinin ağırlığı)
  const put = (g, M, bone, { at = [0, 0, 0], rot = [0, 0, 0], sc = 1, tint = .5, ao = 1 } = {}) => {
    const s = Array.isArray(sc) ? sc : [sc, sc, sc]; g.applyMatrix4(new THREE.Matrix4().compose(new V3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new V3(...s)));
    const a = g.attributes.position, n = g.attributes.normal, b0 = o.f.length, v = new V3(); for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i); o.p.push(v.x, v.y, v.z); o.n.push(n.getX(i), n.getY(i), n.getZ(i)); o.u.push(tint, 0); o.f.push(M); o.o.push((typeof ao === 'function' ? ao(v, n.getX(i), n.getY(i), n.getZ(i)) : ao) * 255); if (bone) { o.b.push(ix[bone], 0, 0, 0); o.w.push(255, 0, 0, 0); } else { const q = near(v); for (let j = 0; j < 4; j++) { o.b.push(I4[q * 4 + j]); o.w.push(W4[q * 4 + j]); } } }
    if (g.index) for (const i of g.index.array) o.i.push(b0 + i); else for (let i = 0; i < a.count; i++) o.i.push(b0 + i);
  };
  const grid = (A, B, f) => { const g = new THREE.PlaneGeometry(1, 1, A, B), a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setXYZ(i, ...f(i % (A + 1) / A, Math.floor(i / (A + 1)) / B)); g.computeVertexNormals(); return g; };
  // c çevresinde, düzlem yönleri a,b: cismin dış yüzünü izleyen şerit
  const wrap = (c, a, b, side, t0, t1, n, w, gap, sel, M, bone, tint = .5, xs = () => 0, lim = .3, ym = -9) => {
    const R = [], C = []; for (let i = 0; i <= n; i++) { const th = lerp(t0, t1, i / n), d = a.clone().multiplyScalar(Math.cos(th)).addScaledVector(b, Math.sin(th)), cc = c.clone().addScaledVector(side, xs(i / n)); let m = 0; for (let j = 0; j < D.nv; j++) if (sel(F[j])) { const x = P[j * 3] - cc.x, y = P[j * 3 + 1] - cc.y, z = P[j * 3 + 2] - cc.z, s = x * side.x + y * side.y + z * side.z; if (Math.abs(s) > w * .5 + .008 || x * x + y * y + z * z > lim * lim) continue; const r = x * d.x + y * d.y + z * d.z, q = Math.sqrt(Math.max(0, x * x + y * y + z * z - s * s)); if (r > q * .97 && q > m) m = q; } R.push(m); C.push([cc, d]); }
    for (let k = 0; k < 2; k++) { const q = R.slice(); for (let i = 1; i < n; i++) R[i] = Math.max(q[i], (q[i - 1] + q[i + 1]) / 2); } for (let i = 0; i <= n; i++) if (!R[i]) R[i] = R[i - 1] || R[i + 1] || .1; const S = R.map((r, i) => ((R[i - 1] ?? r) + r * 2 + (R[i + 1] ?? r)) / 4);
    const pr = [[-.5, 0], [-.5, .8], [-.42, 1], [.42, 1], [.5, .8], [.5, 0]]; const f = (u, v) => { const i = Math.round(v * n), [e, h] = pr[Math.round(u * 5)], [cc, d] = C[i]; const p = cc.clone().addScaledVector(d, Math.max(R[i], S[i]) + gap * h - .001).addScaledVector(side, e * w); p.y = Math.max(p.y, ym); return p.toArray(); };
    const g = grid(5, n, f), nn = g.attributes.normal, ps = g.attributes.position; let sgn = 0; for (let i = 0; i < ps.count; i++) { const q = Math.floor(i / 6), d = C[q][1]; if (i % 6 === 2) sgn += nn.getX(i) * d.x + nn.getY(i) * d.y + nn.getZ(i) * d.z; } if (sgn < 0) { for (let i = 0; i < nn.count; i++) nn.setXYZ(i, -nn.getX(i), -nn.getY(i), -nn.getZ(i)); g.index.array.reverse(); } put(g, M, bone, { tint });
  };
  const X = new V3(1, 0, 0), Y = new V3(0, 1, 0), Z = new V3(0, 0, 1), HY = D.top - .063, HZ = pv('head').z + .012 + (D === MINERS.f ? .004 : 0), hy = HY - .008;
  // baret kabuğu: ortada geniş, yanlarda ince kabartma; siper önde uzun
  { const us = [-1, -.9, -.78, -.66, -.56, -.5, -.46, -.42, -.36, -.32, -.27, -.2, -.17, -.145, -.12, -.06, 0, .06, .12, .145, .17, .2, .27, .32, .36, .42, .46, .5, .56, .66, .78, .9, 1], n = us.length - 1, rg = (u, c, w) => 1 - smooth(w * .62, w, Math.abs(u - c));
    const g = grid(n, 30, (a, b) => { const u = us[Math.round(a * n)], v = b * 2 - 1, x = u * Math.sqrt(1 - v * v / 2), z = v * Math.sqrt(1 - u * u / 2), s = Math.min(1, Math.hypot(x, z)), q = s > 1e-5 ? Math.sin(s * 1.5708) / s : 1.57, top = 1 - smooth(.62, .93, s), bump = (.0075 * rg(u, 0, .17) + .0045 * (rg(u, .41, .1) + rg(u, -.41, .1))) * top, y = .115 * Math.pow(Math.max(0, Math.cos(s * 1.5708)), .92), e = 1 + bump * 5; return [.121 * x * q * e, hy + y + bump * Math.cos(s * 1.2), HZ + .147 * z * q * e]; }); put(g, 9, 'head', { ao: (v) => .72 + .28 * smooth(hy, hy + .05, v.y) });
    const pr = [[0, .002], [.25, -.001], [.8, -.005], [.97, -.0055], [1, -.0085], [.95, -.011], [.7, -.0095], [0, -.007]]; const r = grid(48, 7, (a, b) => { const th = a * 6.28319, c = Math.cos(th), s = Math.sin(th), [e, y] = pr[Math.round(b * 7)], w = .021 + .024 * Math.pow(Math.max(0, s), 1.6) + .007 * Math.max(0, -s), d = e * w; return [(.1195 + d) * c, hy + y - .006 * Math.max(0, s) * e, HZ + (.1455 + d) * s]; }); const q = r.attributes.normal; if (q.getY(49 * 2 + 5) < 0) { r.index.array.reverse(); for (let i = 0; i < q.count; i++) q.setXYZ(i, -q.getX(i), -q.getY(i), -q.getZ(i)); } put(r, 9, 'head', { ao: (v, a, b) => b < -.2 ? .35 : .85 });
    // iç kayış, lastik bant, lamba
    put(grid(40, 1, (a, b) => { const t = a * 6.28319; return [Math.cos(t) * (.1225 + .0015 * (1 - Math.abs(b * 2 - 1))), hy + .018 + b * .02, HZ + Math.sin(t) * .149]; }), 10, 'head', { tint: .7 });
    const LS = .86, lz = HZ + .15, ly = hy + .043, tl = -.2; put(G.box(.042, .036, .014), 10, 'head', { at: [0, ly - .004, lz - .006], rot: [tl, 0, 0], tint: .8 }); put(G.lathe([[0, 0], [.02, 0], [.0235, .006], [.0235, .026], [.026, .03], [.026, .039], [.0225, .0405], [.0215, .036]], 22), 10, 'head', { at: [0, ly, lz - .002], rot: [1.5708 + tl, 0, 0], sc: LS, tint: .9 }); put(G.lathe([[0, .0375], [.01, .0373], [.0218, .035]].reverse(), 18), 14, 'head', { at: [0, ly, lz - .002], rot: [1.5708 + tl, 0, 0], sc: LS });
    put(G.box(.03, .026, .016), 10, 'head', { at: [0, hy + .028, HZ - .155], tint: .7 }); }
  // çene kayışı
  { const ey = D.eye[1], c = new V3(0, ey - .05, pv('head').z + .04), d = new V3(0, .0, 1).normalize(); wrap(c, Y, X, new V3(0, .28, 1).normalize(), .95, 5.33, 34, .011, .0022, f => f === 0, 10, 'head', .8, undefined, .118); }
  const ch = pv('chest'), bz = -.17 * k, by = ch.y + .1, soft = (w, h, d, sd) => { const g = new THREE.SphereGeometry(1, 24, 16), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)].map(q => Math.sign(q) * Math.pow(Math.abs(q), .4)), n = 1 + (noise3(v[0] * 2.2 + sd, v[1] * 2.6, v[2] * 2.2 + w * 9) - .5) * .1, sag = 1 + .05 * Math.max(0, -v[1]); p.setXYZ(i, v[0] * w / 2 * n * sag, v[1] * h / 2 * n, v[2] * d / 2 * n * sag); } g.computeVertexNormals(); return g; }, bx = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const cv = (g, at, o = {}) => put(g, 11, 'chest', { at, ao: v => (.62 + .38 * smooth(by - .2, by + .12, v.y)) * (o.a || 1), ...o });
  cv(soft(.3, .37, .15, 1), [0, by, bz - .055]); cv(soft(.225, .15, .065, 2), [0, by - .085, bz - .135], { tint: .47 }); cv(soft(.225, .045, .072, 3), [0, by - .017, bz - .136], { tint: .54 }); cv(soft(.31, .12, .175, 4), [0, by + .145, bz - .057], { tint: .55 }); for (const s of [1, -1]) cv(soft(.05, .17, .1, 5), [s * .158, by - .07, bz - .055], { tint: .46 });
  for (const s of [1, -1]) { put(bx(.02, .2, .005), 10, 'chest', { at: [s * .075, by + .075, bz - .1435], rot: [-.04, 0, 0] }); put(bx(.027, .018, .009), 13, 'chest', { at: [s * .075, by + .03, bz - .147], tint: .4 }); put(bx(.018, .07, .005), 10, 'chest', { at: [s * .055, by - .035, bz - .174] }); }
  // uyku tulumu: sarılı uçlar ve iki kayış
  { const L = .4, g = G.lathe([[0, -.0], [.012, .006], [.022, .001], [.034, .007], [.044, .002], [.056, .006], [.064, .02], [.066, .06], [.065, .2], [.066, .34], [.064, .38], [.056, .394], [.044, .398], [.034, .393], [.022, .399], [.012, .394], [0, .4]].map(q => [q[0] * .95, q[1]]), 22), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 + (noise3(x * 30, y * 14, z * 30) - .5) * .1; p.setXYZ(i, x * n, y, z * n); } g.computeVertexNormals(); cv(g, [L / 2, by + .238, bz - .045], { rot: [0, 0, 1.5708], tint: .66, ao: 1 }); for (const s of [1, -1]) { put(G.tor(.0655, .0035, 5, 22), 10, 'chest', { at: [s * .1, by + .238, bz - .045], rot: [0, 1.5708, 0], sc: [1, 1, 3] }); put(bx(.02, .016, .01), 13, 'chest', { at: [s * .1, by + .238, bz - .114], tint: .4 }); } }
  // omuz askıları göğüsten önden iner, koltuk altından çantaya döner
  for (const s of [1, -1]) wrap(new V3(s * .098 * k, ch.y + .13 * k, -.01), Y, Z, X, -1.25, 2.86, 40, .038, .006, f => f === 1 || f === 2 || f === 7, 11, null, .4, u => s * k * .052 * smooth(.45, 1, u), .33, pv('root').y + .1 * k);
  // kemer ve keseler
  const rt = pv('root'), wy = rt.y + .1 * k; wrap(new V3(0, wy, .01), Z, X, Y, 0, 6.28319, 52, .036, .011, f => f === 1, 12, null, .62); { let m = 0; for (let i = 0; i < D.nv; i++) if (F[i] === 1 && Math.abs(P[i * 3]) < .03 && Math.abs(P[i * 3 + 1] - wy) < .03) m = Math.max(m, P[i * 3 + 2]); put(bx(.05, .04, .007), 13, 'root', { at: [0, wy, m + .013], tint: .5 }); put(bx(.03, .022, .009), 12, 'root', { at: [0, wy, m + .013], tint: .5 }); }
  for (const s of [1, -1]) { put(soft(.09, .11, .055, 6), 12, 'root', { at: [s * .172 * k, wy - .062, -.03], rot: [0, s * 1.15, 0], tint: .7 }); put(soft(.094, .045, .062, 7), 12, 'root', { at: [s * .174 * k, wy - .022, -.03], rot: [0, s * 1.15, 0], tint: .8 }); }
  // çantaya asılı fener
  const L = [.205, by - .13, bz - .1], q = (g, M, at, t = .5) => put(g, M, 'chest', { at: [L[0] + at[0], L[1] + at[1], L[2] + at[2]], tint: t }); q(G.cyl(.03, .036, .022, 14), 13, [0, -.062, 0]); q(G.lathe([[.032, 0], [.036, .008], [.016, .026], [.008, .042]], 14), 13, [0, .038, 0]); q(G.cyl(.022, .026, .09, 12), 15, [0, -.006, 0]); for (let i = 0; i < 4; i++) q(G.cyl(.0028, .0028, .1, 5), 13, [Math.cos(i * 1.57 + .7) * .031, -.008, Math.sin(i * 1.57 + .7) * .031], .3); q(G.tor(.018, .0025, 5, 14), 13, [0, .092, 0], .3);
  return o;
}
function skinGeo(sex) {
  if (SKIN[sex]) return SKIN[sex]; const D = MINERS[sex], g = new THREE.BufferGeometry(), A = (n, a, s, N1) => g.setAttribute(n, new THREE.BufferAttribute(a, s, N1)), p = b64(D.p, Int16Array), P = new Float32Array(p.length); for (let i = 0; i < p.length; i++) P[i] = p[i] / 16000; const w3 = b64(D.w, Uint8Array), bw = new Uint8Array(D.nv * 4), F = b64(D.f, Uint8Array), bi = b64(D.b, Uint8Array);
  for (let i = 0; i < D.nv; i++) { let s = 255; for (let j = 0; j < 3; j++) s -= bw[i * 4 + j + 1] = w3[i * 3 + j]; bw[i * 4] = s; }
  const e = gearGeo(D, P, F, bw, bi), n = D.nv, m = e.f.length, J = (T, a, b, s) => { const r = new T((n + m) * s); r.set(a); r.set(b, n * s); return r; };
  A('position', J(Float32Array, P, e.p, 3), 3); A('normal', J(Int8Array, b64(D.n, Int8Array), e.n.map(v => Math.round(v * 127)), 3), 3, true); A('uv', J(Uint16Array, b64(D.u, Uint16Array), e.u.map(v => Math.round(v * 65535)), 2), 2, true); A('bi', J(Uint8Array, bi, e.b, 4), 4); A('bw', J(Uint8Array, bw, e.w, 4), 4, true); A('fl', J(Uint8Array, F, e.f, 1), 1); A('ao', J(Uint8Array, b64(D.o, Uint8Array), e.o, 1), 1, true); A('mo', J(Int8Array, b64(D.d, Int8Array), [], 3), 3, true);
  const i0 = b64(D.i, Uint16Array), id = new Uint16Array(i0.length + e.i.length); id.set(i0); for (let i = 0; i < e.i.length; i++) id[i0.length + i] = e.i[i] + n; g.setIndex(new THREE.BufferAttribute(id, 1));
  // uzak kopya: aynı köşeler, birleştirilmiş seyrek üçgenler (köyde kalabalık ucuz kalsın)
  const gf = new THREE.BufferGeometry(); for (const n in g.attributes) gf.setAttribute(n, g.attributes[n]); { const at = g.attributes, u = at.uv.array, pa = at.position.array, fa = at.fl.array, H = new Map(), R = new Uint16Array(n + m), far = []; for (let i = 0; i < n + m; i++) { const f = fa[i], c = f === 5 || f === 14 || f === 15 ? 200 : pa[i * 3 + 1] > D.eye[1] - .1 ? 62 : 44, q = Math.round(pa[i * 3] * c) + ',' + Math.round(pa[i * 3 + 1] * c) + ',' + Math.round(pa[i * 3 + 2] * c) + ',' + f + ',' + (i < n ? (u[i * 2] >> 13) + ',' + (u[i * 2 + 1] >> 13) : 0); if (!H.has(q)) H.set(q, i); R[i] = H.get(q); } for (let i = 0; i < id.length; i += 3) { const a = R[id[i]], b = R[id[i + 1]], c = R[id[i + 2]]; if (a !== b && b !== c && a !== c && fa[a] !== 8) far.push(a, b, c); } gf.setIndex(new THREE.BufferAttribute(new Uint16Array(far), 1)); }
  const l = new THREE.TextureLoader(), T = f => { const t = l.load(f); t.flipY = false; t.anisotropy = 4; return t; };
  return SKIN[sex] = { g, gf, D, a: T(D.tex[0]), n: T(D.tex[1]) };
}
const Qn = () => new THREE.Quaternion(), X3 = new V3(1, 0, 0), Y3 = new V3(0, 1, 0), Z3 = new V3(0, 0, 1);
const qAxis = (ax, a) => Qn().setFromAxisAngle(ax, a), basisQ = (f, k) => { const a = f.clone().normalize(), c = a.clone().cross(k).normalize(), b = c.clone().cross(a); return Qn().setFromRotationMatrix(new THREE.Matrix4().makeBasis(a, b, c)); };
const lin = c => { const a = Array.isArray(c) ? c : hex(c); return new V3(a[0] ** 2.2, a[1] ** 2.2, a[2] ** 2.2); }, OCQ = Qn(), OCQ2 = Qn(), OCV = new V3();
// gölge düşüren küreler: [kemik, uç kemik, oran, yarıçap]
const OCB = [['head', 'head', 0, .13], ['chest', 'neck', .45, .165], ['root', 'spine', .6, .15], ['foreL', 'handL', .4, .05], ['foreR', 'handR', .4, .05], ['handL', 'f1L', .6, .055], ['handR', 'f1R', .6, .055]];
class Miner {
  // look: o tulum, s tişört, helm, bag, k ten çarpanı, hair, eye, glove, beard 0-1, build -.3..1 (yapı), size, grime
  constructor(sex, look = {}) {
    const S = this.S = skinGeo(sex), D = S.D; this.sex = sex; this.D = D; this.root = new THREE.Group(); this.ix = {}; D.bones.forEach((b, i) => this.ix[b] = i); this.piv = D.piv.map(q => new V3(...q)); this.k = D.h / 1.74;
    this.q = D.bones.map(Qn); this.p = D.bones.map(() => new V3()); this.loc = {}; this.B = Array.from({ length: 81 }, () => new THREE.Vector4()); const f = sex === 'f', v = (x, d) => ({ value: lin(x === undefined ? d : x) });
    this.oc = OCB.map(q => new THREE.Vector4(0, -99, 0, q[3])); this.kd = new V3(0, 1, 0); this.kh = new V3(0, 1, 0); this.ey = new V3(); this.gz = [0, 0, 0, 0]; this.bl = 2; const HY = D.top - .063;
    this.mat = new THREE.ShaderMaterial({ uniforms: { ...U, ...CHU, uFade: { value: 1 }, tA: { value: S.a }, tN: { value: S.n }, B: { value: this.B }, cO: v(look.o, [.2, .26, .36]), cS: v(look.s, [1, .42, .1]), cK: { value: new V3(...(look.k || [1, 1, 1])) }, cH: v(look.hair, f ? [.36, .21, .13] : [.2, .14, .1]), cE: v(look.eye, f ? [.42, .5, .36] : [.5, .33, .2]), cM: v(look.helm, 0xe8a81e), cC: v(look.bag, 0x5c5a44), cG: v(look.glove, [.72, .54, .32]), uBd: { value: f ? 0 : look.beard ?? .55 }, uGr: { value: look.grime ?? 1 }, uMo: { value: (look.build || 0) * D.ds }, uOc: { value: this.oc }, uKD: { value: this.kd }, uKH: { value: this.kh }, uEy: { value: this.ey }, uHm: { value: new THREE.Vector4(HY - .012, this.piv[this.ix.head].z + .012 + (f ? .004 : 0), 0, D.eye[1] - .125) } }, side: THREE.DoubleSide, extensions: { derivatives: true }, vertexShader: CHV, extensions: { derivatives: true }, fragmentShader: CHF });
    this.mesh = new THREE.Mesh(S.g, this.mat); this.mesh.frustumCulled = false; this.root.add(this.mesh); this.att = []; if (look.size) this.root.scale.setScalar(look.size); this.mesh.onBeforeRender = () => this.lit();
    this.handN = {}; for (const s of 'LR') { const w = this.pv('hand' + s), f = this.pv('f1' + s).sub(w), t = this.pv('thumb' + s).sub(w); this.handN[s] = { f: f.clone().normalize(), t: t.addScaledVector(f, -t.dot(f) / f.lengthSq()).normalize(), len: f.length() }; }
    this.lampAt = new V3(0, HY + .035, this.piv[this.ix.head].z + .2); this.t = Math.random() * 9; this.walk = 0; this.sp = 0; this.pose({ dt: 0 });
  }
  pv(b) { return this.piv[this.ix[b]].clone(); }
  // baskın ışığın yönü ve gölge küreleri dünya konumunda
  lit() {
    const m = this.root.matrixWorld, k = this.root.scale.y; for (let i = 0; i < 7; i++) { const [a, b, t, r] = OCB[i]; OCV.copy(this.p[this.ix[a]]).lerp(this.p[this.ix[b]], t); if (!i) OCV.addScaledVector(Y3, .08); OCV.applyMatrix4(m); this.oc[i].set(OCV.x, OCV.y, OCV.z, r * k); }
    if (CHU.uSkyA.value > .5) this.kd.copy(U.uSun.value); else { this.kd.copy(CHU.uLamp.value).sub(OCV.setFromMatrixPosition(m)); this.kd.y -= 1.3; this.kd.normalize(); }
    this.kh.copy(this.kd).applyQuaternion(OCQ.setFromRotationMatrix(m).multiply(OCQ2.copy(this.q[this.ix.head])).invert());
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
    const H = this.handN[s], fdir = away.clone().addScaledVector(ax, -away.dot(ax)).normalize(), qh = basisQ(fdir, ax).multiply(basisQ(H.f, H.t).invert()), pn = H.f.clone().cross(H.t).multiplyScalar(s === 'L' ? 1 : -1).applyQuaternion(qh), side = s === 'L' ? 1 : -1, wrist = P.clone().addScaledVector(fdir, -H.len * .86).addScaledVector(pn, -.033);
    this.ik('arm' + s, 'fore' + s, 'hand' + s, wrist, new V3(side * .75, -.8, -.45), new V3(side * .2, -.2, -1)); this.q[this.ix['hand' + s]].copy(qh);
    const kn = H.t.clone(), sg = side; this.loc['f1' + s] = qAxis(kn, sg * 1.3 * curl); this.loc['f2' + s] = qAxis(kn, sg * 1.75 * curl); this.loc['thumb' + s] = qAxis(H.f.clone(), -sg * .8 * curl); this.sub('hand' + s);
  }
  // durum: sp hız, aim bakış eğimi, tool, sw (0-1 vuruş evresi), sit, look
  pose(o) {
    const L = this.loc, dt = o.dt || 0, k = this.k; this.t += dt; const t = this.t, sp = this.sp += ((o.sp || 0) - this.sp) * Math.min(1, dt * 9); this.walk += dt * (3.2 + sp * 1.75) * (sp > .05 ? 1 : 0); const w = this.walk, m = Math.min(1, sp / 1.6), aim = clamp(o.aim || 0, -1.3, .9), dig = this.dg = lerp(this.dg || 0, o.dig ? 1 : 0, Math.min(1, dt * 9)), br = Math.sin(t * 1.5) * .012, sw = o.sw || 0;
    for (const b of this.D.bones) L[b] = null;
    // kazma vuruşu gövdeden gelir: geride açıl, inişte öne kapan ve dizden çök
    const pk = dig * (o.tool && o.tool.pick ? 1 : 0), he = sw < .4 ? (sw / .4) ** 1.7 : 1 - smooth(.4, 1, sw), id = (1 - m) * (1 - dig) * (o.sit ? 0 : 1), ws = Math.sin(t * .37) + .35 * Math.sin(t * .83 + 1), sh = ws * .5 * id, sn = Math.sin(w), s2 = Math.sin(w * 2 + .6);
    const bend = (aim < 0 ? -aim * .5 : -aim * .25) * dig + .05 + m * .07 + (o.lean || 0) + pk * lerp(-.1, .2, he), tw = (o.twist || 0) + pk * lerp(.3, -.14, he), hy = -.1 * m * sn + tw * .35, hr = .045 * m * sn + sh * .05; let ry = 0;
    if (o.sit) { this.p[0].copy(this.piv[0]).add(new V3(0, o.sit[1], o.sit[2])); this.q[0].copy(qAxis(X3, -.06)); } else { ry = s2 * .024 * m - .012 - Math.abs(dig * bend) * .07 - pk * he * .035 - Math.abs(sh) * .008 - (o.crouch || 0) * .2; this.p[0].copy(this.piv[0]).add(new V3(sn * .02 * m + sh * .038, ry * k, -bend * .1 * dig)); this.q[0].copy(qAxis(Y3, hy)).multiply(qAxis(Z3, hr)).multiply(qAxis(X3, bend * .35)); }
    // omuzlar kalçanın tersine döner; baş dünyaya göre sabit kalır
    const cy = .2 * m * sn, cr = -hr * 1.15 - .02 * m * sn, nod = Math.sin(w * 2 + 1.4) * .022 * m, lk = o.look || 0;
    L.spine = qAxis(X3, bend * .5 + br).multiply(qAxis(Y3, tw * .35 + cy * .5)).multiply(qAxis(Z3, cr * .5)); L.chest = qAxis(X3, bend * .45 - br * 1.6 + nod).multiply(qAxis(Y3, tw * .4 + cy * .5)).multiply(qAxis(Z3, cr * .5));
    const wy = Math.sin(t * .43) * .07 * (1 - m); L.neck = qAxis(X3, -bend * .55 - aim * .25 + br - nod * .5).multiply(qAxis(Y3, -tw * .5 - (cy - .1 * m * sn) * .5 + lk * .4)).multiply(qAxis(Z3, -(hr + cr) * .5)); L.head = qAxis(X3, -bend * .5 - aim * .3 - nod * .5 + Math.sin(t * .31) * .025 * (1 - m)).multiply(qAxis(Y3, -tw * .5 - (cy - .1 * m * sn) * .5 + lk * .5 + wy)).multiply(qAxis(Z3, -(hr + cr) * .5 - sh * .03));
    // göz: seyrek kırpma, küçük bakış kaymaları
    if ((this.bl -= dt) < -.16) this.bl = 1.6 + Math.random() * 3.6; if (t > this.gz[2]) { this.gz[2] = t + .7 + Math.random() * 2.4; const f = Math.random() < .45 ? 0 : 1; this.gz[0] = (Math.random() - .5) * .62 * f; this.gz[1] = (Math.random() - .6) * .26 * f; } const ke = Math.min(1, dt * 28); this.ey.x += (this.gz[0] - this.ey.x) * ke; this.ey.y += (this.gz[1] - this.ey.y) * ke; this.ey.z = this.bl < 0 ? Math.sin(-this.bl / .16 * Math.PI) : 0;
    for (const s of 'LR') L['clav' + s] = qAxis(Z3, (s === 'L' ? 1 : -1) * (br * 1.6 + .012 + sn * (s === 'L' ? -.03 : .03) * m)); const arm = (s, a) => { const g = s === 'L' ? 1 : -1; const ad = this.pv('fore' + s).sub(this.pv('arm' + s)).normalize(); L['arm' + s] = qAxis(Z3, -g * .56).multiply(qAxis(ad, -g * 1.15)).premultiply(qAxis(X3, -Math.sin(w + a) * .5 * m)); L['fore' + s] = qAxis(Z3, g * (.1 + .3 * m + Math.max(0, Math.sin(w + a)) * .25 * m)); L['f1' + s] = qAxis(this.handN[s].t, g * .55); L['f2' + s] = qAxis(this.handN[s].t, g * .75); }; arm('L', 0); arm('R', Math.PI);
    this.fk();
    for (const [s, a] of [['L', Math.PI], ['R', 0]]) {
      const g = s === 'L' ? 1 : -1, f = this.pv('foot' + s); let T, pitch = 0; if (o.sit) { T = new V3(g * .16, this.p[0].y - .36, this.p[0].z + .44); }
      else { const c = Math.sin(w + a), u = Math.max(0, Math.cos(w + a)), st = .34 * m * Math.min(1.3, .6 + sp * .22); T = new V3(g * lerp(.115, .09, m) * (1 + dig * .5), f.y + u * .13 * m, c * st + (dig * (s === 'L' ? .17 : -.15)) * (1 - m) + .015); pitch = (c < 0 ? -c * .5 : 0) * m * (1 - u * .3) - Math.max(0, c) * .28 * m; if (o.air) { T.y += .1; T.z += g * .1; } }
      this.ik('leg' + s, 'shin' + s, 'foot' + s, T, new V3(g * .12, .1, 1), new V3(0, 0, 1)); this.q[this.ix['foot' + s]].copy(qAxis(Y3, g * -.05)).multiply(qAxis(X3, pitch)); L['toe' + s] = qAxis(X3, -pitch * .6); this.sub('foot' + s);
    }
    const tl = o.tool, r = (tl && tl(this, { t, w, m, aim, dig, sw, o })) || []; { for (const [s, a] of [['L', 0], ['R', Math.PI]]) if (!r.some(q => q[0] === s)) { const g = s === 'L' ? 1 : -1, u = Math.sin(w + a) * m, S = this.p[this.ix['arm' + s]], l = .5 * k; this.grip(s, new V3(S.x + g * .055, S.y - l * (1.08 - Math.abs(u) * .12), S.z - bend * .1 + .06 + u * .3), new V3(-g * .35, .25 * u, 1).normalize(), new V3(g * .02, -1, .12 + u * .5), .42); } for (const [s, P, ax, aw, cu] of r) this.grip(s, P, ax, aw, cu); }
    for (let i = 0; i < 27; i++) { const q = this.q[i], p = this.p[i], b = this.piv[i], x = q.x, y = q.y, z = q.z, W = q.w, r = [1 - 2 * (y * y + z * z), 2 * (x * y - z * W), 2 * (x * z + y * W), 2 * (x * y + z * W), 1 - 2 * (x * x + z * z), 2 * (y * z - x * W), 2 * (x * z - y * W), 2 * (y * z + x * W), 1 - 2 * (x * x + y * y)]; for (let j = 0; j < 3; j++) this.B[i * 3 + j].set(r[j * 3], r[j * 3 + 1], r[j * 3 + 2], p.getComponent(j) - r[j * 3] * b.x - r[j * 3 + 1] * b.y - r[j * 3 + 2] * b.z); }
    { const d = OCV.setFromMatrixPosition(this.root.matrixWorld).distanceTo(U.uCam.value); if (d > 14.5) this.mesh.geometry = this.S.gf; else if (d < 13.5) this.mesh.geometry = this.S.g; }
    for (const [i, g] of this.att) { g.position.copy(this.p[i]); g.quaternion.copy(this.q[i]); }
  }
  at(bone, v) { const i = this.ix[bone]; return v.clone().sub(this.piv[i]).applyQuaternion(this.q[i]).add(this.p[i]); }
}

/* ---- el aletleri: her biri kendi modelini konumlar ve ellerin yerini döndürür ---- */
const toolQ = (d, up) => { const y = d.clone().normalize(), x = y.clone().cross(up).normalize(), z = x.clone().cross(y); return Qn().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
const TIERC = [0xa9b0b8, 0xc98a5e, 0xe4e8f0, 0xf0bc4a, 0xe04a7c, 0x5fcfe8, 0xa27cf0];
// kazma başı: pahlı kesit, göz çevresinde şişkin; +1 sivri uç, -1 yassı ağız
function pickHead(s) {
  const n = 20, C = [[-.62, 1], [.62, 1], [1, .55], [1, -.55], [.62, -1], [-.62, -1], [-1, -.55], [-1, .55]], p = [], L = s > 0 ? .98 : .8;
  const ring = i => { const q = i / n, a = q * L * s, eye = 1 - smooth(.0, .16, q), w = s > 0 ? lerp(.0195, .0022, q ** 1.5) : lerp(.0195, .034, smooth(.25, 1, q)), h = s > 0 ? lerp(.026, .0022, q ** 1.35) : lerp(.026, .0016, q ** 1.15), W = w + eye * .0145, H = h + eye * .02, R = .36 - q * q * .018, y = Math.cos(a), z = Math.sin(a); return C.map(([u, v]) => [u * W, (R + v * H) * y, (R + v * H) * z]); };
  for (let i = 0; i < n; i++) { const A = ring(i), B = ring(i + 1); for (let j = 0; j < 8; j++) { const k = (j + 1) % 8, t = s > 0 ? [A[j], A[k], B[k], A[j], B[k], B[j]] : [A[j], B[k], A[k], A[j], B[j], B[k]]; for (const q of t) p.push(...q); } } const E = ring(n); for (let j = 1; j < 7; j++) p.push(...(s > 0 ? [E[0], E[j], E[j + 1]] : [E[0], E[j + 1], E[j]]).flat());
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals();
  // boy yönünde yumuşak, pahlarda keskin
  const N = g.attributes.normal, h = {}; for (let i = 0; i < p.length / 3; i++) { const f = (i / 6 | 0) % 8, k = [f, p[i * 3], p[i * 3 + 1], p[i * 3 + 2]].map(v => v.toFixed(4)).join(); (h[k] ||= []).push(i); } for (const k in h) { const v = new V3(); for (const i of h[k]) v.add(new V3(N.getX(i), N.getY(i), N.getZ(i))); v.normalize(); for (const i of h[k]) N.setXYZ(i, v.x, v.y, v.z); } return g;
}
function pickTool(t = 0) {
  const c = TIERC[t % 7], cr = t > 3, wood = G.lathe([[0, -.03], [.017, -.03], [.0235, -.022], [.024, .0], [.0195, .05], [.0175, .12], [.0165, .3], [.0168, .5], [.0185, .66], [.021, .76], [.0225, .8], [.0225, .852], [.018, .858], [0, .858]], 16);
  const m = model([[wood, 0x8a5c36, 0, [0, 0, 0], [0, 0, 0], [.86, 1, 1.16], 1], [G.lathe([[.0205, .03], [.0215, .034], [.0205, .05], [.0215, .066], [.0202, .082], [.0212, .098], [.02, .114], [.021, .13], [.0198, .146], [.0205, .16], [.018, .164]], 16), 0x3a2a20, 0, [0, 0, 0], [0, 0, 0], [.86, 1, 1.16], 3], [pickHead(1), c, cr ? .1 : 0, [0, .44, 0], [0, 0, 0], 1, 2], [pickHead(-1), c, 0, [0, .44, 0], [0, 0, 0], 1, 2]], [.05, .05, .05]);
  { // dövme çelik: gövde koyu, ağızlar ve pahlar aşınmış parlak; üst kademelerde uçlar taşlı
    const A = m.geometry.attributes, p = A.position, k = hex(c), dk = [.23, .23, .245]; for (let i = 0; i < p.count; i++) if (A.aM.getX(i) === 2) { const x = p.getX(i), y = p.getY(i) - .44, z = p.getZ(i), a = Math.abs(Math.atan2(z, y)), tip = smooth(.42, .8, a), eg = smooth(.7, 1, Math.abs(A.normal.getX(i)) > .35 && Math.abs(A.normal.getX(i)) < .93 ? 1 : 0), n = noise3(x * 60, p.getY(i) * 34, z * 34), e = clamp(tip * .85 + eg * .5 + (n - .5) * .5, 0, 1), rust = smooth(.6, .85, noise3(x * 40 + 9, y * 22, z * 22)) * (1 - tip) * .5; A.aC.setXYZ(i, ...dk.map((v, j) => lerp(lerp(v * (.75 + .5 * n), k[j], e), [.36, .2, .11][j], rust))); if (cr && a > .5) A.aM.setX(i, 4); else A.aE.setX(i, 0); } }
  const f = (M, s) => {
    const { dig, sw, aim, m: mv, w } = s, k = M.k, e = sw < .4 ? (sw / .4) ** 1.7 : 1 - smooth(.4, 1, sw), hit = lerp(1.5, 1.55, 1) - aim * .85, a = lerp(-.75, hit, e), cy = Math.cos(a), sy = Math.sin(a);
    const d1 = new V3(-.16 * (1 - e), cy, sy).normalize(), g1 = new V3(lerp(-.1, .02, e), lerp(1.28, 1.02 + aim * .3, e) * k, lerp(.2, .4 + Math.max(0, aim) * .1, e)), d0 = new V3(.62, .7, .16).normalize(), g0 = new V3(-.2, (.9 + Math.sin(w * 2) * .012 * mv) * k, .24);
    const d = d0.lerp(d1, dig).normalize(), g = g0.lerp(g1, dig), up = new V3(0, 0, 1).lerp(new V3(0, 1, 0), clamp(e * dig, 0, 1)); up.addScaledVector(d, -up.dot(d)); if (up.lengthSq() < .01) up.set(0, 0, 1); m.position.copy(g); m.quaternion.copy(toolQ(d, new V3(1, 0, 0).cross(d).lengthSq() > .02 ? d.clone().cross(new V3(-1, 0, 0)).multiplyScalar(-1).cross(d).lengthSq() ? up : up : up));
    const slide = lerp(.46, .2, e * dig), aw = new V3(.35, .1, .9); return [['R', g.clone().addScaledVector(d, .06), d, new V3(.5, -.1, .85)], ['L', g.clone().addScaledVector(d, slide), d, new V3(-.55, .05, .8)]];
  }; f.m = m; f.pick = 1; f.tip = () => m.localToWorld(new V3(0, .8, .3)); return f;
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
