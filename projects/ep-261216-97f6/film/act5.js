// 5막 「에베레스트보다 높은 집」 (l67~l80). 훅의 빈 거실로 돌아온다 → 새벽에 넘은 꼭대기 → 비어 있어 다행인 까닭(1~2분) → 부산까지 물러난 지평선 → 하늘길 → 보이지 않는 강, 제트기류.
import { C, TAU, circleP, rrectP, ellipseP, polyP, blobP, fillP, shade, sparkle, line, ring } from '../kit/flat.js';
import * as B from '../kit/bodies.js';
import * as G from '../kit/ground.js';
import * as X from '../kit/sky-seoul.js';
import * as WN from '../kit/wind.js';
import { drawLupe, lupePose, lupeLens } from '../kit/lupe.js';

const SEO = [126.98, 37.57], BUS = [129.07, 35.18];
// 새벽 하늘 띠(높이 km 마다)
const DAWN = [[0, '#FFB98A'], [1.9, '#E88A93'], [3.1, '#9A66AE'], [4.4, '#5B4C9E'], [6.4, '#3F4190'], [8.2, C.n3], [10.2, C.n2]];
const dawn = (g, { y0, ppk }) => DAWN.forEach(([k, c], i) => { const yb = i ? y0 - k * ppk : y0 + 3000, yt = i + 1 < DAWN.length ? y0 - DAWN[i + 1][0] * ppk : y0 - 6000; g.fillStyle = c; g.fillRect(-4000, yt - 1, 10000, yb - yt + 2); });

