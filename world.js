// Dünya: hücre verisi, üretim, ağ örme ve modeller.
'use strict';
const LO = -20, W = 60, HI = LO + W, CS = 10, CN = W / CS, CQ = CN * CN; // yeraltı 60x60 m, yüzeydeki açıklık 0..N
const N = 20, LEG = 25, SOLID = 19, SLAB = 5;

const BIOMES = [
  { n: 'Kızıl Toprak', a: 0xc96a45, b: 0x8f3f3c, fog: 0x35121a, glow: 0xffa85c, small: ['root', 'pebble', 'shroom'], big: ['root', 'pebble'] },
  { n: 'Kemik Vadisi', a: 0xf0d6a8, b: 0xb98468, fog: 0x3a211c, glow: 0xff9466, small: ['bone', 'pebble'], big: ['ribs'] },
  { n: 'Ametist Mağaraları', a: 0x8560e0, b: 0x4c2fa3, fog: 0x160b38, glow: 0x66e6ff, small: ['crystal'], big: ['crystal'] },
  { n: 'Mantar Ormanı', a: 0x23958c, b: 0x155560, fog: 0x05272f, glow: 0xff6fae, small: ['shroom', 'shroom', 'pebble'], big: ['shroom'] },
  { n: 'Ateş Ocağı', a: 0x6b4450, b: 0x3a242f, fog: 0x330806, glow: 0xff6a26, small: ['vent', 'pebble'], big: ['vent'] },
];
// maden bölgeleri: x, z haritadaki yeri; off ilk diyar; o bol çıkan maden; h kaya sertliği
const REGIONS = [
  { n: 'Yeşilvadi', off: 0, x: 1.2, z: 5.2, o: 3, p: .1, h: 1, tint: [1, 1, 1, 0], d: 'Yumuşak toprak, fenerin 10 sn uzun yanar. Başlamak için rahat.' },
  { n: 'Buzul Dağı', off: 2, x: -1.6, z: -5.2, o: 4, p: .34, h: 1.12, tint: [4.2, 4.5, 5, .9], d: 'Gümüş bol, yeraltı gölleri çok. Kaya biraz sert.' },
  { n: 'Kızılkaya', off: 4, x: -7.6, z: -2.4, o: 5, p: .28, h: 1.22, tint: [2.6, 1.25, .62, .85], d: 'Altın bol ama grizu iki kat. Dikkatli kaz.' },
  { n: 'Gölge Ormanı', off: 3, x: 5.2, z: -1.6, o: 6, p: .13, h: 1.3, tint: [.5, .75, .7, .6], d: 'Yakut bol, dev solucan sık gelir. Cesurlar için.' },
]; let REG = 0;
const biomeOf = k => BIOMES[(Math.floor(k / 2) + REGIONS[REG].off) % 5];
const biomeName = k => biomeOf(k).n + (k >= 10 ? ' ' + (Math.floor(k / 10) + 1) : '');
// 1 kaya, 2 sınır, 3-6 maden, 7 yağ, 8 grizu, 9 kalıntı, 10 sert kaya, 11 zümrüt, 12 elmas (değerli taşlar işlenmez, hemen altına döner)
const ORE = {
  3: { n: 'Bakır', v: 3, c: 0xff8a45 }, 4: { n: 'Gümüş', v: 6, c: 0xdcebff }, 5: { n: 'Altın', v: 12, c: 0xffd53d }, 6: { n: 'Yakut', v: 28, c: 0xff3f86 },
  7: { n: 'Fener yağı', v: 0, c: 0x4fd8ff }, 8: { n: 'Grizu', v: 0, c: 0xff3a2a }, 9: { n: 'Kalıntı', v: 0, c: 0x7dfbe0 },
  11: { n: 'Zümrüt', v: 60, c: 0x25e07c }, 12: { n: 'Elmas', v: 140, c: 0xb9f2ff },
};

const stem = (r, h) => G.lathe([[r * 1.5, 0], [r * 1.1, h * .15], [r * .85, h * .5], [r, h]], 10);
const cap = r => G.lathe([[r * .12, -r * .04], [r * .7, -r * .12], [r * .98, -r * .1], [r, 0], [r * .9, r * .28], [r * .62, r * .52], [r * .3, r * .64], [0, r * .68]], 18);
const TPL = {
  shroom: tpl([[stem(.055, .4), 0xcdb89c, .01, [0, 0, 0]], [cap(.25), 0xa8304c, .035, [0, .4, 0], [.08, 0, .1]], [stem(.035, .22), 0xcdb89c, .01, [.22, 0, .08]], [cap(.13), 0xb86a34, .035, [.22, .22, .08], [0, 0, -.15]], [stem(.02, .13), 0xcdb89c, .01, [-.16, 0, .14]], [cap(.075), 0xa8304c, .035, [-.16, .13, .14]]]),
  crystal: tpl([[.13, .85, 0, 0, 0, .08], [.09, .6, .15, .06, .2, -.45], [.08, .52, -.13, .1, .4, .5], [.06, .4, .05, .16, .7, -.15], [.055, .36, -.06, -.13, -.6, .2]].map(([r, h, x, z, a, b], i) => [G.cry(r, h), [0x3fb4dc, 0x7a58d8, 0x58c8ea, 0x4a7ee0, 0x9468e0][i], .1, [x, -.04, z], [a, i, b], 1, 4])),
  pebble: tpl([[G.stone(.19, 1), 0x9c8f88, 0, [0, .07, 0], [0, 0, 0], [1, .7, 1], 0], [G.stone(.11, 2), 0xa89a8e, 0, [.25, .04, .1], [0, 0, 0], 1, 0], [G.stone(.06, 3), 0x8d827c, 0, [.1, .03, .24], [0, 0, 0], 1, 0]]),
  bone: tpl([[G.lathe([[0, -.3], [.07, -.29], [.075, -.24], [.04, -.18], [.032, 0], [.04, .18], [.08, .24], [.07, .3], [0, .31]], 12), 0xe8dcc0, 0, [0, .07, 0], [0, .4, 1.45]]]),
  root: tpl([[G.lathe([[.08, 0], [.05, .2], [.035, .45], [.005, .75]], 9), 0x9a6a42, 0, [0, -.03, 0], [.2, 0, .3], 1, 1], [G.lathe([[.05, 0], [.03, .2], [.004, .5]], 8), 0x8a5c38, 0, [.1, -.02, .05], [.1, 0, -.5], 1, 1], [G.lathe([[.04, 0], [.02, .16], [.003, .36]], 8), 0x8a5c38, 0, [-.06, 0, -.08], [-.6, 0, .2], 1, 1]]),
  vent: tpl([[G.lathe([[.34, -.03], [.26, .1], [.17, .26], [.13, .33], [.1, .29], [.08, .2]], 16), 0x57444a, 0, [0, 0, 0], [0, 0, 0], 1, 0], [G.cyl(.105, .105, .02, 14), 0xff6a1a, 1.5, [0, .25, 0]], [G.stone(.09, 4), 0x4a3a40, 0, [.3, .02, .1], [0, 0, 0], 1, 0]]),
  ribs: tpl([0, 1, 2, 3, 4].map(i => [G.tor(.34 - Math.abs(i - 1.5) * .035, .02, 8, 18, Math.PI * .94), 0xe8dcc0, 0, [0, 0, i * .15 - .28], [.12, 0, .1]]).concat([[G.cyl(.032, .018, .82, 10), 0xe0d2b2, 0, [0, .34, .02], [1.57, 0, 0]]])),
  gold: tpl([[G.stone(.16, 5), 0xe8a428, .03, [0, 0, 0], [0, 0, 0], 1, 2], [G.stone(.09, 6), 0xf0b840, .03, [.13, .05, .02], [0, 0, 0], 1, 2]]),
};

