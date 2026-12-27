'use strict';
(() => {
const $ = i => document.getElementById(i), TEST = location.hash === '#test';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt = n => n >= 1e9 ? (n / 1e9).toLocaleString('tr', { maximumFractionDigits: 1 }) + ' Mr' : n >= 1e6 ? (n / 1e6).toLocaleString('tr', { maximumFractionDigits: 1 }) + ' Mn' : Math.round(n).toLocaleString('tr');
const num = n => n >= 1000 ? fmt(n) : n.toLocaleString('tr', { maximumFractionDigits: 1 });

/* ---- kayıt ---- */
const KEY = 'dibe-dogru-1', S = { fnd: 0, st: 0, cur: 0, coins: 0, earned: 0, up: { pick: 0, lamp: 0, sense: 0, boots: 0, dyn: 0 }, rel: [], fails: 0, tries: 0, snd: true, best: 0, ride: 0, sex: null, eq: 0, use: 0, q: null, qs: [], home: 1, wk: 0, hq: 0, ln: [0, 0, 0, 0], tr: 0, raw: [0, 0, 0, 0], prod: [0, 0, 0, 0], inf: [0, 0, 0, 0], deal: [0, 0, 0, 0, 0], rep: [0, 0, 0, 0, 0], ord: [null, null, null, null, null], trip: [], dord: null, gun: 0, seri: 0, reg: null, vt: 0, rank: 0, own: [], isl: [], trl: [], tkl: {}, luck: 0 };
const adopt = d => { if (!d || typeof d !== 'object') return; for (const k of ['st', 'cur', 'coins', 'earned', 'fails', 'tries', 'best', 'ride', 'eq', 'use', 'home', 'wk', 'hq', 'tr', 'vt', 'rank', 'luck', 'fnd']) if (Number.isFinite(d[k])) S[k] = d[k]; for (const k in S.up) if (Number.isFinite(d.up?.[k])) S.up[k] = d.up[k]; if (Array.isArray(d.rel)) S.rel = d.rel.filter(Number.isInteger); if (typeof d.snd === 'boolean') S.snd = d.snd; if (d.sex === 'm' || d.sex === 'f') S.sex = d.sex; if (Array.isArray(d.trl)) S.trl = d.trl.filter(q => typeof q === 'string'); if (d.tkl && typeof d.tkl === 'object') for (const k in d.tkl) if (Number.isFinite(d.tkl[k])) S.tkl[k] = d.tkl[k]; for (const [k, n] of [['ln', 4], ['raw', 4], ['prod', 4], ['inf', 4], ['deal', 5], ['rep', 5]]) if (Array.isArray(d[k]) && d[k].length === n) S[k] = d[k].map(v => +v || 0); { const od = q => q && Number.isInteger(q.i) && q.i >= 0 && q.i < 4 && q.n > 0 && q.k > 0 ? q : null; if (Array.isArray(d.ord) && d.ord.length === 5) S.ord = d.ord.map(od); if (Array.isArray(d.trip)) S.trip = d.trip.filter(q => q && Number.isInteger(q.c) && q.c >= 0 && q.c < 5 && q.pay >= 0 && q.s > 0 && q.d > 0).slice(0, 8); S.dord = d.dord && od(d.dord) && Number.isFinite(d.dord.g) ? d.dord : null; S.reg = Number.isInteger(d.reg) && REGIONS[d.reg] ? d.reg : S.st || S.earned ? 0 : null; REG = S.reg || 0; for (const k of ['gun', 'seri']) if (Number.isFinite(d[k])) S[k] = d[k]; } if (Array.isArray(d.qs)) S.qs = d.qs.filter(Number.isInteger); for (const k of ['own', 'isl']) if (Array.isArray(d[k])) S[k] = d[k].filter(v => typeof v === 'string'); S.q = d.q && Number.isInteger(d.q.i) && Number.isInteger(d.q.got) ? { i: d.q.i, got: d.q.got } : null; S.eq = clamp(S.eq, 0, 4); S.use = clamp(S.use, 0, S.eq); };
try { adopt(JSON.parse(localStorage.getItem(KEY))); } catch { }
let cloud = null, cloudBusy = false, cloudAgain = false;
async function pushCloud() { if (!cloud) return; if (cloudBusy) { cloudAgain = true; return; } cloudBusy = true; try { await cloud.set(JSON.parse(JSON.stringify(S))); } catch { } cloudBusy = false; if (cloudAgain) { cloudAgain = false; pushCloud(); } }
const save = far => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } if (far) pushCloud(); };
(async () => {
  try {
    const [db, user] = await Promise.all([window.claude?.use?.('db'), window.claude?.use?.('user')]); if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    const doc = db.collection('data/users/' + id).doc('kayit'), snap = await doc.get();
    if (snap.metadata?.fromCache && !snap.exists) return;
    const d = snap.exists ? snap.data() : null;
    if (d && d.earned > S.earned && (mode === 'home' || mode === 'story' && !S.sex)) { adopt(d); save(); spawn(S.cur); home(); }
    cloud = doc; if (!d || S.earned > d.earned) pushCloud();
  } catch { }
})();

/* ---- ekipman ---- */
const svg = p => `<svg viewBox="0 0 36 36">${p}</svg>`;
const UPS = {
  pick: { n: 'Kazı gücü', c: 18, g: 1.33, max: 999, f: l => num(1.28 ** l), u: ' güç', i: svg('<path fill="#8c4433" d="M16 9h5v25h-5z"/><path fill="#2a0f24" d="M2 14C8 3 28 3 34 14l-4 1C24 9 12 9 6 15z"/>') },
  lamp: { n: 'Fener', c: 16, g: 1.36, max: 999, f: l => 65 + 8 * l, u: ' sn', i: svg('<path fill="#2a0f24" d="M12 3h12v3H12zM8 9h20l2 4H6zM8 28h20v5H8z"/><path fill="#fff" d="M10 13h16v15H10z"/><path fill="#ff5747" d="M18 15c5 6 4 11 0 11s-5-5 0-11z"/>') },
  sense: { n: 'Maden hissi', c: 24, g: 1.5, max: 8, f: l => num(5 + .8 * l), u: ' m', i: svg('<circle cx="18" cy="18" r="15" fill="none" stroke="#2a0f24" stroke-width="3"/><circle cx="18" cy="18" r="8" fill="none" stroke="#2a0f24" stroke-width="3"/><path fill="#ff5747" d="M18 12l4 6-4 6-4-6z"/>') },
  boots: { n: 'Çizme', c: 22, g: 1.5, max: 8, f: l => '%' + (100 + 8 * l), u: ' hız', i: svg('<path fill="#8c4433" d="M8 4h13v15l10 4c3 1 3 4 3 6H8z"/><path fill="#2a0f24" d="M8 29h26v4H8zM8 7h13v4H8z"/>') },
  dyn: { n: 'Dinamit', c: 45, g: 1.7, max: 6, f: l => 1 + l, u: ' adet', i: svg('<path fill="#ff5747" d="M7 12h6v20H7zM15 12h6v20h-6zM23 12h6v20h-6z"/><path fill="#2a0f24" d="M6 18h24v6H6zM17 4h9v3h-6v5h-3z"/>') },
};
const cost = k => Math.round(UPS[k].c * UPS[k].g ** S.up[k]);
const EQ = [
  { n: 'Kazma', r: .75, p: 1, c: 0, t: 'Emektar kazman' }, { n: 'Kırıcı', r: 1.05, p: 1.45, c: 200, t: 'Havalı kırıcı, durmadan vurur' }, { n: 'Elmas matkap', r: 1.3, p: 2, c: 2500, t: 'Elmas uçla geniş kazar' },
  { n: 'Mini kazıcı', r: 1.7, p: 2.8, c: 18000, t: 'Bin, paletler ve dişli tamburla kaz' }, { n: 'Tünel makinesi', r: 2.3, p: 4.2, c: 120000, t: 'Önüne çıkan her şeyi öğütür' }];
const gift = i => S.qs.includes(i), own = k => S.own.includes(k) || trial === k; let trial = '', runK = 0;
const power = () => 1.28 ** S.up.pick * EQ[S.use].p * (1 + .05 * S.rel.length) * (1 + .15 * Math.min(S.fails, 6)) * (gift(0) ? 1.1 : 1) * (gift(3) ? 1.15 : 1);
const oilMax = () => (65 + (REG ? 0 : 10) + 8 * S.up.lamp + 5 * (S.home - 1) + (gift(6) ? 15 : 0)) * (1 + .15 * Math.min(S.fails, 6));
const burn = () => (gift(2) ? .85 : 1) * (own('sonmezfener') ? .5 : 1);
const senseR = () => 5 + .8 * S.up.sense + (gift(4) ? 2 : 0);
const goldK = () => (gift(7) ? 1.15 : 1) * (1 + .03 * S.luck) * (own('ciftkazanc') ? 2 : 1);
const dynMax = () => 1 + S.up.dyn + (gift(9) ? 1 : 0);
const worth = k => 1.28 ** k;

/* ---- ses ---- */
let ac, master, noise;
function audio() {
  if (ac) { if (ac.state !== 'running') ac.resume().catch(() => { }); return; }
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = S.snd ? .5 : 0; master.connect(ac.destination); noise = ac.createBuffer(1, ac.sampleRate * .5, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch { ac = null; }
}
function tone(f, t = 0, len = .15, type = 'triangle', v = .25, to = f) { if (!ac || !S.snd) return; const s = ac.currentTime + t, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(to, s + len); g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.001, s + len); o.connect(g).connect(master); o.start(s); o.stop(s + len + .02); }
function thud(f, len, v) { if (!ac || !S.snd) return; const s = ac.currentTime, b = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); b.buffer = noise; b.playbackRate.value = .8 + Math.random() * .4; q.type = 'lowpass'; q.frequency.value = f; g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.001, s + len); b.connect(q).connect(g).connect(master); b.start(s, 0, len + .02); }
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];

/* ---- sahne ---- */
const canvas = $('c');
let R; try { R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch { $('homeP').textContent = 'Bu tarayıcı 3B grafikleri açamadı. Oyunu güncel Safari ile dene.'; return; }
R.autoClear = false;
const cam = new THREE.PerspectiveCamera(74, 1, .04, 400); cam.rotation.order = 'YXZ';
const vm = new THREE.Scene(), vcam = new THREE.PerspectiveCamera(55, 1, .05, 10);
const VU = { ...U, uLamp: { value: new V3(-.12, .06, -.5) }, uLR: { value: 6 }, uLC: { value: new V3(.42, .29, .17) }, uAmb: { value: new V3(.05, .05, .055) }, uCut: { value: 0 }, uFar: { value: 99 }, uCam: { value: new V3() } };
const VMAT = shader(VU);
let shLow = 0; try { shLow = +localStorage.getItem('dibe-golge') || 0; } catch { } let dpr = Math.min(devicePixelRatio || 1, 1.75); try { const q = +localStorage.getItem('dibe-cozunurluk'); if (q >= .8) dpr = Math.min(dpr, q); } catch { }
// telefon belleği daralınca tarayıcı 3B çizimi durdurabilir: oyunu duraklat, geri gelince sürdür, gelmezse kayıttan yeniden aç
let lost = 0; canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = performance.now() || 1; try { save(true); pause(); } catch { } setTimeout(() => { if (lost) location.reload(); }, 2500); });
canvas.addEventListener('webglcontextrestored', () => { lost = 0; Shadow.own = 0; try { dpr = Math.max(.9, dpr - .25); size(); localStorage.setItem('dibe-cozunurluk', dpr); } catch { } camCut = true; });
function size() { const w = innerWidth, h = innerHeight; R.setPixelRatio(dpr); R.setSize(w, h, false); Bloom.size(w * Math.min(dpr, 1.5), h * Math.min(dpr, 1.5)); cam.aspect = vcam.aspect = w / h; cam.fov = w > h ? 52 : 64; cam.updateProjectionMatrix(); vcam.updateProjectionMatrix(); }
/* ---- karakter ve elindeki alet ---- */
skinGeo('m'); skinGeo('f'); let me = null, meKey = '', tool = null, toolKey = '', rig = null;
const LOOKS = { m: { s: [1, .42, .1] }, f: { s: [.95, .72, .08] }, imp: { helm: 0xf2bc3c, o: [.34, .1, .42], s: [1, .78, .2], bag: 0x5a2a6a } };
const inGM = f => { GM = CHMAT; try { return f(); } finally { GM = MAT; } };
function buildMe() {
  const sex = S.sex || 'm', k = sex + own('imparatorkiyafeti'); if (k !== meKey) { if (me) me.root.parent?.remove(me.root); me = new Miner(sex, own('imparatorkiyafeti') ? LOOKS.imp : LOOKS[sex]); meKey = k; toolKey = ''; }
  const u = S.use, t = Math.floor(S.up.pick / 3) % 7, tk = u + (u ? '' : '-' + t); if (tk === toolKey) return; toolKey = tk; if (tool?.m) me.root.remove(tool.m); if (rig) { scene.remove(rig.g); rig = null; } tool = null; me.root.parent?.remove(me.root);
  if (u < 3) { tool = inGM(() => u ? drillTool(u === 1 ? 'kirici' : 'matkap') : pickTool(t)); me.root.add(tool.m); scene.add(me.root); } else { rig = inGM(u === 3 ? makeDigger : makeBorer); scene.add(rig.g); rig.g.add(me.root); me.root.position.set(0, 0, 0); me.root.rotation.y = 0; }
}

// parçacıklar
const PN = 150, parts = [], pm = new THREE.InstancedMesh(lowStone(.05, 3), new THREE.MeshBasicMaterial(), PN), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), SV = new V3(), COL = new THREE.Color(); pm.frustumCulled = false; scene.add(pm);
for (let i = 0; i < PN; i++) { parts.push({ l: 0, p: new V3(), v: new V3(), r: 0, s: 1 }); pm.setMatrixAt(i, M4.makeScale(0, 0, 0)); pm.setColorAt(i, COL.set(0xffffff)); } let pi = 0;
function burst(x, y, z, col, n, sp = 2.4, s = 1, bright = false) { if (!bright) puff(x, y, z, Math.min(3, 1 + (n / 6 | 0)), sp); for (let i = 0; i < n; i++) { const q = parts[pi]; q.l = .5 + Math.random() * .5; q.p.set(x + (Math.random() - .5) * .6, y + (Math.random() - .5) * .6, z + (Math.random() - .5) * .6); q.v.set((Math.random() - .5) * sp, Math.random() * sp, (Math.random() - .5) * sp); q.s = s * (.5 + Math.random()); q.r = Math.random() * 6; pm.setColorAt(pi, COL.set(col).multiplyScalar(bright ? .9 : .28 + Math.random() * .3)); pi = (pi + 1) % PN; } pm.instanceColor.needsUpdate = true; }
// toz bulutları ve havada asılı zerreler
const softTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#fff'); q.addColorStop(.5, '#ffffff66'); q.addColorStop(1, '#fff0'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const puffs = Array.from({ length: 12 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; scene.add(s); return { s, l: 0, v: new V3() }; }); let pfi = 0;
function puff(x, y, z, n, sp) { const c = hex(biomeOf(legNow()).a); for (let i = 0; i < n; i++) { const q = puffs[pfi]; pfi = (pfi + 1) % puffs.length; q.l = 1; q.s.visible = true; q.s.position.set(x + (Math.random() - .5) * .5, y + (Math.random() - .5) * .5, z + (Math.random() - .5) * .5); q.v.set((Math.random() - .5) * sp * .3, .25, (Math.random() - .5) * sp * .3); q.s.material.color.setRGB(c[0] * .5 + .12, c[1] * .5 + .1, c[2] * .5 + .1); } }
const MN = 130, mg = new THREE.BufferGeometry(), mo = new Float32Array(MN * 3).map(() => Math.random() * 7); mg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(MN * 3), 3));
const motes = new THREE.Points(mg, new THREE.PointsMaterial({ map: softTex, color: 0xffd9a0, size: .028, transparent: true, opacity: .5, depthWrite: false, blending: THREE.AdditiveBlending })); motes.frustumCulled = false; scene.add(motes);
// maden hissi parıltıları
const tex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 30); r.addColorStop(0, '#fff'); r.addColorStop(.18, '#ffffffc0'); r.addColorStop(.4, '#ffffff38'); r.addColorStop(1, '#fff0'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); g.fillStyle = '#ffffffd0'; for (const [w, h] of [[2.5, 26], [26, 2.5]]) { g.beginPath(); g.ellipse(32, 32, w, h, 0, 0, 7); g.fill(); } return new THREE.CanvasTexture(c); })();
const GN = 140, gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(GN * 3), 3)); gg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(GN * 3), 3));
const glints = new THREE.Points(gg, new THREE.PointsMaterial({ map: tex, size: .85, vertexColors: true, blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true, fog: false })); glints.frustumCulled = false; scene.add(glints);
// hedef çerçevesi ve çatlak
const mark = new THREE.Mesh(new THREE.RingGeometry(.8, 1, 40), new THREE.MeshBasicMaterial({ color: 0xffe2a0, transparent: true, opacity: .5, depthWrite: false, side: THREE.DoubleSide })); mark.visible = false; scene.add(mark);
const stick = model([...[0, 1, 2].map(i => [G.cyl(.035, .035, .3, 12), 0xb5342a, 0, [Math.cos(i * 2.1) * .04, 0, Math.sin(i * 2.1) * .04], [0, 0, 0], 1, 3]), [G.cyl(.08, .08, .05, 14), 0x2a2422, 0, [0, 0, 0], [0, 0, 0], 1, 3], [G.sph(.04, 10, 8), 0xffd070, 2, [0, .22, 0]]], [0, 0, 0], MAT); stick.visible = false; scene.add(stick);
let lift = null;

/* ---- oyuncu ve oyun döngüsü ---- */
const prev = { x: 10, y: 0, z: 14 }, rp = new V3(10, 0, 14); let camCut = true, digging = false, speed = 0;
const P = { x: 10, y: 0, z: 14, vy: 0, yaw: 0, pitch: -.2, ground: true, bob: 0 };
let fever = 0, quakeT = 25, quaked = false, wormT = 40, wormed = false, bite = 0;
let mode = 'home', held = false, swing = 0, hitDone = false, oil = 50, run = 0, relicsRun = 0, chain = 0, chainT = 0, dynN = 1, bomb = null, shake = 0, flash = 0, senseT = 0, tut = S.st || S.earned ? 9 : 0, tutT = 0, arriveT = -1, showT = 0, showM = null, T = 0, hudT = 0, dead = 0, beatT = 0;
const solid = (x, y, z) => get(Math.floor(x), Math.floor(y), Math.floor(z)) > 0, HW = .27, HT = 1.5, EYE = 1.32;
const hits = (x, y, z) => { for (const a of [-HW, HW]) for (const c of [-HW, HW]) for (const b of [.02, .75, HT]) if (solid(x + a, y + b, z + c)) return true; return false; };
const legNow = () => Math.max(0, Math.floor((-P.y - .01) / LEG)), inHall = () => { const d = -P.y; return d > 1 && d % LEG >= SOLID - .2 || Math.abs(d % LEG) < .05 && d > 1; };

function spawn(st) {
  for (const k of [...legs.keys()]) dropLeg(k); dmg.clear(); S.cur = st;
  if (st > 0) ensureLeg(st - 1, S.tries, false, true); ensureLeg(st, S.tries, !S.rel.includes(st), true);
  flush(0, 10, -st * LEG, 10, 27); Object.assign(P, { x: 10, y: -st * LEG, z: st ? 11 : 13, vy: 0, yaw: 0, pitch: st ? .02 : .06, ground: true });
  if (lift) { scene.remove(lift); lift = null; } if (st) placeLift(st);
  oil = oilMax(); dynN = dynMax(); run = 0; relicsRun = 0; chain = 0; bomb = null; stick.visible = false; endWorm(); fever = 0; quakeT = 22 + Math.random() * 10; quaked = false; wormT = (34 + Math.random() * 14) * (REG === 3 ? .55 : 1); wormed = false; arriveT = -1; dead = 0; held = false; swing = 0; buildMe(); prev.x = P.x; prev.y = P.y; prev.z = P.z; camCut = true; placeStory(st); senseT = 0; surface.visible = st === 0; U.uTint.value.set(...REGIONS[REG].tint);
}
// ışıklı tabela ve yerde giriş oku
function liftSign() {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const g = c.getContext('2d'); g.fillStyle = '#2a0f24'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#ffcb2e'; g.lineWidth = 10; g.strokeRect(8, 8, 496, 112); g.fillStyle = '#ffcb2e'; g.font = '800 74px Rubik,Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ASANSÖR', 256, 68);
  const t = new THREE.CanvasTexture(c), s = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(2.1, .525), new THREE.MeshBasicMaterial({ map: t })); m.position.set(0, 3.55, 1.12); s.add(m);
  const d = document.createElement('canvas'); d.width = d.height = 128; const q = d.getContext('2d'); q.fillStyle = '#ffcb2e'; q.beginPath(); q.moveTo(64, 10); q.lineTo(112, 62); q.lineTo(80, 62); q.lineTo(80, 118); q.lineTo(48, 118); q.lineTo(48, 62); q.lineTo(16, 62); q.fill(); const a = new THREE.Mesh(new THREE.PlaneGeometry(.95, .95).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(d), transparent: true, depthWrite: false })); a.position.set(0, .05, 1.9); s.add(a); return s;
}
function placeLift(st) { if (!lift) { lift = cage(); lift.add(liftSign()); scene.add(lift); } lift.position.set(10, -st * LEG, 5.6); }