export function build(add, K, F) {
  const { S, E, wd, ev, chapter, clock, big, fact, seg, eo, eio, spr, wob, track, hash, lerp } = K;
  const fz = (m, zoom) => zoom.map(([u, z]) => [u, m / z]);
  const at = (cam, p) => [(p[0] - cam[0]) * cam[2] + 960, (p[1] - cam[1]) * cam[2] + 540];
  const camAt = (A, Z, u) => { const a = track(A)(u); return [a[0], a[1], Math.exp(track(Z.map(([q, v]) => [q, Math.log(v)]))(u))]; };
  const lensAt = (lp, size, keys, u, t) => { const P = lupePose(u, keys, t); return lupeLens(lp[0], lp[1] + P.dy * size, size, P); };
  let z;

  // ── 막 카드
  const c0 = S('l67') - .6, c1 = c0 + 5.45;
  chapter(c0, c1, '5막', '9일 뒤', '에베레스트보다 높은 집');
  clock(S('l67') - .4, '9일 뒤');

  const a1 = S('l67') - .4, a2 = wd('l68', '에베레스트') + .1, a3 = S('l70') - .15, a4 = S('l71') - .15, a5 = S('l72') - .2, a6 = S('l73') - .15, a7 = S('l74') - .15, a8 = S('l75') - .15, a9 = S('l76') - .2, a10 = S('l77') - .15, a11 = S('l78') - .15, a12 = S('l79') - .15, a13 = S('l80') - .15;
  const cold = (g, t, o = {}) => X.room(g, { pal: 'cold', t, frost: .62, inside: (h, w) => X.out9(h, w, t, o.dx ?? -20), ...o });

  // ── 1) 처음 본 그 거실(1막 첫 숏과 같은 구도와 같은 밀기). 이번에는 루페가 식탁 옆에 있다
  const uc = c1 - a1 - .4, d1 = a2 - a1, A1 = [[0, [960, 540]], [uc, [956, 536]], [d1 + 1, [905, 478]]]; z = [[0, 1], [uc, 1.01], [d1 + 1, 1.18]];
  add(a1, {
    bg: '#454D98', cam: { at: A1, zoom: z }, fov: fz(5, z),
    draw(D, u, t) { D.layer(1, () => cold(D.g, t, { dx: (D.cam.at[0] - 960) * .6 })); },
    lupe: { at: [[0, [1500, 560]], [d1 + 1, [1500, 575]]], size: 220, keys: { look: [[uc, [-.9, .5]], [uc + .9, [-.9, .5]], [uc + 1.3, [-.6, -.5]]], tilt: [[uc + .2, 0], [uc + .7, -9]] } },
  }, { type: 'cut' });
  ev(a1 + uc, 'wind', { d: 2 });

  // ── 2) 오늘 새벽: 서울 땅이 에베레스트 꼭대기 선을 넘어선다 → 산 전체로 물러나 8,849m (세로만 실제 비율, 110px = 1km)
  const R2 = { y0: 1100, ppk: 110 }, d2 = a3 - a2, uX = wd('l68', '넘어') - a2 + .15, uN = S('l69') - a2 - .1, SY = X.yOf(8.849, R2), MX = 1250, SX = 745, km2 = track([[0, 8.02], [uX, 8.849], [uN + .6, 9.02], [d2 + 1, 9.07]]);
  const A2 = [[0, [985, 250]], [uX + .3, [1000, 168]], [uN + .9, [960, 470]], [d2 + 1, [950, 462]]]; z = [[0, 1.95], [uX + .3, 2.08], [uN + .9, .95], [d2 + 1, .99]]; const c2 = camAt(A2, z, d2), s20 = at(camAt(A2, z, 0), [SX, X.yOf(8.02, R2) - 14]);
  add(a2, {
    bg: C.n3, cam: { at: A2, zoom: z }, fov: fz((1920 / 110) * 1e3, z),
    draw(D, u, t) {
      const g = D.g; D.layer(1, () => {
        dawn(g, R2); for (let i = 0; i < 16; i++) sparkle(g, -200 + hash(i) * 2300, -60 - hash(i + 7) * 420, 6 + 5 * hash(i + 3), C.mist);
        X.cloudSea(g, -1400, 3400, 905, { r: 52, t, seed: 14, cols: ['#C27BA0', '#F3A79A', '#FFD0AE'] });
        for (const [x, y, w] of [[1700, 400, 190], [1640, 620, 240], [430, 740, 250]]) X.puff(g, x + u * 10, y, w, { col: '#E6A3B0', colD: '#B777A6' });
        X.mountain(g, MX, R2.y0, 8.849 * R2.ppk, 860); X.ruler(g, { ...R2, x: 1000, max: 12, w: 72 });
        const k = eo(seg(u, .5, 1.3)); X.level(g, MX, lerp(MX, 1780, k), SY, C.sun, 4); X.level(g, 966, lerp(966, 500, k), SY, C.sun, 4); X.level(g, 1040, MX, SY, C.sun, 4);
        const y = X.yOf(km2(u), R2); for (let i = 0; i < 8; i++) { const p = (u * .9 + i / 8) % 1; fillP(g, rrectP(SX - 110 + i * 31, y + 92 + p * 70, 4, 26 * (1 - p), 2), '#E6A3B0'); }
        X.slab(g, SX, y, 330); const q = seg(u, uX, uX + .7); if (q > 0 && q < 1) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) fillP(g, circleP(SX + s * (170 + 50 * q * hash(i + 2)), SY + (i - 1.5) * 13 * q, 6 * (1 - q)), C.sun);
      });
      if (u > d2 - .75) D.ring([SX, X.yOf(km2(u), R2) - 12], 1, 54, { t0: d2 - .75 });
    },
    lupe: { at: [[uN + .2, [1620, -190]], [uN + 1, [1620, 137]], [d2 + 1, [1620, 133]]], size: 160, keys: { look: [[0, [-.8, .4]], [uN + 1.5, [-.9, .1]]], hop: [uN + 1.5], smile: [[uN + 1.4, 0], [uN + 1.7, 1], [d2 - .6, 1]], armL: [[uN + 1.2, .35], [uN + 1.5, 1.5]] } },
  }, { type: 'out', at: s20, d: 1 });
  ev(a2 + .3, 'rumble', { d: 1.4 }); ev(a2 + uX, 'hit', { kind: 'timp' }); ev(a2 + uN + 1.5, 'pop'); ev(a2 + d2 - .73, 'lock');
  big(wd('l69', '팔천') - .3, a3 + .1, '8,849', 'm', { x: 330, y: 500, size: 170, tag: '에베레스트' });

  // ── 3) 빈 의자 셋과 성에 낀 가족사진: 아무도 없어서 다행이다
  const d3 = a4 - a3, uG = wd('l70', '정말') - a3, l3 = [1560, 560], k3 = { look: [[0, [-.9, 0]], [1.2, [-.9, .5]], [uG, [-.5, .3]], [d3 - .5, [0, 0]]], armR: [[uG - .3, .35], [uG + .05, 2.55], [uG + .6, 2.55], [uG + .95, .35]], smile: [[uG + .2, 0], [uG + .5, 1], [d3 - .65, 1], [d3 - .4, 0]], zoom: [[d3 - .45, 0], [d3 - .1, 1]], blinkSeed: 2.2 };
  const A3 = [[0, [300, 400]], [.9, [330, 420]], [2.5, [880, 590]], [d3 + 1, [890, 600]]]; z = [[0, 2.7], [.9, 2.45], [2.5, 1.2], [d3 + 1, 1.14]];
  add(a3, {
    bg: '#454D98', cam: { at: A3, zoom: z }, fov: fz(5, z),
    draw(D, u, t) { D.layer(1, () => { cold(D.g, t, { photoFrost: .8, dx: -40 }); for (const [x, y, a] of [[430, 860, -.15], [1070, 720, .1], [1300, 860, .12]]) for (let i = 0; i < 3; i++) X.crystal(D.g, x - 26 + i * 24, y, 26 + 12 * hash(i + x), -Math.PI / 2 + (i - 1) * .35 + a, .2); }); },
    lupe: { at: [[.9, [2120, 520]], [2.2, l3], [d3 + 1, l3]], size: 230, keys: k3 },
  }, { type: 'ring', at: at(c2, [SX, X.yOf(km2(d2), R2) - 12]), d: .9 });
  ev(a3 + uG + .25, 'chime'); ev(a4 - .45, 'servo');

  // ── 4) 산소마스크 없이 또렷한 시간: 1~2분 (한 칸 = 15초)
  fact(S('l71') + .1, E('l71') + .05, '미국 연방항공청');
  const d4 = a5 - a4, uT = wd('l71', '또렷이') - a4, uB = wd('l71', '버티는') - a4, A4 = [[0, [640, 470]], [uT - .5, [700, 480]], [uT + .7, [960, 540]], [d4 + 1, [985, 540]]]; z = [[0, 1.5], [uT - .5, 1.42], [uT + .7, 1], [d4 + 1, 1.06]];
  const FN = [[-60, 560, 380, -.1], [1990, -40, 520, 2.5], [1990, 520, 330, 3.2], [1480, -60, 260, 1.8]];
  add(a4, {
    bg: C.n3, cam: { at: A4, zoom: z }, fov: fz(1.5, z),
    draw(D, u, t) {
      const g = D.g; D.layer(.4, () => WN.sky9(g, t, { cy: 780 })); D.layer(.8, () => { for (const [x, y, L, a] of FN) X.fern(g, x, y, L, a, 1, { n: 9 }); });
      D.layer(1, () => {
        WN.mask(g, 600, 410, 330, t);
        const kb = spr(u, uT + .4, 14, 8); if (kb > 0) {
          const x0 = 1030, w = 78, gp = 9, lf = 8 * (1 - seg(u, uB + .2, d4 - .5)); shade(g, rrectP(x0 - 24, 520 - 48 * kb, 8 * (w + gp) + 39, 96 * kb, 30), C.night, C.deep, 0, 8);
          for (let i = 0; i < 8; i++) { const q = Math.max(0, Math.min(1, lf - i)), x = x0 + i * (w + gp); fillP(g, rrectP(x, 520 - 28 * kb, w, 56 * kb, 12), '#343C86'); if (q > .04) shade(g, rrectP(x, 520 - 28 * kb, w * q, 56 * kb, 12), i < 4 ? C.mint : C.lilac, i < 4 ? C.mintD : C.lilacD, 0, 8); }
          fillP(g, rrectP(x0 + 4 * (w + gp) - gp / 2 - 3, 520 - 60 * kb, 6, 120 * kb, 3), C.cream);
        }
      });
    },
    lupe: { at: [[uT, [1210, 1260]], [uT + .7, [1220, 745]], [d4 + 1, [1180, 745]]], size: 190, keys: { look: [[0, [.4, -.9]], [uB + .2, [.9, -.8]], [d4 - .6, [-.5, -.9]]], wide: [[uB + .6, 0], [uB + 1.2, .9]], armR: [[d4 - 1.6, .35], [d4 - 1.2, -.5]], armL: [[d4 - 1.6, .35], [d4 - 1.2, -.5]] } },
  }, { type: 'lens', at: lensAt(l3, 230, k3, d3, a4), d: .95 });
  big(a4 + uB - .2, a5 + .1, '1~2', '분', { x: 1370, y: 400, size: 210, tag: '마스크 없이 또렷한 시간' }); for (let i = 0; i < 6; i++) ev(a4 + lerp(uB + .4, d4 - .5, i / 5), 'tick');

  // ── 5) 지평선이 부산까지: 서울에서 보이는 땅의 둥근 끝(반지름 339km, 실제 비율)
  const PK = 1.6, M5 = WN.flatMap(SEO[0], SEO[1], PK * 111.2), bus = M5.at(...BUS), d5 = a6 - a5, uP = wd('l72', '부산') - a5 + .15, r5 = track([[0, 70], [.9, 92], [uP, 336], [uP + .35, 339], [9, 339]]);
  const A5 = [[0, [965, 560]], [.9, [970, 580]], [uP, [1005, 725]], [d5 + 1, [1000, 715]]]; z = [[0, 4], [.9, 3.5], [uP, .95], [d5 + 1, .99]]; const c5 = camAt(A5, z, d5);
  add(a5, {
    bg: C.n2, cam: { at: A5, zoom: z }, fov: fz(1.2e6, z),
    draw(D, u, t) {
      const g = D.g, iz = 1 / D.cam.zoom, r = r5(u) * PK; D.layer(1, () => {
        g.fillStyle = C.n2; g.fillRect(-4000, -4000, 10000, 9000); M5.fill(g, '#34548A');
        const O = circleP(960, 540, r); g.save(); g.clip(O); g.fillStyle = C.blue; g.fillRect(-4000, -4000, 10000, 9000); M5.fill(g, C.mint); g.restore();
        ring(g, 960, 540, r, C.cream, 6 * iz); ring(g, 960, 540, r + 15 * iz, C.sun, 4 * iz, [2 * iz, 14 * iz], t * .05);
        for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + .2, q = ((u * .8 + i * .37) % 1); if (u < uP + .2) line(g, [[960 + Math.cos(a) * (r - (60 - 40 * q) * iz), 540 + Math.sin(a) * (r - (60 - 40 * q) * iz)], [960 + Math.cos(a) * (r - (34 - 22 * q) * iz), 540 + Math.sin(a) * (r - (34 - 22 * q) * iz)]], C.cream, 5 * iz); }
        fillP(g, circleP(960, 540, 15 * iz), C.night); fillP(g, circleP(960, 540, 10 * iz), C.coral); if (r5(u) > 325) { const k = spr(u, uP - .1, 16, 8); fillP(g, circleP(...bus, 15 * iz * k), C.night); fillP(g, circleP(...bus, 10 * iz * k), C.sun); }
      });
      D.label(bus, 1, null, '부산', { t0: uP - .35, dx: 250, dy: -60, light: true });
      if (u > d5 - .7) D.ring([960, 540], 1, 54, { t0: d5 - .7 });
    },
    lupe: { at: [[0, [235, 400]], [d5 + 1, [235, 420]]], size: 210, keys: { look: [[.9, [.9, 0]], [uP, [.9, .8]], [uP + .9, [.9, .8]], [uP + 1.2, [.9, 0]]], wide: [[uP - .4, 0], [uP, .9], [uP + .9, .9], [uP + 1.2, 0]], zoom: [[.3, 0], [.7, 1]] } },
  }, { type: 'cloud', d: .9 });
  ev(a5 + .9, 'ring'); ev(a5 + uP, 'lock'); ev(a5 + d5 - .68, 'lock');

  // ── 6) 옆으로 나란히 지나는 여객기, 옥상의 루페가 손을 흔든다 (25px = 1m)
  const d6 = a7 - a6, pl = (u) => 420 + u * 345, A6 = [[0, [760, 520]], [d6 + 1, [2030, 505]]]; z = [[0, 1.06], [d6 + 1, .96]]; const c6 = camAt(A6, z, d6);
  const RF = [[1130, 800, 480, 6], [1760, 730, 520, 7], [2420, 830, 460, 6], [480, 860, 430, 5], [3010, 770, 500, 7]];
  add(a6, {
    bg: C.n3, light: true, cam: { at: A6, zoom: z }, fov: fz(77, z),
    draw(D, u, t) {
      const g = D.g; D.layer(.25, () => WN.sky9(g, t)); D.layer(.5, () => { for (let i = 0; i < 4; i++) X.puff(g, 500 + i * 620, 560 + (i % 2) * 90, 240); });
      D.layer(1, () => {
        WN.gust(g, { x0: pl(u) - 1500, x1: pl(u) - 620, n: 5, t, sp: -500, yf: (x, j) => 300 + j * 26, len: 300, w: 7, cols: ['#7F95DE', '#CFE0FB'] });
        X.plane(g, pl(u), 350 + 9 * Math.sin(u * 1.6), 1120, { rot: -.012 });
        for (const [x, y, w, n] of RF) X.apt(g, x, y + n * 75, w, n, 75, { cols: 4 });
        const lx = 1890; drawLupe(g, lx, 730 - 20 - 100, 210, u, { look: [[0, [-.9, -.6]], [2.2, [-.2, -.9]], [3.6, [.8, -.7]]], smile: [[.5, 0], [.8, 1]], armR: Array.from({ length: 18 }, (_, i) => [.3 + i * .24, i % 2 ? 2.9 : 2.1]), hop: [1.1, 2.6] }, t);
      });
    },
  }, { type: 'ring', at: at(c5, [960, 540]), d: .95 });
  ev(a6 + .6, 'whoosh', { d: 2 }); ev(a6 + 1.1, 'pop');

  // ── 7) 위에서 본 하늘길 (16px = 1km, 비행기는 보기 좋은 표시)
  const d7 = a8 - a7, LN = [(s) => [-500 + s * 2900, 250 + 150 * Math.sin(s * 3 + .3)], (s) => [2500 - s * 3000, 905 - 130 * Math.sin(s * 3)], (s) => [1430 + 250 * Math.sin(s * 2.8), 1500 - s * 2000]], ph = [(u) => .38 + u * .052, (u) => .2 + u * .05, (u) => .22 + u * .07];
  const ang = (f, s) => { const a = f(s - .004), b = f(s + .004); return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  const j0 = LN[0](ph[0](0)), A7 = [[0, [j0[0] + 60, j0[1] + 110]], [1.5, [960, 520]], [d7 + 1, [985, 535]]]; z = [[0, 2.3], [1.5, 1.06], [d7 + 1, .97]];
  add(a7, {
    bg: '#5466BC', light: true, cam: { at: A7, zoom: z }, fov: fz(1.2e5, z),
    draw(D, u, t) {
      const g = D.g; D.layer(.75, () => { g.fillStyle = '#5466BC'; g.fillRect(-3000, -3000, 8000, 7000); for (let i = 0; i < 46; i++) { const x = -700 + hash(i * 1.9) * 3300 + t * 5, y = -500 + hash(i * 3.1) * 2100, r = 50 + 70 * hash(i + 5); g.save(); g.translate(x, y); fillP(g, blobP([[-r * 1.5, 8], [-r * .9, -r * .55], [0, -r * .75], [r, -r * .5], [r * 1.5, 10], [r * .8, r * .55], [-r * .3, r * .62], [-r * 1.1, r * .45]]), i % 3 ? '#7F95DE' : '#B9C6EE'); g.restore(); } });
      D.layer(1, () => {
        WN.top(g, 830, 590, 560);
        for (const [i, f] of LN.entries()) { const P = []; for (let s = 0; s <= 1.001; s += .02) P.push(f(s)); g.save(); g.strokeStyle = C.cream; g.lineWidth = 6; g.lineCap = 'round'; g.setLineDash([3, 20]); g.lineDashOffset = -u * 40; g.beginPath(); P.forEach(([x, y], q) => (q ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.restore(); for (const o of i === 2 ? [0] : [0, .3]) { const s = ph[i](u) + o, p = f(s); for (const e of [-1, 1]) { const A = ang(f, s); line(g, [[p[0] - Math.cos(A) * 60 - Math.sin(A) * e * 15, p[1] - Math.sin(A) * 60 + Math.cos(A) * e * 15], [p[0] - Math.cos(A) * 150 - Math.sin(A) * e * 15, p[1] - Math.sin(A) * 150 + Math.cos(A) * e * 15]], '#CFE0FB', 6); } WN.jet(g, p[0], p[1], 52, ang(f, s), C.cream, [C.coral, C.mint, C.lilac][i]); } }
      });
      D.label(LN[0](.71), 1, null, '하늘길', { t0: .95, dx: 60, dy: -84 });
    },
  }, { type: 'out', at: at(camAt(A7, z, 0), j0), d: .95 });
  ev(a7 + .9, 'sight', { n: 10, dur: .9 });

  // ── 8) 보이지 않는 강: 렌즈를 당기자 바람이 강줄기로 보인다
  const d8 = a9 - a8, uI = wd('l75', '보이지') - a8, uR = wd('l75', '강이') - a8, RY = (x) => 560 + 90 * Math.sin(x * .0021 + .6) + 26 * Math.sin(x * .0052), A8 = [[0, [860, 520]], [uR, [1000, 530]], [d8 + 1, [1180, 545]]]; z = [[0, 1.02], [uR, 1.08], [d8 + 1, 1.2]];
  add(a8, {
    bg: C.n3, cam: { at: A8, zoom: z }, fov: fz(4e3, z),
    draw(D, u, t) {
      const g = D.g; D.layer(.3, () => WN.sky9(g, t, { cy: 850 })); D.layer(.6, () => { for (const [x, y, w] of [[1500, 250, 230], [500, 170, 190], [2000, 330, 260]]) X.puff(g, x + u * 30, y, w, { col: '#B9C6EE', colD: '#8E9FD8' }); });
      const k = eio(seg(u, uI - .1, uR + .5)), xe = lerp(-900, 3400, k); if (k > 0) D.layer(1, () => {
        const band = (h, col, o = 0) => { const P = []; for (let x = -900; x <= xe; x += 40) P.push([x, RY(x) - h * Math.min(1, (xe - x) / 260 + .05) + o + 8 * Math.sin(x * .012 + t * 3)]); for (let x = P.length * 40 - 940; x >= -900; x -= 40) P.push([x, RY(x) + h * Math.min(1, (xe - x) / 260 + .05) + o + 8 * Math.sin(x * .011 - t * 3)]); if (P.length > 4) fillP(g, polyP(P), col); };
        band(205, '#5C7BDC'); band(150, '#7FA2F0', 6); band(70, '#A3C1F8', -14);
        WN.gust(g, { x0: -900, x1: xe, n: 34, t, sp: 1500, yf: (x, j) => RY(x) + (hash(j * 1.9) - .5) * 360, len: 420, w: 9, cols: [C.cream, '#CFE0FB', C.cream], k: .3 + .7 * k });
      });
    },
    lupe: { at: [[0, [330, 300]], [uR, [330, 290]], [uR + .5, [370, 275]], [d8 + 1, [390, 280]]], size: 220, keys: { look: [[0, [.2, .2]], [uI - .2, [.8, .6]]], zoom: [[.25, 0], [.65, 1]], wide: [[uR, 0], [uR + .3, 1]], tilt: [[uR - .2, 0], [uR + .1, 14], [uR + .5, 7], [uR + .9, 13], [uR + 1.3, 8], [uR + 1.7, 13]], armL: [[uR - .1, .35], [uR + .2, 2]], armR: [[uR - .1, .35], [uR + .2, 2.2]] } },
  }, { type: 'cloud', d: .9 });
  ev(a8 + .3, 'servo'); ev(a8 + uI + .2, 'wind', { d: 3 });

  // ── 9) 제트기류: 지구를 감는 바람 띠
  fact(S('l76') + .1, E('l76') + .05, '미국 해양대기청');
  const d9 = a10 - a9, ER = 395, EC = [1040, 500], JP = [134, 36.5], lo = track([[0, 88], [d9, 128], [d9 + 1.2, 131]]), la = 30, A9 = [[0, [960, 540]], [d9 + 1, [985, 530]]]; z = [[0, .94], [d9 + 1, 1.1]]; const c9 = camAt(A9, z, d9), e9 = (u, p) => B.earthAt(...EC, ER, { lon: lo(u), lat: la }, ...p);
  add(a9, {
    bg: 'night', cam: { at: A9, zoom: z }, fov: fz((1920 / ER) * 6.371e6, z),
    draw(D, u, t) {
      const g = D.g, o = { lon: lo(u), lat: la }; D.stars(58, 170); D.layer(.9, () => { fillP(g, circleP(...EC, ER * 1.25), C.n2); fillP(g, circleP(...EC, ER * 1.12), C.n3); });
      D.layer(1, () => { const k = eio(seg(u, -.2, 1.1)); WN.beltEarth(g, ...EC, ER, o, t, false, k); B.earth(g, ...EC, ER, { ...o, clouds: false, phase: .25 }); WN.beltEarth(g, ...EC, ER, o, t, true, k); const s = e9(u, SEO); if (s[2] > .05) { fillP(g, circleP(s[0], s[1], 12), C.night); fillP(g, circleP(s[0], s[1], 7.5), C.coral); } });
      D.label([EC[0] + ER * .85, EC[1] - ER * .5], 1, null, '제트기류', { t0: .75, dx: 110, dy: -60, dot: false });
      const q = e9(u, JP); if (u > d9 - .85) D.ring([q[0], q[1]], 1, 58, { t0: d9 - .85 });
    },
    lupe: { at: [[0, [300, 470]], [d9 + 1, [310, 490]]], size: 230, keys: { look: [[0, [.9, -.3]], [2, [.9, .1]], [3.6, [.9, -.2]]], armR: [[1, .35], [1.4, 1.9]], wide: [[.5, .8], [1.6, 0]] } },
  }, { type: 'out', at: at(camAt(A9, z, 0), e9(0, SEO)), d: 1 });
  ev(a9 + .7, 'whoosh', { d: 1.6 }); ev(a9 + d9 - .83, 'lock');

  // ── 10) 한국과 일본 위를 지나는 바람 (실제 비율, 화면 폭 약 2,600km)
  fact(S('l77') + .1, E('l77') + .05, 'NASA');
  const M10 = WN.flatMap(137, 36.4, 82.1), d10 = a11 - a10, uV = wd('l77', '이백') - a10, AX = (x) => 600 - 70 * Math.sin((x - 100) * .0024) , s10 = M10.at(...SEO);
  const A10 = [[0, [760, 560]], [uV, [930, 545]], [d10 - .9, [960, 540]], [d10 + 1, [955, 540]]]; z = [[0, 1.3], [uV, 1.03], [d10 + 1, 1.07]]; const c10 = camAt(A10, z, d10);
  add(a10, {
    bg: '#2D3C8C', cam: { at: A10, zoom: z }, fov: fz((1920 / 82.1) * 111.2e3, z),
    draw(D, u, t) {
      const g = D.g; D.layer(1, () => {
        g.fillStyle = '#2D3C8C'; g.fillRect(-3000, -3000, 8000, 7000); const axis = (o) => { const P = []; for (let x = -700; x <= 2700; x += 50) P.push([x, AX(x) + o]); return P; }; line(g, axis(0), '#3B52AE', 340); line(g, axis(0), '#4A66C8', 190);
        g.save(); g.translate(5, 7); M10.fill(g, '#1C8C70'); g.restore(); M10.fill(g, C.mintD);
        WN.gust(g, { x0: -700, x1: 2700, n: 46, t, sp: 1700, yf: (x, j) => AX(x) + (hash(j * 1.9) - .5) * 320 * (j % 3 ? .6 : 1), len: 360, w: 9, cols: [C.cream, '#CFE0FB', C.day3], k: .55 + .45 * seg(u, 0, uV) });
        fillP(g, circleP(...s10, 16), C.night); fillP(g, circleP(...s10, 10), C.coral);
      });
      if (u > d10 - .75) D.ring(s10, 1, 52, { t0: d10 - .75 });
    },
  }, { type: 'ring', at: at(c9, e9(d9, JP)), d: 1 });
  big(a10 + uV - .35, a11 + .1, '200', 'km', { x: 1610, y: 330, size: 180, tag: '한 시간에' }); ev(a10 + .6, 'whoosh', { d: 2 }); ev(a10 + d10 - .73, 'lock');

  // ── 11) 태풍처럼 미는 바람: 남산 탑이 휘고 루페가 매달린다 (560px = 탑 236m)
  const d11 = a12 - a11, uF = wd('l78', '그래도') - a11, TX = 1060, TY = 800, blow = (u) => .16 + .84 * eo(seg(u, uF - .05, uF + .45)), sway = (u) => blow(u) + (.05 + .07 * seg(u, uF, uF + .4)) * Math.sin(u * 9) + .3 * wob(u, uF, 13, 4);
  const A11 = [[0, [900, 500]], [uF - .1, [930, 510]], [uF + .5, [1060, 520]], [d11 + 1, [1110, 530]]]; z = [[0, 1], [uF - .1, 1.04], [uF + .5, 1.1], [d11 + 1, 1.18]];
  add(a11, {
    bg: C.n3, light: true, cam: { at: A11, zoom: z }, fov: fz(810, z),
    draw(D, u, t) {
      const g = D.g, s = sway(u), bl = blow(u), tz = 3 * bl * Math.sin(u * 41); D.layer(.25, () => { WN.sky9(g, t * 4, { cy: 720 }); });
      D.layer(.5, () => WN.gust(g, { x0: -900, x1: 2900, n: 26, t, sp: 1500, yf: (x, j) => 60 + hash(j * 2.3) * 760 + 24 * Math.sin(x * .004 + j), len: 420, w: 8, cols: ['#7F95DE', '#5466BC', '#A9C6F5'], k: .25 + .75 * bl }));
      D.layer(.8, () => { X.cityRow(g, -900, 720, 1010, { seed: 31, h0: 170, h1: 420 }); X.cityRow(g, 1420, 3000, 1010, { seed: 37, h0: 150, h1: 380 }); });
      D.layer(1, () => {
        shade(g, blobP([[-200, 1300], [240, 1010], [620, 850], [TX, TY - 14], [1480, 860], [1860, 1020], [2300, 1300]]), '#58DDB9', C.mintD, 0, -14);
        for (const [x, y, h] of [[430, 965, 170], [610, 905, 190], [790, 868, 150], [1330, 862, 170], [1500, 900, 190], [1690, 980, 170]]) WN.bendTree(g, x, y, h, .7 * s + .08 * Math.sin(u * 8 + x), { col: C.mint, colD: '#1E9C78' });
        // 탑: 위로 갈수록 더 휜다
        const ox = (h) => 62 * s * (h / 560) ** 2, pt = (h, d) => [TX + tz * .4 + ox(h) + d, TY - h]; const L = [], R = []; for (let h = -10; h <= 420; h += 30) { const w = lerp(26, 15, h / 420); L.push(pt(h, -w)); R.unshift(pt(h, w)); } shade(g, polyP([...L, ...R]), C.cream, C.creamD, 12, 0);
        shade(g, rrectP(TX - 130, TY - 46, 260, 60, 14), C.lilac, C.lilacD, 0, 10);
        const [px, py] = pt(400, 0); g.save(); g.translate(px, py); g.rotate(.24 * s); shade(g, rrectP(-78, -54, 156, 92, 34), C.cream, C.creamD, 14, 8); fillP(g, rrectP(-78, -24, 156, 22, 4), C.ink); fillP(g, rrectP(-78, 8, 156, 9, 3), C.coral); shade(g, rrectP(-46, -92, 92, 44, 14), C.creamD, '#DCC49F', 8, 4); const an = []; for (let i = 0; i <= 8; i++) an.push([22 * s * (i / 8) ** 2, -92 - i * 22]); line(g, an, C.creamD, 11); line(g, an.slice(4), C.coral, 8); fillP(g, circleP(an[8][0], an[8][1], 9), C.coral); g.restore();
        // 루페: 왼팔로 탑을 붙잡고 바람에 날린다
        const fl = eo(seg(u, uF - .05, uF + .4)), [hx, hy] = pt(165, 16), th = lerp(6, -46, fl) + (fl > .5 ? 6 * Math.sin(u * 15) : 0), a = (th * Math.PI) / 180, r = 122; drawLupe(g, hx + Math.cos(a) * r + lerp(0, 4, fl), hy + Math.sin(a) * r + 2, 190, u, { look: [[0, [-.6, -.3]], [uF, [-.9, 0]]], wide: [[uF - .1, 0], [uF + .2, 1]], tilt: th, armL: 1.57, armR: [[uF - .1, .5], [uF + .2, 1.9]] }, t);
      });
      D.layer(1.15, () => {
        WN.gust(g, { x0: -1200, x1: 3200, n: 22, t, sp: 2600, yf: (x, j) => 40 + hash(j * 3.1) * 900 + 20 * Math.sin(x * .004 + j), len: 520, w: 12, cols: [C.cream, '#CFE0FB'], k: Math.max(0, bl - .2) * 1.25, seed: 5 });
        for (let i = 0; i < 16; i++) { if (i / 16 > bl) break; const q = (hash(i) + u * (.42 + .3 * hash(i + 3))) % 1, x = -300 + q * 2700, y = 120 + hash(i + 6) * 700 + 60 * Math.sin(q * 9 + i); g.save(); g.translate(x, y); g.rotate(u * 7 + i); fillP(g, i % 3 ? ellipseP(0, 0, 13, 6) : rrectP(-15, -10, 30, 20, 2), [C.mint, '#FFF9EF', C.sand][i % 3 ? (i % 2 ? 0 : 2) : 1]); g.restore(); }
      });
    },
  }, { type: 'ring', at: at(c10, s10), d: .95 });
  ev(a11 + .5, 'wind', { d: 2 }); ev(a11 + uF, 'wind', { d: 3 }); ev(a11 + uF, 'whoosh', { d: .8 }); ev(a11 + uF + .1, 'servo');

  // ── 12) 밤새 덜컹이는 빈집의 창문들 (달이 빠르게 건너간다)
  const d12 = a13 - a12, uD = wd('l79', '덜컹') - a12, WP = [460, 360, 620, 500], A12 = [[0, [1150, 470]], [uD, [880, 500]], [d12 + 1, [800, 520]]]; z = [[0, .95], [uD, 1.35], [d12 + 1, 1.75]];
  const rat = (u, i) => { const b = u < uD - 1.2 ? .35 : 1, on = Math.sin(u * 5.2 + i * 1.3) > -.25 ? 1 : .2, f = Math.floor(u * 24); return [(hash(f * 1.7 + i) - .5) * 9 * b * on, (hash(f * 2.9 + i + 7) - .5) * 5 * b * on]; };
  add(a12, {
    bg: C.night, cam: { at: A12, zoom: z }, fov: fz(13, z),
    draw(D, u, t) {
      const g = D.g; D.stars(77, 130); D.layer(.35, () => { const q = u / (d12 + .5); B.moon(g, 1380 + q * 560, 330 - 150 * Math.sin(Math.PI * (.2 + q * .6)), 66, { phase: .8, sun: [-.8, -.3] }); X.cloudSea(g, -800, 3000, 790, { r: 70, t: t * 6, seed: 9, cols: ['#3A4287', '#5C65AC', '#7F87C4'] }); });
      D.layer(.7, () => WN.gust(g, { x0: -600, x1: 2900, n: 20, t, sp: 2000, yf: (x, j) => 40 + hash(j * 2.3) * 860, len: 420, w: 7, cols: ['#4A5296', '#8A90CC'] }));
      D.layer(1, () => {
        const EX = 1370; g.fillStyle = '#20265A'; g.fillRect(EX, -1800, 46, 5000); g.fillStyle = '#343C86'; g.fillRect(-2400, -1800, EX + 2400, 5000);
        for (let r = -2; r <= 2; r++) { g.fillStyle = '#2A3172'; g.fillRect(-2400, 300 + r * WP[3] + 218, EX + 2400, 20); }
        for (let r = -2; r <= 2; r++) for (let c = -3; c <= 1; c++) {
          const x = 800 + (c - 0) * WP[2] - WP[0] / 2 + (c === 1 ? -60 : 0), y = 520 + r * WP[3] - WP[1] / 2; if (c === 1 && x + WP[0] > EX) continue; const i = r * 7 + c * 3 + 20, home = r === 0 && c === 0, [jx, jy] = rat(u, i);
          g.save(); g.beginPath(); g.rect(x, y, WP[0], WP[1]); g.clip(); g.fillStyle = C.deep; g.fillRect(x, y, WP[0], WP[1]);
          if (home) { g.fillStyle = '#262D6A'; g.fillRect(x, y, WP[0], WP[1]); g.fillStyle = '#1F2559'; g.fillRect(x, y + 270, WP[0], 200); X.photo(g, x + 92, y + 96, 92, { fr: '#8A8DC8', frost: .7 }); X.chair(g, x + 120, y + 392, { col: '#5A5F9E', colD: '#484C87', k: .55 }); X.chair(g, x + 388, y + 392, { col: '#5A5F9E', colD: '#484C87', k: .55, flip: true }); shade(g, rrectP(x + 110, y + 274, 290, 14, 5), '#8B6F8A', '#6E5674', 0, 5); X.pot(g, x + 254, y + 275, 104, { state: 'frozen' }); }
          else { const k = hash(i) < .5; fillP(g, rrectP(x + (k ? 0 : WP[0] - 110), y - 10, 110, WP[1] + 20, 6), k ? '#4C4388' : '#3B4A8C'); if (hash(i + 2) < .5) { fillP(g, rrectP(x + 190, y + 290, 60, 80, 8), '#5E549E'); for (const a of [-.6, -.2, .25, .6]) line(g, [[x + 220, y + 292], [x + 220 + Math.sin(a) * 100, y + 292 - Math.cos(a) * 100]], '#3A5A8C', 12); } }
          X.frost(g, x, y, WP[0] / 2, WP[1], home ? .5 : .75, i); X.frost(g, x + WP[0] / 2, y, WP[0] / 2, WP[1], home ? .5 : .75, i + 3); g.restore();
          // 덜컹이는 창틀 두 짝
          for (const s of [0, 1]) { const sx = x + s * (WP[0] / 2) + jx * (s ? 1 : -.8), sy = y + jy * (s ? -1 : 1), w = WP[0] / 2; for (const [a, b, e, f] of [[sx, sy, w, 15], [sx, sy + WP[1] - 15, w, 15], [sx, sy, 15, WP[1]], [sx + w - 15, sy, 15, WP[1]]]) { g.fillStyle = s ? '#8A8DC8' : '#A9ACDD'; g.fillRect(a, b, e, f); } fillP(g, rrectP(s ? sx + 22 : sx + w - 32, sy + WP[1] / 2 - 26, 10, 52, 5), C.cream); }
          fillP(g, rrectP(x - 18, y - 18, WP[0] + 36, 14, 3), '#5A61A0'); fillP(g, rrectP(x - 24, y + WP[1] + 4, WP[0] + 48, 20, 4), '#5A61A0');
          if (Math.abs(jx) > 2.6) for (const s of [-1, 1]) for (let m = 0; m < 3; m++) line(g, [[x + (s > 0 ? WP[0] + 34 : -34), y + 110 + m * 60], [x + (s > 0 ? WP[0] + 54 : -54), y + 100 + m * 70]], C.cream, 6);
        }
      });
      D.layer(1.2, () => WN.gust(g, { x0: -900, x1: 3200, n: 9, t, sp: 2600, yf: (x, j) => 60 + hash(j * 3.1) * 880, len: 460, w: 8, cols: ['#8A90CC', '#B8BCE6'], seed: 8 }));
    },
  }, { type: 'cut' });
  ev(a12 + .2, 'wind', { d: 3 }); for (const q of [.5, uD, uD + .35, uD + .75]) ev(a12 + q, 'click'); ev(a12 + uD, 'rumble', { d: 1.2 });

  // ── 13) 이 바람은 어디까지? 불 꺼진 서울에서 위로 올려다본다 (위로 갈수록 바람 줄이 드물다)
  const d13 = S('l81') - a13, uQ = wd('l80', '어디까지') - a13, A13 = [[0, [1000, 690]], [.8, [980, 640]], [d13, [960, 355]]]; z = [[0, 1.25], [.8, 1.15], [d13, .96]]; const p13 = at(camAt(A13, z, 0), [1060, 700]);
  add(a13, {
    bg: C.night, cam: { at: A13, zoom: z }, fov: fz(4.2e4, z),
    draw(D, u, t) {
      const g = D.g; D.layer(.4, () => { g.fillStyle = C.night; g.fillRect(-3000, -3000, 8000, 7000); g.fillStyle = C.n2; g.fillRect(-3000, 330, 8000, 4000); g.fillStyle = C.n3; g.fillRect(-3000, 640, 8000, 4000); }); D.stars(91, 90, .18, {});
      D.layer(.7, () => X.cloudSea(g, -900, 3000, 1010, { r: 76, t: t * 3, seed: 5, cols: ['#3A4287', '#5C65AC', '#7F87C4'] }));
      const lay = (y, j, n) => WN.gust(g, { x0: -900, x1: 3000, n, t, sp: 1500 - j * 190, yf: (x, q) => y + (hash(q * 1.9 + j) - .5) * 150 + 22 * Math.sin(x * .003 + j), len: 420 - j * 40, w: 10 - j * 1.2, cols: j < 2 ? ['#8A90CC', '#CFE0FB', '#B8BCE6'] : ['#5C65AC', '#8A90CC'], seed: j * 11 + 3 });
      D.layer(1, () => { lay(880, 0, 11); lay(730, 0, 12); X.slab(g, 1060, 750, 600, { night: true, lights: 0 }); lay(690, 1, 6); lay(560, 1, 9); lay(400, 2, 7); lay(220, 3, 5); lay(20, 4, 3); lay(-190, 5, 2); });
      const L = D.lupeLens(); if (u > uQ - .1) D.sight(L, [L[0] + 620, 70], uQ - .1, { dur: .8 });
    },
    lupe: { at: [[0, [390, 560]], [d13, [390, 640]]], size: 250, keys: { look: [[0, [.5, .2]], [.9, [.6, -.9]]], zoom: [[uQ - .5, 0], [uQ - .1, 1]], tilt: [[.7, 0], [1.1, 12]], armR: [[uQ - .1, .35], [uQ + .3, 2.3]] } },
  }, { type: 'out', at: p13, d: 1 });
  ev(a13 + uQ - .4, 'servo'); ev(a13 + uQ - .1, 'sight', { n: 14, dur: .8 });
}