const RELICS = [
  { n: 'Taş Sarmal', f: () => Array.from({ length: 22 }, (_, i) => { const a = i * .52, r = .5 * Math.exp(-i * .085); return [G.ico(.19 * Math.exp(-i * .075), 1), i % 2 ? 0xffb27a : 0xe07d5a, .1, [Math.cos(a) * r, Math.sin(a) * r, 0]]; }) },
  { n: 'Kapısız Anahtar', f: () => [[G.tor(.2, .06, 6, 16), 0xffce3a, .15, [0, .36, 0]], [G.cyl(.05, .05, .75, 7), 0xffce3a, .15, [0, -.18, 0]], [G.box(.24, .08, .08), 0xffb020, .15, [.12, -.5, 0]], [G.box(.18, .08, .08), 0xffb020, .15, [.1, -.34, 0]], [G.oct(.08), 0xff4a6b, .7, [0, .36, 0]]] },
  { n: 'Dev Dişi', f: () => [[G.cone(.24, .95, 8), 0xfff3da, .08, [0, .02, 0], [Math.PI, 0, .15]], [G.cyl(.27, .24, .16, 8), 0xc98f62, 0, [-.07, .5, 0], [0, 0, .15]], [G.ico(.1), 0xb57a52, 0, [-.2, .6, 0]], [G.ico(.1), 0xb57a52, 0, [.05, .64, 0]]] },
  { n: 'Şarkılı Testi', f: () => [[G.lathe([[0, -.55], [.16, -.55], [.18, -.48], [.36, -.05], [.3, .22], [.12, .36], [.11, .48], [.19, .56]], 12), 0xe2683f, .05], [G.tor(.13, .03, 5, 10, 3.6), 0x8c3230, 0, [.24, .34, 0], [0, 0, -1.7]], [G.tor(.13, .03, 5, 10, 3.6), 0x8c3230, 0, [-.24, .34, 0], [0, 0, 1.3]], [G.tor(.355, .025, 5, 14), 0xffe0a0, .1, [0, -.05, 0], [1.57, 0, 0]]] },
  { n: 'Gece Kristali', f: () => [[G.oct(.26), 0x74ecff, .6, [0, .08, 0], [0, 0, 0], [1, 2.1, 1]], [G.oct(.16), 0xb58cff, .55, [.27, -.18, 0], [0, 0, -.5], [1, 2, 1]], [G.oct(.15), 0xff8fd8, .55, [-.26, -.2, .05], [0, 0, .5], [1, 2, 1]], [G.ico(.3), 0x4a3478, 0, [0, -.5, 0], [0, 0, 0], [1.2, .4, 1]]] },
  { n: 'Güneş Madalyonu', f: () => [[G.cyl(.34, .34, .08, 18), 0xffc52e, .2, [0, 0, 0], [1.57, 0, 0]], [G.cyl(.16, .16, .13, 12), 0xff7a30, .5, [0, 0, 0], [1.57, 0, 0]], ...Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5; return [G.cone(.09, .24, 4), 0xffe06a, .25, [Math.cos(a) * .45, Math.sin(a) * .45, 0], [0, 0, a - 1.57]]; })] },
  { n: 'Işık Mantarı', f: () => [[G.cyl(.08, .15, .6, 8), 0xffe8d6, .15, [0, -.25, 0]], [G.sph(.45, 12, 6, 0, 7, 0, 1.6), 0xff4f9a, .5, [0, .02, 0]], ...[[.2, .36, .2], [-.24, .32, .16], [0, .46, 0], [.05, .3, -.32], [-.1, .2, .4]].map(q => [G.ico(.07), 0xfff0b8, .9, q])] },
  { n: 'Durmuş Saat', f: () => [[G.cyl(.42, .42, .14, 18), 0xd9a441, .1, [0, -.05, 0], [1.57, 0, 0]], [G.cyl(.35, .35, .16, 18), 0xfff6e0, .2, [0, -.05, 0], [1.57, 0, 0]], [G.box(.035, .26, .03), 0x2a0f24, 0, [0, .06, .1]], [G.box(.2, .035, .03), 0x2a0f24, 0, [.09, -.05, .1]], [G.box(.035, .26, .03), 0x2a0f24, 0, [0, .06, -.1]], [G.tor(.1, .03, 5, 10), 0xd9a441, .1, [0, .48, 0]]] },
  { n: 'Ejder Yumurtası', f: () => [[G.ico(.42, 1), 0xd8344a, .15, [0, .02, 0], [0, 0, 0], [1, 1.32, 1]], ...Array.from({ length: 12 }, (_, i) => { const a = i * 2.4, y = i / 12 * .8 - .4, r = .42 * Math.sqrt(1 - y * y * 2.6); return [G.oct(.07), 0xffb52e, .7, [Math.cos(a) * r, y * 1.2, Math.sin(a) * r]]; })] },
  { n: 'Dünyanın Kalbi', f: () => [[G.ico(.3, 1), 0xff6a2e, 1, [0, 0, 0]], [G.tor(.46, .03, 5, 22), 0xffe06a, .5, [0, 0, 0], [1.2, .3, 0]], [G.tor(.54, .025, 5, 22), 0x7dfbe0, .5, [0, 0, 0], [.4, 1, 0]], [G.oct(.07), 0xffffff, 1, [.46, 0, .1]]] },
];
const CHEST = () => [[G.box(.8, .4, .5), 0xb0552f, 0, [0, -.15, 0]], [G.cyl(.25, .25, .8, 10), 0xc96a3a, 0, [0, .07, 0], [0, 0, 1.57]], [G.box(.1, .5, .54), 0xffce3a, .2, [-.28, -.08, 0]], [G.box(.1, .5, .54), 0xffce3a, .2, [.28, -.08, 0]], [G.oct(.1), 0xffe88a, .8, [0, .05, .27]]];