function ray(max = S.use > 2 ? 3.6 : 3) {
  const cp = Math.cos(P.pitch), d = [-Math.sin(P.yaw) * cp, Math.sin(P.pitch), -Math.cos(P.yaw) * cp], o = [P.x, P.y + EYE, P.z], c = o.map(Math.floor), st = d.map(v => v > 0 ? 1 : -1), dt = d.map(v => Math.abs(1 / (v || 1e-9))), t = d.map((v, i) => (v > 0 ? c[i] + 1 - o[i] : o[i] - c[i]) * dt[i]);
  for (let i = 0; i < 12; i++) { const a = t[0] < t[1] ? t[0] < t[2] ? 0 : 2 : t[1] < t[2] ? 1 : 2; if (t[a] > max) return null; c[a] += st[a]; const hitT = t[a]; t[a] += dt[a]; if (get(...c) && !(c[1] >= 0)) { c.p = o.map((v, i) => v + d[i] * hitT); c.a = a; c.s = -st[a]; return c; } }
  return null;
}
function targets(stuck) {
  const a = ray(), out = a ? [a] : [], add = (x, y, z) => { const c = [x, y, z].map(Math.floor); if (get(...c) > 0 && c[1] < 0 && c[1] >= -(S.cur + 1) * LEG && !out.some(q => q[0] === c[0] && q[1] === c[1] && q[2] === c[2])) out.push(c); };
  if (a) { const r = EQ[S.use].r, q = Math.ceil(r); for (let i = -q; i <= q; i++) for (let j = -q; j <= q; j++) for (let l = -q; l <= q; l++) if (Math.hypot(a[0] + i + .5 - a.p[0], a[1] + j + .5 - a.p[1], a[2] + l + .5 - a.p[2]) < r) add(a[0] + i, a[1] + j, a[2] + l); }
  if (P.pitch > -1.05) { const dx = -Math.sin(P.yaw) * .62, dz = -Math.cos(P.yaw) * .62; if (P.pitch < .2) add(P.x + dx, P.y + .3, P.z + dz); add(P.x + dx, P.y + 1.25, P.z + dz); }
  if (stuck && P.pitch < .2) for (const h of [.3, 1.25]) for (const q of [-HW, HW]) { add(P.x - Math.sign(Math.sin(P.yaw)) * .4, P.y + h, P.z + q); add(P.x + q, P.y + h, P.z - Math.sign(Math.cos(P.yaw)) * .4); }
  if (idleT > 1) for (const h of [.3, 1.25]) for (let i = -2; i < 3; i++) { const a = P.yaw + i * .6; add(P.x - Math.sin(a) * .7, P.y + h, P.z - Math.cos(a) * .7); } if (idleT > 1 && P.pitch < -.6) for (const a of [-HW, HW]) for (const b of [-HW, HW]) add(P.x + a, P.y - .3, P.z + b);
  return out;
}
function pop(t, c = '#fff') { if (TEST) return; const b = document.createElement('b'); b.textContent = t; b.style.color = c; b.style.marginLeft = (Math.random() * 90 - 45) + 'px'; $('pops').append(b); setTimeout(() => b.remove(), 900); }
const hp0 = (ty, k) => 2.6 * 1.42 ** k * REGIONS[REG].h * ({ 10: gift(8) ? 1.2 : 2.6, 9: 3, 8: .5, 7: 1 }[ty] || (ty > 2 ? 1.3 : 1));
function hit(c, pw, i = 0) {
  const ty = get(...c), [x, y, z] = c, kk = Math.floor((-y - 1) / LEG); if (!ty) return;
  if (ty === 2) { if (!i) { blockT = 5; if (T - bedT > 4.5) { bedT = T; hint(blockMsg(x, y, z), 4.2); } } if (!i) tone(900, 0, .05, 'square', .05); burst(x + .5, y + .5, z + .5, 0xffe0a0, 2); return; }
  const id = keyOf(x, y, z), d = (dmg.get(id) || 0) + pw, m = hp0(ty, kk), B = biomeOf(kk); if (!i && m / pw > 13 && hardL !== kk && ty !== 9) { hardL = kk; hint(`Bu kaya sert, ${Math.ceil(m / pw)} vuruş ister.\n${ty === 10 ? 'Yanından dolaş ya da dinamit at' : 'Durakta kazmanı güçlendir'}`, 4); }
  if (d < m - 1e-6) { dmg.set(id, d); if (i < 2) { if (!i) thud(700, .09, .5); burst(P.x + (x + .5 - P.x) * .7, P.y + EYE + (y + .5 - P.y - EYE) * .7, P.z + (z + .5 - P.z) * .7, B.a, 3, 2, .6); } return; }
  breakAt(x, y, z);
}
let bedT = -9, thT = 0, byPal = false, blockT = 0, idleT = 0, idleK = '', hardL = -1;
// en yakın geçit ve oyuncunun bakışına göre yönü
const nearGate = () => { const l = -P.y - S.cur * LEG; if (l < .5 || l > SOLID - .6) return null; let b = null, m = 1e9; for (const q of legs.get(S.cur)?.gates || []) { const d = Math.hypot(q[0] - P.x, q[1] - P.z); if (d < m) { m = d; b = q; } } return b && { q: b, d: m, a: Math.atan2(Math.sin(Math.atan2(-(b[0] - P.x), -(b[1] - P.z)) - P.yaw), Math.cos(Math.atan2(-(b[0] - P.x), -(b[1] - P.z)) - P.yaw)) }; };
const sideT = a => Math.abs(a) < .5 ? 'tam önünde' : Math.abs(a) > 2.5 ? 'arkanda' : a > 0 ? 'solunda' : 'sağında';
function blockMsg(x, y, z) {
  if (x <= LO + 1 || z <= LO + 1 || x >= HI - 2 || z >= HI - 2) return 'Madenin sınırı, ötesi kazılmaz.\nGeri dönüp başka yöne kaz';
  if (!S.cur && -y < 5) return 'Çimenin altı kazılmaz.\nToprak alanın içinden aşağı kaz';
  const g = nearGate(); return g ? `Burası kırılmaz kaya.\nGeçit ${sideT(g.a)}, ${Math.max(1, Math.round(g.d))} metre. Oku izle` : 'Burası kırılmaz kaya.\nBaşka yöne kaz';
}
// kıpırdayamayan oyuncu: çevresini de kazdır, olmazsa söyle
function idle(dt) {
  blockT = Math.max(0, blockT - dt); if (!held || dead || arriveT >= 0) { idleT = 0; return; } const k = [P.x, P.y, P.z].map(v => Math.round(v * 3)).join() + '/' + dmg.size + '/' + Math.round(S.earned); if (k !== idleK && blockT < 4.5) { idleK = k; idleT = 0; return; } idleT += dt;
  if (idleT > 3.5 && T - bedT > 5) { bedT = T; const g = nearGate(); hint(g ? `Buradan geçilmiyor.\nGeçit ${sideT(g.a)}, ${Math.max(1, Math.round(g.d))} metre. O yöne dön` : 'Buradan geçilmiyor.\nParmağını kaydırıp başka yöne dön', 4); }
}

function breakAt(x, y, z) {
  const ty = get(x, y, z); if (!ty || ty === 2 || y >= 0 || y < -(S.cur + 1) * LEG) return; const kk = Math.floor((-y - 1) / LEG), B = biomeOf(kk), o = ORE[ty];
  setAir(x, y, z); if (T - thT > .04) { thT = T; thud(420, .16, .8); } burst(x + .5, y + .5, z + .5, o ? o.c : B.a, o ? 9 : S.use > 2 ? 3 : 6, 3);
  if (ty === 10) quest('hard', 1); if (!o) return;
  if (o.v) {
    if (ty < 7) { S.raw[ty - 3] = Math.min(rawCap(), S.raw[ty - 3] + 1); quest(ty, 1); } if (!byPal) { chain = chainT > 0 ? chain + 1 : 1; chainT = 6; } if (chain === 7 && fever <= 0) startFever(); const g = Math.max(1, Math.round((fever > 0 ? 2 : 1) * goldK() * o.v * worth(kk) * (1 + .1 * clamp(chain - 1, 0, 10)))); S.coins += g; S.earned += g; run += g; runK += g;
    pop('+' + fmt(g) + (chain > 2 ? '  x' + chain : ''), '#' + o.c.toString(16).padStart(6, '0')); tone(440 * 2 ** (PENTA[clamp(chain - 1, 0, 10)] / 12), 0, .22, 'triangle', .3); tone(880 * 2 ** (PENTA[clamp(chain - 1, 0, 10)] / 12), .05, .25, 'sine', .15); if (tut < 3) tut = 3; if (!byPal) found(ty, g);
  } else if (ty === 7) { oil = Math.min(oilMax(), oil + 12); pop('+12 sn ışık', '#8fe6ff'); tone(500, 0, .25, 'sine', .3, 900); }
  else if (ty === 8) { boom(x + .5, y + .5, z + .5, 2.2); }
  else if (ty === 9) {
    const L = legs.get(kk); if (L) L.relic = null; relicsRun++; shake = .3;
    if (!S.rel.includes(kk)) S.rel.push(kk);
    const g = Math.round(40 * worth(kk)); S.coins += g; S.earned += g; run += g; [0, 4, 7, 12, 16].forEach((n, i) => tone(523 * 2 ** (n / 12), i * .09, .5, 'triangle', .25));
    showRelic(kk, g); save(true);
  }
}
// bulunca kutlama: nadir taşta büyür, aynı damarda tekrar etmez
const FR = { 3: 0, 4: 0, 5: 1, 6: 2, 11: 3, 12: 4 }, FBG = ['#6b2a08', '#3a4766', '#6b4300', '#7a0f38', '#064a28', '#0d4a66']; let foT = -9, foR = -1, foL = {};
function found(ty, g) {
  const q = FR[ty], first = !(S.fnd >> ty & 1), again = T - (foL[ty] ?? -99) < (q > 1 ? 1.5 : 9); foL[ty] = T; S.fnd |= 1 << ty; if (again && !first || T - foT < 1.3 && q < foR) return; foT = T; foR = q;
  if (!calm && q > 1) { shake = Math.max(shake, .12 + q * .05); try { navigator.vibrate?.(q > 2 ? [30, 40, 60] : 30); } catch { } }
  const n = [[0, 7], [0, 4, 7, 12], [0, 4, 7, 12, 16], [0, 4, 7, 12, 16, 19, 24], [0, 5, 9, 12, 17, 21, 24, 29]][q]; n.forEach((v, i) => tone(523 * 2 ** (v / 12), .05 + i * .075, .35 + q * .1, 'triangle', .2 + q * .02));
  if (TEST && !window.OYF) return; const b = document.createElement('div'), col = '#' + ORE[ty].c.toString(16).padStart(6, '0'); b.className = 'f' + q; b.style.setProperty('--c', col); b.style.setProperty('--d', FBG[[3, 4, 5, 6, 11, 12].indexOf(ty)]); b.innerHTML = `<b>${ORE[ty].n} buldun!</b><span>${first ? 'İlk kez, ' : q > 2 ? 'Çok nadir, ' : ''}+${fmt(g)} altın</span>`; $('find').replaceChildren(b); setTimeout(() => b.remove(), 1500 + q * 350);
  if (q > 1) { if (showM) { vm.remove(showM); showM.geometry.dispose(); } showM = model([[G.cry(.22, .72), ORE[ty].c, .1, [0, -.25, 0], [0, 0, 0], 1, 4], [G.cry(.12, .42), ORE[ty].c, .1, [.2, -.25, .06], [0, 0, -.35], 1, 4], [G.cry(.1, .34), ORE[ty].c, .1, [-.2, -.25, 0], [0, 0, .4], 1, 4]], [.3, .28, .3], VMAT); vm.add(showM); showT = 1.6 + q * .3; }
}
function boom(x, y, z, r) {
  shake = calm ? 0 : .7; flash = .5; thud(260, .5, 1.4); tone(90, 0, .5, 'sine', .7, 35);
  for (let a = Math.floor(x - r); a <= x + r; a++) for (let b = Math.floor(y - r); b <= y + r; b++) for (let c = Math.floor(z - r); c <= z + r; c++) if (Math.hypot(a + .5 - x, b + .5 - y, c + .5 - z) < r) breakAt(a, b, c);
  burst(x, y, z, 0xffb03a, 26, 7, 1.6, true); puff(x, y, z, 6, 5); if (worm && worm.p.distanceTo(SV.set(x, y, z)) < r + 1.6) killWorm();
}
function showRelic(k, g) {
  if (TEST) return; if (showM) vm.remove(showM); const r = RELICS[k]; showM = model(r ? r.f() : CHEST(), [.35, .3, .3], VMAT); showM.scale.setScalar(.3); vm.add(showM); showT = 3.2;
  hint(r ? r.n + '\nKazı gücün %5 arttı, +' + fmt(g) : 'Derin sandık\nKazı gücün %5 arttı, +' + fmt(g), 3.2);
}
let hintT = 0; function hint(t, d = 4) { const h = $('hint'); h.textContent = t; h.style.whiteSpace = 'pre-line'; h.hidden = false; hintT = d; }

function step(dt) {
  T += dt; if (chainT > 0) chainT -= dt; else chain = 0;
  if (fever > 0) { fever -= dt; if (fever <= 0) { chain = 0; } }
  events(dt);
  const hall = inHall(), down = P.y < -.5, k = legNow();
  // yürüme
  let mv = false;
  if (held && arriveT < 0) {
    const aim = ray(), drop = P.pitch < -1 && !aim && !solid(P.x, P.y - .5, P.z), sp = drop ? 0 : (P.pitch < -.3 && aim ? .22 : 1) * 3 * (1 + .08 * S.up.boots) * clamp(Math.cos(P.pitch) * 1.5 - .45, aim ? 0 : .35, 1), dx = -Math.sin(P.yaw) * sp * dt * (S.use > 2 ? .92 : 1), dz = -Math.cos(P.yaw) * sp * dt; let bl = false;
    if (!hits(P.x + dx, P.y, P.z)) { P.x += dx; if (Math.abs(dx) > sp * dt * .2) mv = true; } else if (Math.abs(dx) > .002) bl = true;
    if (!hits(P.x, P.y, P.z + dz)) { P.z += dz; if (Math.abs(dz) > sp * dt * .2) mv = true; } else if (Math.abs(dz) > .002) bl = true;
    if (sp < .1) mv = false;
    if (bl && P.pitch > .2) { if (P.pitch > .65) P.vy = Math.max(P.vy, 2.7); else if (P.ground && !hits(P.x + dx * 4, P.y + 1.05, P.z + dz * 4)) P.vy = 6.7; }
    if (P.pitch < -1 && (aim && aim[0] === Math.floor(P.x) && aim[2] === Math.floor(P.z) || !solid(P.x, P.y - .5, P.z))) { const cx = Math.floor(P.x) + .5, cz = Math.floor(P.z) + .5, s = Math.min(1, dt * 6), a = P.x + (cx - P.x) * s, c = P.z + (cz - P.z) * s; if (!hits(a, P.y, c)) { P.x = a; P.z = c; } }
    const tg = targets(bl && !mv);
    digging = tg.length > 0 || wormNear(); const rate = S.use ? .16 : .3; if (digging || swing > 0) { swing += dt / (fever > 0 ? rate / 2 : rate); if (swing > .4 && !hitDone) { hitDone = true; const pw = power() * (fever > 0 ? 2 : 1) * (S.use ? .533 : 1); toolSound(); if (hitWorm()) tg.length = 0; tg.forEach((c, i) => hit(c, pw, i)); } if (swing >= 1) { swing = 0; hitDone = false; } }
  } else if (digging = false, swing > 0) { swing += dt / .3; if (swing >= 1) { swing = 0; hitDone = false; } }
  // düşme
  P.vy = Math.max(-16, P.vy - 18 * dt); const ny = P.y + P.vy * dt;
  if (!hits(P.x, ny, P.z)) { P.y = ny; P.ground = false; } else if (P.vy < 0) { if (P.vy < -9) { shake = Math.max(shake, calm ? 0 : .2); thud(300, .15, .8); } P.y = Math.floor(ny + .02) + 1; P.vy = 0; P.ground = true; } else P.vy = 0;
  if (mv && P.ground) P.bob += dt * 9;
  // dinamit
  if (bomb) {
    bomb.t -= dt; bomb.v.y -= 14 * dt; for (const a of ['x', 'y', 'z']) { const o = bomb.p[a]; bomb.p[a] += bomb.v[a] * dt; if (solid(bomb.p.x, bomb.p.y, bomb.p.z)) { bomb.p[a] = o; bomb.v[a] *= -.25; if (a === 'y') { bomb.v.x *= .8; bomb.v.z *= .8; } } }
    stick.position.copy(bomb.p); stick.rotation.x += dt * 9; if (bomb.t <= 0) { const p = bomb.p; bomb = null; stick.visible = false; boom(p.x, p.y, p.z, 2.7); }
  }
  // fener
  if (down && !hall && !dead && arriveT < 0) { if (fever <= 0) oil -= dt * burn(); if (oil < 10) { beatT -= dt; if (beatT <= 0) { beatT = .3 + oil * .06; tone(70, 0, .12, 'sine', .5, 45); } } if (oil <= 0) { oil = 0; dead = .001; held = false; tone(300, 0, .8, 'sine', .3, 70); } }
  if (dead) { dead += dt; if (dead > 1.3) lampOut(); }
  // durak
  const s = Math.floor((-P.y + .3) / LEG);
  if (s > S.cur && P.ground && arriveT < 0 && !dead) arriveT = 0;
  if (arriveT >= 0) { if (arriveT === 0) { S.cur = s; const first = s > S.st; S.st = Math.max(S.st, s); S.fails = 0; const g = Math.round((first ? [0, 95, 60, 45, 34][s] || 24 : 5) * worth(s - 1)); S.coins += g; S.earned += g; run += g; const lost = legs.get(s - 1)?.relic; arrival = { g, lost: !!lost && !S.rel.includes(s - 1) }; save(true); placeLift(s); placeStory(s); for (const q of [...legs.keys()]) if (q < s - 1) dropLeg(q); ensureLeg(s, S.tries, !S.rel.includes(s), !TEST); [0, 7, 12, 16, 19, 24].forEach((n, i) => tone(262 * 2 ** (n / 12), i * .1, .7, 'triangle', .22)); burst(P.x, P.y + 1.5, P.z - 1.5, 0xffcb2e, 30, 5, 1, true); endWorm(); fever = 0; } arriveT += dt; if (arriveT > 1.5) arriveDone(); }
  // sıradaki bölümü önceden hazırla
  if (-P.y > k * LEG + 3 && !legs.has(k + 1)) { if (TEST || -P.y > k * LEG + SOLID - 1.5) ensureLeg(k + 1, S.tries, !S.rel.includes(k + 1), !TEST); else queueLeg(k + 1, S.tries, !S.rel.includes(k + 1)); }
  idle(dt); liftStep(dt); storyStep(dt); speed += ((mv ? 3 : 0) - speed) * Math.min(1, dt * 10);
  S.best = Math.max(S.best, Math.floor(-P.y));
  if (tut < 9) teach(dt);
}
let arrival = {};
/* ---- heyecanlı olaylar: altın çılgınlığı, deprem, dev solucan ---- */
function startFever() { fever = gift(9) ? 10 : 7; hint('ALTIN ÇILGINLIĞI!\nİki kat hız, iki kat altın', 2.6); for (let i = 0; i < 14; i++) tone(440 * 2 ** (PENTA[i % 7] / 12) * (i > 6 ? 2 : 1), i * .07, .2, 'triangle', .2); oil = Math.min(oilMax(), oil + 5); shake = calm ? 0 : .35; }
const rumble = (v, len) => { thud(120, .5, v); tone(38, 0, len, 'sawtooth', v * .25, 30); };
let quakeN = 0, rumT = 0;
function events(dt) {
  const k = legNow(), d = -P.y - k * LEG, busy = dead || arriveT >= 0 || inHall() || P.y > -2 || k !== S.cur; if (busy) return;
  // deprem: ayaklarının altında madenle dolu bir oyuk açılır
  if (k > 0 && !quaked) { quakeT -= dt; if (quakeT < 2.6 && quakeT > 0) { if (!quakeN) { quakeN = 1; hint('Deprem! Sıkı tutun', 2.6); } shake = calm ? 0 : .45; rumT -= dt; if (rumT <= 0) { rumT = .35; rumble(.9, .5); burst(P.x + (Math.random() - .5) * 2, P.y + 1.6, P.z + (Math.random() - .5) * 2, biomeOf(k).b, 4, .8, .7); } } if (quakeT <= 0) { quaked = true; quakeN = 0; if (d < SOLID - 8) chasm(k); } }
  // solucan
  if (qType() === 'worm' && !worm && wormT > 8) { wormed = false; wormT = 8; }
  if ((k > 0 || qType() === 'worm') && !wormed && !worm) { wormT -= dt; if (wormT <= 0) { wormed = true; callWorm(); } }
  if (worm) moveWorm(dt);
}
function chasm(k) {
  const L = legs.get(k); if (!L) return; const cx = clamp(P.x, LO + 4, HI - 4), cz = clamp(P.z, LO + 4, HI - 4), cy = Math.max(P.y - 5, -(k * LEG + GATE) + 2.6), g = [];
  for (let x = Math.floor(cx - 5); x <= cx + 5; x++) for (let z = Math.floor(cz - 5); z <= cz + 5; z++) for (let y = Math.floor(cy - 3); y <= P.y; y++) { if (x < LO || z < LO || x >= HI || z >= HI) continue; const ty = get(x, y, z), e = ((x + .5 - cx) / 3.7) ** 2 + ((z + .5 - cz) / 3.7) ** 2 + ((y + .5 - cy) / 2.4) ** 2, sh = Math.hypot(x + .5 - P.x, z + .5 - P.z) < 1.1 && y > cy; if ((e < 1 || sh) && ty !== 9 && ty !== 2) { if (ty) setAir(x, y, z); } else if (e < 1.9 && ty === 1 && Math.random() < .2) g.push([x, y, z]); }
  for (const [x, y, z] of g) { const q = -y - 1 - k * LEG; if (q >= 0 && q < GATE) L.t[(q * W + z - LO) * W + x - LO] = Math.random() < .5 ? 4 : Math.random() < .7 ? 5 : 6; } L.lights.push([cx, cy, cz, ...hex(biomeOf(k).glow).map(v => v * .8), 7]);  shake = calm ? 0 : .9; rumble(1.4, 1); pop('Yeni bir oyuk!', '#ffe6a8');
}
const WS = 11, wormG = new THREE.Group(); { const seg = tpl([[G.lathe(Array.from({ length: 13 }, (_, i) => { const t = i / 12; return [(.5 + .07 * Math.sin(t * 19)) * Math.sin(.35 + t * 2.44), t * .95 - .475]; }), 22), 0x84503f, 0, [0, 0, 0], [1.57, 0, 0], 1, 5]]);
  const teeth = []; for (let q = 0; q < 3; q++) for (let i = 0; i < 13 - q * 3; i++) { const a = i / (13 - q * 3) * 6.283 + q * .3, R = .5 - q * .13; teeth.push([G.cone(.05 - q * .006, .36 - q * .06, 9), 0xe8dcc0, 0, [Math.cos(a) * R, Math.sin(a) * R, .48 - q * .16], [0, 0, 0], 1, 5]); const g = teeth[teeth.length - 1]; { const v = new V3(-Math.cos(a) * .85, -Math.sin(a) * .85, .55).normalize(), u = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), v)); g[4] = [u.x, u.y, u.z]; g[3] = [Math.cos(a) * R + v.x * .13, Math.sin(a) * R + v.y * .13, .46 - q * .17 + v.z * .1]; } }
  const mk = p => { const b = buf(); emit(b, p, 0, 0, 0, 1, 0, [.06, .05, .05], 0, 1); return new THREE.Mesh(toGeo(b), MAT); };
  for (let i = 0; i < WS; i++) { let m; if (i === 0) { m = mk(tpl([[G.lathe([[.4, -.5], [.5, -.3], [.47, -.2], [.57, -.02], [.54, .08], [.62, .26], [.63, .4], [.57, .5], [.52, .5]], 30), 0x7d463c, 0, [0, 0, 0], [1.57, 0, 0], 1, 5], [G.lathe([[.53, .5], [.49, .44], [.45, .3], [.4, .27], [.37, .12], [.31, .09], [.27, -.08], [.2, -.1], [.12, -.3], [0, -.34]], 30), 0x4a1714, 0, [0, 0, 0], [1.57, 0, 0], 1, 5], [G.sph(.1, 14, 10), 0xff3a1a, .8, [0, 0, -.27]], ...teeth])); } else { m = mk(seg); } wormG.add(m); } wormG.visible = false; scene.add(wormG); }