// altın renkli parçalar metal, sekizyüzler kristal olur
const dress = l => l.map(q => { const c = q[1], g = q[0].type || ''; if (q[6] != null) return q; const m = /Octa/.test(g) ? 4 : [0xffce3a, 0xffb020, 0xffc52e, 0xffe06a, 0xd9a441].includes(c) ? 2 : c === 0xe2683f ? 3 : 5; return [q[0], q[1], (q[2] || 0) * (m === 2 ? .15 : .6), q[3] || [0, 0, 0], q[4] || [0, 0, 0], q[5] || 1, m]; });
RELICS.forEach(r => { const f = r.f; r.f = () => dress(f()); });
/* ---- hücreler ---- */
const legs = new Map(), dmg = new Map();
const scene = new THREE.Scene();
const keyOf = (x, y, z) => ((-y - 1) * W + z - LO) * W + x - LO;
function get(x, y, z) {
  if (x < LO || z < LO || x >= HI || z >= HI) return 2;
  if (y >= 0) return 0;
  const d = -y - 1, k = Math.floor(d / LEG), L = legs.get(k);
  return L ? L.t[((d - k * LEG) * W + z - LO) * W + x - LO] : 1;
}
const GATE = 16; // l = 16..18 kırılmaz taban; yalnız geçitlerden inilir
function* genLegG(k, seed, hasRelic) {
  const RG = REGIONS[REG], r = rngOf(k * 7919 + seed * 104729 + 17 + REG * 5077), t = new Uint8Array(W * W * LEG).fill(1), at = (x, l, z) => (l * W + z - LO) * W + x - LO, rx = (m = 1) => LO + m + r() * (W - 2 * m) | 0;
  const L = { k, t, decor: new Map(), lights: [], slabs: [], relic: null, gates: [], loot: [], props: [], galls: [] }, B = biomeOf(k), glow = hex(B.glow), base = -(k * LEG);
  const inn = (x, z) => x >= LO && z >= LO && x < HI && z < HI, bot = k ? GATE : SOLID, ok = (x, l, z) => inn(x, z) && l >= 0 && l < bot, fl = Math.floor;
  for (let i = 0; i < 170; i++) { const x = rx(), z = rx(), l = 2 + r() * (bot - 2) | 0; for (let q = 0; q < 5; q++) { const a = x + (r() * 2 | 0), b = l + (r() * 2 | 0), c = z + (r() * 2 | 0); if (ok(a, b, c)) t[at(a, b, c)] = 10; } }
  yield; // damarlar: merkezden uzaklaştıkça zenginleşir
  for (let i = 0; i < 235; i++) {
    let x = rx(0), z = rx(0), l = 1 + r() * (bot - 1) | 0; const far = Math.min(1, Math.hypot(x - 10, z - 10) / 28), q = r() + l / SOLID * .16 + far * .22 + Math.min(k, 10) * .012, o = r() < RG.p ? RG.o : q < .52 ? 3 : q < .82 ? 4 : q < 1.05 ? 5 : 6;
    for (let j = 0, n = o === 6 ? 2 : 3 + (r() * 3 | 0); j < n; j++) { if (ok(x, l, z)) t[at(x, l, z)] = o; const w = r() * 5 | 0, s = r() < .5 ? -1 : 1; if (w < 2) x += s; else if (w < 4) z += s; else l += s; }
  }
  for (let i = 0; i < 62; i++) t[at(rx(), 3 + r() * (bot - 4) | 0, rx())] = 7;
  if (k > 0) for (let i = 0; i < (REG === 2 ? 84 : 42); i++) t[at(rx(), 3 + r() * (bot - 5) | 0, rx())] = 8;
  if (k === 0) [[10, 1, 11], [10, 1, 10], [11, 2, 10], [9, 2, 11]].forEach(q => t[at(...q)] = 3);
  const blob = (cx, cl, cz, a, h, l0 = 2, l1 = bot - 2, flat) => { for (let l = Math.max(l0, fl(cl - h)); l <= Math.min(l1, cl + h); l++) for (let z = fl(cz - a - 1); z <= cz + a + 1; z++) for (let x = fl(cx - a - 1); x <= cx + a + 1; x++) if (inn(x, z) && ((x + .5 - cx) / a) ** 2 + ((z + .5 - cz) / a) ** 2 + ((l + .5 - cl) / h) ** 2 < 1 + (noise3(x * .45, l * .5, z * .45) - .5) * .7) t[at(x, l, z)] = 0; };
  const light = (x, l, z, g, R) => L.lights.push([x, base - l, z, ...glow.map(v => v * g + .08), R]);
  yield; for (let i = 0; i < 24; i++) { if (i % 6 === 5) yield; const cx = rx(4), cz = rx(4), cl = 5 + r() * (bot - 9), a = 1.8 + r() * 1.9; blob(cx, cl, cz, a, 1.3 + r() * .9); light(cx, cl, cz, .85, 7); }
  // yatay galeri: a noktasından b noktasına kıvrılarak gider, 3 geniş 3 yüksek
  const gallery = (ax, az, bx, bz, l, frames = true) => { const n = Math.ceil(Math.hypot(bx - ax, bz - az) / .5), nx = -(bz - az), nz = bx - ax, d = Math.hypot(nx, nz) || 1, ph = r() * 6, am = r() * 2.4 + .8, P = []; for (let i = 0; i <= n; i++) { const u = i / n, s = Math.sin(u * 3.14) * Math.sin(u * 5 + ph) * am, x = ax + (bx - ax) * u + nx / d * s, z = az + (bz - az) * u + nz / d * s; P.push([x, z]); for (let i2 = -1; i2 < 2; i2++) for (let j = -1; j < 2; j++) for (let h = 0; h < 3; h++) { const X = fl(x + i2 * .95), Z = fl(z + j * .95); if (inn(X, Z) && l - h >= 1 && !(h === 2 && Math.abs(i2) + Math.abs(j) > 1)) t[at(X, l - h, Z)] = 0; } const X = fl(x), Z = fl(z); for (let q = -1; q < 2; q++) for (let w = -1; w < 2; w++) if (inn(X + q, Z + w) && l + 1 < LEG && !t[at(X + q, l + 1, Z + w)]) t[at(X + q, l + 1, Z + w)] = 1; if (i % 12 === 6) L.lights.push([x, base - l + 1.2, z, .85, .52, .26, 6.5]); } L.galls.push({ P, l, frames }); return P; };
  const spot = (a, d) => { const x = clamp(10 + Math.cos(a) * d, LO + 5, HI - 5), z = clamp(10 + Math.sin(a) * d, LO + 5, HI - 5); return [x, z]; };
  const a0 = r() * 6.28, HL = SOLID;
  yield; // salon: merkezde yuvarlak, geçitlere koridorlarla bağlı
  for (let l = SOLID; l < LEG; l++) for (let z = -4; z < 24; z++) for (let x = -4; x < 24; x++) { const p = (x === 4 || x === 5 || x === 14 || x === 15) && (z === 4 || z === 5 || z === 14 || z === 15), d = Math.hypot(x + .5 - 10, z + .5 - 10) + (noise3(x * .3, l * .3, z * .3) - .5) * 3 + Math.max(0, SOLID + 2 - l) * 1.2; if (!p && d < 12) t[at(x, l, z)] = 0; }
  yield; if (k) { // kırılmaz taban ve geçitler
    for (let l = GATE; l < SOLID; l++) for (let i = 0; i < W * W; i++) t[l * W * W + i] = 2;
    for (let i = 0; i < 3; i++) { yield; const [gx, gz] = spot(a0 + i * 2.094 + (r() - .5) * .7, 13 + r() * 11 + Math.min(k, 8) * .4), X = fl(gx), Z = fl(gz); L.gates.push([X + .5, Z + .5]); for (let l = GATE - 3; l < SOLID; l++) for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) if (Math.abs(a) + Math.abs(b) < 4 && (l < GATE || Math.abs(a) < 2 && Math.abs(b) < 2)) t[at(X + a, l, Z + b)] = 0; light(X + .5, GATE - 2, Z + .5, 1.1, 8);
      const n = Math.ceil(Math.hypot(X - 10, Z - 10) * 2); for (let j = 0; j <= n; j++) { const u = j / n, x = lerp(X + .5, 10, u), z = lerp(Z + .5, 10, u); for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) for (let l = SOLID; l < LEG; l++) if (Math.hypot(a, b) < 2.6 && inn(fl(x + a), fl(z + b)) && (l > SOLID || Math.hypot(a, b) < 1.6)) { const X1 = fl(x + a), Z1 = fl(z + b); if (!((X1 === 4 || X1 === 5 || X1 === 14 || X1 === 15) && (Z1 === 4 || Z1 === 5 || Z1 === 14 || Z1 === 15))) t[at(X1, l, Z1)] = 0; } if (j % 14 === 7) light(x, LEG - 2.4, z, .75, 9); }
      gallery(10 + Math.cos(a0 + i * 2.094) * 3, 10 + Math.sin(a0 + i * 2.094) * 3, X + .5, Z + .5, GATE - 1); }
  }
  // üst galeriler ve sonlarındaki odalar
  const kinds = ['hazine', 'gol', 'maden', 'hazine'], nr = k ? 4 : 2; for (let i = 0; i < nr; i++) { yield; const [x, z] = spot(a0 + 1 + i * 6.28 / nr + (r() - .5) * .5, 17 + r() * 9), l = k ? [6, 9, 5, 10][i] : 8 + i * 6, kd = REG === 1 && i === 1 ? 'gol' : kinds[(i + k) % 4], big = kd === 'gol' ? 5.5 : 3.8; gallery(10 + Math.cos(a0 + 1 + i * 6.28 / nr) * 5, 10 + Math.sin(a0 + 1 + i * 6.28 / nr) * 5, x, z, l);
    blob(x, l - 1, z, big, kd === 'gol' ? 3.4 : 2.6, 1, l); for (let a = -6; a <= 6; a++) for (let b = -6; b <= 6; b++) if (Math.hypot(a, b) < big + .7 && inn(fl(x + a), fl(z + b)) && l + 1 < bot && !t[at(fl(x + a), l + 1, fl(z + b))]) t[at(fl(x + a), l + 1, fl(z + b))] = 1; light(x, l - 1, z, 1, 9); L.loot.push({ kd, x, y: base - l - 1, z, i });
    for (let q = 0; q < 14; q++) { const a = r() * 6.28, X = fl(x + Math.cos(a) * (big + .3)), Z = fl(z + Math.sin(a) * (big + .3)), y = l - (r() * 3 | 0); if (ok(X, y, Z) && t[at(X, y, Z)] === 1) t[at(X, y, Z)] = r() < .6 ? 5 : k > 2 ? 6 : 4; } }
  // değerli taşlar: yarısı iniş yolunun çevresinde
  for (let i = 0; i < (k > 1 ? 12 : 9); i++) { const near = i % 2, X = near ? 10 + (r() - .5) * 18 | 0 : rx(1), Z = near ? 10 + (r() - .5) * 18 | 0 : rx(1), l = 2 + r() * (bot - 3) | 0, o = k > 1 && i > 8 ? 12 : 11; if (ok(X, l, Z) && t[at(X, l, Z)] === 1) { t[at(X, l, Z)] = o; if (o === 11 && r() < .4 && ok(X + 1, l, Z) && t[at(X + 1, l, Z)] === 1) t[at(X + 1, l, Z)] = o; } }
  if (hasRelic) { let x, z, l, n = 0; do { x = 10 + (r() - .5) * 44 | 0; z = 10 + (r() - .5) * 44 | 0; l = 6 + r() * (bot - 8) | 0; } while (n++ < 80 && (Math.hypot(x - 10, z - 10) < 7 || Math.hypot(x - 10, z - 10) > 20 || t[at(x, l, z)] !== 1)); t[at(x, l, z)] = 9; L.relic = { x, y: base - l - 1, z }; }
  // yüzeyin altı: açıklığın dışı kırılmaz
  if (k === 0) for (let l = 0; l < 3; l++) for (let z = LO; z < HI; z++) for (let x = LO; x < HI; x++) if (x < 0 || z < 0 || x >= N || z >= N) t[at(x, l, z)] = 2;
  const fy = -(k + 1) * LEG;
  for (const [x, z] of [[2.5, 10], [17.5, 10], [10, 17.5], [10, 3]]) L.lights.push([x, fy + 2.4, z, ...glow.map(v => v * .52 + .13), 17]);
  for (let l = 1; l < LEG; l++, yield) for (let z = LO; z < HI; z++) for (let x = LO; x < HI; x++) if (!t[at(x, l, z)] && (l === LEG - 1 || t[at(x, l + 1, z)])) { const hall = l === LEG - 1; if (r() < (hall ? .2 : .2)) L.decor.set(at(x, l, z), [B.small[r() * B.small.length | 0], .8 + r() * .7]); }
  for (const q of L.galls) for (const [x, z] of q.P) L.decor.delete(at(fl(x), q.l, fl(z))); for (const q of L.loot) for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) L.decor.delete(at(fl(q.x + a), -q.y - 1 - k * LEG, fl(q.z + b))); for (const [x, z] of L.gates) for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) L.decor.delete(at(fl(x + a), LEG - 1, fl(z + b)));
  for (const [x, z, s] of [[2, 9, 6], [17, 11, 7], [2, 16, 4.5], [17, 3, 5], [12, 18, 5], [2, 2, 5]]) if (!t[at(x, LEG - 1, z)]) L.decor.set(at(x, LEG - 1, z), [B.big[(x + z) % B.big.length], s]);
  yield* buildProps(L); legs.set(k, L); return L;
}
/* galeri direkleri, raylar, geçit fenerleri, oda eşyaları: bölüm başına tek ağ */
let PRT; const makePRT = () => { const b = (w, h, d, c, at, rot, m = 1, em = 0) => [G.box(w, h, d), c, em, at, rot || [0, 0, 0], 1, m]; return {
  frame: tpl([b(.2, 2.5, .2, 0x7a5a40, [-1.25, 1.25, 0], [0, 0, -.04]), b(.2, 2.5, .2, 0x7a5a40, [1.25, 1.25, 0], [0, 0, .04]), b(2.8, .22, .24, 0x7a5a40, [0, 2.5, 0], [0, 0, .015]), b(.12, .8, .12, 0x6d4e36, [-.95, 2.2, 0], [0, 0, -.8]), b(.12, .8, .12, 0x6d4e36, [.95, 2.2, 0], [0, 0, .8])]),
  lamp: tpl([[G.lathe([[.05, 0], [.075, .03], [.07, .16], [.04, .2]], 14), 0xffb45a, 1.4, [0, 2.12, 0]], [G.cyl(.01, .01, .16, 6), 0x3a3438, 0, [0, 2.36, 0], [0, 0, 0], 1, 2]]),
  rail: tpl([b(1.1, .07, .16, 0x6d4e36, [0, .035, 0]), ...[-.36, .36].map(x => b(.05, .07, .62, 0x9a9490, [x, .1, 0], null, 2))]),
  gate: tpl([...[0, 1, 2, 3].flatMap(i => { const a = i * 1.57 + .785, x = Math.cos(a) * 2, z = Math.sin(a) * 2; return [b(.14, 2.1, .14, 0x8a6244, [x, 1.05, z]), [G.sph(.13, 14, 10), 0xffd070, 1.6, [x, 2.2, z]], [G.lathe([[.17, 0], [.12, .07], [.02, .12]], 12), 0x4a4650, 0, [x, 2.3, z], [0, 0, 0], 1, 2]]; }), ...[0, 1, 2, 3].map(i => b(2.9, .1, .1, 0xc23a26, [Math.cos(i * 1.57) * 1.42, .85, Math.sin(i * 1.57) * 1.42], [0, i * 1.57 + 1.57, 0], 7)).filter((_, i) => i % 2)]),
  crates: tpl([b(.7, .7, .7, 0x94683f, [-1.4, .35, .6], [0, .3, 0]), b(.55, .55, .55, 0x8a5f38, [-1.3, .97, .6], [0, .8, 0]), b(.6, .6, .6, 0x94683f, [-.7, .3, 1.2], [0, -.2, 0]), [G.lathe([[.28, 0], [.34, .25], [.34, .55], [.28, .8], [0, .8]], 16), 0x7d5638, 0, [1.5, 0, .8], [0, 0, 0], 1, 1], b(1.2, .5, .8, 0x6b5648, [1.2, .55, -1.1], [0, .5, 0], 2), ...[0, 1, 2, 3].map(i => [G.cyl(.16, .16, .08, 14), 0x4a4650, 0, [1.2 + (i % 2 ? .42 : -.42), .18, -1.1 + (i > 1 ? .4 : -.4)], [1.57, 0, .5], 1, 2]), ...[0, 1, 2, 3, 4, 5].map(i => [lowStone(.2, i), 0xd89a2c, .02, [1.2 + (i % 3 - 1) * .3, .88, -1.1 + (i > 2 ? .2 : -.2)], [0, i, 0], 1, 2])]),
  hoard: tpl(Array.from({ length: 46 }, (_, i) => { const a = i * 2.4, q = Math.sqrt(i / 46) * 1.5; return [lowStone(.17, i % 5), [0xe0a42c, 0xf0c040, 0xd8902a][i % 3], .03, [Math.cos(a) * q, .08 + (1.5 - q) * .32, Math.sin(a) * q], [i, i, 0], 1, 2]; })),
}; };
function* buildProps(L) {
  PRT ||= makePRT();
  const b = buf(), put = (T, x, y, z, s, a) => emit(b, T, x, y, z, s, a, glowAt(L, x, y + 1.3, z).map(v => v + .06)), base = -(L.k * LEG);
  for (const g of L.galls) { yield; const y = base - g.l - 1; for (let i = 1; i < g.P.length - 1; i++) { const [x, z] = g.P[i], a = Math.atan2(g.P[i + 1][0] - g.P[i - 1][0], g.P[i + 1][1] - g.P[i - 1][1]); if (g.frames && i % 9 === 4) { put(PRT.frame, x, y, z, 1, a); if (i % 18 === 4) put(PRT.lamp, x, y, z, 1, a); } if (i % 1 === 0) put(PRT.rail, x, y, z, 1, a); } }
  for (const [x, z] of L.gates) put(PRT.gate, x, base - GATE, z, 1, 0);
  for (const q of L.loot) if (q.kd === 'maden') put(PRT.crates, q.x, q.y, q.z, 1, q.i); else if (q.kd === 'hazine') put(PRT.hoard, q.x, q.y, q.z, 1, 0); else { for (let i = 0; i < 9; i++) { const a = i * .7 + 1; put(TPL.crystal, q.x + Math.cos(a) * 4.2, q.y - .05, q.z + Math.sin(a) * 4.2, 1 + (i % 3) * .5, i); } }
  yield; const m = new THREE.Mesh(toGeo(b), MAT); m.matrixAutoUpdate = false; scene.add(m); L.props.push(m);
  for (const q of L.loot) if (q.kd === 'gol') { const w = new THREE.Mesh(new THREE.CircleGeometry(4.3, 40).rotateX(-Math.PI / 2), WATER); w.position.set(q.x, q.y + .16, q.z); w.updateMatrix(); w.matrixAutoUpdate = false; w.noSh = 1; scene.add(w); L.props.push(w); }
}
// su: aK kıyıya yakınlık (0 orta, ±1 kenar; verilmezse 0). Gök ve kıyı yansır, sığ yerde dip görünür, kıyıda köpük
const WATER = new THREE.ShaderMaterial({ uniforms: { ...U, uDay: { value: 0 } }, transparent: true, vertexShader: 'attribute float aK;varying vec3 w;varying float k;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;k=aK;gl_Position=projectionMatrix*viewMatrix*p;}', fragmentShader: `precision highp float;varying vec3 w;varying float k;uniform float uT,uLR,uFar,uGlow,uDay;uniform vec3 uLamp,uLC,uAmb,uFog,uCam,uSun,uHP,uHD;uniform float uHead;uniform sampler2D tR,tG;${TONE}${SHF}
  void main(){if(uGlow>.5){gl_FragColor=vec4(0.,0.,0.,1.);return;}vec3 V=uCam-w;float vd=length(V);V/=vd;vec2 p=w.xz*vec2(.17,.1);vec4 a=texture2D(tR,p+vec2(0.,uT*.021)),b=texture2D(tR,p.yx*1.9-vec2(uT*.013,uT*.031));vec2 n=a.xy+b.xy-1.;float rp=mix(.3,.62,uDay)/(1.+vd*.012);vec3 N=normalize(vec3(n.x*rp,1.,n.y*rp));float nv=max(dot(N,V),0.),f=.03+.97*pow(1.-nv,4.5);
  vec3 L=uLamp-w;float d=length(L);L/=d;float at=3./(1.+d*d*.14)*smoothstep(uLR*1.3,uLR*.3,d);vec3 hl=w-uHP;float hd=length(hl);hl/=hd;float cn=uHead*smoothstep(.72,.97,dot(hl,uHD))*9./(1.+hd*hd*.075)*smoothstep(uLR*2.4,uLR*.7,hd);
  vec3 R=reflect(-V,N);float dp=1.-smoothstep(.3,.8,abs(k)+(a.w-.5)*.12),sh=uDay>.5?shadow(w):1.;
  vec3 body=mix(mix(vec3(.03,.045,.045),vec3(.012,.05,.055),dp)*(at+cn+.35),mix(vec3(.12,.12,.075),vec3(.016,.05,.05),dp)*(.7+1.2*sh)*(.75+.5*b.w),uDay);
  vec3 sky=mix(vec3(.2,.2,.12),mix(vec3(.8,.72,.64),vec3(.26,.4,.6),smoothstep(.08,.6,R.y)),smoothstep(-.02,.16,R.y+(a.z-.5)*.25));
  vec3 c=body*(1.-f)+mix(vec3(.05,.055,.06)*(at+cn+.5),sky,uDay)*f+(uLC*at*pow(max(dot(N,normalize(L+V)),0.),90.)+vec3(1.,.9,.75)*cn*pow(max(dot(N,normalize(V-hl)),0.),110.))*2.+uDay*sh*vec3(2.6,2.,1.4)*pow(max(dot(R,uSun),0.),120.);
  float fm=uDay*smoothstep(.62,.7,abs(k)+(b.z-.5)*.16)*smoothstep(.35,.6,a.w*.6+b.w*.5);c=mix(c,vec3(.75,.78,.76)*(.4+.6*sh),fm*.55);
  gl_FragColor=vec4(mix(tone(c),uFog,smoothstep(uFar*.12,uFar,vd)),clamp(mix(mix(.62,.9,dp),mix(.55,.93,dp),uDay)+f*.3+fm*.3,0.,1.));}` });