let worm = null;
function callWorm() { const a = P.yaw + (Math.random() - .5) * 1.2, x = clamp(P.x - Math.sin(a) * 11, LO + 1, HI - 1), z = clamp(P.z - Math.cos(a) * 11, LO + 1, HI - 1), p = new V3(x, P.y + 1, z); worm = { p, d: new V3(0, 0, 1), path: [], hp: 5, bites: 0, st: 'av', t: 0, hurt: 0 }; for (let i = 0; i < WS * 7; i++) worm.path.push(p.clone().add(new V3(0, -i * .09, 0))); hint('Dev solucan geliyor!\nYüzünü dön, vur ya da dinamit at', 3.6); rumble(1.6, 1.4); shake = calm ? 0 : .5; }
function endWorm() { worm = null; wormG.visible = false; $('hud').classList.remove('worm'); }
const wormNear = () => { if (!worm) return false; const v = new V3(worm.p.x - P.x, worm.p.y - P.y - EYE, worm.p.z - P.z), d = v.length(), c = Math.cos(P.pitch); return d < 3 && (v.x * -Math.sin(P.yaw) * c + v.y * Math.sin(P.pitch) + v.z * -Math.cos(P.yaw) * c) / d > .62; };
function hitWorm() { if (!wormNear()) return false; worm.hp--; worm.hurt = .5; worm.st = 'kac'; worm.t = 1.1; burst(worm.p.x, worm.p.y, worm.p.z, 0xd04a3a, 10, 4, 1, true); tone(180, 0, .35, 'sawtooth', .25, 60); shake = Math.max(shake, .25); if (worm.hp <= 0) killWorm(); else pop(worm.hp + ' vuruş kaldı', '#ff9a8a'); return true; }
function killWorm() { const p = worm.p, g = Math.round(55 * worth(legNow())); quest('worm', 1); S.coins += g; S.earned += g; run += g; endWorm(); burst(p.x, p.y, p.z, 0xffc53a, 40, 7, 1.7, true); shake = calm ? 0 : .7; hint('Solucanı yendin! +' + fmt(g) + ' altın', 3); [0, 4, 7, 12, 16, 19].forEach((n, i) => tone(392 * 2 ** (n / 12), i * .08, .5, 'triangle', .25)); save(true); }
function moveWorm(dt) {
  const w = worm, goal = SV.set(P.x, P.y + .95, P.z), v = goal.clone().sub(w.p), d = v.length(); w.hurt = Math.max(0, w.hurt - dt); w.t -= dt; rumT -= dt; if (rumT <= 0) { rumT = .5; rumble(clamp(1.6 - d * .12, .3, 1.4), .5); if (d < 7 && !calm) shake = Math.max(shake, .25); }
  if (w.st === 'av') { if (d < 1.25) { w.bites++; oil = Math.max(4, oil - 7); shake = calm ? 0 : .9; bite = .5; tone(110, 0, .5, 'sawtooth', .4, 40); thud(600, .3, 1.2); pop('-7 sn ışık', '#ff8a7a'); w.st = 'kac'; w.t = 3; } }
  else if (w.t <= 0) { if (w.bites >= 2) { endWorm(); hint('Solucan geri çekildi', 2.5); return; } w.st = 'av'; }
  v.normalize(); if (w.st === 'kac') { v.negate(); v.y -= .35; v.normalize(); } w.d.lerp(v, Math.min(1, dt * (w.st === 'kac' ? 5 : 2.6))).normalize(); const sp = w.st === 'kac' ? 5 : d < 4 ? 2.5 : 3.6; w.p.addScaledVector(w.d, sp * dt); w.p.x = clamp(w.p.x, LO + .8, HI - .8); w.p.z = clamp(w.p.z, LO + .8, HI - .8); w.p.y = Math.max(w.p.y, -((S.cur + 1) * LEG) + 10);
  if (w.path[0].distanceTo(w.p) > .1) { w.path.unshift(w.p.clone()); w.path.length = Math.min(w.path.length, WS * 7 + 2); }
  for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let c = -1; c < 2; c++) { if (Math.abs(a) + Math.abs(b) + Math.abs(c) > 1) continue; const x = Math.floor(w.p.x + a * .45), y = Math.floor(w.p.y + b * .45), z = Math.floor(w.p.z + c * .45), ty = get(x, y, z); if ((ty === 1 || ty === 10) && y < -1) { setAir(x, y, z); burst(x + .5, y + .5, z + .5, biomeOf(legNow()).a, 3, 3); } }
}
function drawWorm() { $('hud').classList.toggle('worm', !!worm && mode === 'play'); wormG.visible = !!worm; if (!worm) return; const w = worm; wormG.children.forEach((m, i) => { const a = w.path[Math.min(w.path.length - 1, i * 6)], b = i ? w.path[Math.max(0, i * 6 - 3)] : w.p.clone().addScaledVector(w.d, .5); m.position.copy(a); m.lookAt(b.x, b.y, b.z); const s = (i === 0 ? 1.12 : 1 - i / WS * .55) * (1 + Math.sin(T * 9 - i) * .05) * (1 + w.hurt * .3); m.scale.set(s, s, i ? s : s * (1 + Math.sin(T * 13) * .08)); }); }

/* ---- vagon yolculuğu ---- */
let rider = null, ride = null, rs = 0, rv = 0, lean = 0, leanT = 0, rideGold = 0, rideHit = 0, rideN = 0, clack = 0, fade = 0;
function startRide() { audio(); ride = makeRide(S.cur); if (!rider) rider = new Miner(S.sex || 'm', own('imparatorkiyafeti') ? LOOKS.imp : LOOKS[S.sex || 'm']); ride.cart.add(rider.root); rider.root.rotation.y = Math.PI; rs = 6; rv = 6; lean = leanT = 0; rideGold = rideN = 0; rideHit = 0; fade = 1; S.ride = Math.max(S.ride, S.cur); save(true); for (const m of [pm, motes]) ride.sc.add(m); mode = 'ride'; show('hud'); $('hud').classList.add('ride'); hudT = 0; hint('Parmağını sağa sola kaydır: altınları topla, kayalardan kaç', 4); last = performance.now(); }
function endRide() { const g = rideGold; for (const m of [pm, motes]) scene.add(m); ride.cart.remove(rider.root); ride.hide(); ride = null; $('hud').classList.remove('ride'); spawn(S.cur); save(true); flash = 1; play(); hint(`Vagondan ${fmt(g)} altın topladın!`, 3.5); }
function stepRide(dt) {
  T += dt; const f = ride.fr[Math.min(ride.len, rs | 0)], tgt = clamp(17 - f.t.y * 26, 12, 27) * (rideHit > 0 ? .55 : 1); rv += (tgt - rv) * Math.min(1, dt * 1.1); rs += rv * dt; lean += (leanT - lean) * Math.min(1, dt * 9); rideHit = Math.max(0, rideHit - dt); fade = Math.max(0, fade - dt * 1.4);
  clack -= rv * dt; if (clack <= 0) { clack = 4; thud(900, .05, .35); thud(180, .12, .35); }
  ride.gold.forEach((g, i) => { if (g.hit || Math.abs(g.s - rs) > 40) return; ride.setG(i, T * 3); if (g.s < rs + 1.2 && g.s > rs - 1.5 && Math.abs(g.x - lean) < .62) { g.hit = true; ride.gm.setMatrixAt(i, M4.makeScale(0, 0, 0)); rideN++; const v = Math.max(1, Math.round(2 * worth(S.cur) * (1 + .1 * Math.min(rideN, 20)))); rideGold += v; S.coins += v; S.earned += v; tone(520 * 2 ** (PENTA[Math.min(10, rideN % 11)] / 12), 0, .16, 'triangle', .22); if (rideN % 5 === 0) pop('x' + rideN, '#ffd86a'); const q = ride.at(rs + 1.4, g.x, 1.1); burst(q.x, q.y, q.z, 0xffc53a, 3, 2, .6, true); } }); ride.gm.instanceMatrix.needsUpdate = true;
  for (const b of ride.blocks) if (!b.hit && b.s < rs + .9 && b.s > rs - 1 && b.e * lean > .05) { b.hit = true; rideHit = .8; rideN = 0; shake = calm ? 0 : 1; bite = .4; thud(500, .3, 1.4); tone(90, 0, .3, 'sawtooth', .3, 40); pop('Çarptın!', '#ff8a7a'); const q = ride.at(rs + 1.2, b.e * .8, 1.3); burst(q.x, q.y, q.z, 0x9a8a7a, 18, 5, 1.4); }
  if (rs >= ride.len - 6) endRide();
}
function rideCam() {
  const a = ride.at(rs - 3, lean * .75, 2), b = ride.at(rs + 7, lean * .5, .9), i = Math.min(ride.len - 9, rs | 0), turn = ride.fr[i + 8].t.clone().sub(ride.fr[i].t).dot(ride.fr[i].r), j = shake * shake * .1; cam.position.copy(a); cam.position.x += Math.sin(T * 41) * j; cam.position.y += Math.sin(T * 53 + 1) * j; cam.up.copy(ride.fr[i].u).addScaledVector(ride.fr[i].r, turn * .5 + lean * .14); cam.lookAt(b); cam.up.set(0, 1, 0);
  const c = ride.cart, o = ride.at(rs, lean * .8, .1), f = ride.fr[i]; rider.pose({ dt: 1 / 60, sit: [0, -.62, .1], lean: .12 + turn * .1, twist: -lean * .25 }); c.position.copy(o).addScaledVector(f.u, -.18); ride.m4.makeBasis(f.r, f.u, f.t.clone().negate()); c.quaternion.setFromRotationMatrix(ride.m4);
}
function teach(dt) {
  if (tut === 0) { hint('Parmağını basılı tut: yürür ve kazarsın', 9); tut = 1; tutT = 0; }
  else if (tut === 1) { if (held) tutT += dt; if (tutT > .9) { tut = 2; hint('Parmağını sürükle: bakarsın.\nAşağı bak ve parıltılara doğru kaz', 14); } }
  else if (tut === 3) { tut = 4; tutT = 0; hint('Güzel! Parıltılar kayanın içindeki madenler', 4); }
  else if (tut === 4) { tutT += dt; if (tutT > 5) { tut = 5; hint('Fenerin sönmeden 25 metredeki durağa in', 5); } }
  else if (tut === 5 && relicDist() < 9) { tut = 9; hint('Yakında bir kalıntı var. Turkuaz oku izle', 5); }
}
const relicDist = () => { const r = legs.get(S.cur)?.relic; return r ? Math.hypot(r.x + .5 - P.x, r.y + .5 - P.y - 1, r.z + .5 - P.z) : 99; };
function throwDyn() { if (mode !== 'play' || dynN < 1 || bomb || arriveT >= 0 || dead) return; dynN--; const c = Math.cos(P.pitch), d = new V3(-Math.sin(P.yaw) * c, Math.sin(P.pitch), -Math.cos(P.yaw) * c); bomb = { t: 1.1, p: new V3(P.x, P.y + EYE, P.z), v: d.multiplyScalar(7) }; stick.visible = true; tone(700, 0, 1.1, 'sawtooth', .04, 1500); hudT = 0; }

function senseUpdate() {
  const r = senseR(), p = gg.attributes.position, c = gg.attributes.color, w = r * 1.9 | 0; let n = 0; const ey = P.y + 1, big = Math.ceil(r);
  const put = (x, y, z, ty, a) => { if (n >= GN) return; const o = hex(ORE[ty].c); p.setXYZ(n, x + .5, y + .5, z + .5); c.setXYZ(n, o[0] * a, o[1] * a, o[2] * a); n++; };
  const X = Math.floor(P.x), Y = Math.floor(ey), Z = Math.floor(P.z);
  for (let x = Math.max(LO, X - big); x <= Math.min(HI - 1, X + big); x++) for (let z = Math.max(LO, Z - big); z <= Math.min(HI - 1, Z + big); z++) for (let y = Y - big; y <= Math.min(-1, Y + big); y++) { const ty = get(x, y, z); if (ty < 3 || ty === 10) continue; const d = Math.hypot(x + .5 - P.x, y + .5 - ey, z + .5 - P.z); if (d < r && d > 1) put(x, y, z, ty, Math.min(1, 1.35 * (1 - d / r) ** .6)); }
  const q = legs.get(S.cur)?.relic; if (q) { const d = relicDist(); if (d < w && d > 1.2) { put(q.x, q.y, q.z, 9, 1); put(q.x, q.y, q.z, 9, .8); } }
  gg.setDrawRange(0, n); p.needsUpdate = c.needsUpdate = true;
}

/* ---- çizim ---- */
const mixc = new THREE.Color(), SKY = new THREE.Color(.8, .66, .55);
const cs = { yaw: 0, pit: 0, x: 0, y: 0, z: 0, d: 2.6, dig: 0, vd: 0, vy: 0 }, damp = (k, v, to, w, dt) => { const x = w * dt, e = 1 / (1 + x + .48 * x * x + .235 * x * x * x), c = cs[k] - to, t = (cs[v] + w * c) * dt; cs[v] = (cs[v] - w * t) * e; cs[k] = to + (c + t) * e; }, k1 = (r, dt) => 1 - Math.exp(-r * dt), FW = new V3(), RT = new V3(), UPV = new V3(), HP = new V3();
// kamera karakterin omzunun arkasından bakar; duvara girmez, ani sıçramaz
function rigCam(dt) {
  const D = rig ? rig.dist : 3.2, eye = rig ? rig.eye : 1.36, w = innerWidth > innerHeight; let yaw = P.yaw, pit = clamp(P.pitch * .9 - .1, -1.34, .75);
  if (!(Math.hypot(cs.x - rp.x, cs.y - rp.y, cs.z - rp.z) < 7) || !(cs.d > 0)) camCut = true; if (camCut) { cs.yaw = yaw; cs.pit = pit; cs.x = rp.x; cs.y = rp.y; cs.z = rp.z; cs.d = D; cs.vd = cs.vy = 0; camCut = false; }
  cs.yaw += (yaw - cs.yaw) * k1(24, dt); cs.pit += (pit - cs.pit) * k1(16, dt); cs.x += (rp.x - cs.x) * k1(18, dt); cs.z += (rp.z - cs.z) * k1(18, dt); damp('y', 'vy', rp.y, clamp(12 + Math.abs(rp.y - cs.y) * 7, 12, 26), dt);
  cam.rotation.set(cs.pit, cs.yaw, 0); cam.updateMatrixWorld(); const m = cam.matrixWorld.elements; RT.set(m[0], m[1], m[2]); UPV.set(m[4], m[5], m[6]); FW.set(-m[8], -m[9], -m[10]);
  const fx = cs.x, fy = cs.y + eye, fz = cs.z, sr = rig ? .5 : w ? .55 : .3, su = rig ? .5 : .34; let free = D; for (let s = .3; s <= D; s += .12) { const x = fx + RT.x * sr * .6 - FW.x * s, y = fy + UPV.y * su * .6 - FW.y * s, z = fz + RT.z * sr * .6 - FW.z * s; if (solid(x, y, z) || y < 0 && (x < LO + .1 || z < LO + .1 || x > HI - .1 || z > HI - .1)) { free = s - .12; break; } }
  if (P.y > -.5 && cs.pit > -.3) free = D; const mn = rig ? 3 : 1.7; free = Math.max(mn, free); damp('d', 'vd', free, free < cs.d ? 8 : 3, dt);
  const j = shake * shake * .09; cam.position.set(fx + RT.x * sr + UPV.x * su - FW.x * cs.d + Math.sin(T * 37) * j, Math.max(fy + UPV.y * su - FW.y * cs.d + Math.sin(T * 47 + 1) * j, rp.y >= -.01 ? .35 : -1e9), fz + RT.z * sr + UPV.z * su - FW.z * cs.d + Math.sin(T * 43 + 2) * j); return cs.d;
}
function draw(dt, al = 1) {
  rp.set(lerp(prev.x, P.x, al), lerp(prev.y, P.y, al), lerp(prev.z, P.z, al));
  const riding = ride, k = riding ? S.cur : legNow(), B = biomeOf(k), day = riding ? 0 : clamp(1 + (P.y + .6) / 4, 0, 1), hall = !riding && inHall();
  shake = Math.max(0, shake - dt * 1.6); bite = Math.max(0, bite - dt); const f = clamp(oil / oilMax(), 0, 1), lowL = clamp(oil / 14, 0, 1), fl = 1 + (Math.sin(T * 3.1) * .5 + Math.sin(T * 5.3 + 1)) * .012; let cd = 0;
  if (riding) rideCam(); else if (mode === 'home' || mode === 'who' || mode === 'col') homeCam(); else if (mode === 'talk' && being) talkCam(); else cd = rigCam(dt);
  const fov = (innerWidth > innerHeight ? 52 : 64) + (riding ? (rv - 12) * .9 : fever > 0 ? 4 : 0); if (Math.abs(cam.fov - fov) > .05) { cam.fov += (fov - cam.fov) * k1(4, dt); cam.updateProjectionMatrix(); }
  // karakter
  const dg = mode === 'play' && digging; cs.dig += ((dg ? 1 : 0) - cs.dig) * k1(8, dt); if (!riding) { const o = { dt, sp: mode === 'play' ? speed : 0, aim: clamp(P.pitch, -1.35, .8), dig: dg || swing > 0 && mode === 'play', sw: swing, tool, air: !P.ground && P.vy < -4 }; if (rig) { rig.g.position.copy(rp); rig.g.rotation.y = P.yaw + Math.PI; rig.tick(dt, dg, P.pitch, T); rig.g.position.y += rig.b || 0; me.pose({ dt, sit: rig.seat, aim: P.pitch * .4 }); } else { me.root.position.copy(rp); if (mode === 'who') me.root.position.x -= .55; me.root.rotation.y = P.yaw + Math.PI; me.pose(o); } me.mat.uniforms.uFade.value = 1; }
  U.uT.value = T; U.uCam.value.copy(cam.position); FW.set(-Math.sin(P.yaw), 0, -Math.cos(P.yaw)); const lit = lerp(1, .04, day ** 3);
  if (riding) U.uLamp.value.copy(ride.at(rs + .6, lean * .8, 1.6)); else U.uLamp.value.set(rp.x + FW.x * .1 + FW.z * .35, rp.y + 1.45, rp.z + FW.z * .1 - FW.x * .35);
  U.uLR.value = riding ? 13 : (dead ? Math.max(.01, 4 - dead * 4) : lerp(4.5, 11 + (gift(6) ? 1.5 : 0) + (rig ? 2 : 0), Math.sqrt(lowL))) * fl; U.uLC.value.set(1, .76, .52).multiplyScalar(lit * .5 * fl * (riding ? 1.9 : 1)); if (fever > 0) U.uLC.value.set(1.1, .78, .34);
  const cp = Math.cos(P.pitch); if (riding) { U.uHP.value.copy(U.uLamp.value); U.uHD.value.copy(ride.fr[Math.min(ride.len, rs + 3 | 0)].t); } else { U.uHP.value.set(rp.x + FW.x * .2, rp.y + (rig ? 2 : 1.62), rp.z + FW.z * .2); U.uHD.value.set(FW.x * cp, Math.sin(P.pitch), FW.z * cp); } U.uHead.value = dead ? 0 : lit * lerp(.2, rig ? .5 : .45, lowL);
  U.uCut.value = mode === 'talk' && being ? cam.position.distanceTo(being.g.position) - 1.1 : riding ? 0 : Math.max(0, cd - .25); U.uSh.value[0].set(rp.x, rp.y, rp.z, rig ? 1.25 : .42);
  // karakterin ışığı: kameranın yanından yumuşak dolgu ve fener
  CHU.uLamp.value.copy(cam.position).addScaledVector(RT.set(1, 0, 0).applyQuaternion(cam.quaternion), -.9); CHU.uLamp.value.y += .7; CHU.uSkyA.value = day * (mode === 'who' || day ? 1 : 0); CHU.uLC.value.set(.62, .5, .36).multiplyScalar(lerp(dead ? .1 : lerp(.45, 1, lowL), .12, day)); const gl = hex(B.glow); CHU.uFill.value.set(.07 + gl[0] * .05, .07 + gl[1] * .05, .075 + gl[2] * .05).multiplyScalar(hall ? 1.7 : 1);
  const am = (riding ? .13 : hall ? .08 : .035) * (dead ? .3 : 1); U.uAmb.value.set(am * 1.1, am, am * 1.25);
  { const g = U.uFog.value.set(B.fog), l = (g.r + g.g + g.b) / 3; g.setRGB(lerp(l, g.r, .62), lerp(l, g.g, .62), lerp(l, g.b, .62)).multiplyScalar(.5).lerp(SKY, day); } U.uFar.value = riding ? 95 : lerp(hall ? 46 : 24, 185, day * day); R.setClearColor(U.uFog.value); surface.visible = !riding && P.y > -9 && legs.has(0);
  for (let i = 0; i < PN; i++) { const q = parts[i]; if (q.l <= 0) continue; q.l -= dt; q.v.y -= 9 * dt; q.p.addScaledVector(q.v, dt); q.r += dt * 6; const s = q.l > 0 ? q.s * Math.min(1, q.l * 3) : 0; pm.setMatrixAt(i, M4.compose(q.p, Q.setFromEuler(E.set(q.r, q.r * .7, 0)), SV.set(s, s, s))); } pm.instanceMatrix.needsUpdate = true;
  for (const q of puffs) if (q.l > 0) { q.l -= dt * 1.1; q.s.position.addScaledVector(q.v, dt); q.s.scale.setScalar(1.9 - q.l * 1.2); q.s.material.opacity = Math.max(0, q.l) * .22; q.s.visible = q.l > 0; }
  motes.visible = day < .5; if (motes.visible) { const a = mg.attributes.position.array, c = cam.position; for (let i = 0; i < MN; i++) for (let x = 0; x < 3; x++) { const v = mo[i * 3 + x] + Math.sin(T * .3 + i) * .15 + (x === 1 ? -T * .05 : T * .03), m = ((v - c.getComponent(x)) % 7 + 7) % 7; a[i * 3 + x] = c.getComponent(x) + m - 3.5; } mg.attributes.position.needsUpdate = true; motes.material.opacity = .4 * (dead ? 0 : 1); }
  glints.material.size = .5; glints.visible = mode === 'play'; drawWorm(); storyDraw(dt);
  const tg = mode === 'play' && held ? ray() : null; mark.visible = !!tg; if (tg) { mark.position.set(...tg.p); mark.position.setComponent(tg.a, mark.position.getComponent(tg.a) + tg.s * .06); mark.rotation.set(tg.a === 1 ? Math.PI / 2 : 0, tg.a === 0 ? Math.PI / 2 : 0, 0); const m = hp0(get(...tg), Math.floor((-tg[1] - 1) / LEG)), pr = (dmg.get(keyOf(...tg)) || 0) / m; mark.scale.setScalar(EQ[S.use].r * lerp(.62, .34, pr)); mark.material.opacity = .22 + .5 * pr; const no = get(...tg) === 2; mark.material.color.set(no ? 0xff3020 : 0xffe6a8); if (no) { mark.material.opacity = .8; mark.scale.setScalar(.45); } }
  { const g = mode === 'play' && !dead ? nearGate() : null, l = -P.y - S.cur * LEG, on = g && g.d > 1.6 && (blockT > 0 || l > 9); if (on && !arr3) { arr3 = model([[G.box(.13, .05, .62), 0xff9a3a, .9, [0, 0, .1]], [G.cone(.24, .42, 3).rotateX(-1.571).scale(1, .22, 1), 0xff9a3a, .9, [0, 0, -.38]]]); scene.add(arr3); } if (arr3) { arr3.visible = !!on; if (on) { const a = P.yaw + g.a, r = (rig ? 2.8 : 1.5) + Math.sin(T * 5) * .12, sd = smooth(-.5, -1, P.pitch); arr3.position.set(rp.x - Math.sin(a) * r, rp.y + lerp(rig ? 2.5 : 1.95, .55, sd), rp.z - Math.cos(a) * r); arr3.rotation.y = a; arr3.scale.setScalar(rig ? 1.5 : 1); } } }
  if (showM) { showT -= dt; showM.rotation.y += dt * 2.4; showM.position.set(0, .05, -.9); showM.scale.setScalar(.26 * Math.min(1, (3.2 - showT) * 5) * Math.min(1, Math.max(.001, showT * 5))); if (showT <= 0) { vm.remove(showM); showM.geometry.dispose(); showM = null; } }
  flash = Math.max(0, flash - dt * 2); $('flash').style.background = bite > 0 ? '#a01810' : flash > 0 ? '#ffe3a8' : '#000'; $('flash').style.opacity = bite > 0 ? bite : flash > 0 ? flash : riding ? Math.max(fade, smooth(ride.len - 26, ride.len - 8, rs)) : dead ? Math.min(1, dead) : liftK; $('hud').classList.toggle('fever', fever > 0);
  // gölgeler: yeryüzünde duran harita ve madenci, yeraltında baret feneri; geçişte ikisi de söner
  { const on = surface.visible, ks = on ? smooth(.45, .8, day) : 0, kl = riding || dead ? 0 : 1 - smooth(.05, .4, day); U.uSMk.value = on ? 1 : 0; U.uSDk.value = 0;
    if (on && Shadow.own !== 2) { Shadow.add(surface, STAT); for (const m of TOP.slabs) if (m) Shadow.add(m); Shadow.run(R, null, null, SUN, 2, SHC); }
    if (shLow) U.uSDk.value = 0; else if (ks > 0) { if (rig) Shadow.add(rig.g); Shadow.add(me.root); if (pal2) Shadow.add(pal2.root); for (const c of pals) Shadow.add(c.m.root); Shadow.man(R, rp, SUN, ks); } else if (kl > 0 && U.uHead.value > .01) { STAT[3] = me.root; STAT[4] = rig ? rig.g : null; STAT[5] = pm; Shadow.add(scene, STAT); Shadow.lamp(R, U.uHP.value, U.uHD.value, kl); } }
  const sc = riding ? ride.sc : scene; Bloom.run(R, sc, cam, [pm, motes, glints, mark, ...puffs.map(q => q.s)]); R.setClearColor(U.uFog.value); R.clear(); R.render(sc, cam); Bloom.add(R); if (showM) { R.clearDepth(); R.render(vm, vcam); }
}
const SHC = new V3(10, 0, 4), STAT = [surface.children[0], surface.children[1], surface.children[surface.children.length - 1]];
// ana ekran: karakterin önünden
function homeCam() { const t = calm ? 0 : Math.sin(T * .3) * .22, w = innerWidth > innerHeight, two = mode === 'who', a = P.yaw + (two ? 0 : .35) + t * (two ? .3 : 1), d = two ? w ? 3.6 : 4.3 : rig ? 6 : w ? 3.4 : 3.7; cam.position.set(rp.x - Math.sin(a) * d, rp.y + 1.35, rp.z - Math.cos(a) * d); cam.lookAt(rp.x + (w && !two ? 1 : 0), rp.y + (two ? .82 : .92), rp.z); if (pal2) { pal2.root.visible = two; if (two) { pal2.root.position.set(rp.x + .55, rp.y, rp.z); pal2.root.rotation.y = P.yaw + Math.PI; pal2.pose({ dt: 1 / 60 }); } } camCut = true; }
let pal2 = null;
function toolSound() { if (S.use === 0) return; if (S.use === 1) { thud(1500, .07, .5); tone(95, 0, .06, 'square', .06, 70); } else if (S.use === 2) tone(230, 0, .18, 'sawtooth', .035, 250); else { tone(S.use === 3 ? 58 : 44, 0, .2, 'sawtooth', .1, S.use === 3 ? 62 : 47); thud(240, .16, .5); } }
function hud(dt) {
  if (hintT > 0) { hintT -= dt; if (hintT <= 0) $('hint').hidden = true; }
  hudT -= dt; if (hudT > 0) return; hudT = .1;
  const d = Math.max(0, Math.floor(-P.y + .05)), nx = (Math.floor(d / LEG) + 1) * LEG - d;
  $('depth').textContent = d; $('depth').nextElementSibling.textContent = P.y <= -1000 ? 'm' : 'metre'; { const G1 = legs.get(S.cur)?.gates || []; let b = null, bd = 1e9; for (const q of G1) { const m = Math.hypot(q[0] - P.x, q[1] - P.z); if (m < bd) { bd = m; b = q; } } const on = mode === 'play' && b && P.y < -1 && Math.floor((-P.y + .01) / LEG) === S.cur && -P.y - S.cur * LEG < SOLID; $('gate').hidden = !on; if (on) { $('gArr').style.transform = `rotate(${Math.atan2(b[0] - P.x, -(b[1] - P.z)) + P.yaw}rad)`; $('gT').textContent = bd < 2.2 ? 'Geçit burada, in' : `Geçit ${Math.round(bd)} m, ${Math.max(0, Math.round(P.y + S.cur * LEG + GATE))} m aşağıda`; } } $('next').textContent = 'Durağa ' + nx + ' m'; $('coins').textContent = fmt(S.coins); $('dynN').textContent = dynN; $('dyn').disabled = dynN < 1;
  $('oil').style.width = clamp(oil / oilMax(), 0, 1) * 100 + '%'; $('lamp').classList.toggle('low', oil < 12);
  questHud(); const q = legs.get(S.cur)?.relic, r = relicDist(), on = mode === 'play' && !!q && P.y < -.5 && Math.floor(-P.y / LEG) === S.cur; $('relic').hidden = !on;
  if (on) { const a = Math.atan2(q.x + .5 - P.x, -(q.z + .5 - P.z)) + P.yaw, dy = q.y + .5 - P.y - 1; $('arrow').style.transform = `rotate(${a}rad)`; $('relicT').textContent = 'Kalıntı ' + Math.round(r) + ' m' + (dy < -1.5 ? ', aşağıda' : dy > 1.5 ? ', yukarıda' : ''); }
}

function questHud() {
  const q = S.q && QF(S.q.i), on = mode === 'play' && !!q; $('quest').hidden = !on; if (!on) return; let t = q.h + (q.n > 1 ? ` ${S.q.got}/${q.n}` : ''), b = null, bd = 1e9; for (const s of spots) { const d = Math.hypot(s.p.x - P.x, s.p.y - P.y, s.p.z - P.z); if (d < bd) { bd = d; b = s; } }
  $('qArr').style.display = b ? '' : 'none'; $('qDot').style.display = b ? 'none' : ''; if (b) { const dy = b.p.y - P.y; $('qArr').style.transform = `rotate(${Math.atan2(b.p.x - P.x, -(b.p.z - P.z)) + P.yaw}rad)`; t += ', ' + Math.round(bd) + ' m' + (dy < -1.5 ? ' aşağıda' : dy > 1.5 ? ' yukarıda' : ''); } $('qT').textContent = t;
}
/* ---- ekranlar ---- */
const show = (...on) => ['story', 'reg', 'lift', 'hud', 'home', 'sheet', 'pause', 'col', 'who', 'talk', 'vil'].forEach(i => $(i).hidden = !on.includes(i));
function home() { mode = 'home'; show('home'); $('homeVil').hidden = !S.sex; $('chg').hidden = $('regB').hidden = $('stB').hidden = !S.sex; { const g = $('dayB'), d = dayN(); g.hidden = !S.sex || S.gun === d || !(S.st || S.earned); if (!g.hidden) g.textContent = `Günlük ödülünü al: ${fmt(giftG(S.gun === d - 1 ? S.seri + 1 : 1))} altın`; } U.uTint.value.set(...REGIONS[REG].tint); $('homeR').textContent = S.st ? RK[S.rank].n : ''; if (rig) rig.g.visible = true; $('homeP').textContent = S.st ? `Durak ${S.cur}, ${S.cur * LEG} metre. Aşağıda ${biomeName(S.cur)} var.` : 'Fenerini al, kazmanı kap. Aşağıda seni bekleyenler var.'; $('play').textContent = !S.sex ? 'Madencini seç' : S.st ? 'İnmeye devam et' : 'Kazmaya başla'; $('play').disabled = false; }
function play() { mode = 'play'; camCut = true; acc = 0; show('hud'); held = false; hudT = 0; last = performance.now(); }
const sheetGoal = () => S.eq < 4 && S.coins >= EQ[S.eq + 1].c ? `Köydeki depoda yeni ekipman seni bekliyor: ${EQ[S.eq + 1].n}.` : S.q ? `Görevin: ${QF(S.q.i).h}. ` + goalText(S.cur) : goalText(S.cur);
const goalText = s => { const nb = Math.floor(s / 2) * 2 + 2, b = biomeName(nb); return `${s * LEG + LEG} metrede Durak ${s + 1}. ` + (nb === s + 1 ? `Hemen altında yeni bir diyar: ${b}.` : `${nb * LEG} metrede yeni bir diyar: ${b}.`); };
function upsHtml() {
  $('ups').innerHTML = Object.entries(UPS).map(([k, u]) => { const l = S.up[k], full = l >= u.max, c = cost(k); return `<div class="up">${u.i}<div><strong>${u.n}</strong><small>${full ? u.f(l) + u.u + ', en üst' : `${u.f(l)} → ${u.f(l + 1)}${u.u}`}</small></div><button class="cost" id="buy-${k}" data-k="${k}" ${full || S.coins < c ? 'disabled' : ''} aria-label="${u.n} yükselt">${full ? 'Tamam' : `<i></i>${fmt(c)}`}</button></div>`; }).join('');
}
function sheet(t, p, go) { mode = 'sheet'; held = false; hintT = 0; $('hint').hidden = true; show('sheet'); $('shT').textContent = t; $('shP').textContent = p; camCut = true; upsHtml(); $('goal').textContent = sheetGoal(); $('shGo').textContent = go; bag(p); $('shRide').hidden = !(S.cur > 0 && S.ride < S.cur); offer(t.startsWith('Fener')); }
let bagText = ''; const bag = p => { bagText = p; $('shP').textContent = `${p} Kesende ${fmt(S.coins)} altın var.`; };
function station() { arriveT = -1; checkRank(); if (!TEST) setTimeout(() => save(), 0); if (TEST) { mode = 'sheet'; return; } sheet(`Durak ${S.cur}`, `${S.cur * LEG} metredesin, bu inişte ${fmt(run)} altın topladın.${relicsRun ? ' Kalıntıyı da buldun!' : arrival.lost ? ' Kalıntı yukarıda kaldı, Kalıntılar ekranından dönebilirsin.' : ''}`, S.cur < S.st ? `Asansörle Durak ${S.st}` : 'Daha derine in'); if (S.cur < S.st) { spawn(S.st); save(true); $('goal').textContent = goalText(S.cur); $('shRide').hidden = S.ride >= S.cur; } oil = oilMax(); dynN = dynMax(); run = 0; relicsRun = 0; tut = 9; }
function lampOut() { S.fails++; S.tries++; const g = run; spawn(S.cur); save(true); if (TEST) { mode = 'out'; return; } sheet('Fenerin söndü', `Topladığın ${fmt(g)} altın sende kaldı. Yeni inişte fenerin ${Math.round(oilMax())} saniye yanacak, kazman da %${15 * Math.min(S.fails, 6)} daha güçlü vuracak.`, 'Yeniden in'); }
$('ups').addEventListener('click', e => { const k = e.target.closest('[data-k]')?.dataset.k; if (!k || S.coins < cost(k) || S.up[k] >= UPS[k].max) return; audio(); S.coins -= cost(k); S.up[k]++; save(true); buildMe(); oil = oilMax(); dynN = dynMax(); tone(392, 0, .12, 'square', .08); tone(587, .08, .2, 'triangle', .3); upsHtml(); bag(bagText); ($('buy-' + k).disabled ? $('shGo') : $('buy-' + k)).focus({ preventScroll: true }); });
$('shGo').onclick = () => { audio(); descend(); };
$('shRide').onclick = startRide;
$('play').onclick = () => { audio(); if (!S.sex) { who(); return; } if (S.reg == null) { region(); return; } descend(); if (S.st && !tutSeen) { tutSeen = true; } };
let arr3 = null, riding = false, tutSeen = false, colFrom = 'home';
const thumbs = []; function thumb(i) {
  if (thumbs[i]) return thumbs[i]; const c = document.createElement('canvas'); c.width = c.height = 168; const m = model(RELICS[i].f(), [.4, .36, .36], VMAT), s = new THREE.Scene(), q = new THREE.PerspectiveCamera(30, 1, .1, 10), rt = new THREE.WebGLRenderTarget(168, 168); m.rotation.set(.15, -.45, 0); m.position.set(0, 0, -2.7); s.add(m);
  const far = VU.uLR.value, lp = VU.uLamp.value.clone(); VU.uLR.value = 6; VU.uLamp.value.set(-1, 1.4, 0); R.setRenderTarget(rt); R.setClearColor(0x2a0f24, 1); R.clear(); R.render(s, q); const px = new Uint8Array(168 * 168 * 4); R.readRenderTargetPixels(rt, 0, 0, 168, 168, px); R.setRenderTarget(null); VU.uLR.value = far; VU.uLamp.value.copy(lp); rt.dispose(); m.geometry.dispose();
  const g = c.getContext('2d'), im = g.createImageData(168, 168); for (let y = 0; y < 168; y++) for (let x = 0; x < 168; x++) { const a = ((167 - y) * 168 + x) * 4, b = (y * 168 + x) * 4, bg = Math.abs(px[a] - 42) + Math.abs(px[a + 1] - 15) + Math.abs(px[a + 2] - 36) < 4; im.data[b] = px[a]; im.data[b + 1] = px[a + 1]; im.data[b + 2] = px[a + 2]; im.data[b + 3] = bg ? 0 : 255; } g.putImageData(im, 0, 0); return thumbs[i] = c.toDataURL();
}
function openCol(from) {
  colFrom = from; mode = 'col'; show('col'); const n = S.rel.filter(q => q < 10).length;
  $('colP').textContent = `${n} / ${RELICS.length} kalıntı buldun. Her biri kazma gücünü %5 artırır.` + (RELICS.some((_, i) => i < S.st && !S.rel.includes(i)) ? ' Kırmızı çerçevelilere dokunup o durağa dönebilirsin.' : '');
  $('grid').innerHTML = RELICS.map((r, i) => { const h = S.rel.includes(i), miss = !h && i < S.st; return `<${miss ? 'button data-r="' + i + '"' : 'div'} class="r ${h ? '' : 'no'} ${miss ? 'miss' : ''}"><img alt="" src="${thumb(i)}">${h ? r.n : i * LEG + ' - ' + (i + 1) * LEG + ' m'}</${miss ? 'button' : 'div'}>`; }).join('');
}
$('grid').addEventListener('click', e => { const i = e.target.closest('[data-r]')?.dataset.r; if (i == null) return; S.tries++; spawn(+i); save(true); play(); hint(`Durak ${i} üzerinden iniyorsun. Turkuaz oku izle`, 4); });
$('colB').onclick = () => openCol('home'); $('paCol').onclick = () => openCol('pause'); $('colX').onclick = () => colFrom === 'home' ? home() : pause(true);
function pause(f) { if (mode !== 'play' && mode !== 'ride' && !f) return; if (!f) riding = mode === 'ride'; mode = 'pause'; $('paBack').hidden = $('paCol').hidden = riding; held = false; show('pause'); save(true); $('paP').textContent = `${Math.max(0, Math.floor(-P.y))} metredesin. En derin: ${S.best} metre.`; $('paSnd').textContent = S.snd ? 'Ses açık' : 'Ses kapalı'; }
$('pauseB').onclick = () => pause(); $('paGo').onclick = () => { audio(); if (riding && ride) { mode = 'ride'; show('hud'); last = performance.now(); } else play(); };
$('paSnd').onclick = () => { S.snd = !S.snd; if (master) master.gain.value = S.snd ? .5 : 0; save(); $('paSnd').textContent = S.snd ? 'Ses açık' : 'Ses kapalı'; };
$('paBack').onclick = () => { S.tries++; spawn(S.st); save(true); sheet(S.cur ? `Durak ${S.cur}` : 'Kamp', 'Ekipmanını hazırla.', 'Daha derine in'); };
$('dyn').addEventListener('pointerdown', e => { e.stopPropagation(); audio(); throwDyn(); });
$('dyn').addEventListener('click', e => { if (e.detail === 0) throwDyn(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { save(true); pause(); ac?.suspend?.().catch(() => { }); } });

/* ---- dokunma ---- */
let pid = null, lx = 0, ly = 0;
canvas.addEventListener('pointerdown', e => { if (mode !== 'play' && mode !== 'ride' || pid !== null) return; audio(); pid = e.pointerId; lx = e.clientX; ly = e.clientY; if (!dead && mode === 'play') held = true; try { canvas.setPointerCapture(pid); } catch { } });
canvas.addEventListener('pointermove', e => { if (e.pointerId !== pid) return; if (mode === 'ride') { leanT = clamp(leanT + (e.clientX - lx) * .017, -1, 1); lx = e.clientX; ly = e.clientY; return; } if (mode !== 'play') return; const s = .0062; P.yaw -= (e.clientX - lx) * s;  P.pitch = clamp(P.pitch - (e.clientY - ly) * s, -1.5, 1.4); lx = e.clientX; ly = e.clientY; });
const up = e => { if (e.pointerId === pid) { pid = null; held = false; } }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('lostpointercapture', up);
document.addEventListener('touchmove', e => { if (!e.target.closest?.('.card')) e.preventDefault(); }, { passive: false }); document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('keydown', e => { if (e.repeat) return; if (mode === 'ride') { if (e.key === 'ArrowLeft' || e.key === 'a') leanT = Math.max(-1, leanT - 1); if (e.key === 'ArrowRight' || e.key === 'd') leanT = Math.min(1, leanT + 1); } if (mode === 'play') { if (e.key === ' ' || e.key === 'w') held = true; if (e.key === 'e') throwDyn(); if (e.key === 'Escape') pause(); } }); addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'w') held = false; });
addEventListener('resize', size);