/* ---- ağ örme: yarım birimlik kafes, yuvarlatılmış köşeler, paylaşılan normaller ---- */
const occ = (x, y, z) => y >= 0 ? 0 : get(x, y, z) ? 1 : 0;
const FX = CS * 2 + 7, FY = SLAB * 2 + 7, FN = FX * FX * FY;
const vI = new Int32Array(FN), vP = new Float32Array(FN * 3), vN = new Float32Array(FN * 3), vC = new Float32Array(FN * 4), vS = new Int32Array(FN); let stamp = 0;
const wob = (x, y, z, s) => noise3(x * .9 + s, y * .9, z * .9) - .5;
function vert(id, fx, fy, fz) {
  if (vS[id] === stamp) return; vS[id] = stamp; vI[id] = -1; const x = fx / 2, y = fy / 2, z = fz / 2; let n = 0, gx = 0, gy = 0, gz = 0;
  for (let a = -1; a < 2; a += 2) for (let b = -1; b < 2; b += 2) for (let c = -1; c < 2; c += 2) if (occ(Math.floor(x + a * .3), Math.floor(y + b * .3), Math.floor(z + c * .3))) { n++; gx += a; gy += b; gz += c; }
  const l = Math.hypot(gx, gy, gz) || 1, k = (.5 - n / 8) * .62 / l, edge = fy === 0 && (fx === 0 || fz === 0 || fx === N * 2 || fz === N * 2), top = fy === 0, A = top ? (edge ? 0 : .05) : .2, B = top ? 0 : .07, i = id * 3;
  vP[i] = x + gx * k + (edge ? 0 : wob(x, y, z, 0) * A + (hash(fx, fy, fz) - .5) * B); vP[i + 1] = y + gy * k * (top && edge ? 0 : 1) + wob(x, y, z, 31) * A + (hash(fx + 9, fy, fz) - .5) * B; vP[i + 2] = z + gz * k + (edge ? 0 : wob(x, y, z, 67) * A + (hash(fx, fy, fz + 9) - .5) * B);
  vN[i] = vN[i + 1] = vN[i + 2] = 0; const j = id * 4; vC[j] = vC[j + 1] = vC[j + 2] = vC[j + 3] = 0;
}
const DIRS = [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]];
function glowAt(L, x, y, z) {
  let r = 0, g = 0, b = 0;
  if (L) for (const q of L.lights) { const dx = x - q[0], dy = y - q[1], dz = z - q[2], d = Math.sqrt(dx * dx + dy * dy + dz * dz); if (d < q[6]) { const a = (1 - d / q[6]) ** 1.5; r += q[3] * a; g += q[4] * a; b += q[5] * a; } }
  return [r, g, b];
}
const skyAt = y => Math.exp(Math.min(0, y) * .5);
// köşe karanlığı: yakın köşeler ve yüzeyin baktığı yarım kürede geniş örnekler
const near8 = (x, y, z) => { let n = 0; for (let a = -1; a < 2; a += 2) for (let b = -1; b < 2; b += 2) for (let c = -1; c < 2; c += 2) n += occ(Math.floor(x + a * .62), Math.floor(y + b * .62), Math.floor(z + c * .62)); return n / 8; };
const shade = (x, y, z, p, q, r) => { let n = 0; const u = Math.abs(q) < .7 ? 0 : 1, ax = u ? 1 : r, az = u ? 0 : -p, l = Math.hypot(ax, az) || 1, tx = ax / l, tz = az / l, bx = q * tz, by = r * tx - p * tz, bz = -q * tx; for (let i = 0; i < 6; i++) { const c = WID[i], s = c[0], t = c[1]; n += occ(Math.floor(x + p * 1.05 + tx * s + bx * t), Math.floor(y + q * 1.05 + by * t), Math.floor(z + r * 1.05 + tz * s + bz * t)); } return clamp(1.12 - Math.max(0, near8(x, y, z) - .42) * 1.7 - n * .085, .12, 1); };
const WID = [0, 1, 2, 3, 4, 5].map(i => [Math.cos(i * 1.047 + .3) * 1.5, Math.sin(i * 1.047 + .3) * 1.5]);
function cellColor(ty, x, y, z, k, down) {
  if (y === -1 && down) return [.34, .4, .16]; const B = biomeOf(k), ca = hex(B.a), cb = hex(B.b), m = clamp(.5 + .5 * Math.sin(y * 1.1 + noise3(x * .2, y * .2, z * .2) * 5), 0, 1); let col = ca.map((q, i) => lerp(q, cb[i], m));
  if (ty === 2) col = col.map(q => q * .55); else if (ty === 10) col = [.42, .41, .43]; const o = ORE[ty]; if (o) { const c = hex(o.c); col = col.map((q, i) => lerp(q * .8, c[i], ty === 9 ? .3 : .12)); } return col;
}
// madenin yüzeyden çıkan parçaları
function oreBits(b, L, x, y, z, ax, s, ty, sky) {
  const n = [x, y, z]; n[ax] += s; const u = (ax + 1) % 3, v = (ax + 2) % 3, M = [x + .5, y + .5, z + .5]; M[ax] += s * .5; const H = i => hash(n[0] * 7 + i, n[1] * 3 + ax, n[2] * 5 + s) - .5, col = hex(ORE[ty].c).map((q, i, a) => ty === 5 ? [.93, .66, .2][i] : ty === 3 ? [.8, .43, .24][i] : q), g = glowAt(L, ...M), nug = ty === 3 || ty === 4 || ty === 5, cnt = nug ? 9 : 7;
  for (let i = 0; i < cnt; i++) {
    const C = M.slice(); C[u] += H(i + 20) * .78; C[v] += H(i + 40) * .78; C[ax] += s * .06; const o = b.p.length / 3, dir = [0, 0, 0]; dir[ax] = -s; dir[u] = H(i + 60) * 1.1; dir[v] = H(i + 80) * 1.1; const dl = Math.hypot(...dir); dir.forEach((q, j) => dir[j] /= dl);
    const T = nug ? NUG[i % 3] : SPIKE, sz = nug ? .5 + Math.abs(H(i)) * 1.3 : .55 + Math.abs(H(i)) * 1.1, e1 = Math.abs(dir[1]) < .9 ? [0, 1, 0] : [1, 0, 0], a = [e1[1] * dir[2] - e1[2] * dir[1], e1[2] * dir[0] - e1[0] * dir[2], e1[0] * dir[1] - e1[1] * dir[0]], al = Math.hypot(...a); a.forEach((q, j) => a[j] /= al); const c = [dir[1] * a[2] - dir[2] * a[1], dir[2] * a[0] - dir[0] * a[2], dir[0] * a[1] - dir[1] * a[0]];
    for (let q = 0; q < T.e.length; q++) { const X = T.p[q * 3] * sz, Y = T.p[q * 3 + 1] * sz, Z = T.p[q * 3 + 2] * sz, nx = T.n[q * 3], ny = T.n[q * 3 + 1], nz = T.n[q * 3 + 2]; for (let j = 0; j < 3; j++) { b.p.push(C[j] + a[j] * X + dir[j] * Y + c[j] * Z); b.n.push(a[j] * nx + dir[j] * ny + c[j] * nz); b.c.push(col[j]); b.g.push(g[j]); } b.e.push(nug ? .025 : .11); b.m.push(nug ? 2 : 4, .95, sky); b.i.push(o + q); }
  }
}
const lowStone = (r, s) => { const g = new THREE.IcosahedronGeometry(r, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = .7 + .6 * noise3(p.getX(i) * 9 + s * 5, p.getY(i) * 9, p.getZ(i) * 9); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } return g; };
const NUG = [1, 2, 3].map(s => tpl([[lowStone(.13, s), 0xffffff, 0, [0, .02, 0], [0, 0, 0], [1, .8, 1]]])), SPIKE = tpl([[G.cry(.075, .4), 0xffffff, 0, [0, -.04, 0]]]);
const blade = (b, x, z, h, a, l, c) => { const o = b.p.length / 3, dx = Math.cos(a) * .022, dz = Math.sin(a) * .022, X = Math.cos(a * 3.1) * l, Z = Math.sin(a * 3.1) * l; b.p.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x + X * .4 + dx * .6, h * .6, z + Z * .4 + dz * .6, x + X, h, z + Z); for (let i = 0; i < 4; i++) { const k = i < 2 ? .45 : i < 3 ? .85 : 1.15; b.n.push(X, .9, Z); b.c.push(c[0] * k, c[1] * k, c[2] * k); b.g.push(0, 0, 0); b.e.push(0); b.m.push(6, i < 2 ? .5 : 1, 1); } b.i.push(o, o + 1, o + 2, o, o + 2, o + 3); };
function grass(b, x0, z0, n, seed) { for (let i = 0; i < n; i++) { const h = hash(x0, i + seed, z0), a = hash(x0 + 5, i, z0 + seed), c = hash(i, x0, z0); blade(b, x0 + a, z0 + hash(i, z0, x0 + seed), .1 + h * h * .34, c * 6.3, .04 + h * .14, c < .72 ? [.42, .5, .18] : c < .9 ? [.62, .58, .26] : [.72, .6, .34]); } }
// y0..y1 (dahil) hava hücrelerinin çevresini ör
function mesh(L, y0, y1, x0, x1, z0, z1) {
  const b = buf(), by = (y0 - 1) * 2 - 1, faces = []; stamp++; const ox = (x0 - 1) * 2, oz = (z0 - 1) * 2, idOf = (a, c, d) => ((c - by) * FX + d - oz) * FX + a - ox;
  for (let y = y0 - 1; y <= y1 + 1; y++) for (let z = Math.max(LO, z0 - 1); z <= Math.min(HI - 1, z1 + 1); z++) for (let x = Math.max(LO, x0 - 1); x <= Math.min(HI - 1, x1 + 1); x++) {
    if (y > 0 || get(x, y, z)) continue; const inside = y >= y0 && y <= y1 && x >= x0 && x <= x1 && z >= z0 && z <= z1;
    for (const [ax, sg] of DIRS) {
      const c = [x, y, z]; c[ax] += sg; if (c[1] >= 0) continue; const ty = get(...c); if (!ty) continue; const k = Math.max(0, Math.floor((-c[1] - 1) / LEG)), u = (ax + 1) % 3, v = (ax + 2) % 3, col = cellColor(ty, c[0], c[1], c[2], k, ax === 1 && sg < 0), F = [x * 2, y * 2, z * 2]; if (sg > 0) F[ax] += 2;
      const id = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const q = F.slice(); q[u] += i; q[v] += j; const w = idOf(...q); vert(w, ...q); id.push(w); const o = w * 4; vC[o] += col[0]; vC[o + 1] += col[1]; vC[o + 2] += col[2]; vC[o + 3]++; }
      for (const o of [0, 1, 3, 4]) {
        const A = id[o] * 3, B = id[o + 1] * 3, C = id[o + 4] * 3, D = id[o + 3] * 3, e = [vP[C] - vP[A], vP[C + 1] - vP[A + 1], vP[C + 2] - vP[A + 2]], f = [vP[D] - vP[B], vP[D + 1] - vP[B + 1], vP[D + 2] - vP[B + 2]]; let nx = e[1] * f[2] - e[2] * f[1], ny = e[2] * f[0] - e[0] * f[2], nz = e[0] * f[1] - e[1] * f[0]; const flip = [nx, ny, nz][ax] * sg > 0 ? -1 : 1; nx *= flip; ny *= flip; nz *= flip;
        for (const w of [A, B, C, D]) { vN[w] += nx; vN[w + 1] += ny; vN[w + 2] += nz; }
        if (inside) { if (flip > 0) faces.push(id[o], id[o + 1], id[o + 4], id[o], id[o + 4], id[o + 3]); else faces.push(id[o], id[o + 4], id[o + 1], id[o], id[o + 3], id[o + 4]); }
      }
      if (inside && ORE[ty]) oreBits(b, L, x, y, z, ax, sg, ty, skyAt(y));
    }
  }
  for (const w of faces) {
    if (vI[w] < 0) { const i = w * 3, j = w * 4, x = vP[i], y = vP[i + 1], z = vP[i + 2], l = Math.hypot(vN[i], vN[i + 1], vN[i + 2]) || 1, c = vC[j + 3], g = glowAt(L, x, y, z); vI[w] = b.p.length / 3; b.p.push(x, y, z); b.n.push(vN[i] / l, vN[i + 1] / l, vN[i + 2] / l); b.c.push(vC[j] / c, vC[j + 1] / c, vC[j + 2] / c); b.g.push(...g); b.e.push(0); { const nx = vN[i] / l, ny = vN[i + 1] / l, nz = vN[i + 2] / l; let a = shade(x, y, z, nx, ny, nz); if (L && ny > .7) { const X = Math.floor(x), Y = Math.floor(y + .4), Z = Math.floor(z), d = -Y - 1 - L.k * LEG; if (d >= 0 && d < LEG && Math.abs(x - X - .5) < .25 && Math.abs(z - Z - .5) < .25 && L.decor.has((d * W + Z - LO) * W + X - LO)) a *= .5; } b.m.push(0, a, skyAt(y)); } }
    b.i.push(vI[w]);
  }
  return b;
}
// dünya 10x10x5'lik parçalara bölünür; kazınca yalnız değişen parça örülür, iş karelere yayılır
const put1 = (L, i, b) => { const o = L.slabs[i]; if (L === TOP && Shadow.own === 2) Shadow.own = 0; if (o) { scene.remove(o); o.geometry.dispose(); L.slabs[i] = null; } if (!b || !b.p.length) return; const m = new THREE.Mesh(toGeo(b), MAT); m.matrixAutoUpdate = false; scene.add(m); L.slabs[i] = m; }, cx0 = q => LO + (q % CN) * CS, cz0 = q => LO + Math.floor(q / CN) * CS;
function buildChunk(L, s, q) {
  const k = L.k, top = -(k * LEG + s * SLAB) - 1, x0 = cx0(q), z0 = cz0(q), X1 = Math.min(HI, x0 + CS + 1), Z1 = Math.min(HI, z0 + CS + 1); let air = false;
  for (let l = s * SLAB; l < (s + 1) * SLAB && !air; l++) for (let z = z0; z < z0 + CS && !air; z++) for (let x = x0; x < x0 + CS; x++) if (!L.t[(l * W + z - LO) * W + x - LO]) { air = true; break; }
  if (!air) return put1(L, s * CQ + q, null); const b = mesh(L, top - SLAB + 1, top, x0, x0 + CS - 1, z0, z0 + CS - 1);
  for (let l = s * SLAB; l < (s + 1) * SLAB; l++) for (let z = z0; z < z0 + CS; z++) for (let x = x0; x < x0 + CS; x++) { const i = (l * W + z - LO) * W + x - LO, D = L.t[i] ? null : L.decor.get(i), y = -(k * LEG + l) - 1; if (D && get(x, y - 1, z)) emit(b, TPL[D[0]], x + .5, y - .02, z + .5, D[1], hash(x, y, z) * 6.3, glowAt(L, x + .5, y + 1, z + .5)); }
  put1(L, s * CQ + q, b);
}
const TOP = { slabs: [] }, TQ = [...Array(CQ).keys()].filter(q => cx0(q) >= 0 && cz0(q) >= 0 && cx0(q) < N && cz0(q) < N); let topOn = false;
function buildTop(q) { if (!TQ.includes(q)) return; const x0 = cx0(q), z0 = cz0(q), b = mesh(null, 0, 0, x0, x0 + CS - 1, z0, z0 + CS - 1); for (let z = z0; z < z0 + CS; z++) for (let x = x0; x < x0 + CS; x++) if (get(x, -1, z)) grass(b, x, z, 16, 1); put1(TOP, q, b); }
const dirty = new Set(), SL = LEG / SLAB, markS = c => { for (let q = 0; q < CQ; q++) dirty.add(c * CQ + q); };
let job = null; // sıradaki bölüm kareler arasında parça parça hazırlanır
function pumpJob(budget) { if (!job) return; const t0 = performance.now(); while (performance.now() - t0 < budget) if (job.g.next().done) { const { k } = job; job = null; legReady(k); return; } }
function queueLeg(k, seed, hasRelic) { if (!legs.has(k) && job?.k !== k) job = { k, g: genLegG(k, seed, hasRelic) }; }
function legReady(k) { for (let s = 0; s < SL; s++) markS(k * SL + s); if (k === 0) { topOn = true; markS(-1); } if (legs.has(k - 1)) markS(k * SL - 1); }
function ensureLeg(k, seed, hasRelic, later) { if (legs.has(k)) return; const g = job?.k === k ? job.g : genLegG(k, seed, hasRelic); if (job?.k === k) job = null; while (!g.next().done); legReady(k); if (!later) flush(); }
function dropLeg(k) { if (job?.k === k) job = null; const L = legs.get(k); if (!L) return; for (const m of [...L.slabs, ...L.props]) if (m) { scene.remove(m); m.geometry.dispose(); } legs.delete(k); if (k === 0) { topOn = false; TOP.slabs.forEach(m => { if (m) { scene.remove(m); m.geometry.dispose(); } }); TOP.slabs = []; } }
function setAir(x, y, z) {
  const d = -y - 1, k = Math.floor(d / LEG), L = legs.get(k); if (!L) return; L.t[((d - k * LEG) * W + z - LO) * W + x - LO] = 0; dmg.delete(keyOf(x, y, z));
  for (const e of [d - 1, d, d + 1]) for (const a of [x - 1, x + 1]) for (const c of [z - 1, z + 1]) if (a >= LO && c >= LO && a < HI && c < HI) dirty.add(Math.floor(e / SLAB) * CQ + Math.floor((a - LO) / CS) + Math.floor((c - LO) / CS) * CN);
}
const splitC = c => { const q = ((c % CQ) + CQ) % CQ; return [(c - q) / CQ, q]; }, cDist = (c, x, y, z) => { const [s, q] = splitC(c); return Math.hypot(cx0(q) + 5 - x, -s * SLAB - 2.5 - y, cz0(q) + 5 - z); };
const doChunk = c => { dirty.delete(c); const [s, q] = splitC(c); if (s < 0) { if (topOn) buildTop(q); return; } const L = legs.get(Math.floor(s / SL)); if (L) buildChunk(L, s % SL, q); };
// budget (ms) verilirse en yakın parçalardan başlayıp süre dolunca bırakır; far verilirse o uzaklığa kadar
function flush(budget, x, y, z, far) {
  if (!budget && !far) { for (const c of [...dirty]) doChunk(c); return; } if (far) { for (const c of [...dirty]) if (cDist(c, x, y, z) < far) doChunk(c); return; } const t0 = performance.now(), near = [...dirty].map(c => [cDist(c, x, y, z), c]).sort((a, b) => a[0] - b[0]);
  for (const [, c] of near) { doChunk(c); if (performance.now() - t0 > budget) return; }
}
// yalnız oyuncunun bulunduğu boşluğa açılan ve sisin içinde kalmayan parçaları çiz
const seen = new Uint8Array(W * W * LEG * 2), bq = new Int32Array(24000), marks = new Set();
function cullFar(x, y, z, R, px, py, pz) {
  marks.clear(); const y0 = Math.floor(py) - LEG, H = LEG * 2, id = (a, b, c) => ((b - y0) * W + c - LO) * W + a - LO, mk = (a, b, c) => { if (b < 0 && a >= LO && c >= LO && a < HI && c < HI) marks.add(Math.floor((-b - 1) / SLAB) * CQ + Math.floor((a - LO) / CS) + Math.floor((c - LO) / CS) * CN); }; let h = 0, t = 0; seen.fill(0);
  const push = (a, b, c) => { if (a < LO || c < LO || a >= HI || c >= HI || b > 0 || b < y0 || b >= y0 + H || Math.abs(a - px) > R || Math.abs(c - pz) > R || Math.abs(b - py) > R) return; const i = id(a, b, c); if (seen[i]) return; seen[i] = 1; if (b < 0 && get(a, b, c)) { mk(a, b, c); return; } mk(a, b, c); if (t < 24000) bq[t++] = i; };
  push(clamp(Math.floor(px), LO, HI - 1), Math.min(0, Math.floor(py + .5)), clamp(Math.floor(pz), LO, HI - 1)); while (h < t) { const i = bq[h++], a = i % W + LO, c = Math.floor(i / W) % W + LO, b = Math.floor(i / W / W) + y0; push(a + 1, b, c); push(a - 1, b, c); push(a, b, c + 1); push(a, b, c - 1); push(a, b - 1, c); push(a, b + 1, c); }
  for (const L of legs.values()) { for (let i = 0; i < L.slabs.length; i++) { const m = L.slabs[i]; if (!m) continue; const q = i % CQ, s = (i - q) / CQ, d = Math.hypot(Math.max(0, Math.abs(cx0(q) + 5 - x) - 5), Math.max(0, Math.abs(-(L.k * LEG + s * SLAB) - 2.5 - y) - 2.5), Math.max(0, Math.abs(cz0(q) + 5 - z) - 5)); m.visible = d < 3.5 || d < R && marks.has((L.k * SL + s) * CQ + q); } for (const m of L.props) m.visible = Math.abs(-L.k * LEG - 12.5 - y) < 12.5 + R; }
}