/* ---- karakter seçimi ---- */
function who() { mode = 'who'; if (!pal2) { pal2 = new Miner('f', LOOKS.f); scene.add(pal2.root); } S.sex = null; buildMe(); if (rig) rig.g.visible = false; show('who'); }
for (const s of ['m', 'f']) $('who-' + s).onclick = () => { audio(); S.sex = s; if (pal2) { scene.remove(pal2.root); pal2 = null; } rider = null; buildMe(); save(true); tone(523, 0, .2, 'triangle', .3); tone(784, .1, .3, 'triangle', .3); if (S.st || S.earned) home(); else play(); };
$('chg').onclick = () => { audio(); who(); };
$('dayB').onclick = () => { audio(); const d = dayN(); if (S.gun === d) return; S.seri = S.gun === d - 1 ? S.seri + 1 : 1; S.gun = d; const g = giftG(S.seri); S.coins += g; S.earned += g; save(true); home(); $('homeP').textContent = `${fmt(g)} altın kesende. ${S.seri > 1 ? `${S.seri} gündür buradasın, ` : ''}${S.seri > 1 ? 'yarın' : 'Yarın'} ${fmt(giftG(S.seri + 1))} altın seni bekliyor.`; [0, 5, 9, 12, 17].forEach((n, i) => tone(494 * 2 ** (n / 12), i * .08, .4, 'triangle', .24)); };
/* maden bölgesi seçimi */
let rSel = 0; function region() { mode = 'reg'; rSel = REG; show('reg'); regUi(); }
function regUi() { $('rList').innerHTML = REGIONS.map((q, i) => `<button data-r="${i}" aria-pressed="${i === rSel}"><strong>${q.n}</strong><small>${q.d}</small></button>`).join(''); $('rGo').textContent = `${REGIONS[rSel].n} madenine git`; }
$('rList').onclick = e => { const b = e.target.closest('[data-r]'); if (!b) return; audio(); rSel = +b.dataset.r; regUi(); };
$('rGo').onclick = () => { audio(); const first = S.reg == null, ch = REG !== rSel; S.reg = REG = rSel; if (ch || first) { for (const k of [...legs.keys()]) dropLeg(k); spawn(S.cur); } save(true); if (first) descend(); else home(); }; $('regB').onclick = () => { audio(); region(); };

/* ---- varlıkların görevleri. b: varlık, t: tür, n: adet ---- */
const QS = [
  { b: 0, t: 'gozluk', n: 1, h: 'Gözlüğü bul', s: 'Hoş geldin evlat. Kırk yıldır bu toprağı kazarım, gözlüğüm düştü, tünellerim yamuldu. Aşağıda bir yerde parlıyor olmalı. Getirirsen sana pençemin sırrını öğretirim.', g: 'Köstebek Pençesi', e: 'Kazı gücün kalıcı olarak %10 arttı.', d: 'Dünya yine net! Al, pençemin sırrı artık senin.' },
  { b: 0, t: 'esir', n: 1, h: 'Mahsur madenciyi kurtar', s: 'Duyuyor musun? Aşağıdan tıkırtı geliyor. Göçükte bir madenci mahsur kalmış. Ben sığmam, sen kaz da çıkar.', g: 'Yoldaş Hasan', e: 'Hasan artık yanında kazacak.', d: 'Hasan sağ salim! Seni yalnız bırakmayacağını söylüyor.' },
  { b: 1, t: 'lamp', n: 3, h: 'Eski lambaları yak', s: 'Ben bu vadinin bekçisiyim. Devlerin mezarını üç lamba aydınlatırdı, hepsi söndü. Yak onları, devler huzurla uyusun.', g: 'Sönmez Fitil', e: 'Fenerin %15 daha yavaş tükenir.', d: 'Işık geri döndü. Bu fitil bin yıldır yanar, senin fenerine yakışır.' },
  { b: 1, t: 'worm', n: 1, h: 'Dev solucanı yen', s: 'Kemiklerimi kemiren bir solucan var. O gelince yer titrer. Kaçma, yüzünü dön ve vur.', g: 'Dev Dişi Kolye', e: 'Kazı gücün kalıcı olarak %15 arttı.', d: 'Yer artık titremiyor. Bu dişi boynuna as, onun gücü seninle.' },
  { b: 2, t: 4, n: 8, h: 'Gümüş topla', s: 'Ben... Billur. Göğsümde çatlak var. Sekiz parça gümüş... çatlağı kapatır. Yardım et.', g: 'Kristal Göz', e: 'Madenleri 2 metre daha uzaktan hissedersin.', d: 'Çatlak... kapandı. Gözümden bir parça al. Taşın içini görürsün.' },
  { b: 2, t: 'esir', n: 1, h: 'Mahsur madenciyi kurtar', s: 'Kristallerin arkasında... biri şarkı söylüyor. İnsan sesi. Sesi zayıflıyor. Acele et.', g: 'Yoldaş Elif', e: 'Elif artık yanında kazacak.', d: 'Şarkı söyleyen Elif... artık seninle. Güzel ses.' },
  { b: 3, t: 'yavru', n: 1, h: 'Kayıp yavruyu bul', s: 'Ah, küçüğüm! En küçük yavrum oynarken aşağı yuvarlandı. Karanlıkta korkar o. Lütfen onu bana getir.', g: 'Işık Sporu', e: 'Fenerin daha geniş aydınlatır, 15 saniye daha uzun yanar.', d: 'Yavrum! Canım yavrum! Bu sporlar geceni gündüz etsin.' },
  { b: 3, t: 5, n: 10, h: 'Altın topla', s: 'Altın tozu, mantarların en sevdiği gübredir. On parça altın bulursan ormanım çiçek açar, seni de unutmam.', g: 'Altın Mayası', e: 'Kazdığın her madenden %15 fazla altın alırsın.', d: 'Bak, orman parlıyor! Bu maya dokunduğun altını kabartır.' },
  { b: 4, t: 'hard', n: 12, h: 'Sert kaya kır', s: 'Ben Kor. Ateşim sert taşların altında sıkıştı. On iki sert gri kaya kır, nefes alayım. Yapabilirsen saygımı kazanırsın.', g: 'Kor Yüreği', e: 'Sert kayalar artık önünde ufalanır.', d: 'NEFES! Sonunda! Yüreğimden bir kor al. Taş sana direnmesin.' },
  { b: 4, t: 'lamp', n: 3, h: 'Ateş kâselerini yak', s: 'Üç kadim kâse söndüğünden beri bu ocak soğuyor. Hepsini yak, ejderin nefesi uyansın.', g: 'Ejder Nefesi', e: 'Bir dinamit fazla taşırsın, altın çılgınlığı 10 saniye sürer.', d: 'Ocak kükrüyor! Ejderin nefesi artık senin.' },
];
const MORE = [['gozluk', 1, 'Gözlüğü bul', 'Yine düşürdüm şu gözlüğü! Gülme de aşağı bak.'], ['lamp', 3, 'Eski lambaları yak', 'Derinlerde üç lamba daha var. Onları senden başkası yakamaz.'], [6, 5, 'Yakut topla', 'Yakut... beş parça. Kalbim... daha hızlı atacak.'], ['yavru', 1, 'Kayıp yavruyu bul', 'Bu sefer başka bir yavrum kayboldu. Hepsi senin gibi maceracı!'], ['worm', 1, 'Dev solucanı yen', 'Ateşimi yutan bir solucan var. Ona dersini ver.'], [5, 16, 'Altın topla', 'Yeni tünelim için altın lazım. Payını fazlasıyla alırsın.'], ['hard', 18, 'Sert kaya kır', 'Mezarların önünü sert kayalar kapattı. Aç yolu.'], ['lamp', 3, 'Kristal lambaları yak', 'Işık... kristallerde şarkı olur. Üç lamba. Yak.'], [4, 14, 'Gümüş topla', 'Gümüş tozu yavrularımın yapraklarını parlatır.'], [6, 7, 'Yakut topla', 'Yakut benim ekmeğim. Yedi tane getir, dost kalalım.']];
const QF = i => QS[i] || (() => { const m = MORE[i % 10]; return { b: i % 5, t: m[0], n: m[1], h: m[2], s: m[3], g: 'Uğurlu taş', e: `+${fmt(150 * worth(S.st))} altın ve kalıcı olarak %3 fazla maden kazancı.`, d: 'Sözünü tuttun. Bu uğurlu taş hep yanında dursun.', x: true }; })();
const qNext = () => { let i = 0; while (S.qs.includes(i)) i++; return i; }, qType = () => S.q && QF(S.q.i).t;
let thanks = null, spots = [], being = null; const beingC = {};
function quest(t, n) { if (!S.q || mode !== 'play') return; const q = QF(S.q.i); if (q.t !== t) return; S.q.got = Math.min(q.n, S.q.got + n); hudT = 0; if (S.q.got >= q.n) questDone(); else if (typeof q.t === 'string') { tone(660, 0, .2, 'triangle', .25); pop(`${S.q.got} / ${q.n}`, '#ffe6a8'); } }
function questDone() {
  const i = S.q.i, q = QF(i); S.q = null; S.qs.push(i); thanks = i; if (q.x) { const g = Math.round(150 * worth(S.st)); S.coins += g; S.earned += g; run += g; S.luck++; } clearSpots(); syncPals(); if (i === 0) meKey = ''; buildMe();
  hint(`Görev tamam!\nHediyen: ${q.g}. ${q.e}`, 5); [0, 4, 7, 11, 14, 19].forEach((n, k) => tone(440 * 2 ** (n / 12), k * .1, .6, 'triangle', .25)); burst(P.x, P.y + 1.6, P.z, 0xffd36a, 26, 4, 1, true); checkRank(); save(true);
}
const clearSpots = () => { for (const s of spots) { scene.remove(s.o); if (s.m) scene.remove(s.m.root); } spots = []; };
// görev yerlerini bölümün içine yerleştir
function placeSpots(k) {
  clearSpots(); const q = S.q && QF(S.q.i), L = legs.get(k); if (!q || !L || !['gozluk', 'yavru', 'lamp', 'esir'].includes(q.t)) return; const r = rngOf(k * 91 + S.q.i * 17 + S.tries), n = q.n - S.q.got;
  for (let i = 0; i < n; i++) {
    let x, z, l, t = 0; do { const a = r() * 6.28, d = 7 + r() * 12; x = 10 + Math.cos(a) * d | 0; z = 10 + Math.sin(a) * d | 0; l = 4 + r() * 9 | 0; } while (t++ < 60 && (Math.hypot(x - 10, z - 10) < 6 || L.relic && Math.hypot(x - L.relic.x, z - L.relic.z) < 4 || spots.some(s => Math.hypot(s.p.x - x, s.p.y + k * LEG + l, s.p.z - z) < 6)));
    const y = -(k * LEG + l) - 1; for (let a = -1; a < 2; a++) for (let b = 0; b < 3; b++) for (let c = -1; c < 2; c++) if (get(x + a, y + b, z + c) !== 9 && Math.abs(a) + Math.abs(c) + (b > 1 ? 1 : 0) < 3) setAir(x + a, y + b, z + c); if (!get(x, y - 1, z)) { const d = -y - k * LEG; L.t[(d * W + z - LO) * W + x - LO] = 1; }
    const p = new V3(x + .5, y, z + .5), s = { p, o: null, t: q.t }; L.lights.push([p.x, y + 1.2, p.z, .8, .55, .3, 4.5]); if (q.t === 'esir') { s.m = new Miner(S.q.i === 1 ? 'm' : 'f', palLook(S.q.i === 1 ? 0 : 1)); s.m.root.position.copy(p); scene.add(s.m.root); s.o = model([[G.sph(.05), 0x7dfbe0, 1.2, [0, 2.15, 0]]]); } else s.o = model(q.t === 'lamp' ? ITEMS.lamp(false) : ITEMS[q.t](), [.6, .5, .4]); s.o.position.copy(p); scene.add(s.o); spots.push(s);
  }
}
function placeStory(st) { if (being) { scene.remove(being.g); being = null; } if (st > 0) { const q = QF(thanks != null ? thanks : S.q ? S.q.i : qNext()); being = beingC[q.b] ||= BEINGS[q.b].make(); being.b = q.b; being.g.position.set(7.6, -st * LEG, 7.9); being.g.rotation.y = .55; scene.add(being.g); } placeSpots(st); syncPals(true); }
function storyStep(dt) {
  { const L = legs.get(S.cur); if (L && !inHall()) for (const q of L.loot) if (!q.done && q.kd !== 'gol' && Math.hypot(q.x - P.x, q.y - P.y, q.z - P.z) < (rig ? 3 : 2)) { q.done = true; const rich = q.kd === 'hazine', c = Math.round((rich ? 45 : 22) * worth(S.cur) * goldK()); S.coins += c; S.earned += c; run += c; runK += c; oil = Math.min(oilMax(), oil + 8); if (!rich) S.raw[2] = Math.min(rawCap(), S.raw[2] + 6); hint((rich ? 'Gizli hazine odası!' : 'Terk edilmiş maden deposu!') + `\n+${fmt(c)} altın, +8 sn ışık`, 3.5); [0, 5, 9, 12, 17].forEach((n, i) => tone(494 * 2 ** (n / 12), i * .08, .4, 'triangle', .24)); burst(q.x, q.y + 1, q.z, 0xffcf5a, 34, 5, 1.1, true); hudT = 0; } }
  for (const s of spots) if (!s.done && Math.hypot(s.p.x - P.x, (s.p.y - P.y) * .8, s.p.z - P.z) < (rig ? 2.4 : 1.35)) {
    s.done = true; if (s.t === 'lamp') { scene.remove(s.o); s.o = model(ITEMS.lamp(true), [.9, .6, .3]); s.o.position.copy(s.p); scene.add(s.o); } else { scene.remove(s.o); if (s.m) scene.remove(s.m.root); } burst(s.p.x, s.p.y + 1, s.p.z, 0xffc56a, 16, 3, .8, true); const keep = spots; if (s.t === 'lamp') { spots = spots.filter(q => q !== s); lit1.push(s.o); } quest(s.t, 1); break;
  }
  for (const c of pals) palStep(c, dt);
}
const lit1 = [];
function storyDraw(dt) { if (being) being.tick(T); for (const s of spots) { if (s.m) { s.m.root.rotation.y = Math.atan2(P.x - s.p.x, P.z - s.p.z); s.m.pose({ dt, crouch: .5, lean: .25 }); } else if (s.t !== 'lamp') { s.o.rotation.y = T; s.o.position.y = s.p.y + .12 + Math.sin(T * 2) * .06; } } if (!inHall() || !being) U.uSh.value[3].y = -999; else U.uSh.value[3].set(being.g.position.x, being.g.position.y, being.g.position.z, .7); while (lit1.length > 6) scene.remove(lit1.shift()); pals.forEach((c, i) => palDraw(c, i, dt)); }
const talkCam = () => { const g = being.g, a = g.rotation.y - .25, d = innerWidth > innerHeight ? 3.6 : 4.1, y = g.position.y; cam.position.set(g.position.x + Math.sin(a) * d, y + 1.75, g.position.z + Math.cos(a) * d); cam.lookAt(g.position.x, y + .55, g.position.z); camCut = true; };
let talkGo = null; function talk(name, text, yes, no, go) { mode = 'talk'; held = false; hintT = 0; $('hint').hidden = true; show('talk'); $('taN').textContent = name; $('taP').textContent = text; $('taY').textContent = yes; $('taX').hidden = !no; if (no) $('taX').textContent = no; talkGo = go; tone(300, 0, .12, 'triangle', .2, 380); tone(360, .12, .14, 'triangle', .2, 300); }
$('taY').onclick = () => { audio(); const g = talkGo; talkGo = null; g?.(true); }; $('taX').onclick = () => { audio(); const g = talkGo; talkGo = null; g?.(false); };
let offered = -1;
function offerQ(end) { if (S.q) return end(); offered = S.cur; const i = qNext(), q = QF(i); const b = beingC[q.b] ||= BEINGS[q.b].make(); if (being !== b) { if (being) scene.remove(being.g); b.g.position.copy(being.g.position); b.g.rotation.copy(being.g.rotation); being = b; scene.add(b.g); } talk(BEINGS[q.b].n, q.s, 'Görevi al', 'Şimdi değil', y => { if (y) { S.q = { i, got: 0 }; placeSpots(S.cur); save(true); } end(); }); }
/* asansör: kafese girince açılır */
let liftIn = false, liftS = 0, liftG = null, liftK = 0;
function liftStep(dt) { const i = S.cur > 0 && arriveT < 0 && !dead && Math.abs(P.y + S.cur * LEG) < .3 && Math.abs(P.x - 10) < 1.05 && Math.abs(P.z - 5.6) < 1.05; if (!i) { liftIn = false; liftS = 0; return; } if (liftIn) return; liftS += dt; if (liftS > .25) { liftIn = true; liftOpen(); } }
function liftOpen() { if (TEST && !window.OYL) return; mode = 'lift'; held = false; hintT = 0; $('hint').hidden = true; show('lift'); tone(660, 0, .5, 'sine', .2); tone(880, .16, .7, 'sine', .2); $('liP').textContent = `Durak ${S.cur}, ${S.cur * LEG} metredesin. Nereye gidelim?`; let h = ''; for (let k = S.st; k >= 1; k--) h += `<button data-l="${k}" ${k === S.cur ? 'disabled' : ''}><strong>Durak ${k}</strong><small>${k * LEG} metre, ${biomeName(k)}${k === S.cur ? ', buradasın' : S.rel.includes(k) ? '' : ', kalıntısı duruyor'}</small></button>`; $('liL').innerHTML = h; $('liL').scrollTop = 0; }
function liftGo(to) { audio(); mode = 'liftgo'; show(); liftG = { to, t: 0, y: P.y, dir: to === 'koy' || to < S.cur ? 1 : -1 }; P.x = 10; P.z = 5.6; P.yaw = Math.PI; P.pitch = -.05; camCut = true; tone(70, 0, 1.6, 'sawtooth', .12, 110); tone(220, 0, .1, 'square', .08); }
function liftRun(dt) { const g = liftG; g.t += dt; const e = Math.max(0, g.t - .3); P.y = g.y + g.dir * e * e * 1.6; prev.x = P.x; prev.z = P.z; prev.y = P.y; if (lift) lift.position.y = P.y; liftK = smooth(.9, 1.6, g.t); if (g.t < 1.7) return; liftG = null; liftK = 0; liftIn = true; const c = g.to === 'koy' ? S.cur : g.to; if (c !== S.cur) { S.tries++; spawn(c); save(true); play(); hint(`Durak ${c}, ${c * LEG} metre`, 2.5); } else { P.y = g.y; P.z = 8.6; prev.y = P.y; prev.z = P.z; if (lift) lift.position.y = g.y; oil = oilMax(); dynN = dynMax(); mode = 'play'; openVil('depo'); } }
$('liL').onclick = e => { const b = e.target.closest('[data-l]'); if (b && !b.disabled) liftGo(+b.dataset.l); }; $('liV').onclick = () => liftGo('koy'); $('liX').onclick = () => { audio(); P.x = 11.5; P.z = 9.6; prev.x = P.x; prev.z = P.z; face(); play(); };
// inişe başlarken yüzünü en yakın geçidin yönüne çevir
function face() { const L = legs.get(S.cur); if (!S.cur || !L || !L.gates.length || Math.abs(P.y + S.cur * LEG) > .3) return; const g = L.gates.reduce((a, b) => Math.hypot(a[0] - P.x, a[1] - P.z) < Math.hypot(b[0] - P.x, b[1] - P.z) ? a : b); P.yaw = Math.atan2(-(g[0] - P.x), -(g[1] - P.z)); P.pitch = -.7; if (!liftTold) { liftTold = true; hint('Aşağı doğru kaz.\nAsansöre girersen köye ya da başka durağa gidersin', 5); } } let liftTold = false;
const play2 = () => { face(); play(); };
const descend = () => { if (S.cur && !S.q && offered !== S.cur && being) offerQ(play2); else play2(); };
function arriveDone() {
  if (TEST) { if (!S.q) { S.q = { i: qNext(), got: 0 }; placeSpots(S.cur); } station(); return; } arriveT = 0.01; const end = () => { arriveT = -1; station(); }, offer = () => offerQ(end);
  if (thanks != null) { const q = QF(thanks); thanks = null; talk(BEINGS[q.b].n, `${q.d} Hediyen ${q.g}: ${q.e}`, 'Teşekkür et', null, offer); } else offer();
}

/* ---- yoldaşlar ---- */
// 0-2 yoldaşlar (Hasan, Elif, Demir), 3-7 köylüler: ten, saç, sakal, yapı ve giysi ayrı (k ten çarpanı, build yapı, size boy)
const palLook = i => [{ s: [.35, .5, .3], helm: 0xd8dde2, o: [.36, .31, .24], bag: 0x5a3a2a, k: [.8, .72, .64], hair: [.13, .1, .08], eye: [.36, .24, .15], beard: 1, build: .75, size: .98 }, { s: [.66, .27, .42], helm: 0x3f8fc0, o: [.24, .33, .37], bag: 0x3a4a5a, k: [.94, .86, .76], hair: [.14, .1, .08], eye: [.38, .25, .16], glove: [.5, .5, .48] }, { s: [.36, .37, .42], helm: 0xb8321e, o: [.27, .26, .27], bag: 0x33302c, k: [.42, .33, .27], hair: [.07, .06, .055], eye: [.26, .17, .11], beard: .85, build: .2, size: 1.03, glove: [.42, .3, .2] },
  { s: [.62, .6, .52], helm: 0xe07a24, o: [.3, .36, .27], k: [1.02, .95, .88], hair: [.5, .47, .44], eye: [.45, .52, .56], beard: .9, build: 1, size: .97, grime: .7 }, { s: [.8, .5, .24], helm: 0xe4e2d8, o: [.36, .27, .22], bag: 0x5c4030, k: [.55, .43, .35], hair: [.08, .06, .055], eye: [.28, .18, .12], build: .6 }, { s: [.3, .44, .6], helm: 0x3c8a4c, o: [.38, .36, .32], bag: 0x40463a, k: [.7, .6, .5], hair: [.1, .08, .07], eye: [.3, .2, .13], beard: .15, build: -.25, glove: [.34, .3, .26] }, { s: [.72, .72, .66], helm: 0xe8a81e, o: [.36, .33, .38], k: [1.02, .94, .86], hair: [.6, .42, .24], eye: [.42, .54, .6], build: -.3, size: 1.02, grime: .6 }, { s: [.62, .26, .2], helm: 0x8a8f96, o: [.2, .23, .29], bag: 0x4a4436, k: [.9, .8, .7], hair: [.42, .22, .1], eye: [.36, .42, .32], beard: 1, build: .35, size: 1.04 }][i], PN1 = ['Hasan', 'Elif', 'Demir'];
let pals = []; const trail = [];
function syncPals(reset) {
  const want = [gift(1), gift(5), own('yoldasdemir')]; want.forEach((w, i) => { const c = pals.find(q => q.i === i); if (w && !c) { const m = new Miner(i === 1 ? 'f' : 'm', palLook(i)), tl = inGM(() => pickTool(i * 2)); m.root.add(tl.m); scene.add(m.root); pals.push({ i, m, tl, p: new V3(P.x, P.y, P.z), yaw: 0, st: 'gel', t: 1 + i, sw: 0, v: 0, goal: null }); } else if (!w && c) { scene.remove(c.m.root); pals = pals.filter(q => q !== c); } });
  if (reset) { trail.length = 0; pals.forEach((c, k) => { c.st = 'gel'; c.goal = null; c.t = 2.5 + k * 1.5; c.p.set(P.x + [1.5, -1.5, 2.2][k], P.y, P.z + .7); }); }
}
const carve = (c, x, y, z) => { for (const h of [.2, 1.2]) { const a = Math.floor(x), b = Math.floor(y + h), d = Math.floor(z), ty = get(a, b, d); if (ty === 2 || ty === 8 || ty === 9) return false; if (ty && b < 0) { c.sw = .001; if (c.dg <= 0) { c.dg = .22; byPal = true; breakAt(a, b, d); byPal = false; } return false; } } return true; };
function palStep(c, dt) {
  c.dg = Math.max(0, (c.dg || 0) - dt); c.t -= dt; const t0 = trail[0]; if (!t0 || Math.hypot(t0.x - P.x, t0.y - P.y, t0.z - P.z) > .3) { trail.unshift({ x: P.x, y: P.y, z: P.z }); trail.length = Math.min(trail.length, 60); }
  if (c.sw > 0) { c.sw += dt / .42; if (c.sw > 1) c.sw = 0; } const k = pals.indexOf(c), hall = inHall(); let gx, gy, gz;
  if (worm && c.p.distanceTo(worm.p) < 5) { c.wt = (c.wt || 1.4) - dt; if (c.wt < 0 && worm.hp > 1) { c.wt = 1.8; worm.hp--; worm.hurt = .5; c.sw = .001; pop(PN1[c.i] + ' vurdu!', '#ffd0a0'); } }
  if (c.st === 'gel' && c.t < 0 && P.y < -1 && !hall && !dead) { // yakındaki bir madeni seç
    let best = null, bd = 5.5; const X = Math.floor(P.x), Y = Math.floor(P.y), Z = Math.floor(P.z); for (let x = X - 5; x <= X + 5; x++) for (let y = Y - 4; y <= Y + 2; y++) for (let z = Z - 5; z <= Z + 5; z++) { const ty = get(x, y, z); if (ty < 3 || ty > 7 || y >= 0) continue; const d = Math.hypot(x + .5 - P.x, (y - P.y) * 1.2, z + .5 - P.z) + hash(x, y + c.i * 7, z) * 2; if (d < bd && d > 1.6 && !pals.some(q => q.goal && q.goal.x === x && q.goal.y === y && q.goal.z === z)) { bd = d; best = { x, y, z }; } } if (best) { c.goal = best; c.st = 'kaz'; c.t = 7; } else c.t = 1; }
  if (c.st === 'kaz') { const g = c.goal; if (!get(g.x, g.y, g.z) || c.t < 0 || c.p.distanceTo(SV.set(P.x, P.y, P.z)) > 9) { c.st = 'gel'; c.goal = null; c.t = 1.4; } else { gx = g.x + .5; gy = g.y; gz = g.z + .5; if (Math.hypot(gx - c.p.x, gy - c.p.y, gz - c.p.z) < 1.25) { if (!c.sw) { c.sw = .001; c.hn = (c.hn || 0) + 1; if (c.hn > 2) { c.hn = 0; byPal = true; breakAt(g.x, g.y, g.z); byPal = false; } } c.v = 0; c.yaw = Math.atan2(gx - c.p.x, gz - c.p.z); return; } } }
  if (c.st === 'gel') { if (hall || P.y > -1) { const s = [1.5, -1.5, 2.3][k]; gx = P.x + Math.cos(P.yaw) * s; gz = P.z - Math.sin(P.yaw) * s; gy = P.y; } else { const q = trail[Math.min(trail.length - 1, 9 + k * 5)]; gx = q.x; gy = q.y; gz = q.z; } }
  const dx = gx - c.p.x, dy = gy - c.p.y, dz = gz - c.p.z, d = Math.hypot(dx, dy, dz); if (d < .25) { c.v += (0 - c.v) * Math.min(1, dt * 8); return; } const sp = Math.min(d > 5 ? 7 : 3.3, d * 4) * dt / d, nx = clamp(c.p.x + dx * sp, .4 + LO, HI - .4), ny = c.p.y + dy * sp, nz = clamp(c.p.z + dz * sp, .4 + LO, HI - .4); if (Math.hypot(dx, dz) > .15) { const a = Math.atan2(dx, dz); let e = a - c.yaw; e = Math.atan2(Math.sin(e), Math.cos(e)); c.yaw += e * Math.min(1, dt * 9); }
  if (d > 9) { c.p.set(gx, gy, gz); return; } if (c.st === 'gel' && d > 2 || carve(c, c.p.x + dx / d * .45, ny, c.p.z + dz / d * .45)) { c.p.set(nx, ny, nz); c.v += (3 - c.v) * Math.min(1, dt * 8); } else c.v += (0 - c.v) * Math.min(1, dt * 8);
}
function palDraw(c, i, dt) { const r = c.m.root, d = c.p.distanceTo(cam.position); r.visible = !ride && mode !== 'who' && mode !== 'home' && mode !== 'talk' && d > Math.max(1.4, cs.d - .9); r.position.lerp(c.p, r.visible ? k1(20, dt) : 1); r.rotation.y = c.yaw; if (r.visible) { const th = Math.max(1.4, cs.d - .9); c.m.mat.uniforms.uFade.value = clamp((d - th) * 2, 0, 1); for (const [, g] of c.m.att) g.visible = d > th + .25; c.tl.m.visible = d > th + .25; c.m.pose({ dt, sp: c.v, dig: c.sw > 0, sw: c.sw, aim: -.3, tool: c.tl }); } U.uSh.value[1 + Math.min(1, i)].set(c.p.x, r.visible ? c.p.y : -999, c.p.z, .42); }