/* ---- yeryüzü ve asansör ---- */
let woods; const surface = new THREE.Group(), SKYM = new THREE.ShaderMaterial({
  uniforms: { uT: U.uT, uGlow: U.uGlow, uSun: U.uSun }, side: THREE.BackSide, depthWrite: false, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `precision highp float;varying vec3 d;uniform float uT,uGlow;uniform vec3 uSun;float h(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}
  void main(){vec3 v=normalize(d);float s=max(dot(v,uSun),0.),y=max(v.y,0.);if(uGlow>.5){gl_FragColor=vec4(vec3(1.,.72,.4)*(pow(s,900.)*.9+pow(s,60.)*.05),1.);return;}
  vec3 c=mix(vec3(.86,.62,.46),vec3(.42,.58,.74),smoothstep(0.,.32,y));c=mix(c,vec3(.17,.33,.57),smoothstep(.25,.95,y));c+=vec3(.3,.16,.04)*pow(s,8.)+vec3(.35,.26,.12)*pow(s,90.);
  if(v.y>.015){vec2 p=v.xz/(v.y+.12)*1.35+uT*.006;float a=fb(p),b=fb(p+uSun.xz*.16);float m=smoothstep(.47,.74,a)*smoothstep(.015,.16,v.y);vec3 l=mix(vec3(.56,.46,.5),vec3(1.,.87,.72),clamp((a-b)*3.2+.55,0.,1.))+vec3(.12,.05,.0)*pow(s,8.);c=mix(c,l,m*.92);}
  c=mix(c,vec3(1.,.95,.8),smoothstep(.9993,.9997,s));gl_FragColor=vec4(c,1.);}` }); {
  let hills; const b = buf(), hills0 = hills = (x, z) => { const d = Math.max(0, -x, x - N, -z, z - N); return d === 0 ? 0 : (noise3(x * .06, 1, z * .06) - .35) * Math.min(d, 26) * .28 + Math.max(0, d - 14) * .2 * noise3(x * .022 + 4, 3, z * .022) + smooth(45, 110, d) * 34 * noise3(x * .02, 9, z * .02 + 5); }, lat = [];
  for (let v = -130; v <= -20; v += 10) lat.push(v); for (let v = -15; v < 0; v += 2.5) lat.push(v); for (let v = 0; v <= N; v += 2.5) lat.push(v); for (let v = N + 2.5; v <= 37.5; v += 2.5) lat.push(v); for (let v = 45; v <= 155; v += 10) lat.push(v);
  const n = lat.length; for (const z of lat) for (const x of lat) { const e = .7, hx = hills(x + e, z) - hills(x - e, z), hz = hills(x, z + e) - hills(x, z - e), l = Math.hypot(hx, 1.4, hz), q = noise3(x * .11, 2, z * .11), d = Math.max(0, -x, x - N, -z, z - N), f = smooth(30, 95, d); b.p.push(x, hills(x, z), z); b.n.push(-hx / l, 1.4 / l, -hz / l); b.c.push(lerp(.36 + q * .14, .36, f), lerp(.44 + q * .07, .46, f), lerp(.16, .3, f)); b.g.push(0, 0, 0); b.e.push(0); b.m.push(0, 1, 1); }
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { if (lat[i] >= 0 && lat[i] < N && lat[j] >= 0 && lat[j] < N) continue; const a = j * n + i; b.i.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); }
  surface.add(new THREE.Mesh(toGeo(b), MAT));
  const gb = buf(); for (let x = -12; x < 32; x++) for (let z = -16; z < 24; z++) { if (x >= 0 && x < N && z >= 0 && z < N) continue; const s0 = gb.p.length; grass(gb, x, z, 7, 3); for (let i = s0; i < gb.p.length; i += 3) gb.p[i + 1] = gb.p[i + 1] * 1.25 + hills(gb.p[i], gb.p[i + 2]) - .03; } surface.add(new THREE.Mesh(toGeo(gb), MAT));
  // yaprak ve çam kartları
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const g = cv.getContext('2d'), rr = rngOf(5);
  for (let i = 0; i < 210; i++) { const a = rr() * 6.3, r = Math.sqrt(rr()) * 104, x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r, l = 11 + rr() * 9, v = 120 + rr() * 135 | 0; g.save(); g.translate(x, y); g.rotate(rr() * 6.3); g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.moveTo(-l, 0); g.quadraticCurveTo(0, -l * .7, l, 0); g.quadraticCurveTo(0, l * .7, -l, 0); g.fill(); g.restore(); }
  g.fillStyle = '#6a6a6a'; g.fillRect(380, 200, 8, 56); for (let i = 0; i < 560; i++) { const t = rr(), y = 14 + t * 222, w = (6 + t * 74) * (.75 + .25 * Math.sin(t * 46)), x = 384 + (rr() * 2 - 1) * w, v = 90 + rr() * 150 | 0; g.strokeStyle = `rgb(${v},${v},${v})`; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (x - 384) * .22 + (rr() - .5) * 5, y + 12 + rr() * 9); g.stroke(); }
  const lt = new THREE.CanvasTexture(cv); lt.anisotropy = 4; const LM = new THREE.ShaderMaterial({
    uniforms: { ...U, t: { value: lt } }, side: THREE.DoubleSide, vertexShader: 'attribute vec3 aC;varying vec3 c,n,w;varying vec2 u;uniform float uT;void main(){c=aC;n=normal;u=uv;vec3 p=position;p.x+=sin(uT*1.3+p.z*.7+p.y)*.035*step(1.,p.y);w=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
    fragmentShader: `precision highp float;varying vec3 c,n,w;varying vec2 u;uniform sampler2D t;uniform float uGlow,uFar;uniform vec3 uSun,uCam,uFog;${TONE}${SHF}void main(){vec4 s=texture2D(t,u);if(s.a<.5)discard;if(uGlow>.5){gl_FragColor=vec4(0.,0.,0.,1.);return;}vec3 N=normalize(n),V=normalize(uCam-w);float b=pow(max(dot(-V,uSun),0.),3.);vec3 a=pow(c,vec3(2.2))*s.r*s.r*1.7;vec3 k=a*(vec3(2.6,1.7,1.)*(max(dot(N,uSun)*.7+.3,0.)*(.35+.65*shadow(w+N*.4))+b*.9)+vec3(.36,.44,.6)*(.55+.45*N.y));gl_FragColor=vec4(mix(tone(k),uFog,smoothstep(uFar*.12,uFar,length(uCam-w))),1.);}` });
  let cb = { p: [], n: [], c: [], u: [] }; const card = (o, a, s, n1, c, u0, u1) => { const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [0, 1, 2].map(k => o[k] + a[k] * i * s[0] + (n1[k]) * j * s[1])), uv = [[u0, 0], [u1, 0], [u1, 1], [u0, 1]]; for (const k of [0, 1, 2, 0, 2, 3]) { cb.p.push(...q[k]); cb.n.push(...o.nn); cb.c.push(...c); cb.u.push(...uv[k]); } };
  let parts = []; const tree = (x, z, s, i) => {
    const y = hills(x, z) - .15, R = rngOf(i * 91 + 3); parts.push([G.lathe([[.34 * s, 0], [.2 * s, .4 * s], [.15 * s, 1.4 * s], [.09 * s, 3 * s]], 12), 0x6a4a36, 0, [x, y, z], [0, i, .05], 1, 1]); for (let k = 0; k < 4; k++) parts.push([G.lathe([[.08 * s, 0], [.02 * s, 1.5 * s]], 7), 0x5e4130, 0, [x, y + (1.2 + k * .3) * s, z], [Math.cos(k * 1.7 + i) * .8, 0, Math.sin(k * 1.7 + i) * .8], 1, 1]);
    const c0 = [[.86, .42, .14], [.78, .3, .12], [.9, .58, .18], [.62, .5, .18]][i % 4]; for (let k = 0; k < 80; k++) { const a = R() * 6.3, h = R() * 2 - 1, r = Math.sqrt(1 - h * h), d = .45 + .55 * Math.sqrt(R()), n1 = [Math.cos(a) * r, h, Math.sin(a) * r], o = [x + n1[0] * 1.55 * s * d, y + 3 * s + n1[1] * 1.25 * s * d, z + n1[2] * 1.55 * s * d]; o.nn = n1; const b1 = R() * 6.3, e = R() * 2 - 1, A = [Math.cos(b1), e * .5, Math.sin(b1)], B = [-Math.sin(b1) * .5, 1, Math.cos(b1) * .5], v = .75 + R() * .5; card(o, A, [.58 * s, .5 * s], B, c0.map(q => q * v), 0, .5); }
  };
  [[-6, -7, 1.7], [25, -9, 1.9], [-11, 4, 1.5], [29, 5, 1.7], [1, -17, 1.8], [18, -20, 1.5], [-16, -15, 2.3], [34, -20, 2.3], [-8, 24, 1.6], [27, 25, 1.8]].forEach((t, i) => tree(...t, i));
  const firs = (n, X, Z, r0, r1, R = rngOf(77)) => { for (let i = 0; i < n; i++) { const a = R() * 6.3, r = r0 + R() * r1, x = X + Math.cos(a) * r, z = Z + Math.sin(a) * r, s = 3 + R() * 3.6, o = [x, hills(x, z) + s * .85, z]; o.nn = [0, .5, .2]; const v = .7 + R() * .5, c = [.2 * v, .29 * v, .17 * v]; for (const q of [a + 1.57, a + .5]) card(o, [Math.cos(q), 0, Math.sin(q)], [s * .5, s], [0, 1, 0], c, .5, 1); } }; firs(230, 10, 10, 34, 70);
  const leaves = () => { const cg = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', cb.p, 3], ['normal', cb.n, 3], ['aC', cb.c, 3], ['uv', cb.u, 2]]) cg.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); return new THREE.Mesh(cg, LM); }; surface.add(leaves());
  // vinç kulesi
  const wood = 0x8a6244, X = 10, Z = -5, bx = (w, h, d, c, at, rot, m = 1) => parts.push([G.box(w, h, d), c, 0, at, rot, 1, m]);
  for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bx(.24, 7.4, .24, wood, [X + a * 1.05, 3.6, Z + c * 1.05], [c * -.12, 0, a * .12]);
  for (const y of [.9, 2.5, 4.1, 5.6]) for (const s of [-1, 1]) { const w = 1.4 - y * .12; bx(w * 2 + .3, .16, .1, wood, [X, y, Z + s * w]); bx(.1, .16, w * 2 + .3, wood, [X + s * w, y, Z]); bx(.09, 1.95, .07, 0x7a553a, [X - .2 * s, y + .75, Z + w * 1.02], [0, 0, s * 1]); }
  bx(2.2, .14, 2.2, 0x7a553a, [X, 6.7, Z]); for (let i = 0; i < 6; i++) bx(.05, 1.5, .05, 0x4a4650, [X, 7.65, Z], [0, 0, i * Math.PI / 6], 2);
  parts.push([G.tor(.78, .07, 8, 30), 0x5a5560, 0, [X, 7.65, Z], [0, 0, 0], 1, 2], [G.cyl(.13, .13, .4, 14), 0x5a5560, 0, [X, 7.65, Z], [1.57, 0, 0], 1, 2]); for (const s of [-1, 1]) { bx(.12, 2.2, .12, wood, [X + s * .95, 7.6, Z]); for (let i = 0; i < 7; i++) bx(1.5, .06, .36, i % 2 ? 0xa04834 : 0x8e3e2e, [X + s * .62, 8.95, Z - 1.1 + i * .36], [0, 0, -s * .62]); }
  bx(.03, 7.6, .03, 0x3a3638, [X + .78, 3.8, Z], [0, 0, 0], 2); for (let i = 0; i < 9; i++) bx(.34, .08, 3.2, i % 2 ? 0x8a6244 : 0x76533a, [X - 1.45 + i * .36, .05, Z], [0, i * .02, 0]);
  // kamp: çadır, sandıklar, fıçı, kaya
  const tent = new THREE.BufferGeometry(); { const p = [], q = (a, c, d, e) => p.push(...a, ...c, ...d, ...a, ...d, ...e), sag = t => .14 * Math.sin(t * Math.PI); for (const s of [-1, 1]) for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) { const f = (u, v) => [s * (1.45 * (1 - v)) - s * sag(v) * .8, 2 * v - sag(u) * v * .7, u * 3 - 1.5]; q(f(i / 8, j / 6), f((i + 1) / 8, j / 6), f((i + 1) / 8, (j + 1) / 6), f(i / 8, (j + 1) / 6)); } p.push(-1.45, 0, -1.5, 1.45, 0, -1.5, 0, 2, -1.5); tent.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); tent.computeVertexNormals(); }
  parts.push([tent, 0xc9b184, 0, [16.6, -.05, -3.6], [0, -.35, 0], 1, 3], [G.lathe([[.3, 0], [.36, .25], [.38, .45], [.36, .65], [.3, .9], [0, .9]], 18), 0x7d5638, 0, [6.3, 0, -3], [0, 0, 0], 1, 1], [G.tor(.37, .02, 6, 24), 0x5a5560, 0, [6.3, .25, -3], [1.57, 0, 0], 1, 2], [G.tor(.37, .02, 6, 24), 0x5a5560, 0, [6.3, .65, -3], [1.57, 0, 0], 1, 2]);
  for (const [x, y, z, s, r] of [[4.9, .4, -2.8, .8, .3], [4.8, 1.05, -2.8, .5, .8], [3.8, .3, -2.2, .6, -.2]]) { bx(s, s, s, 0x94683f, [x, y, z], [0, r, 0]); for (const k of [-1, 1]) bx(s * 1.05, s * .12, s * 1.05, 0x6f4c30, [x, y + k * s * .42, z], [0, r, 0]); }
  for (const [x, z, r] of [[-3, 6, .9], [22.5, 2, .7], [13.6, -3.2, .45], [-2, -2, .5], [23, 14, 1.1], [2, 22, .8]]) parts.push([G.stone(r, x + 30), 0x8f8880, 0, [x, hills(x, z) + r * .25, z], [0, x, 0], 1, 0]);
  surface.add(model(parts, [0, 0, 0], MAT, 1));
  const dome = new THREE.Mesh(new THREE.SphereGeometry(190, 32, 20), SKYM); dome.renderOrder = -1; dome.position.set(10, 0, 10); surface.add(dome); scene.add(surface);
  // köy için aynı ağaçlar: list = [x, z, boy]
  woods = (list, n, r0, r1, hf) => { const g = new THREE.Group(), h = hills; hills = hf; parts = []; cb = { p: [], n: [], c: [], u: [] }; list.forEach((t, i) => tree(...t, i)); firs(n, 0, 0, r0, r1, rngOf(31)); g.add(model(parts, [0, 0, 0], MAT, 1), leaves()); hills = h; return g; };
}
const CAGE = () => { const p = [], bx = (w, h, d, c, at, rot, m = 2) => p.push([G.box(w, h, d), c, 0, at, rot, 1, m]);
  for (let i = 0; i < 8; i++) bx(.28, .08, 2, i % 2 ? 0x8a6244 : 0x76533a, [-1.05 + i * .3, .06, 0], [0, 0, 0], 1);
  for (const [a, c] of [[-1.15, -.95], [1.15, -.95], [-1.15, .95], [1.15, .95]]) bx(.09, 2.9, .09, 0xb07a2a, [a, 1.5, c]); for (const y of [.12, 1.05, 2.9]) { bx(2.4, .09, .09, 0xb07a2a, [0, y, -.95]); for (const s of [-1.15, 1.15]) bx(.09, .09, 1.9, 0xb07a2a, [s, y, 0]); } bx(2.4, .09, .09, 0xb07a2a, [0, 2.9, .95]);
  for (let i = 0; i < 13; i++) bx(.02, 2.8, .02, 0x6d6870, [-1.05 + i * .175, 1.5, -.95]); for (let i = 0; i < 9; i++) for (const s of [-1.15, 1.15]) bx(.02, 2.8, .02, 0x6d6870, [s, 1.5, -.8 + i * .2]);
  bx(2.6, .1, 2.2, 0x7a3a2c, [0, 3, 0]); p.push([G.cyl(.035, .035, 4, 8), 0x8a8690, 0, [0, 5, 0], [0, 0, 0], 1, 2], [G.sph(.13), 0xffc070, 1.6, [0, 2.7, 0]], [G.lathe([[.2, 0], [.16, .08], [.05, .12]], 14), 0x4a4650, 0, [0, 2.8, 0], [0, 0, 0], 1, 2]);
  bx(1.7, .5, .06, 0x6f4c30, [0, 3.35, .98], [0, 0, 0], 1); p.push([G.cry(.09, .34), 0xffc23d, .5, [0, 3.18, 1.05], [0, 0, 0], 1, 4]); return p; };
const cage = () => model(CAGE(), [.75, .55, .4]);