/* ---- köy ve şirket ---- */
const HN = ['', 'Çadır', 'Kulübe', 'Taş ev', 'Konak', 'İmparator Sarayı'], HC = [0, 0, 180, 2500, 20000, 150000];
const LN = [{ n: 'Bakır dökümhanesi', p: 'bakır külçe', o: 'bakır', b: 'bakir', c: 400, v: 3 }, { n: 'Gümüş atölyesi', p: 'gümüş külçe', o: 'gümüş', b: 'gumus', c: 2000, v: 6 }, { n: 'Altın işleme merkezi', p: 'altın külçe', o: 'altın', b: 'altin', c: 9000, v: 12 }, { n: 'Yakut kuyumcusu', p: 'yakut takı', o: 'yakut', b: 'kuyum', c: 35000, v: 28 }];
const wkMax = () => 2 * S.home + 2 * S.inf[1], wkC = () => Math.round(130 * 1.8 ** S.wk), lnC = i => Math.round(LN[i].c * 2.1 ** S.ln[i]), trC = () => Math.round(900 * 2.2 ** S.tr), HQC = 1200, rawCap = () => 120 + 40 * S.home + 60 * S.hq, OWN = [.45, .3, .18, .07];
const mkt = i => .8 + .6 * hash(Math.floor(Date.now() / 6e5), i, 5), price = i => LN[i].v * 1.15 * worth(S.st) * (1 + dealB(i)) * (1 + .12 * Math.max(0, S.ln[i] - 1)) * mkt(i), lnR = i => S.ln[i] ? Math.round((3 + 4 * S.ln[i]) * (1 + .3 * S.inf[2])) : 0, trR = () => Math.round(7 * (1 + .3 * S.inf[0]));
let vilGain = 0;
/* altyapı, şehir anlaşmaları, siparişler */
const INF = [{ n: 'Yollar', l: ['Toprak yol', 'Çakıl yol', 'Taş yol', 'Kaldırımlı taş yol'], e: 'Kamyonlar %30 hızlanır', c: [400, 3500, 24000] }, { n: 'Su', l: ['Su yok', 'Köy kuyusu', 'Su kulesi', 'Su değirmeni'], e: '2 işçi daha barınır', c: [600, 5000, 36000] }, { n: 'Elektrik', l: ['Elektrik yok', 'Elektrik hattı', 'Rüzgâr türbini', 'İkinci türbin'], e: 'İşletmeler %30 hızlanır', c: [1200, 10000, 65000] }, { n: 'Demiryolu', l: ['Demiryolu yok', 'İstasyon ve ray', 'Hızlı hat'], e: 'Uzak şehirlere yol açar', c: [12000, 75000] }];
const rich = c => Math.round(c * Math.max(1, worth(S.st - 10)) ** .8), infC = i => rich(INF[i].c[S.inf[i]]), dealC = c => rich(CITY[c].c), dealL = c => S.deal[c] ? S.rep[c] >= 8 ? 3 : S.rep[c] >= 3 ? 2 : 1 : 0, DB = [0, .2, .35, .5], dealB = i => { let b = 0; CITY.forEach((q, c) => { if (q.w.includes(i)) b = Math.max(b, DB[dealL(c)]); }); return b; };
const slots = () => 1 + Math.min(4, S.tr) + S.inf[3], mkOrd = (w, big) => { const i = w[Math.random() * w.length | 0], raw = !S.ln[i]; return { i, raw, n: Math.round((raw ? 8 : 6) + Math.random() * (raw ? 8 : 6 + 5 * S.ln[i])) * (big ? 1.5 : 1) | 0, k: (big ? 4 : 2.1) + Math.random() * .6 }; };
const oUnit = o => o.raw ? LN[o.i].v * .3 * worth(S.st) : price(o.i), oPay = (o, m = 1) => Math.round(o.n * oUnit(o) * o.k * m), oHave = o => Math.floor((o.raw ? S.raw : S.prod)[o.i]), oName = o => o.raw ? LN[o.i].o : LN[o.i].p, tripD = c => Math.round((45 + Math.hypot(CITY[c].x, CITY[c].z - 2) * 9) / (1 + .2 * S.inf[0]) / (CITY[c].ray && S.inf[3] > 1 ? 1.6 : 1)), clock = s => s >= 60 ? `${Math.floor(s / 60)} dk ${Math.round(s % 60)} sn` : `${Math.ceil(s)} sn`;
let tMsg = '';
function arrive() { let g = 0; const now = Date.now(); for (const q of [...S.trip]) if (now >= q.s + q.d * 1000 || q.s > now + 6e4) { S.trip.splice(S.trip.indexOf(q), 1); g += q.pay; const was = dealL(q.c); S.rep[q.c]++; const up = dealL(q.c) > was; tMsg = `${CITY[q.c].n} siparişi teslim edildi: +${fmt(q.pay)} altın.` + (up ? ' Anlaşma seviyesi yükseldi!' : ''); if (mode === 'play') hint(tMsg, 3); [0, 4, 7, 12].forEach((n, i) => tone(523 * 2 ** (n / 12), i * .08, .3, 'triangle', .2)); } CITY.forEach((_, c) => { if (S.deal[c] && !S.ord[c] && !S.trip.some(q => q.c === c)) S.ord[c] = mkOrd(CITY[c].w); }); const d = dayN(); if (!S.dord || S.dord.g !== d) { const o = mkOrd(S.ln[1] ? [0, 1, 2] : [0, 1], true); S.dord = { ...o, g: d, ok: false }; } return g; }
const dayN = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5), giftG = s => Math.round((90 + 35 * Math.min(s, 7)) * worth(S.st));
function village(sec) {
  const n = Math.max(1, Math.ceil(sec / 60)), m = sec / n / 60; let got = 0;
  for (let s = 0; s < n; s++) { for (let i = 0; i < 4; i++) { S.raw[i] = Math.min(rawCap(), S.raw[i] + S.wk * 1.3 * OWN[i] * m); const q = Math.min(S.raw[i], lnR(i) * m, 400 - S.prod[i]); if (q > 0) { S.raw[i] -= q; S.prod[i] += q; } } let c = S.tr * trR() * m; for (let i = 3; i >= 0 && c > 0; i--) { const q = Math.min(c, S.prod[i]); S.prod[i] -= q; c -= q; got += q * price(i); } }
  got += arrive(); S.coins += got; S.earned += got; vilGain += got; S.vt = Date.now(); if (mode === 'vil') vilUi(); return got;
}
const RK = [{ n: 'Çırak', r: [] }, { n: 'Kalfa', r: [['Durak 2’ye in', () => S.st >= 2], ['Bir varlığa yardım et', () => S.qs.length >= 1]] }, { n: 'Usta', r: [['Durak 5’e in', () => S.st >= 5], ['Kırıcı al', () => S.eq >= 1], ['Kulübe yap', () => S.home >= 2]] }, { n: 'Maden Sahibi', r: [['Durak 8’e in', () => S.st >= 8], ['Maden şirketini kur', () => S.hq >= 1], ['3 işçi çalıştır', () => S.wk >= 3], ['Taş ev yap', () => S.home >= 3]] }, { n: 'Maden Baronu', r: [['Durak 13’e in', () => S.st >= 13], ['Altın işleme merkezi aç', () => S.ln[2] >= 1], ['2 kamyon al', () => S.tr >= 2], ['Bir şehirle ticaret anlaşması yap', () => S.deal.some(v => v)], ['Mini kazıcı al', () => S.eq >= 3], ['Konak yap', () => S.home >= 4]] }, { n: 'Maden İmparatoru', r: [['Durak 18’e in', () => S.st >= 18], ['Dört işletmeyi de aç', () => S.ln.every(v => v)], ['Tünel makinesi al', () => S.eq >= 4], ['3 şehirle ticaret anlaşması yap', () => S.deal.filter(v => v).length >= 3], ['10 varlık görevi bitir', () => S.qs.length >= 10], ['İmparator Sarayı’nı yap', () => S.home >= 5]] }];
let rankUp = null; function checkRank() { while (S.rank < 5 && RK[S.rank + 1].r.every(q => q[1]())) { S.rank++; rankUp = S.rank; if (mode === 'vil') rankShow(); else hint(`Yeni unvanın: ${RK[S.rank].n}!`, 5); [0, 5, 9, 12, 17, 21, 24].forEach((n, i) => tone(330 * 2 ** (n / 12), i * .12, .8, 'triangle', .28)); save(true); } }
function rankShow() { const r = rankUp; rankUp = null; $('rkP').textContent = r === 5 ? 'Bir kazmayla başladın, yerin altında krallıklar gördün. Artık bütün madenler senin adını biliyor. Yolun sonu yok, daha derinde hâlâ keşfedilecek şeyler var.' : `Köylüler artık sana ${RK[r].n} diyor. Sıradaki hedef: ${RK[r + 1].n}.`; $('rkT').textContent = r === 5 ? 'Maden İmparatoru!' : RK[r].n + ' oldun!'; $('rk').hidden = false; }
$('rkX').onclick = () => { $('rk').hidden = true; };
/* köy sahnesi */
let VS = null; const VPX = {}; const VC = { a: .5, ta: .5, f: new V3(0, 2, 0), tf: new V3(0, 2, 0), d: 30, td: 30 };
const VP = { ev: [-9, -8, .35], depo: [11, -9, -.4], yatak: [-14, 5, .9], merkez: [1.5, -14, 0], garaj: [14.5, 5, -1.1], l0: [-8.5, 13, 2.5], l1: [-1.5, 16, 3.1], l2: [6.5, 15, -2.7], l3: [13, 12.5, -2.3] };
const VP2 = { istas: [-13, -19.6, 0], kule: [-20, -8, .6], kuyu: [-5.2, -11.6, 0], degir: [19.6, 9, 1.57], tur1: [-29, -15, .6], tur2: [-36, 3, .9] };
const blobT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(0,0,0,.62)'); q.addColorStop(.55, 'rgba(0,0,0,.4)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })(), blobM = new THREE.MeshBasicMaterial({ map: blobT, transparent: true, depthWrite: false }), blobG = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
const blob = (w, l, y = .03) => { const m = new THREE.Mesh(blobG, blobM); m.scale.set(w, 1, l); m.position.y = y; return m; };
const mover = (g, w, l) => { g.add(blob(w, l)); VS.mv.push(g); VS.sc.add(g); return g; };
const truckG = i => { const t = new THREE.Group(), w = tpl(wheelP()); t.add(model(truckP([0x3f7fb0, 0xb0452a, 0x4f8a4a, 0xd8a020, 0x7a4a9a][i], [0xe0a42c, 0xb8683c, 0xd8e2ec, 0xe0a42c, 0xd23a6a][i]), [0, 0, 0], MAT, 1)); t.wh = []; for (const x of [-.72, .72]) for (const z of [1.4, -.6, -1.5]) { const b1 = buf(); emit(b1, w, 0, 0, 0, 1, 0, [0, 0, 0], 1, 1); const m = new THREE.Mesh(toGeo(b1), MAT); m.position.set(x, .42, z); t.add(m); t.wh.push(m); } return mover(t, 2.5, 5.4); };
function makeVil() {
  VS = { sc: new THREE.Scene(), b: {}, mv: [], men: [], key: '' }; const add = o => (VS.sc.add(o), o), st = p => add(model(p, [0, 0, 0], MAT, 1));
  VS.gnd = add(new THREE.Mesh(vilGround(VP, 0), MAT)); VS.grs = add(vilGrass(VP)); VS.stream = add(streamMesh()); 
  add(woods([[-21, -13.5, 1.8], [-25, 7.5, 1.6], [20.5, -11, 1.9], [21.5, 3, 1.4], [-8, -30, 1.8], [11, -30, 2], [-19, 16, 1.7], [21, 23, 1.8], [33, -9, 1.7], [31, 24, 2], [-33, 18, 2], [34, 4, 1.5]], 190, 42, 62, vh)); const sky = add(new THREE.Mesh(surface.children[surface.children.length - 1].geometry, SKYM)); VS.sky = sky; sky.renderOrder = -1;
  st(plazaP()); st(bridgeP()); st(farmP()); VS.dw = []; VS.tw = [0, 1, 2, 3, 4].map(truckG);
  VS.train = mover(new THREE.Group(), 3, 15); VS.train.add(model(trainP(), [0, 0, 0], MAT, 1)); VS.wheel = add(model(millWheelP(), [0, 0, 0], MAT, 1)); VS.wheel.position.set(streamX(9) - 1.5, .55, 9); VS.rot = [0, 1].map(i => { const r = add(model(rotorP(), [0, 0, 0], MAT, 1)); return r; });
  const sm = new THREE.SpriteMaterial({ map: (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(236,230,224,.5)'); q.addColorStop(1, 'rgba(236,230,224,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })(), transparent: true, depthWrite: false }); VS.smk = Array.from({ length: 20 }, () => { const s = new THREE.Sprite(sm.clone()); VS.sc.add(s); return s; }); VS.grp = new THREE.Group(); add(VS.grp);
}
function vilBuild() {
  let ch = false; const w = { ev: [S.home, () => HOUSES[S.home - 1]()], depo: [1, BUILD.depo], yatak: [Math.ceil(S.wk / 2), () => S.wk ? BUILD.yatak(S.wk) : BUILD.temel()], merkez: [S.hq, () => S.hq ? BUILD.merkez() : BUILD.temel()], garaj: [S.tr ? 1 : 0, () => S.tr ? BUILD.garaj() : BUILD.temel()] }; LN.forEach((l, i) => w['l' + i] = [S.ln[i] ? 1 : 0, () => S.ln[i] ? BUILD[l.b]() : BUILD.temel()]);
  const [iy, is, ie, ir] = S.inf; w.kuyu = [is > 0, () => is > 0 ? wellP() : []]; w.kule = [is > 1, () => is > 1 ? towerP() : []]; w.degir = [is > 2, () => is > 2 ? millP() : []]; w.istas = [ir > 0, () => ir > 0 ? stationP() : []]; w.tur1 = [ie > 1, () => ie > 1 ? mastP() : []]; w.tur2 = [ie > 2, () => ie > 2 ? mastP() : []];
  DWELL.forEach(([x, z, r], i) => { VPX['d' + i] = [x, z, r]; w['d' + i] = [i < 2 + S.rank, () => i < 2 + S.rank ? cottageP(i) : []]; });
  for (const k in w) { const o = VS.b[k]; if (o && o.k === w[k][0]) continue; ch = true; if (o) { VS.sc.remove(o.m); o.m.geometry.dispose(); } const m = model(w[k][1](), [0, 0, 0], MAT, 1), [x, z, r] = VP[k] || VP2[k] || VPX[k]; m.position.set(x, vh(x, z), z); m.rotation.y = r; if (o) m.scale.set(1, .01, 1); VS.sc.add(m); VS.b[k] = { m, k: w[k][0] }; if (o) VS.dust = { x, z, t: 1 }; }
  const key = [iy, ie, ir].join(); if (key !== VS.key) { ch = true; const old = VS.key.split(','); VS.key = key; if (+old[0] !== iy) { VS.gnd.geometry.dispose(); VS.gnd.geometry = vilGround(VP, iy); } for (const c of [...VS.grp.children]) { VS.grp.remove(c); c.geometry.dispose(); } const ad = p => p.length && VS.grp.add(model(p, [0, 0, 0], MAT, 1)); if (iy > 1) VS.grp.add(new THREE.Mesh(paving(VP, iy), MAT)); if (ie) ad(polesP(VP, ie)); if (ir) ad(railP()); }
  VS.train.visible = ir > 0; VS.wheel.visible = is > 2; VS.rot.forEach((r, i) => { const [x, z, a] = VP2['tur' + (i + 1)]; r.visible = ie > i + 1; r.position.set(x + Math.sin(a) * .75, vh(x, z) + 9, z + Math.cos(a) * .75); r.rotation.y = a; });
  if (ch) VS.dirtySh = true;
  const s0 = S.sex || 'm', im = own('imparatorkiyafeti') || fit, sx = s0 + (im ? 'i' : ''); if (VS.men[0] && VS.men[0].sx !== sx) { const o = VS.men[0]; VS.sc.remove(o.m.root); VS.mv.splice(VS.mv.indexOf(o.m.root), 1); o.m = new Miner(s0, im ? LOOKS.imp : LOOKS[s0]); mover(o.m.root, 1.1, 1.1); o.sx = sx; }
  const want = Math.min(6, 2 + S.wk); while (VS.men.length < want) { const i = VS.men.length, m = i ? new Miner(i % 2 ? 'm' : 'f', palLook(i + 2)) : new Miner(S.sex || 'm', own('imparatorkiyafeti') ? LOOKS.imp : LOOKS[S.sex || 'm']); mover(m.root, 1.1, 1.1); VS.men.push({ m, a: i * 1.7, w: 0, sx }); }
}
const FOC = { depo: 'depo', ev: 'ev', isci: 'yatak', sirket: 'merkez', magaza: 'genis', alt: 'genis', ticaret: 'genis' }; let MP = null, vBack = null, vUse = 0;
function openVil(tab = 'depo') { vBack = mode === 'play' && !dead && arriveT < 0 ? 'play' : null; vUse = S.use; $('vGo').textContent = vBack ? 'Kazmaya dön' : S.st || S.earned ? 'Madene dön' : 'Geri dön'; mode = 'vil'; held = false; arrive(); hintT = 0; VC.z = 1; $('vil').classList.remove('min'); $('vMin').textContent = 'Köyü tam gör'; if (!VS) makeVil(); vilBuild(); show('vil'); vTab = tab; vilUi(true); vilFocus(tab); VC.f.copy(VC.tf); VC.d = VC.td; VC.a = VC.ta; if (rankUp != null) rankShow(); }
function vilFocus(t) { if (FOC[t] === 'genis') { VC.tf.set(0, 0, 0); VC.ta = .42; VC.td = 74; VC.lo = 1; return; } VC.lo = 0; const [x, z, r] = VP[FOC[t] || t] || [0, 0, 0], k = t === 'sirket' ? .5 : 1; VC.tf.set(x * k, t === 'ev' ? 1 + S.home * .6 : 1.4, z * k); VC.ta = (t === 'sirket' ? .1 : r) ; VC.td = t === 'sirket' ? 56 : t === 'ev' ? 30 + S.home * 5 : 38; }
function drawVil(dt) {
  VC.a += Math.atan2(Math.sin(VC.ta - VC.a), Math.cos(VC.ta - VC.a)) * k1(4, dt); VC.f.lerp(VC.tf, k1(4, dt)); VC.d += (VC.td - VC.d) * k1(4, dt); if (vTab === 'ticaret') { drawMap(dt); return; } VC.k = (VC.k ?? .42) + ((VC.lo ? .66 : .48) - (VC.k ?? .42)) * k1(4, dt); const w = innerWidth > innerHeight, h = VC.d * VC.k * (VC.z || 1), D = VC.d * (w ? .8 : 1) * (VC.z || 1); cam.position.set(VC.f.x + Math.sin(VC.a) * D, VC.f.y + h, VC.f.z + Math.cos(VC.a) * D); cam.position.y = Math.max(cam.position.y, vh(cam.position.x, cam.position.z) + 1); const mn = $('vil').classList.contains('min'), u = VC.d * (VC.u = (VC.u ?? .3) + ((mn ? .03 : .33) - (VC.u ?? .3)) * k1(6, dt)); cam.lookAt(VC.f.x + (w ? Math.cos(VC.a) * VC.d * .22 : 0), VC.f.y - (w ? 0 : u), VC.f.z - (w ? Math.sin(VC.a) * VC.d * .22 : 0)); if (Math.abs(cam.fov - 50) > .1) { cam.fov = 50; cam.updateProjectionMatrix(); }
  for (const k in VS.b) { const m = VS.b[k].m; if (m.scale.y < 1) m.scale.y = Math.min(1, m.scale.y + dt * 1.6); }
  const tr0 = S.trip.filter(q => !CITY[q.c].ray).length; VS.train.position.set(trainX(T), .02, RAILZ); VS.wheel.rotation.x = T * 1.1; VS.rot.forEach((r, i) => r.rotation.z = T * (1.5 + i * .2)); smokeTick(dt);
  VS.tw.forEach((t, i) => { t.visible = i < S.tr; if (!t.visible) return; if (i < tr0) { const q = ((T * .06 + i * .37) % 1 + 1) % 1, out = q < .5, x = 9 + (out ? q * 2 : 2 - q * 2) * 52; t.position.set(x, vh(x, ROADZ) + bridgeY(x), ROADZ + (out ? .55 : -.55)); t.rotation.set(0, out ? Math.PI / 2 : -Math.PI / 2, 0); for (const q of t.wh) q.rotation.x = T * 9; return; } const a = T * (.28 + .05 * S.inf[0]) + i * 1.257; t.position.set(Math.sin(a) * roadR, 0, Math.cos(a) * roadR); t.rotation.y = a + Math.PI / 2; for (const q of t.wh) q.rotation.x = T * 6; });
  VS.men.forEach((q, i) => { const go = Math.sin(T * .3 + i * 2) > -.4 && i; q.a -= go ? dt * .23 : 0; const r = i ? 5.9 + i * .1 : 4; q.m.root.position.set(Math.sin(q.a) * r, .02, Math.cos(q.a) * r); q.m.root.rotation.y = i ? q.a - Math.PI / 2 : q.a; q.m.pose({ dt, sp: go ? 1.4 : 0 }); }); for (let i = 0; i < 4; i++) U.uSh.value[i].set(0, -999, 0, 1);
  U.uSun.value = VSUN; if ((VS.dirtySh || Shadow.own !== 1) && !Object.values(VS.b).some(q => q.m.scale.y < 1)) { VS.dirtySh = false; Shadow.run(R, VS.sc, [VS.sky, VS.stream, ...VS.mv, ...VS.smk, ...VS.rot, VS.gnd], VSUN); } U.uSMk.value = Shadow.own === 1 ? 1 : 0; U.uSDk.value = 0; if (!shLow && U.uSMk.value && VC.d * (VC.z || 1) < 60) { for (const g of VS.mv) Shadow.add(g); Shadow.man(R, VC.f, VSUN, 1, 12); }
  vilPins(); dayLight(330); Bloom.run(R, VS.sc, cam, [...VS.smk, VS.grs]); R.setClearColor(U.uFog.value); R.clear(); R.render(VS.sc, cam); Bloom.add(R); U.uSMk.value = U.uSDk.value = 0; U.uSun.value = SUN;
}
// binaların adı: uzaktan bakınca neyin ne olduğu anlaşılsın
const VN = { ev: () => 'Evin', depo: () => 'Depo', yatak: () => S.wk ? 'İşçi evleri' : 'İşçi evi arsası', merkez: () => S.hq ? 'Şirket' : 'Şirket arsası', garaj: () => S.tr ? 'Garaj' : 'Garaj arsası', l0: 0, l1: 0, l2: 0, l3: 0 };
function vilPins() {
  const box = $('pins'), L = Object.keys(VN), on = VC.d * (VC.z || 1) > 44; if (!on) { if (box.childElementCount) box.textContent = ''; return; } cam.updateMatrixWorld(); if (box.dataset.k !== 'v' || box.childElementCount !== L.length) { box.dataset.k = 'v'; box.innerHTML = L.map(() => '<span></span>').join(''); }
  L.forEach((k, i) => { const e = box.children[i], j = +k[1], tx = VN[k] ? VN[k]() : S.ln[j] ? LN[j].n : 'Boş arsa', b = VS.b[k], h = b ? (b.h ??= (b.m.geometry.boundingBox || (b.m.geometry.computeBoundingBox(), b.m.geometry.boundingBox)).max.y) : 3, v = new V3(VP[k][0], h + .8, VP[k][1]).project(cam); if (e.textContent !== tx) e.textContent = tx; e.className = 'v' + (/arsa/.test(tx) ? ' dim' : ''); e.style.transform = `translate(-50%,-100%) translate(${((v.x + 1) / 2 * innerWidth).toFixed(1)}px,${((1 - v.y) / 2 * innerHeight).toFixed(1)}px)`; });
}
function dayLight(far) {
  U.uT.value = T; U.uCam.value.copy(cam.position); U.uLC.value.set(0, 0, 0); U.uHead.value = 0; U.uCut.value = 0; U.uAmb.value.set(.03, .03, .035); CHU.uSkyA.value = 1; CHU.uLC.value.set(0, 0, 0); CHU.uFill.value.set(.1, .1, .1); U.uFog.value.set(.62, .7, .78); U.uFar.value = far; R.setClearColor(U.uFog.value); flash = 0; $('flash').style.opacity = 0;
}
// bölge haritası: şehirler ya da maden bölgeleri, etiketler HTML
function drawMap(dt, reg) {
  MP ||= makeMap(); const w = innerWidth > innerHeight, D = w ? 27 : Math.max(42, 23.5 * innerHeight / innerWidth), a = Math.sin(T * .12) * .05; cam.position.set(Math.sin(a) * D * .66 - .8, D * .75, -3.2 + Math.cos(a) * D * .66); cam.lookAt(-.8, 0, -3.2); cam.fov = 50; cam.setViewOffset(innerWidth, innerHeight, w ? innerWidth * .2 : 0, w ? 0 : innerHeight * .25, innerWidth, innerHeight); cam.updateMatrixWorld();
  U.uSun.value = VSUN; U.uSMk.value = U.uSDk.value = 0; dayLight(190); const now = Date.now(); MP.rt.forEach((r, i) => { const s = !reg && S.deal[i]; r.on.visible = !!s; r.off.visible = !s && !reg; }); MP.go.forEach((g, i) => { const q = !reg && S.trip[i]; g.visible = !!q; if (!q) return; const u = clamp((now - q.s) / q.d / 1000, 0, 1) * 59.9, k = Math.floor(u), p = MP.rt[q.c].pts; g.position.lerpVectors(p[k], p[k + 1], u - k); g.position.y += .02 + Math.abs(Math.sin(T * 9)) * .02; const v = p[Math.min(60, k + 2)]; g.rotation.y = Math.atan2(-(v.z - p[k].z), v.x - p[k].x); });
  Bloom.run(R, MP.sc, cam, []); R.setClearColor(U.uFog.value); R.clear(); R.render(MP.sc, cam); Bloom.add(R); U.uSun.value = SUN;
  const box = $(reg ? 'rPins' : 'pins'), L = reg ? REGIONS : [{ n: 'Köyün', x: 0, z: 2, me: 1 }, ...CITY]; if (box.dataset.k !== 'm' || box.childElementCount !== L.length) box.dataset.k = 'm', box.innerHTML = L.map(q => `<span>${q.n}</span>`).join(''); L.forEach((q, i) => { const e = box.children[i], v = new V3(q.x, Math.max(0, mapH(q.x, q.z)) + (reg ? .5 : 1.75), q.z).project(cam); e.style.transform = `translate(-50%,-100%) translate(${clamp((v.x + 1) / 2 * innerWidth, 56, innerWidth - 56).toFixed(1)}px,${((1 - v.y) / 2 * innerHeight).toFixed(1)}px)`; e.className = reg ? i === rSel ? 'on' : '' : q.me ? 'me' : S.deal[i - 1] ? 'on' : ''; }); cam.clearViewOffset();
}
function smokeTick(dt) {
  const src = []; LN.forEach((l, i) => { if (S.ln[i]) { const [x, z] = VP['l' + i]; src.push([x + .6, 4 + (i === 2 ? 3 : i === 3 ? 1.4 : 0), z]); } }); if (S.home > 1) src.push([VP.ev[0] + 1, 4.4 + S.home, VP.ev[1]]); if (VS.train.visible) src.push([VS.train.position.x + 3.4, 2.6, RAILZ]);
  VS.smk.forEach((s, i) => { const k = src[i % Math.max(1, src.length)]; s.visible = !!k && i < src.length * 4; if (!s.visible) return; s.u = (s.u ?? i * .23) + dt * .22; if (s.u > 1 || !s.o) { s.u %= 1; s.o = k.slice(); } s.position.set(s.o[0] + s.u * 1.6, s.o[1] + s.u * 3.4, s.o[2] + s.u * .4); s.scale.setScalar(.5 + s.u * 2.4); s.material.opacity = Math.sin(s.u * 3.14) * .75; });
}
/* köy paneli */
const capT = s => s[0].toLocaleUpperCase('tr') + s.slice(1); let vTab = 'depo', vHtml = ''; const btn = (id, t, c, dis, cls = '') => `<button class="cost ${cls}" data-b="${id}" ${dis ? 'disabled' : ''}>${c != null ? '<i></i>' + fmt(c) : t}</button>`, row = (n, s, b) => `<div class="vr"><div><strong>${n}</strong><small>${s}</small></div>${b || ''}</div>`;
function vilUi(force) {
  $('vRank').textContent = RK[S.rank].n; $('vCoin').textContent = fmt(S.coins); document.querySelectorAll('#vTabs [data-t]').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === vTab)); let h = '';
  if (vTab === 'depo') h = EQ.map((e, i) => { const have = i <= S.eq, nx = i === S.eq + 1; return row(e.n, have || nx ? e.t : 'Önce bir öncekini al', have ? (S.use === i ? '<em>Elinde</em>' : btn('use' + i, 'Kullan', null, false, 'alt')) : btn('eq' + i, '', e.c, !nx || S.coins < e.c)); }).join('');
  else if (vTab === 'ev') { h = row(HN[S.home], `Fenerin +${5 * (S.home - 1)} sn yanar, ${wkMax()} işçi barınır`, '<em>Evin</em>') + (S.home < 5 ? row(HN[S.home + 1], `Fenerin +${5 * S.home} sn yanar, ${2 * S.home + 2} işçi barınır`, btn('ev', '', HC[S.home + 1], S.coins < HC[S.home + 1])) : ''); if (S.rank < 5) { const r = RK[S.rank + 1]; h += `<div class="rq"><strong>${r.n} olmak için</strong>${r.r.map(q => `<span class="${q[1]() ? 'ok' : ''}">${q[0]}</span>`).join('')}</div>`; } else h += '<div class="rq"><strong>Maden İmparatoru</strong><span class="ok">Bütün unvanları kazandın</span></div>'; }
  else if (vTab === 'isci') h = row(`İşçiler: ${S.wk} / ${wkMax()}`, S.wk < wkMax() ? 'Her işçi, sen yokken bile maden çıkarır' : S.home < 5 ? 'Yer kalmadı, önce evini büyüt' : 'Kadro tam', btn('wk', '', wkC(), S.wk >= wkMax() || S.coins < wkC())) + LN.map((l, i) => row(capT(l.o) + ': ' + Math.floor(S.raw[i]), `Depo sınırı ${rawCap()}, ham satış ${num(LN[i].v * .3 * worth(S.st))} altın`, btn('hs' + i, 'Ham sat', null, S.raw[i] < 1, 'alt'))).join('');
  else if (vTab === 'sirket') { if (!S.hq) h = row('Maden şirketini kur', 'Madenini ham satma, işleyip külçe ve takı olarak sat', btn('hq', '', HQC, S.coins < HQC)) + LN.map(l => row(l.n, `${capT(l.o)} işler, ${l.p} üretir`, '<em>Şirket gerekli</em>')).join(''); else { const v = S.prod.reduce((a, q, i) => a + Math.floor(q) * price(i), 0); h = row('Depodaki ürünler', S.prod.some(q => q >= 1) ? LN.map((l, i) => S.prod[i] >= 1 ? `${Math.floor(S.prod[i])} ${l.p}` : '').filter(Boolean).join(', ') : 'Şimdilik boş', btn('sat', v >= 1 ? 'Sat +' + fmt(v) : 'Sat', null, v < 1, 'alt')) + LN.map((l, i) => row(l.n + (S.ln[i] ? ' ' + S.ln[i] : ''), S.ln[i] ? `Dakikada ${lnR(i)} ${l.o} işler. Fiyat ${num(price(i))} ${mkt(i) > 1.1 ? '▲' : mkt(i) < .95 ? '▼' : ''}` : `${capT(l.o)} işler, ${l.p} üretir`, S.ln[i] >= 5 ? '<em>En üst</em>' : btn('ln' + i, '', lnC(i), S.coins < lnC(i)))).join('') + row(`Kamyonlar: ${S.tr} / 5`, S.tr ? `Dakikada ${S.tr * trR()} ürünü kendiliğinden satar` : 'Ürünleri senin yerine taşır ve satar', S.tr >= 5 ? '<em>Filo tam</em>' : btn('tr', '', trC(), S.coins < trC())); } }
  else if (vTab === 'alt') h = INF.map((q, i) => { const l = S.inf[i], mx = q.l.length - 1; return row(q.n + ': ' + q.l[l], l < mx ? `Sıradaki: ${q.l[l + 1]}. ${q.e}` : q.e.replace('açar', 'açık'), l < mx ? btn('if' + i, '', infC(i), S.coins < infC(i)) : '<em>En üst</em>'); }).join('');
  else if (vTab === 'ticaret') {
    const ask = o => `${o.n} ${oName(o)} istiyor (sende ${oHave(o)})`, busy = S.trip.length >= slots(), d = S.dord; h = tMsg ? `<p class="sm">${tMsg}</p>` : ''; if (d) h += row('Günün siparişi: Saray', d.ok ? 'Bugünkü sipariş tamam, yarın yenisi gelir' : `${ask(d)}. Ödül ${fmt(oPay(d))} altın`, d.ok ? '<em>Tamam</em>' : btn('sy0', 'Ver', null, oHave(d) < d.n, 'alt'));
    h += CITY.map((q, c) => { const l = dealL(c), t = S.trip.find(v => v.c === c), o = S.ord[c]; if (!l) { const no = S.st < q.st ? `Durak ${q.st}’e in` : q.ray && S.inf[3] < q.ray ? q.ray > 1 ? 'Hızlı hat gerekli' : 'Demiryolu gerekli' : ''; return row(q.n, q.d + (no ? '. ' + no : `. Anlaşınca fiyat %20 artar`), no ? '<em>Kapalı</em>' : btn('dl' + c, '', dealC(c), S.coins < dealC(c))); } const s = `Fiyat +%${DB[l] * 100}. `; return row(`${q.n} <span class="lv">Anlaşma ${l}</span>`, s + (t ? `Yolda, ${clock(Math.max(0, (t.s + t.d * 1000 - Date.now()) / 1000))} sonra varır` : o ? `${ask(o)}. ${fmt(oPay(o, CITY[c].k * .5 + .5))} altın, yol ${clock(tripD(c))}` : 'Yeni sipariş hazırlanıyor'), t ? '<em>Yolda</em>' : o ? btn('gd' + c, 'Gönder', null, oHave(o) < o.n || busy, 'alt') : ''); }).join('') + `<p class="nt">Yoldaki sevkiyat ${S.trip.length} / ${slots()}. Kamyon ve demiryolu aldıkça artar. Maden işçilerden, ürünler şirketten gelir.</p>`; }
  else if (vTab === 'magaza') h = storeHtml();
  if (force || h !== vHtml) { const a = document.activeElement?.dataset?.b; vHtml = h; $('vBody').innerHTML = h; if (a) document.querySelector(`#vBody [data-b="${a}"]`)?.focus({ preventScroll: true }); }
}
$('vTabs').addEventListener('click', e => { const t = e.target.closest('[data-t]')?.dataset.t; if (!t) return; audio(); vTab = t; vilUi(true); $('vBody').scrollTop = 0; vilFocus(t); });
$('vBody').addEventListener('click', e => {
  const b = e.target.closest('[data-b]'); if (!b || b.disabled) return; audio(); const k = b.dataset.b, i = +k.slice(2), pay = c => { if (S.coins < c) return false; S.coins -= c; tone(392, 0, .12, 'square', .08); tone(587, .08, .2, 'triangle', .3); tone(784, .18, .3, 'triangle', .25); return true; }, gain = g => { g = Math.round(g); S.coins += g; S.earned += g; [0, 4, 7].forEach((n, j) => tone(660 * 2 ** (n / 12), j * .07, .2, 'triangle', .22)); };
  if (k.startsWith('iap')) { buyReal(k.slice(3)); return; } if (k.startsWith('dne')) { tryRun(k.slice(3)); return; } if (k === 'giy') { tryOn(); return; } if (k === 'geri') { restore(); return; }
  if (k.startsWith('use')) { S.use = +k.slice(3); buildMe(); tone(330, 0, .1, 'square', .1); } else if (k.startsWith('eq')) { if (pay(EQ[i].c)) { S.eq = S.use = i; buildMe(); } } else if (k === 'ev') { if (pay(HC[S.home + 1])) { S.home++; vilFocus('ev'); } } else if (k === 'wk') { if (pay(wkC())) S.wk++; } else if (k.startsWith('hs')) { const q = Math.floor(S.raw[i]); S.raw[i] -= q; gain(q * LN[i].v * .3 * worth(S.st)); }
  else if (k === 'hq') { if (pay(HQC)) { S.hq = 1; vilFocus('merkez'); } } else if (k.startsWith('ln')) { const was = S.ln[i]; if (pay(lnC(i))) { S.ln[i]++; vilFocus('l' + i); } } else if (k === 'tr') { if (pay(trC())) { S.tr++; vilFocus('garaj'); } } else if (k === 'sat') { let g = 0; for (let j = 0; j < 4; j++) { const q = Math.floor(S.prod[j]); S.prod[j] -= q; g += q * price(j); } gain(g); }
  else if (k.startsWith('if')) { if (pay(infC(i))) { S.inf[i]++; vilFocus('alt'); if (i === 3) { VC.tf.set(-10, 2, -16); VC.td = 48; VC.ta = .2; } else if (i === 1) { VC.tf.set(...[[-5, 1, -10], [-18, 3, -7], [16, 1, 8]][S.inf[1] - 1]); VC.td = 40; VC.ta = [.2, .6, .5][S.inf[1] - 1]; } } }
  else if (k.startsWith('dl')) { if (pay(dealC(i))) { S.deal[i] = 1; arrive(); tMsg = `${CITY[i].n} ile ticaret anlaşması imzalandı.`; } }
  else if (k.startsWith('gd')) { const o = S.ord[i]; if (o && oHave(o) >= o.n && S.trip.length < slots()) { const p = oPay(o, CITY[i].k * .5 + .5); (o.raw ? S.raw : S.prod)[o.i] -= o.n; S.trip.push({ c: i, pay: p, s: Date.now(), d: tripD(i) }); S.ord[i] = null; tMsg = ''; tone(330, 0, .2, 'triangle', .2); tone(494, .12, .3, 'triangle', .2); } }
  else if (k === 'sy0') { const o = S.dord; if (!o.ok && oHave(o) >= o.n) { const p = oPay(o); (o.raw ? S.raw : S.prod)[o.i] -= o.n; o.ok = true; gain(p); tMsg = `Saray memnun kaldı: +${fmt(p)} altın.`; } }
  vilBuild(); vilUi(true); checkRank(); save(true);
});
$('vGo').onclick = () => { audio(); vilGain = 0; tMsg = ''; if (vBack) { if (S.use !== vUse) { spawn(S.cur); } play(); return; } oil = oilMax(); dynN = dynMax(); if (S.st && !vHome) stSheet(); else home(); };
$('hudVil').onclick = () => { if (mode !== 'play' || dead || arriveT >= 0) return; audio(); openVil('depo'); };
const vp = new Map(); let vpd = 0; canvas.addEventListener('pointerdown', e => { if (mode === 'vil') { vp.set(e.pointerId, [e.clientX, e.clientY]); vpd = 0; } });
canvas.addEventListener('pointermove', e => { const q = vp.get(e.pointerId); if (mode !== 'vil' || !q) return; if (vp.size === 1) VC.ta -= (e.clientX - q[0]) * .008; q[0] = e.clientX; q[1] = e.clientY; if (vp.size === 2) { const [a, b] = [...vp.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (vpd) VC.z = clamp((VC.z || 1) * vpd / d, .4, 1.5); vpd = d; } });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { vp.delete(e.pointerId); vpd = 0; }); canvas.addEventListener('wheel', e => { if (mode === 'vil') VC.z = clamp((VC.z || 1) * (1 + e.deltaY * .001), .4, 1.5); }, { passive: true });
$('vMin').onclick = () => { audio(); if (fit) { fit = false; vilBuild(); } const m = $('vil').classList.toggle('min'); $('vMin').textContent = m ? 'Menüyü aç' : 'Köyü tam gör'; if (vTab !== 'ticaret') { vilFocus(m ? 'alt' : vTab); if (m) { VC.td = 58; VC.tf.y = 2; } } };
const stSheet = () => { sheet(`Durak ${S.cur}`, `${S.cur * LEG} metredesin.`, 'Daha derine in'); };
let vHome = false; $('shVil').onclick = $('homeVil').onclick = e => { audio(); vHome = e.currentTarget.id === 'homeVil'; openVil(S.eq < 4 && S.coins >= EQ[S.eq + 1].c ? 'depo' : S.home < 5 && S.coins >= HC[S.home + 1] ? 'ev' : S.hq ? 'sirket' : 'depo'); };

/* ---- gerçek parayla mağaza: yalnız uygulamada, Apple tarafı window.Magaza ile gelir ---- */
const PX = 'com.dibedogru.oyun.', IAP = { altinkese: 'Altın kesesi', altinsandik: 'Altın sandığı', ciftkazanc: 'Çift kazanç', sonmezfener: 'Sönmez fener', yoldasdemir: 'Yoldaş Demir', imparatorkiyafeti: 'İmparator kıyafeti' }, IAD = { altinkese: () => fmt(bagG(1)) + ' altın', altinsandik: () => fmt(bagG(6)) + ' altın', ciftkazanc: () => 'Kazdığın madenden hep iki kat altın', sonmezfener: () => 'Fenerin iki kat uzun yanar', yoldasdemir: () => 'Usta madenci Demir hep yanında kazar', imparatorkiyafeti: () => 'Altın baret, mor ve altın iş kıyafeti' }, bagG = k => Math.round(700 * k * worth(S.st)); let goods = null, sMsg = '';
const M = window.Magaza, IAF = { altinkese: '0,99 $', altinsandik: '4,99 $', ciftkazanc: '4,99 $', sonmezfener: '1,99 $', yoldasdemir: '2,99 $', imparatorkiyafeti: '2,99 $' }; if (M) { M.dinle({ ver: ({ id, islem }) => { if (!S.isl.includes(islem)) { const k = id.replace(PX, ''), g = bagG(k === 'altinsandik' ? 6 : 1); if (k !== 'altinkese' && k !== 'altinsandik') return false; S.coins += g; S.earned += g; S.isl.push(islem); sMsg = `${fmt(g)} altın kesene eklendi. Teşekkürler!`; save(true); if (mode === 'vil') vilUi(true); } return true; }, sahip: l => { S.own = l.map(i => i.replace(PX, '')); save(true); buildMe(); rider = null; if (VS) { for (const q of VS.men) VS.sc.remove(q.m.root); VS.men = []; if (mode === 'vil') vilBuild(); } syncPals(); if (mode === 'vil') vilUi(true); } }); loadGoods(); }
async function loadGoods() { try { goods = await M.yukle(Object.keys(IAP).map(k => PX + k)); sMsg = ''; } catch { sMsg = 'Mağazaya bağlanılamadı. İnternetini kontrol edip sekmeyi yeniden aç.'; } if (mode === 'vil') vilUi(true); }
const ICO = {
  altinkese: '<path fill="#8a5a24" d="M12 11h12l6 11c2 6-2 10-12 10S4 28 6 22z"/><path fill="#6b4218" d="M11 8h14l-2 5H13z"/><circle cx="18" cy="22" r="6" fill="#ffcb2e"/><path d="M18 18v8M15 22h6" stroke="#b97708" stroke-width="2"/>',
  altinsandik: '<path fill="#8a5a24" d="M4 17h28v14H4z"/><path fill="#a86f30" d="M4 16c0-7 4-10 8-10h12c4 0 8 3 8 10z"/><path fill="#ffcb2e" d="M6 13h24v5H6zM15 17h6v7h-6z"/><path fill="#6b4218" d="M17 19h2v3h-2z"/>',
  ciftkazanc: '<circle cx="13" cy="20" r="10" fill="#e89a10"/><circle cx="22" cy="16" r="10" fill="#ffcb2e"/><text x="22" y="20.5" text-anchor="middle" font-family="Rubik,sans-serif" font-weight="800" font-size="12" fill="#2a0f24">x2</text>',
  sonmezfener: '<path fill="none" stroke="#ffcb2e" stroke-width="2" d="M12 9a6 6 0 0112 0"/><path fill="#a87c3a" d="M10 10h16v4H10zM9 28h18v4H9z"/><path fill="#fff0b8" d="M11 14h14v14H11z"/><path fill="#ff8a2a" d="M18 16c4 5 4 10 0 10s-4-5 0-10z"/>',
  yoldasdemir: '<circle cx="18" cy="19" r="8" fill="#d9a07a"/><path fill="#ffcb2e" d="M7 16c0-8 5-11 11-11s11 3 11 11z"/><path fill="#e89a10" d="M5 15h26v3H5z"/><path fill="#5a3420" d="M10 21c2 3 14 3 16 0 0 7-3 11-8 11s-8-4-8-11z"/><circle cx="18" cy="11" r="3" fill="#fff"/>',
  imparatorkiyafeti: '<path fill="#5a2a6a" d="M9 18l5-3h8l5 3 4 14H5z"/><path fill="#ffcb2e" d="M8 14L6 4l7 5 5-7 5 7 7-5-2 10zM16 15h4v17h-4z"/>' };
const ico = k => `<svg class="ic" viewBox="0 0 36 36" aria-hidden="true">${ICO[k]}</svg>`, priceOf = k => goods?.find(g => g.id === PX + k)?.fiyat || '', TRY = ['ciftkazanc', 'sonmezfener', 'yoldasdemir'];
// ürün rafı: ne kazandırdığı, kalıcı mı tek kullanımlık mı, deneme
const shelf = (right, ks) => [['Kalıcı güçler', 'Bir kez al, hep senin kalsın', ks.filter(k => !/^altin/.test(k))], ['Altın', 'Hemen kesene girer, derine indikçe büyür', ks.filter(k => /^altin/.test(k))]].map(([t, d, l]) => l.length ? `<div class="sh"><strong>${t}</strong><small>${d}</small></div>` + l.map(k => { const mine = own(k) && trial !== k, tr = !M || mine ? '' : k === 'imparatorkiyafeti' ? '<button class="try" data-b="giy">Üstünde gör</button>' : TRY.includes(k) && !S.trl.includes(k) ? `<button class="try" data-b="dne${k}">Bir iniş ücretsiz dene</button>` : trial === k ? '<small>Bu inişte deniyorsun</small>' : ''; return `<div class="pc">${ico(k)}<div><strong>${IAP[k]}</strong><small>${IAD[k]()}</small>${tr}</div>${right(k)}</div>`; }).join('') : '').join('');
let fit = false, offN = 0, offLast = '', offK = '';
function tryOn() { fit = true; vilBuild(); $('vil').classList.add('min'); $('vMin').textContent = 'Mağazaya dön'; VC.lo = 0; VC.tf.set(0, 1.1, 4); VC.ta = .35; VC.td = 4.6; tone(523, 0, .2, 'triangle', .25); tone(784, .1, .3, 'triangle', .25); }
function tryRun(k) { if (!M || S.trl.includes(k) || own(k)) return; S.trl.push(k); trial = k; save(true); syncPals(); oil = oilMax(); tone(523, 0, .2, 'triangle', .3); tone(784, .1, .3, 'triangle', .3); if (mode === 'vil') { sMsg = `${IAP[k]} bu inişte açık. Madene dönünce başlar.`; vilUi(true); } else { descend(); hint(`${IAP[k]} bu inişte açık`, 3); } }
/* durakta tek öneri: yalnız uygulamada, işe yarayacağı anda, iki ekranda bir; kapatılan ürün üç gün görünmez */
function offer(out) {
  const box = $('offer'), g = runK, end = trial; runK = 0; offK = ''; box.hidden = true; if (end) { trial = ''; syncPals(); } if (!M || !goods) return; const ok = k => priceOf(k) && !S.own.includes(k) && !(S.tkl[k] > Date.now()); let k = '', t = '';
  if (end) { k = end; t = end === 'ciftkazanc' ? `Denemen bitti. Bu inişteki ${fmt(g)} altının yarısı çift kazançtan geldi.` : end === 'sonmezfener' ? 'Denemen bitti. Fenerin bu inişte iki kat uzun yandı.' : 'Denemen bitti. Demir bu iniş boyunca yanında kazdı.'; if (S.own.includes(k)) return; }
  else {
    if (S.st < 2 || ++offN % 2) return; const e = EQ[S.eq + 1], need = e ? e.c - S.coins : 0, c = [];
    if (out) c.push(['sonmezfener', 'Fenerin hep iki kat uzun yansın, inişin yarıda kalmasın.']);
    if (e && need > 0 && need <= bagG(1) && S.coins > e.c * .4) c.push(['altinkese', `${e.n} için ${fmt(need)} altının eksik. Kesede ${fmt(bagG(1))} altın var.`]);
    if (g > 20) c.push(['ciftkazanc', `Bu inişte madenden ${fmt(g)} altın kazandın. Çift kazançla ${fmt(g * 2)} olurdu.`]);
    c.push(['yoldasdemir', 'Demir yanında kazar, bulduğu altın senin olur.']); if (S.st > 4) c.push(['imparatorkiyafeti', 'Altın baret, mor ve altın iş kıyafeti. Köyde üstünde görebilirsin.']);
    const q = c.filter(q => ok(q[0])), v = q.find(q => q[0] !== offLast) || q[0]; if (!v) return; [k, t] = v; offLast = k;
  }
  offK = k; const tr = TRY.includes(k) && !S.trl.includes(k); box.innerHTML = `${ico(k)}<div><strong>${IAP[k]}</strong><small>${t}</small></div><button class="ox" data-o="x" aria-label="Öneriyi kapat">✕</button><div class="ob">${tr ? '<button class="try" data-o="d">Bir iniş ücretsiz dene</button>' : ''}<button class="cost buy" data-o="al">${priceOf(k)}</button></div>`; box.hidden = false;
}
$('offer').addEventListener('click', async e => { const o = e.target.closest('[data-o]')?.dataset.o, k = offK; if (!o || !k) return; audio(); if (o === 'x') { S.tkl[k] = Date.now() + 2592e5; $('offer').hidden = true; save(); } else if (o === 'd') tryRun(k); else { const b = e.target.closest('button'); b.disabled = true; await buyReal(k); b.disabled = false; if (S.own.includes(k) || sOk) $('offer').innerHTML = `${ico(k)}<div><strong>${IAP[k]}</strong><small>${sMsg || 'Artık senin. Teşekkürler!'}</small></div>`; else if (sMsg) $('offer').querySelector('small').textContent = sMsg; if (mode === 'sheet') { upsHtml(); bag(bagText); } } });
let sOk = false;
const storeHtml = () => !M ? '<p class="sm">Satın alma, telefon uygulaması mağazada yayınlanınca açılacak. Buradan ödeme alınmaz.</p>' + shelf(k => `<em class="pr">${IAF[k]}</em>`, Object.keys(IAP)) : (sMsg ? `<p class="sm">${sMsg}</p>` : '') + (goods ? shelf(k => own(k) && trial !== k ? '<em>Sende</em>' : `<button class="cost buy" data-b="iap${k}" aria-label="${IAP[k]}, ${priceOf(k)}">${priceOf(k)}</button>`, goods.map(g => g.id.replace(PX, '')).filter(k => IAP[k])) : sMsg ? '' : '<p class="sm">Yükleniyor</p>') + '<button class="soft" data-b="geri">Satın alınanları geri yükle</button>';
async function buyReal(k) { sOk = false; sMsg = ''; try { const r = await M.satinAl(PX + k); if (r === 'tamam') { sOk = true; if (trial === k) trial = ''; if (!/^altin/.test(k)) sMsg = `${IAP[k]} artık senin. Teşekkürler!`; [0, 4, 7, 12, 16].forEach((n, i) => tone(523 * 2 ** (n / 12), i * .08, .45, 'triangle', .25)); } if (r === 'bekliyor') sMsg = 'Satın alma onay bekliyor. Onaylanınca kendiliğinden gelir.'; } catch { sMsg = 'Satın alma tamamlanamadı. Ücret alınmadıysa yeniden deneyebilirsin.'; } if (mode === 'vil') vilUi(true); }
async function restore() { try { await M.geriYukle(); sMsg = 'Satın alınanlar geri yüklendi.'; } catch { sMsg = 'Geri yüklenemedi. İnternetini kontrol edip yeniden dene.'; } vilUi(true); }


/* ---- açılış hikâyesi: oyunun içinden çekilmiş dört resim; hareketi CSS yapar, oyun arkada yüklenirken takılmaz ---- */
const ST = { i: -1, t: 0, w: 0, x: ['Bir zamanlar bu köyün altını bütün ülkeye yeterdi.', 'Bir gece derinden bir gümbürtü geldi. Maden çöktü, herkes köyü bırakıp gitti.', 'Ama aşağıda hâlâ yaşayanlar var. Birinin yeniden inmesini bekliyorlar.', 'Sana dedenden eski bir kazma ve bu çadır kaldı. Köyü ayağa kaldırmak senin elinde.'] };
function storySet(i) {
  ST.i = i; ST.t = 0; document.querySelectorAll('.stP').forEach((e, j) => e.classList.toggle('on', j === i)); $('stT').textContent = ST.x[i]; $('stT').style.animation = 'none'; void $('stT').offsetWidth; $('stT').style.animation = ''; $('stGo').hidden = i < 3; $('stGo').textContent = S.sex ? 'Ana ekrana dön' : 'Hikâyene başla'; $('stX').hidden = i === 3; [...$('stD').children].forEach((e, j) => e.className = j <= i ? 'on' : '');
  if (i === 0) [0, 7, 12, 16].forEach((n, j) => tone(196 * 2 ** (n / 12), j * .5, 2.4, 'triangle', .16)); if (i === 1) { thud(170, 2.4, 1.3); tone(62, 0, 2, 'sine', .6, 28); } if (i === 2) [0, 3, 10].forEach((n, j) => tone(147 * 2 ** (n / 12), j * .7, 2.6, 'sine', .22)); if (i === 3) [0, 4, 7, 12, 16].forEach((n, j) => tone(262 * 2 ** (n / 12), j * .28, 1.6, 'triangle', .18));
}
function story() { mode = 'story'; held = false; ST.w = 0; show('story'); storySet(0); }
function storyEnd() { ST.i = -1; document.querySelectorAll('.stP').forEach(e => e.classList.remove('on')); camCut = true; if (S.sex) home(); else who(); }
function storyTick(dt) { ST.t += dt; if (ST.i < 3 && ST.t > 7.5) storySet(ST.i + 1); }
$('story').addEventListener('click', e => { audio(); if (e.target.closest('#stX')) { storyEnd(); return; } if (e.target.closest('#stGo')) { tone(523, 0, .2, 'triangle', .3); storyEnd(); return; } if (ST.i < 3 && ST.t > .4) storySet(ST.i + 1); });
$('stB').onclick = () => { audio(); story(); };

/* ---- başlat ---- */
let last = performance.now(), slow = 0, fc = 0, acc = 0, eco = 0, sdt = 1 / 60; const FS = 1 / 120;
let errN = 0, slowT = 0; function frame(now) { requestAnimationFrame(frame); if (lost) { last = now; return; } try { tick1(now); errN = Math.max(0, errN - .02); } catch (e) { console.error(e); camCut = true; if (++errN > 40) { errN = -1e9; save(true); location.reload(); } } }
function tick1(now) {
  const raw = (now - last) / 1000, dt = clamp(raw, 0, .05); last = now; sdt += (dt - sdt) * .2; const use = Math.abs(dt - sdt) < .006 ? sdt : dt;
  eco += raw; if (eco > 1) { village(Math.min(eco, 3600)); eco = 0; }
  if (mode === 'story') { storyTick(dt); if (ST.w++ > 2) return; } if (mode === 'vil' || mode === 'reg') { slowT += dt; if (slowT < .029) return; const d = Math.min(slowT, .1); slowT = 0; T += d; mode === 'vil' ? drawVil(d) : drawMap(d, true); return; }
  if (mode === 'play') { acc += use; let n = 0; while (acc >= FS && n++ < 8) { acc -= FS; prev.x = P.x; prev.y = P.y; prev.z = P.z; step(FS); if (mode !== 'play') { acc = 0; prev.x = P.x; prev.y = P.y; prev.z = P.z; break; } } if (acc > FS) acc = 0; hud(dt); } else if (mode === 'ride') { stepRide(use); hud(dt); } else { T += dt; prev.x = P.x; prev.y = P.y; prev.z = P.z; if (mode === 'liftgo') liftRun(use); if (mode === 'vil') return; }
  if (job) pumpJob(2.5); else if (dirty.size) flush(3.5, P.x, P.y, P.z);
  senseT -= dt; if (senseT <= 0) { senseT = .15; senseUpdate(); cullFar(cam.position.x, cam.position.y, cam.position.z, U.uFar.value, P.x, P.y, P.z); }
  draw(use, mode === 'play' ? acc / FS : 1);
  // cihaz uzun süre yetişemezse çözünürlük bir kez düşer ve hatırlanır
  if ((mode === 'play' || mode === 'ride') && raw < .2) { fc++; if (raw > .024) slow++; if (fc >= 240) { if (slow > 140 && !shLow && dpr < 1.5) { shLow = 1; try { localStorage.setItem('dibe-golge', 1); } catch { } } else if (slow > 140 && dpr > .85) { dpr = Math.max(.8, dpr - .3); size(); try { localStorage.setItem('dibe-cozunurluk', dpr); } catch { } } fc = slow = 0; } }
}
{ const el = S.vt ? clamp((Date.now() - S.vt) / 1000, 0, 28800) : 0; if (el > 60) { village(el); if (vilGain >= 1) setTimeout(() => mode === 'home' && ($('homeP').textContent = `Sen yokken köyün ${fmt(vilGain)} altın kazandı.`), 0); } }
size(); spawn(S.cur); home(); if (!TEST && !S.sex && !S.st && !S.earned) story();
window.claude?.hot?.snapshot?.(() => { save(); return {}; });
if (TEST) window.OY = { sheetT: sheet, offer, tryRun, tryOn, storeHtml, setK(v) { runK = v; }, found, story, storySet, ST, startRide, stepRide, setRide(v, l) { rs = v; lean = leanT = l; }, get ride() { return ride; }, callWorm, get worm() { return worm; }, chasm, startFever, get fever() { return fever; }, S, gg, glints, cam, scene, parts, P, step, draw, spawn, play, home, station, sheet, region, liftOpen, liftGo, liftRun, face, drawMap, home, get VS() { return VS; }, VC, setReg(i) { S.reg = REG = i; }, openCol, thumb, pause, cost, UPS, oilMax, senseR, targets, ray, throwDyn, senseUpdate, hud, size, hint, showRelic, R, talk, who, openVil, village, drawVil, get rig() { return rig; }, get me() { return me; }, get spots() { return spots; }, get pals() { return pals; }, EQ, HC, lnC, trC, wkC, QS, QF, buildMe, prev, power, checkRank, worth, get mode() { return mode; }, set mode(v) { mode = v; }, set held(v) { held = v; }, get oil() { return oil; }, set oil(v) { oil = v; }, get run() { return run; }, set tut(v) { tut = v; }, flush };
else requestAnimationFrame(frame);
})();
