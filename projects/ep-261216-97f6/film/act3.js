// 3막 「봄인데 물이 언다」 (l32~l48). 태양에 가까워져도 춥다(공기는 땅이 데운다) → 몸의 적응보다 두 배 빠르다 → 활주로는 나흘 남짓, 8명 중 1명 → 온 세계가 보낸 비행기, 마지막 차례의 지우네.
import { C, TAU, circleP, rrectP, ellipseP, polyP, blobP, fillP, shade, sparkle, line, ring, mixCol } from '../kit/flat.js';
import * as B from '../kit/bodies.js';
import * as G from '../kit/ground.js';
import * as SC from '../kit/scale.js';
import * as X from '../kit/sky-seoul.js';
import { drawLupe } from '../kit/lupe.js';

// ── 이 막의 모양
const clampV = (v, a, b) => Math.max(a, Math.min(b, v));
// 온도계: (x, y) 바닥 가운데, 높이 h, 온도 T(−20~20도)
const thermo = (g, x, y, h, T, k = 1) => {
  if (k <= 0) return; const r = h * .15, w = h * .15, col = T >= 10 ? C.coral : T >= 5 ? '#FF9A8F' : T >= 0 ? C.lilac : C.blue, cd = T >= 10 ? C.coralD : T >= 5 ? C.coral : T >= 0 ? C.lilacD : C.blueD;
  g.save(); g.translate(x, y); g.scale(k, k); g.translate(0, -r * 1.35);
  const body = new Path2D(); body.addPath(rrectP(-w, -h + r * 1.6, w * 2, h - r, w)); body.addPath(circleP(0, 0, r * 1.35)); fillP(g, body, C.creamD); g.save(); g.clip(body); g.translate(-h * .03, 0); fillP(g, body, C.cream); g.restore();
  const top = -h + r * 1.6 + w * .8, len = -top - r * .4, f = clampV((T + 20) / 40, .04, 1); fillP(g, rrectP(-w * .42, top, w * .84, len + r * .6, w * .42), '#C6D5F6');
  fillP(g, rrectP(-w * .42, -r * .4 - len * f, w * .84, len * f + r * .6, w * .42), col); fillP(g, circleP(0, 0, r * .92), cd); fillP(g, circleP(-r * .1, -r * .1, r * .74), col);
  for (let i = 0; i <= 8; i++) fillP(g, rrectP(w * .5, -r * .4 - len * (i / 8) - 1.5, i % 2 ? w * .25 : w * .42, 3, 1), C.night); g.restore();
};
const bubble = (g, x, y, r, col, cd, hi) => { shade(g, circleP(x, y, r), col, cd, r * .13, r * .13); fillP(g, ellipseP(x - r * .42, y - r * .46, r * .2, r * .11, -.7), hi); };
const tent = (g, x, y, s, col = C.coral, cd = C.coralD, k = 1) => { if (k <= 0) return; g.save(); g.translate(x, y); g.scale(k, k); fillP(g, polyP([[-s * .62, 0], [-s * .08, -s * .72], [s * .62, 0]]), cd); fillP(g, polyP([[-s * .62, 0], [-s * .08, -s * .72], [s * .2, 0]]), col); fillP(g, polyP([[-s * .3, 0], [-s * .09, -s * .46], [s * .03, 0]]), C.night); line(g, [[-s * .08, -s * .72], [-s * .08, -s * .86]], C.cream, s * .04); g.restore(); };
const suitcase = (g, x, y, s, col, cd) => { line(g, [[x - s * .18, y - s * .9], [x - s * .18, y - s * 1.3], [x + s * .18, y - s * 1.3], [x + s * .18, y - s * .9]], C.ink, s * .08); shade(g, rrectP(x - s * .4, y - s, s * .8, s * .94, s * .12), col, cd, s * .1, 0); for (const d of [-.16, .12]) fillP(g, rrectP(x + s * d, y - s * .9, s * .06, s * .74, 1), cd); for (const d of [-.26, .26]) fillP(g, circleP(x + s * d, y - s * .05, s * .07), C.ink); };
// 500m 씩 오르는 산길: 계단마다 텐트 자리. 460px = 1km
const CAMP = [[420, 900], [800, 670], [1180, 440], [1560, 210], [1940, -20]];
const SLOPE = [[-1400, 1500], [-1400, 1330], [-900, 1180], [-300, 1120], [60, 1010], [330, 900], [510, 900], [600, 800], [650, 780], [710, 670], [890, 670], [960, 600], [1010, 545], [1090, 440], [1270, 440], [1350, 350], [1400, 320], [1470, 210], [1650, 210], [1730, 120], [1850, -20], [2030, -20], [2400, -420], [2900, -760], [2900, 1500]];
const mountainside = (g) => {
  const P = polyP(SLOPE); fillP(g, P, '#9D98CC'); g.save(); g.clip(P);
  for (let i = 0; i < 5; i++) { const [x, y] = CAMP[i]; fillP(g, polyP([[x + 90, y], [x + 190, y + 190], [x + 120, y + 360], [x + 300, y + 900], [x + 560, y + 900], [x + 470, y - 230], [x + 280, y - 230]]), i % 2 ? '#8F8ABF' : '#948FC4'); }
  for (let i = 0; i < 30; i++) { const s = Math.sin(i * 91.7) * 43758.5, a = s - Math.floor(s), s2 = Math.sin(i * 47.3) * 2358.5, b = s2 - Math.floor(s2), x = 100 + a * 2300, y = 1060 - (x - 300) * .6 + b * 620; fillP(g, polyP([[x, y], [x + 46, y - 22], [x + 92, y], [x + 60, y + 14]]), '#7B76AF'); }
  g.restore();
  for (const [x, y] of CAMP) { fillP(g, polyP([[x - 96, y + 4], [x - 84, y - 9], [x + 88, y - 9], [x + 104, y + 4], [x + 70, y + 22], [x + 30, y + 12], [x - 20, y + 26], [x - 60, y + 12]]), C.cream); }
};
const TRAIL = [[[420, 892], [510, 894], [600, 798], [650, 778], [710, 668], [800, 662]], [[800, 662], [890, 666], [960, 598], [1010, 543], [1090, 438], [1180, 432]]];
const pathAt = (i, s) => { const P = TRAIL[i], x = P[0][0] + (P[5][0] - P[0][0]) * clampV(s, 0, 1); let j = 0; while (j < 4 && x > P[j + 1][0]) j++; const [x0, y0] = P[j], [x1, y1] = P[j + 1]; return [x, y0 + ((y1 - y0) * (x - x0)) / (x1 - x0)]; };
const hiker = (g, x, y, h, walking, ph, mood = 'calm') => { const s = h / 180; fillP(g, rrectP(x - 42 * s, y - 138 * s, 34 * s, 56 * s, 12 * s), C.lilacD); G.person(g, x, y, h, walking ? 'walk' : 'stand', { top: C.mint, low: '#3A428A', phase: ph, mood }); fillP(g, ellipseP(x - 2 * s, y - 192 * s, 22 * s, 13 * s), C.coral); fillP(g, rrectP(x - 25 * s, y - 188 * s, 48 * s, 9 * s, 4 * s), C.cream); fillP(g, circleP(x - 2 * s, y - 207 * s, 6 * s), C.cream); };
// 동쪽을 보는 절벽(서울이 왼쪽)
const eastCliff = (g, cx, yTop, yBot, o = {}) => { g.save(); g.translate(cx * 2, 0); g.scale(-1, 1); X.cliff(g, cx, cx + 3600, yTop, yBot, { road: false, ...o }); g.restore(); };
// 위에서 본 작은 비행기(지구 둘레)
const jet = (g, x, y, s, a, col = C.cream) => { g.save(); g.translate(x, y); g.rotate(a); fillP(g, polyP([[s, 0], [s * .6, s * .16], [s * .2, s * .16], [-s * .25, s * .95], [-s * .5, s * .95], [-s * .25, s * .16], [-s * .75, s * .14], [-s * .98, s * .42], [-s * 1.12, s * .42], [-s, 0], [-s * 1.12, -s * .42], [-s * .98, -s * .42], [-s * .75, -s * .14], [-s * .25, -s * .16], [-s * .5, -s * .95], [-s * .25, -s * .95], [s * .2, -s * .16], [s * .6, -s * .16]]), col); g.restore(); };

export function build(add, K, F) {
  const { S, E, wd, ev, chapter, clock, big, fact, myth, seg, env, eo, eio, spr, wob, roll, track, hash, lerp } = K;
  const fz = (m, zoom) => zoom.map(([u, z]) => [u, m / z]);
  const at = (cam, p) => [(p[0] - cam[0]) * cam[2] + 960, (p[1] - cam[1]) * cam[2] + 540];
  const shiver = (u0, u1, a = 4, st = .07) => { const k = [[u0, 0]]; let i = 0; for (let u = u0 + st; u < u1; u += st) k.push([u, (i++ % 2 ? -1 : 1) * a]); return k; };
  let z;

  // ── 막 카드
  const c0 = S('l32') - .5, c1 = c0 + 4.7;
  chapter(c0, c1, '3막', '3일 뒤', '봄인데 물이 언다');
  clock(S('l32') - .4, '3일 뒤');

  const a1 = S('l32') - .4, a2 = wd('l33', '일억') - .3, a4 = S('l35') - .15, a5 = S('l36') - .1, a6 = S('l37') - .15, a7 = S('l38') - .15, a8 = S('l39') - .2, a9 = S('l40') - .2, a10 = S('l41') - .15, a11 = S('l42') - .15, a12 = S('l43') - .1, a13 = S('l44') - .15, a14 = S('l45') - .1, a15 = S('l46') - .15, a15b = wd('l46', '이백') - .35, a16 = S('l47') + .2, a17 = S('l48') - .05, aEnd = S('l49');

  // 흔한 오해: 카드가 걷히면서부터 땅이 나오기 전까지. 밝은 하늘에서도 읽히게 밤색 판
  const m0 = c1 - .35, m1 = a4 + .1, MY = '높이 오를수록 태양에 가까워 덥다?';
  K.overlay((g, t) => { const a = env(t, m0, m1, .4, .3); if (a <= 0) return; g.font = '700 52px "Pretendard"'; const w = (g.measureText(MY).width + 90) * eo(a * 1.3); fillP(g, rrectP(960 - w / 2, 66, w, 164, 26), C.night); });
  myth(m0, m1, MY, wd('l34', '티가'));

  // ── 1) 해 쪽으로 떠오른 서울 (표시용 그림): 더워야 할 것 같다
  const d1 = a2 - a1, fan = []; for (let u = 3.4, i = 0; u < d1 + 1.2; u += .17) fan.push([u, i++ % 2 ? 1.2 : 2.3]);
  z = [[0, 1], [d1 + 1, 1.12]];
  add(a1, {
    bg: '#4B7CEA', light: true, cam: { at: [[0, [960, 580]], [d1 + 1, [1010, 520]]], zoom: z }, fov: fz(5.4e4, z),
    draw(D, u, t) {
      const g = D.g; D.layer(.35, () => { B.sun(g, 1600, 330, 190, { glow: .8 + .05 * Math.sin(t * 2.4), g1: '#8FB4F8', g2: '#6A95F0' }); });
      D.layer(.5, () => { X.cloudSea(g, -600, 2800, 900, { r: 70, t, seed: 21, cols: ['#8FA9F0', '#DCE6FB', C.cream] }); });
      D.layer(1, () => { X.slab(g, 960, 690 - u * 6, 820); });
    },
    lupe: { at: [[0, [330, 480]]], size: 240, keys: { look: [[0, [.8, -.5]]], armR: fan, tilt: [[3, 0], [3.5, -7]], wide: .3 } },
    after(D, u, t) { D.screen((g) => { for (let i = 0; i < 2; i++) { const q = (u * .9 + i / 2) % 1; fillP(g, ellipseP(250 - i * 14, 410 + q * 120, 7 * (1 - q * .5), 11 * (1 - q * .5)), C.day3); } }); },
  }, { type: 'ring', at: at([840, 565, 2.1], [840, 608]), d: .9 });

  // ── 2) 태양까지 1억 5천만 km: 실제 비율(화면 폭 3억 km, 해는 점). 3km 는 티도 나지 않는다
  const d2 = a4 - a2, uI = S('l34') - a2 - .05, SU = [420, 700], EA = [1330, 404], AU = 957;
  z = [[0, 2.8], [.85, 2.6], [1.95, 1], [uI + .4, 1], [d2, 1.07]]; const e2 = [1030, 520, 1.07];
  add(a2, {
    bg: 'night', cam: { at: [[0, EA], [.85, [1322, 408]], [1.95, [960, 540]], [uI + .4, [960, 540]], [d2, [e2[0], e2[1]]]], zoom: z }, fov: fz(3e11, z),
    draw(D, u, t) {
      const g = D.g; D.stars(33, 150); const iz = 1 / D.cam.zoom;
      D.layer(1, () => {
        for (const [k, c] of [[.387, '#4A4F96'], [.723, '#4A4F96'], [1, '#5D63AE']]) B.orbit(g, SU[0], SU[1], AU * k, AU * k, 0, c, { w: 3 * iz, dash: [3 * iz, 12 * iz] });
        fillP(g, circleP(SU[0] - 60 - 240, SU[1] + 205, 5), C.rock); fillP(g, circleP(SU[0] + 360, SU[1] - 590, 6), C.creamD);
        const p = 1 + .05 * Math.sin(t * 2.2); fillP(g, circleP(...SU, 66 * p), C.n2); fillP(g, circleP(...SU, 38 * p), C.n3); fillP(g, circleP(...SU, 6), C.sun); sparkle(g, ...SU, 26, C.sun); fillP(g, circleP(...SU, 4.5), C.cream);
        B.marker(g, ...EA, 7 * Math.max(.62, iz), C.mint);
      });
      const A = D.at(EA), Z = D.at(SU); D.sight([lerp(A[0], Z[0], .03), lerp(A[1], Z[1], .03)], [lerp(A[0], Z[0], .95), lerp(A[1], Z[1], .95)], .5, { dur: 1.3, col: C.cream, r: 4.5 });
      D.label([lerp(SU[0], EA[0], .48), lerp(SU[1], EA[1], .48)], 1, null, '태양까지 1억 5천만 km', { t0: 1.55, dx: -60, dy: -120 });
      const k = seg(u, uI, uI + .6); if (k > 0) D.screen((h) => SC.inset(h, A[0], A[1], 1655, 620, 178, k, (q) => {
        q.fillStyle = '#4B7CEA'; q.fillRect(-200, -200, 400, 400); X.puff(q, -110 + u * 4, -95, 100); X.puff(q, 120 - u * 4, -40, 80); q.fillStyle = '#4CCBA0'; q.fillRect(-200, 104, 400, 200);
        fillP(q, ellipseP(0, 130, 128, 18), C.sandD); fillP(q, ellipseP(0, 131, 120, 14), '#3B3566'); X.slab(q, 0, lerp(104, 6, eio(seg(u, uI + .3, uI + 1.7))), 236);
      }));
      D.ring(EA, 1, 30, { t0: d2 - .95 });
    },
    lupe: { at: [[uI - .7, [1120, 1290]], [uI - .1, [1120, 770]], [d2, [1130, 765]]], size: 200, keys: { look: [[0, [.9, -.4]]], zoom: [[uI + .3, 0], [uI + .7, 1]], tilt: [[uI + 1.7, 0], [uI + 2.1, 12]] } },
  }, { type: 'out', at: [960, 540], d: .85 });
  ev(a2 + .5, 'sight', { n: 14, dur: 1.2 }); ev(a2 + uI + .1, 'pop'); ev(a2 + uI + .35, 'servo'); ev(a4 - .9, 'lock');

  // ── 4) 공기를 데우는 건 햇빛에 달궈진 땅: 햇살은 공기를 그냥 지나고, 땅이 달궈지고, 방울이 오른다
  fact(S('l35') + .25, E('l37') - .1, 'NASA');
  const d4 = a5 - a4, uR = .2, uH = wd('l35', '햇빛에') - a4 + .1, GY = 850, mb = (u) => { const k = seg(u, uH + .5, d4 + .3); return [980, lerp(GY + 40, 470, k * k * .4 + k * .6), lerp(40, 92, eo(k * 1.4))]; };
  z = [[0, 1.22], [uH, 1.12], [d4 + 1, 1]]; const z4 = Math.exp(track(z.map(([u, v]) => [u, Math.log(v)]))(d4));
  const cy4 = [[0, [960, 700]], [uH, [960, 660]], [d4 + 1, [960, 540]]], c4 = track(cy4)(d4);
  add(a4, {
    bg: 'day', light: true, cam: { at: cy4, zoom: z }, fov: fz(400, z),
    draw(D, u, t) {
      const g = D.g; D.layer(.3, () => { G.sky(g, 'day', { horizon: 760 }); G.skyClouds(g, 83, 4, { drift: u * 8, h: 200, y0: 150, x0: -100, w: 1000 }); }); D.layer(.6, () => G.hills(g, 800, '#58DDB9', C.mintD, 7));
      D.layer(1, () => {
        g.fillStyle = C.mint; g.fillRect(-900, GY - 26, 4000, 900); for (let i = 0; i < 9; i++) if (Math.abs(i - 4) > 1) G.tree(g, 40 + i * 235, GY - 14, 110 + hash(i) * 40);
        const gr = ellipseP(960, GY + 290, 1500, 310); shade(g, gr, C.sand, C.sandD, 0, -14); const k = eo(seg(u, uH - .1, uH + 1.5)); g.save(); g.clip(gr); if (k > 0) { fillP(g, ellipseP(960, GY + 200, 1180 * k, 250 * k), '#F79A6B'); fillP(g, ellipseP(960, GY + 190, 860 * k, 200 * k), '#FF8468'); fillP(g, ellipseP(960, GY + 170, 520 * k, 140 * k), C.coral); } for (let i = 0; i < 24; i++) fillP(g, rrectP(-100 + hash(i) * 2100, GY + 20 + hash(i + 30) * 260, 50 + hash(i + 9) * 60, 8, 4), k > hash(i + 4) ? C.coralD : C.sandD); g.restore();
        // 그냥 지나치는 공기(옅은 방울은 그대로)
        for (let i = 0; i < 13; i++) { const x = 120 + i * 140 + 24 * Math.sin(t * .7 + i), y = 300 + hash(i + 3) * 400 + 14 * Math.sin(t + i * 2), r = 22 + 16 * hash(i + 11); ring(g, x, y, r, '#CFE0FB', 5); fillP(g, ellipseP(x - r * .35, y - r * .35, r * .2, r * .12, -.7), '#CFE0FB'); }
        // 해에서 뻗은 햇살: 공기 방울을 그냥 지나 땅에 닿는다
        const sx = 1640, sy = 290; for (let i = 0; i < 8; i++) { const ex = 130 + i * 205, ey = GY + 20 + Math.abs(ex - 960) * .03, len = Math.hypot(ex - sx, ey - sy), ux = (ex - sx) / len, uy = (ey - sy) / len, far = lerp(170, len, eio(seg(u, uR + i * .05, uR + 1.5 + i * .05))); for (let s = 170 + ((u * 150) % 64) - 64; s < far; s += 64) { const a = Math.max(170, s), b = Math.min(far, s + 40); if (b - a > 2) line(g, [[sx + ux * a, sy + uy * a], [sx + ux * b, sy + uy * b]], '#FFE9B8', 8); } if (far >= len - 1) fillP(g, ellipseP(ex, ey, 34 + 5 * Math.sin(t * 5 + i), 9), '#FFE9B8'); }
        B.sun(g, sx, sy, 88, { glow: .75, g1: '#A9C6F8', g2: '#82AAF5' });
        // 따뜻한 공기 방울
        for (let i = 0; i < 12; i++) { const T0 = uH + .7 + hash(i) * 1.5, q = (u - T0) / 2.6; if (q <= 0) continue; const x = 200 + i * 138 + (i > 5 ? 60 : -40) + 20 * Math.sin(t * 1.6 + i), y = GY + 20 - q * 620; bubble(g, x, y, (18 + 22 * hash(i + 6)) * Math.min(1, q * 5), C.coral, C.coralD, '#FFB3A6'); }
        const [x, y, r] = mb(u); if (u > uH + .5) bubble(g, x, y, r, C.coral, C.coralD, '#FFB3A6');
        g.save(); g.clip(gr); fillP(g, ellipseP(980, GY + 40, 70 * seg(u, uH + .4, uH + .7) * (1 - seg(u, uH + 1.2, uH + 1.8)), 18), C.coralD); g.restore();
      });
    },
  }, { type: 'ring', at: at(e2, EA), d: .9 });
  ev(a4 + uH, 'whoosh', { d: .7 }); for (let i = 0; i < 4; i++) ev(a4 + uH + .7 + i * .33, 'pop');

  // ── 5) 땅에서 멀어진 공기 방울: 커지면서 식는다 (방울을 따라 올라간다)
  const d5 = a6 - a5, uW = wd('l36', '넓게') - a5 - .1, uC = wd('l36', '식습니다') - a5 - .2, by = track([[0, 880], [d5 + 1, -1150]]), r5 = track([[0, 128], [uW, 170], [uC + .5, 282], [d5 + 1, 300]]), off = track([[0, -190], [uW, -60], [d5, 10]]);
  const COL = (k) => (k < .5 ? [mixCol('#FF6E61', '#FFD9B8', k * 2), mixCol('#E04E47', '#EDB98F', k * 2)] : [mixCol('#FFD9B8', '#BFE0FF', k * 2 - 1), mixCol('#EDB98F', '#8DBDF2', k * 2 - 1)]);
  add(a5, {
    bg: C.day, light: true, cam: (u) => ({ at: [960 + u * 8, by(u) + off(u)], zoom: 1 + .012 * u }), fov: 3200,
    draw(D, u, t) {
      const g = D.g; D.layer(1, () => { X.skyBands(g, { y0: 1180, ppk: 600 }); X.field(g, { y: 1180 }); });
      D.layer(.7, () => { for (let i = 0; i < 9; i++) X.puff(g, 120 + hash(i * 3.3) * 1800, 560 - i * 210, 190 + hash(i) * 170); });
      D.layer(1, () => {
        const x = 800 + 18 * Math.sin(u * 1.7), y = by(u), r = r5(u), k = seg(u, uW - .4, uC + .6), [a, b] = COL(k); bubble(g, x, y, r, a, b, k > .7 ? '#F1F8FF' : '#FFE3D2');
        const J = lerp(16, 4, k), sp = lerp(5, 1.4, k); for (let i = 0; i < 24; i++) { const an = i * 2.4, q = Math.sqrt((i + .5) / 24) * (r - 34); fillP(g, circleP(x + Math.cos(an) * q + J * Math.sin(t * sp + i * 1.7), y + Math.sin(an) * q + J * Math.cos(t * sp * .9 + i * 2.3), 10), k > .62 ? C.blue : k > .3 ? C.coral : C.cream); }
        const kc = eo(seg(u, uC, uC + .7)); if (kc > 0) for (let i = 0; i < 11; i++) { const an = (i / 11) * TAU + .3; X.crystal(g, x + Math.cos(an) * (r - 8), y + Math.sin(an) * (r - 8), (44 + 34 * hash(i)) * kc, an + (hash(i + 4) - .5) * .7, .2); }
        for (let i = 0; i < 8; i++) { const p = (u * .9 + i / 8) % 1; fillP(g, rrectP(x - 150 + hash(i) * 300, y + r + 40 + p * 190, 8, 46 * (1 - p), 4), '#CFE0FB'); }
      });
    },
    lupe: { at: [[0, [1500, 600]], [uW, [1490, 470]], [d5 + 1, [1500, 430]]], size: 240, keys: { look: [[0, [-.9, .7]], [uW, [-.9, .1]], [d5, [-.9, .1]]], wide: [[uW, 0], [uW + .5, .8], [uC + .4, .8]], tilt: [[0, -6], [uC, -6], ...shiver(uC + .1, d5 + 1, 4).slice(1)] } },
  }, { type: 'ring', at: at([c4[0], c4[1], z4], mb(d4)), d: 1 });
  ev(a5 + uW, 'whoosh', { d: 1 }); ev(a5 + uC + .1, 'sparkle');

  // ── 6) 1km 오를 때마다 온도계가 한 칸씩 (세로만 실제 비율, 330px = 1km)
  const R6 = { y0: 1000, ppk: 330 }, d6 = a7 - a6, uT = [.25, wd('l37', '일') - a6, wd('l37', '오를') - a6, wd('l37', '약') - a6 - .15], T6 = [15, 8.5, 2, -4.5], s6 = [1170, X.yOf(3, R6)];
  z = [[0, 1.5], [uT[1], 1.3], [uT[3] + .2, .83], [d6 + 1, .86]]; const e6 = [960, 385, Math.exp(track(z.map(([u, v]) => [u, Math.log(v)]))(d6))];
  add(a6, {
    bg: C.day, light: true, cam: { at: [[0, [800, 860]], [uT[1], [840, 740]], [uT[3] + .2, [960, 395]], [d6, [960, 385]]], zoom: z }, fov: fz(5818, z),
    draw(D, u, t) {
      const g = D.g; D.layer(1, () => {
        X.skyBands(g, R6); for (const [x, y, w] of [[1500, 760, 260], [180, 420, 200], [1700, 60, 240], [1060, 560, 190]]) X.puff(g, x + u * 10, y, w); X.field(g, { y: 1010 });
        X.ruler(g, { ...R6, x: 420, max: 4, w: 112, fs: 48 });
        T6.forEach((T, i) => { const k = spr(u, uT[i], 15, 8), y = X.yOf(i, R6); if (k <= 0) return; X.level(g, 482, lerp(482, 880, eo(seg(u, uT[i], uT[i] + .4))), y, C.cream, 5); const Tn = i ? lerp(T6[i - 1], T, eio(seg(u, uT[i] + .15, uT[i] + .7))) : T; thermo(g, 740, y - 4, 232, Tn, k); if (i) { const q = eo(seg(u, uT[i] + .3, uT[i] + .7)), yb = y + 60; if (q > 0) fillP(g, polyP([[602, yb - 34], [628, yb - 34], [628, yb + 8 * q], [648, yb + 8 * q], [615, yb + 46 * q], [582, yb + 8 * q], [602, yb + 8 * q]]), i > 2 ? C.blueD : i > 1 ? C.lilacD : C.coral); } });
        X.slab(g, s6[0], s6[1] + 4 * Math.sin(t), 400);
      });
      if (u > d6 - .85) D.ring([s6[0], s6[1] - 8], 1, 62, { t0: d6 - .85 });
    },
  }, { type: 'cloud', d: .9 });
  big(wd('l37', '약') - .25, a7 + .15, '−6.5', '도', { x: 1510, y: 620, size: 200, tag: '1 km마다', tagCol: C.night }); uT.slice(1).forEach((u) => ev(a6 + u + .1, 'tick')); ev(a7 - .83, 'lock');

  // ── 7) 얼어붙은 베란다 창: 15도 → 영하 4.5도
  const d7 = a8 - a7, uD = wd('l38', '벌써') - a7 + .08, uE = wd('l38', '점') - a7 + .1, t7 = (u) => roll(u, uD, uE - uD, 15, -4.5);
  z = [[0, 1], [d7 + 1, 1.1]];
  add(a7, {
    bg: '#C3CEF2', light: true, cam: { at: [[0, [960, 540]], [d7 + 1, [930, 525]]], zoom: z }, fov: fz(3.6, z),
    draw(D, u, t) {
      const g = D.g, k = .18 + .82 * eo(seg(u, uD - .4, uE + .6)); D.layer(1, () => {
        g.fillStyle = '#C3CEF2'; g.fillRect(-600, -600, 3200, 2400); for (let i = 0; i < 14; i++) { g.fillStyle = '#AFBDE8'; g.fillRect(-600, -120 + i * 110, 3200, 6); for (let j = 0; j < 16; j++) g.fillRect(-500 + j * 210 + (i % 2) * 105, -120 + i * 110, 6, 110); }
        const wx = 250, wy = 130, ww = 800, wh = 660;
        G.windowFrame(g, wx, wy, ww, wh, (h) => {
          h.fillStyle = '#8B97D6'; h.fillRect(wx, wy, ww, wh); h.fillStyle = '#7683C6'; h.fillRect(wx, wy + 470, ww, 300); X.photo(h, 900, 300, 150, { fr: C.creamD });
          G.person(h, 800, 1030, 800, 'stand', { top: C.lilacD, mood: 'worry', flip: true });
          const jx = 480, hp = 8 * Math.abs(Math.sin(t * 9)) * (u > uE ? .5 : .2); G.person(h, jx + (u > uE ? 3 * Math.sin(t * 34) : 0), 1000, 700, 'stand', { body: 'child', top: C.mint, mood: u > uD ? 'wow' : 'calm', arms: [.5, u > uD ? 2.1 + .22 * Math.sin(u * 7) : .4] });
          fillP(h, blobP([[jx - 150, 790], [jx - 120, 690 - hp], [jx, 660 - hp], [jx + 120, 690 - hp], [jx + 150, 790], [jx + 140, 1000], [jx - 140, 1000]]), C.coralD); fillP(h, blobP([[jx - 150, 790], [jx - 124, 694 - hp], [jx - 10, 668 - hp], [jx + 92, 702 - hp], [jx + 108, 800], [jx + 90, 1000], [jx - 140, 1000]]), C.coral);
          for (let i = 0; i < 2; i++) { const q = (u * .55 + i / 2) % 1, r = 26 * Math.sin(Math.PI * q); for (const [a, b, c] of [[0, 0, 1], [26, 6, .8], [-20, 8, .7]]) fillP(h, circleP(jx + 110 + q * 60 + a * r / 26, 560 - q * 40 + b, r * c), C.cream); }
          X.frost(h, wx, wy, ww / 2, wh, k, 4); X.frost(h, wx + ww / 2, wy, ww / 2, wh, k, 9);
        }, { col: C.cream });
        for (let i = 0; i < 15; i++) { const x = wx - 10 + i * 58, L = (26 + 74 * hash(i + 3)) * eo(seg(u, .2 + hash(i) * .8, uE + .6)); fillP(g, polyP([[x, wy - 2], [x + 30, wy - 2], [x + 15, wy + L]]), X.ICEL); fillP(g, polyP([[x + 15, wy - 2], [x + 30, wy - 2], [x + 15, wy + L]]), X.ICED); }
        // 창턱의 눈·얼음과 고드름
        fillP(g, rrectP(wx - 30, wy + wh - 8, ww + 60, 22, 11), X.ICEL); for (let i = 0; i < 11; i++) { const x = wx - 10 + i * 80, L = 20 + 50 * hash(i + 9) * k; fillP(g, polyP([[x, wy + wh + 32], [x + 24, wy + wh + 32], [x + 12, wy + wh + 32 + L]]), X.ICEL); }
        for (let i = 0; i < 6; i++) sparkle(g, [300, 520, 1010, 720, 420, 930][i], [240, 180, 420, 730, 640, 210][i], 17 * Math.max(0, Math.sin(u * 2.6 + i * 1.9)) * k, C.cream);
      });
    },
    lupe: { at: [[0, [1500, 690]], [d7, [1500, 695]]], size: 180, keys: { look: [[0, [0, -.7]], [uD, [.1, -.9]], [uE + .6, [-.3, 0]]], wide: [[uD, 0], [uD + .4, .8]], tilt: shiver(uE, d7 + 1, 5), armL: [[uE, .35], [uE + .3, -.5]], armR: [[uE, .35], [uE + .3, -.5]] } },
  }, { type: 'ring', at: at(e6, [s6[0], s6[1] - 8]), d: .95 });
  // 굴러 내려가는 숫자: 굴리는 동안은 읽을 글자로 세지 않고, 멈춘 15 와 −4.5 만 센다
  K.overlay((g, t) => { const u = t - a7, a = Math.min(seg(u, .05, .4), 1 - seg(u, d7 - .2, d7 + .1)); if (a <= 0) return; const v = t7(u), s = v > 14.95 ? '15' : v < -4.45 ? '−4.5' : v < 0 ? '−' + Math.abs(v).toFixed(1) : v.toFixed(1); K.note('big', s + ' 도', K.UI.bigNumber(g, 1490, 480, s, '도', a, { size: 210, tag: '기온', col: C.night, unitCol: C.n3, tagCol: C.night }), a < 1 || (v <= 14.95 && v >= -4.45)); }); ev(a7 + .15, 'pop'); ev(a7 + uD, 'whoosh', { d: 1 }); ev(a7 + uE, 'hit', { kind: 'glock' });

  // ── 8) 머리가 아프고 잠을 설치는 밤: 이불 속의 지우네
  const d8 = a9 - a8, uM = wd('l39', '머리가') - a8, uZ = wd('l39', '잠을') - a8;
  z = [[0, 1.95], [.8, 1.85], [uM + .9, 1.04], [d8 + 1, .98]];
  add(a8, {
    bg: '#363E86', cam: { at: [[0, [690, 420]], [.8, [700, 420]], [uM + .9, [950, 520]], [d8 + 1, [960, 530]]], zoom: z }, fov: fz(4.4, z),
    draw(D, u, t) {
      const g = D.g; D.layer(1, () => {
        g.fillStyle = '#363E86'; g.fillRect(-900, -900, 3800, 2600); g.fillStyle = '#2E3576'; g.fillRect(-900, 760, 3800, 1200);
        // 창밖: 달과 구름 바다
        G.windowFrame(g, 1440, 90, 330, 400, (h) => { h.fillStyle = C.night; h.fillRect(1400, 50, 420, 500); for (let i = 0; i < 16; i++) fillP(h, circleP(1450 + hash(i) * 310, 100 + hash(i + 7) * 260, 2.4 + 2 * hash(i + 3)), i % 3 ? C.mist : C.cream); B.moon(h, 1560 + u * 8, 220 - u * 5, 46, { phase: .9, sun: [.8, -.3] }); X.cloudSea(h, 1380, 1860, 400, { r: 34, t, seed: 6, cols: ['#4A5296', '#8A90CC', '#B8BCE6'] }); X.frost(h, 1440, 90, 330, 400, .55, 5); }, { col: '#8A8DC8' });
        // 침대 머리판과 베개, 협탁의 등불
        shade(g, rrectP(330, 330, 1060, 620, 60), '#8B6F8A', '#6E5674', 16, 10); for (const x of [430, 910]) { shade(g, rrectP(x, 500, 400, 230, 80), '#AEB4E4', '#8A90CC', 12, 12); }
        fillP(g, circleP(140, 560, 150 + 5 * Math.sin(t * 3)), '#3F4896'); fillP(g, circleP(140, 560, 92 + 4 * Math.sin(t * 3)), '#4E58A8'); shade(g, rrectP(20, 660, 240, 500, 12), '#6E5674', '#5C4864', 10, 8); fillP(g, rrectP(96, 640, 88, 22, 6), C.ink); fillP(g, rrectP(104, 520, 72, 122, 14), C.cream); fillP(g, ellipseP(140, 592 - 3 * Math.sin(t * 8), 16, 32), C.sunD); fillP(g, ellipseP(140, 602, 8, 18), C.sun); fillP(g, rrectP(96, 508, 88, 18, 6), C.ink);
        // 세 사람: 엄마와 아빠는 손을 관자놀이에. 잠들지 못하고 뒤척인다
        const tz = 10 * Math.sin(u * 5) * seg(u, uZ, uZ + .3), br = 5 * Math.sin(t * 2.1);
        G.person(g, 640, 950 + br, 640, 'stand', { top: C.coral, hair: '#7A5A8C', long: true, ear: .01 + eo(seg(u, .5, 1.1)), mood: 'worry' });
        g.save(); g.translate(1150 + tz, 960 - br); g.rotate(tz * .004); G.person(g, 0, 0, 670, 'stand', { top: C.lilacD, flip: true, ear: .01 + eo(seg(u, uM - .1, uM + .5)), mood: 'worry' }); g.restore();
        G.person(g, 900 - tz * .5, 930, 470, 'stand', { body: 'child', top: C.mint, mood: u > uZ ? 'worry' : 'calm' });
        // 욱신거림: 산호색 짧은 선
        for (const [hx, hy, t0] of [[640, 350, .9], [1150, 335, uM + .3]]) if (u > t0) { const p = .5 + .5 * Math.sin((u - t0) * 7.5); for (let i = 0; i < 5; i++) { const a = -Math.PI * (.22 + i * .14), r0 = 112 + 12 * p, r1 = r0 + 22 + 20 * p; line(g, [[hx + Math.cos(a) * r0, hy + Math.sin(a) * r0], [hx + Math.cos(a) * r1, hy + Math.sin(a) * r1]], C.coral, 9); } }
        // 이불
        const Q = blobP([[250, 1300], [290, 820], [420, 716 + br], [640, 700 + br], [880, 740], [1120, 704 - br], [1330, 722], [1450, 830], [1490, 1300]]); shade(g, Q, '#7C88D8', '#6470BE', 18, 14); g.save(); g.clip(Q); for (const [x, y, r] of [[480, 900, .2], [760, 960, -.1], [1060, 900, .15], [1290, 970, -.2]]) { g.save(); g.translate(x, y); g.rotate(r); fillP(g, rrectP(-110, -7, 220, 14, 7), '#6470BE'); g.restore(); } g.restore();
      });
    },
  }, { type: 'ring', at: at([938, 528, 1.085], [480, 500]), d: .9 });
  ev(a8 + .9, 'heartbeat'); ev(a8 + uM + .3, 'heartbeat');

  // ── 9) 산에서는 하루 500m 씩만: 텐트를 치며 오른다
  fact(S('l40') + .1, E('l41') + .05, '미국 질병통제예방센터');
  const d9 = a10 - a9, u5 = wd('l40', '하루') - a9, uN2 = d9 - .9; z = [[0, 1.45], [u5, 1.1], [d9 + 1, 1.02]];
  const cam9 = [[0, [610, 800]], [u5, [830, 680]], [d9 + 1, [1020, 540]]], c9 = track(cam9)(d9), z9 = Math.exp(track(z.map(([u, v]) => [u, Math.log(v)]))(d9));
  add(a9, {
    bg: '#4B7CEA', light: true, cam: { at: cam9, zoom: z }, fov: fz(4174, z),
    draw(D, u, t) {
      const g = D.g; D.layer(.25, () => { g.fillStyle = '#4B7CEA'; g.fillRect(-2000, -2000, 6000, 5000); g.fillStyle = C.day; g.fillRect(-2000, 620, 6000, 2000); G.skyClouds(g, 92, 6, { drift: t * 9, h: 330, y0: 120 }); }); D.layer(.5, () => { X.mountain(g, 640, 1150, 560, 1300, { kind: 'everest' }); X.cloudSea(g, -800, 2800, 930, { r: 60, t, seed: 17 }); });
      D.layer(1, () => {
        mountainside(g); tent(g, 400, 892, 92, C.lilac, C.lilacD, 1);
        const w1 = seg(u, .2, u5 + .1), w2 = seg(u, u5 + .9, uN2), p = u < u5 + .5 ? pathAt(0, w1) : pathAt(1, w2), mv = (w1 > 0 && w1 < 1) || (w2 > 0 && w2 < 1);
        tent(g, 770, 662, 92, C.coral, C.coralD, spr(u, u5 + .1, 15, 8)); tent(g, 1150, 432, 92, C.mint, C.mintD, spr(u, uN2, 15, 8)); hiker(g, p[0] + 60 * (w1 >= 1 && u < u5 + .9 ? 1 : w1 >= 1 ? 1 - seg(w2, 0, .22) * .999 : 0) + (w2 >= 1 ? 60 * eo(seg(u, uN2, uN2 + .3)) : 0), p[1], 104, mv, u * 1.5);
        X.level(g, 470, lerp(470, 1010, eo(seg(u, u5 - .9, u5 - .3))), 900, C.cream, 5);
      });
      const A = D.at([950, 900]), Bq = D.at([950, 672]), k = seg(u, u5 - .7, u5 + .1); D.screen((h) => SC.tape(h, A, Bq, k, { ticks: 5 }));
      D.label([952, 786], 1, null, '하루 500 m', { t0: u5 - .35, dx: 74, dy: -6, dot: false });
    },
    lupe: { at: [[0, [300, 330]], [d9, [290, 470]]], size: 200, keys: { look: [[0, [.6, .7]], [u5, [.9, .3]], [uN2, [.9, -.3]]], armR: [[uN2 - .6, .35], [uN2 - .2, 2.1]], smile: [[uN2, 0], [uN2 + .3, 1]] } },
  }, { type: 'cloud', d: .9 });
  ev(a9 + u5 + .1, 'pop'); ev(a9 + u5 + .05, 'lock'); ev(a9 + uN2, 'pop');

  // ── 10) 몸이 옅은 공기에 적응하려면: 낮밤이 지나며 피 속의 일꾼이 늘어난다
  const d10 = a11 - a10, uA = wd('l41', '적응할') - a10, PX = 780, PY = 1520, HH = 1250, q10 = HH / 180;
  z = [[0, 1], [d10 + 1, 1.13]];
  add(a10, {
    bg: C.n2, cam: { at: [[0, [960, 540]], [d10 + 1, [900, 560]]], zoom: z }, fov: fz(2.2, z),
    draw(D, u, t) {
      const g = D.g, br = Math.sin(u * 2.5), day = u * 1.55;
      D.layer(.6, () => { fillP(g, circleP(820, 560, 640), '#293070'); });
      D.layer(1, () => {
        // 하루가 도는 눈금판(위는 낮, 아래는 밤)
        const cx = 1500, cy = 420, R = 190; fillP(g, circleP(cx, cy, R + 16), C.n3); g.save(); g.clip(circleP(cx, cy, R)); g.fillStyle = C.day; g.fillRect(cx - R, cy - R, R * 2, R); g.fillStyle = C.deep; g.fillRect(cx - R, cy, R * 2, R); for (let i = 0; i < 9; i++) fillP(g, circleP(cx - 150 + hash(i) * 300, cy + 24 + hash(i + 5) * 140, 3), C.mist);
        const sa = -Math.PI * .85 + day * TAU * .5, sx = cx + Math.cos(sa) * 118, sy = cy + Math.sin(sa) * 118; fillP(g, circleP(sx, sy, 48), Math.sin(sa) < 0 ? C.day2 : C.n2); shade(g, circleP(sx, sy, 32), C.sun, C.sunD, 5, 5); const mx = cx - Math.cos(sa) * 118, my = cy - Math.sin(sa) * 118; shade(g, circleP(mx, my, 27), C.moon, C.moonD, 6, 6); g.fillStyle = C.mintD; g.fillRect(cx - R, cy - 5, R * 2, 10); g.restore();
        // 사람(산을 오르던 등반가)
        G.person(g, PX, PY + br * 5, HH, 'stand', { top: '#4A66C8', topD: '#3B54AE', hair: '#7A5A8C', mood: Math.cos(u * 2.5) > 0 ? 'wow' : 'calm', arms: [.1, .1] });
        const hh = PY + br * 5 - 169 * q10, hy = hh - 34, b5 = br * 5; shade(g, circleP(PX - 8, hy - 182, 34), C.cream, C.creamD, 6, 6); shade(g, ellipseP(PX - 8, hy - 92, 154, 84), C.coral, C.coralD, 16, 0); shade(g, rrectP(PX - 170, hy - 62, 330, 56, 28), C.cream, C.creamD, 0, 8);
        // 허파: 숨에 따라 부푼다
        const k = 1 + .07 * br, ly = 720 + b5; for (const s of [-1, 1]) { g.save(); g.translate(PX + s * 76, ly); g.scale(s * k, k); const Lg = blobP([[-34, -120], [18, -128], [56, -50], [66, 70], [34, 122], [-30, 96], [-48, 10]]); shade(g, Lg, C.lilac, C.lilacD, 8, 8); g.restore(); }
        fillP(g, rrectP(PX - 9, 535 + b5, 18, 110, 9), C.lilac); line(g, [[PX, 640 + b5], [PX - 52, 680 + b5]], C.lilac, 16); line(g, [[PX, 640 + b5], [PX + 52, 680 + b5]], C.lilac, 16);
        // 산소를 나르는 붉은 알갱이: 낮밤이 바뀔 때마다 늘어난다
        const n = 4 + 18 * seg(u, .7, d10 - .3); for (let i = 0; i < 22; i++) { const a = spr(u, .7 + ((i - 3) / 18) * (d10 - 1), 15, 8); if (i >= n && i > 3) break; const s = i % 2 ? 1 : -1, px = PX + s * (44 + hash(i) * 62), py = ly - 70 + hash(i + 12) * 150; shade(g, ellipseP(px + 5 * Math.sin(t * 2 + i), py + 5 * Math.cos(t * 1.7 + i), 15 * (i < 4 ? 1 : a), 11 * (i < 4 ? 1 : a), .4), C.coral, C.coralD, 3, 3); }
        // 옅은 공기: 드문드문 들어오는 산소 점
        const mxx = PX + 11 * q10, myy = hh + 11 * q10; for (let i = 0; i < 9; i++) { const p = (u * .34 + i / 9) % 1, e = p * p, sx0 = 1250 + hash(i) * 60, sy0 = 380 + hash(i + 4) * 420; fillP(g, circleP(lerp(sx0, mxx + 14, e), lerp(sy0, myy, e) - 40 * Math.sin(Math.PI * p), 11 * Math.min(1, p * 6, (1 - p) * 8)), C.day3); }
        for (let i = 0; i < 7; i++) fillP(g, circleP(140 + hash(i + 2) * 380 + 12 * Math.sin(t * .9 + i), 220 + hash(i + 8) * 620 + 12 * Math.cos(t * .8 + i), 11), C.day3);
      });
    },
  }, { type: 'ring', at: at([c9[0], c9[1], z9], [1210, 350]), d: .95 });
  ev(a10 + 1.2, 'wind', { d: 1 }); ev(a10 + uA, 'sparkle');

  // ── 11) 서울은 그 두 배로, 쉬지 않고: 산길과 나란히 (460px = 1km)
  const d11 = a12 - a11, uV = wd('l42', '속도로') - a11 + .5, MX = 1740, ys = track([[0, 690], [.6, 650], [uV, 210], [d11 + 1, -330]]), ky = track([[0, 560], [uV, 400], [d11 + 1, 30]]);
  add(a11, {
    bg: '#4B7CEA', light: true, cam: (u) => ({ at: [980 + 22 * u, ky(u)], zoom: 1.02 - .012 * u }), fov: 4174,
    draw(D, u, t) {
      const g = D.g; D.layer(.25, () => { g.fillStyle = '#4B7CEA'; g.fillRect(-2000, -2600, 6000, 6000); g.fillStyle = C.day; g.fillRect(-2000, 640, 6000, 2000); G.skyClouds(g, 97, 7, { drift: t * 9, h: 420, y0: 40 }); });
      D.layer(1, () => {
        for (const [x, y, w] of [[1720, 260, 260], [1180, -60, 230], [1800, -240, 300]]) X.puff(g, x - u * 8, y, w);
        g.save(); g.translate(MX, 0); g.scale(-1, 1); mountainside(g); tent(g, 832, 662, 92, C.coral, C.coralD, 1); const w = seg(u, .5, uV), p = pathAt(1, w); tent(g, 1150, 432, 92, C.mint, C.mintD, spr(u, uV, 15, 8)); hiker(g, p[0] + 60 * eo(seg(u, uV, uV + .3)), p[1], 104, w > 0 && w < 1, u * 1.5); g.restore();
        X.level(g, 1010, 1600, 670, C.cream, 5); for (let i = 0; i < 12; i++) { const p2 = (u * 1.1 + hash(i)) % 1; fillP(g, circleP(1330 + (hash(i + 2) - .5) * 360, ys(u) + 100 + p2 * 150, 7 * (1 - p2 * .6)), i % 2 ? C.sandD : C.rockD); }
        X.slab(g, 1330, ys(u), 470);
      });
      const A = D.at([1625, 670]), Bq = D.at([1625, Math.min(660, ys(u))]), A2 = D.at([1012, 670]), B2 = D.at([1012, pathAt(1, seg(u, .5, uV))[1] + 8]); D.screen((h) => { if (u > .5) { SC.tape(h, A, Bq, 1, { ticks: 10 }); if (A2[1] - B2[1] > 8) SC.tape(h, A2, B2, 1, { ticks: 5 }); } });
      D.label([1250, ys(u) - 70], 1, null, '서울 하루 1,000 m', { t0: .7, dx: -60, dy: -110 });
    },
  }, { type: 'out', at: at([980, 560, 1.02], [MX - 800, 590]), d: .95 });
  ev(a11 + .6, 'whoosh', { d: 1.4 }); ev(a11 + uV, 'lock'); ev(a11 + uV + .2, 'rumble', { d: 1.6 });

  // ── 12) 탈출구, 김포공항: 줄 끝의 루페에서 비행기까지 (26px = 1m)
  const d12 = a13 - a12, uG = wd('l43', '합니다') - a12 + .2, uGp = wd('l43', '탈출구는') - a12, Y12 = 820, PLN = [1580, 668];
  z = [[0, 3.5], [uG, 3.1], [uGp + .7, .86], [d12 + 1, .9]];
  add(a12, {
    bg: '#4B7CEA', light: true, cam: { at: [[0, [-500, 792]], [uG, [-370, 786]], [uGp + .7, [1180, 560]], [d12 + 1, [1220, 560]]], zoom: z }, fov: fz(73.8, z),
    draw(D, u, t) {
      const g = D.g; D.layer(.2, () => { g.fillStyle = '#4B7CEA'; g.fillRect(-3000, -2000, 9000, 5000); G.skyClouds(g, 108, 7, { drift: t * 8, h: 280, y0: 60, w: 2600 }); }); D.layer(.35, () => X.cloudSea(g, -2200, 4200, 700, { r: 46, t, seed: 31 }));
      D.layer(1, () => {
        for (const [x, y, w] of [[-620, 690, 110], [-450, 664, 84], [-700, 640, 70], [1250, 330, 300], [1960, 420, 260]]) X.puff(g, x + u * 5, y, w);
        // 활주로와 계류장(서울 땅 위)
        g.fillStyle = C.mint; g.fillRect(-3000, Y12 - 40, 8000, 60); g.fillStyle = C.mintD; g.fillRect(-3000, Y12 - 44, 8000, 6); g.fillStyle = '#5A61A0'; g.fillRect(-3000, Y12 - 8, 8000, 90); g.fillStyle = C.ink; g.fillRect(-3000, Y12 + 74, 8000, 300); g.fillStyle = C.cream; g.fillRect(-3000, Y12 + 80, 8000, 5); for (let i = 0; i < 40; i++) fillP(g, rrectP(-1600 + i * 130, Y12 + 124, 76, 8, 4), C.cream);
        // 여객 터미널과 관제탑
        shade(g, rrectP(-260, Y12 - 250, 1060, 226, 16), C.cream, C.creamD, 16, 0); fillP(g, polyP([[-300, Y12 - 246], [-240, Y12 - 300], [780, Y12 - 300], [850, Y12 - 246]]), C.lilacD); for (let i = 0; i < 15; i++) fillP(g, rrectP(-220 + i * 67, Y12 - 214, 54, 78, 5), i % 4 ? '#86A8E8' : '#A7C2F3'); for (let i = 0; i < 8; i++) fillP(g, rrectP(-200 + i * 126, Y12 - 108, 84, 84, 4), '#6C8CD0');
        shade(g, polyP([[892, Y12 - 24], [902, Y12 - 470], [958, Y12 - 470], [968, Y12 - 24]]), C.cream, C.creamD, 16, 0); shade(g, polyP([[876, Y12 - 466], [856, Y12 - 548], [1004, Y12 - 548], [984, Y12 - 466]]), C.ink, C.deep, 8, 0); for (let i = 0; i < 4; i++) fillP(g, polyP([[868 + i * 33, Y12 - 538], [896 + i * 33, Y12 - 538], [898 + i * 31, Y12 - 482], [876 + i * 31, Y12 - 482]]), C.day3); shade(g, rrectP(848, Y12 - 566, 164, 20, 8), C.coral, C.coralD, 0, 6); line(g, [[930, Y12 - 566], [930, Y12 - 630]], C.cream, 6); fillP(g, circleP(930, Y12 - 632, 7), Math.sin(t * 5) > 0 ? C.red : C.coralD);
        // 여객기와 계단
        const [px, py] = PLN; for (const x of [px - 40, px + 330]) { line(g, [[x, py + 50], [x, py + 128]], '#8F8ABD', 14); for (const q of [-16, 16]) { fillP(g, circleP(x + q, py + 132, 19), C.ink); fillP(g, circleP(x + q, py + 132, 8), C.mist); } }
        X.plane(g, px, py, 936); fillP(g, rrectP(px - 322, py - 56, 40, 74, 10), C.ink); const sx = px - 470, sy = Y12, ex = px - 322, ey = py + 20; fillP(g, polyP([[sx, sy], [ex, ey], [ex + 44, ey], [ex + 44, sy]]), C.lilacD); for (let i = 0; i < 9; i++) { const k = i / 9; fillP(g, rrectP(lerp(sx, ex, k), lerp(sy, ey, k) - 14, 22, 14, 1), C.cream); } line(g, [[sx + 4, sy - 56], [ex, ey - 56]], C.cream, 5);
        // 줄 선 사람들: 조금씩 앞으로
        const tops = [C.coral, C.lilacD, C.sand, C.blue, '#FF9EB5', C.mintD, C.lilac]; for (let i = 0; i < 38; i++) { const st = u * 9, x = -470 + i * 41 + st, ch = hash(i * 1.9) < .16; if (x > sx - 4) { const k = (x - sx) / (ex - sx); if (k > 1) continue; G.person(g, x, lerp(sy, ey, k) - 12, ch ? 32 : 45, 'walk', { body: ch ? 'child' : 'adult', top: tops[i % 7], phase: u * 1.2 + hash(i) }); continue; } const mv = Math.sin(u * 2 + i * .9) > 0; if (hash(i + 3) < .55) suitcase(g, x - 15, Y12 + 4, 17, tops[(i + 3) % 7], i % 2 ? C.blueD : C.coralD); G.person(g, x, Y12 + 4 + (i % 2) * 3, ch ? 32 : 43 + hash(i + 6) * 5, mv ? 'walk' : i % 5 === 2 ? 'up' : 'stand', { body: ch ? 'child' : 'adult', top: tops[i % 7], low: i % 3 ? C.ink : '#3A428A', hair: i % 3 === 1 ? '#7A5A8C' : C.hair, long: i % 3 === 1, phase: u * 1.1 + hash(i), mood: i % 4 === 1 ? 'worry' : 'calm' }); }
        // 줄 맨 끝의 루페
        const lx = -530 + u * 9; suitcase(g, lx - 34, Y12 + 5, 24, C.mint, C.mintD); drawLupe(g, lx, Y12 - 34, 62, u, { look: [[0, [0, .1]], [.5, [.9, -.1]], [uG - .3, [.9, -.1]]], hop: [.35, uG - .5], armL: 1, armR: [[.8, .35], [1.1, 2.4], [1.4, 1.9], [1.7, 2.4], [2, .35]], tilt: [[.5, 0], [.8, 7], [1.6, 0]] }, t);
      });
      D.label([930, Y12 - 560], 1, null, '김포공항', { t0: uGp + .05, dx: -60, dy: -70 });
    },
  }, { type: 'cloud', d: .9 });
  ev(a12 + uG + .3, 'whoosh', { d: 1.6 }); ev(a12 + uGp + .7, 'bell');

  // ── 13) 세계에서 가장 높은 민간 공항 4,411m (세로만 실제 비율, 300px = 1km)
  fact(S('l44') + .1, E('l44') + .05, '기네스 세계 기록');
  const R13 = { y0: 1500, ppk: 300 }, d13 = a14 - a13, uK = wd('l44', '가장') - a13 - .05, u44 = wd('l44', '사천사백십일') - a13, YA = X.yOf(4.411, R13), h13 = track([[0, 3], [d13 + 1, 3.45]]);
  z = [[0, 1.6], [.5, 1.5], [uK + .5, .98], [d13 + 1, 1.04]]; const s13 = [1500, 430], cam13 = [[0, [1440, 590]], [.5, [1420, 560]], [uK + .5, [985, 400]], [d13 + 1, [1000, 370]]], c13 = track(cam13)(d13), z13 = Math.exp(track(z.map(([u, v]) => [u, Math.log(v)]))(d13));
  add(a13, {
    bg: '#4B7CEA', light: true, cam: { at: cam13, zoom: z }, fov: fz(6400, z),
    draw(D, u, t) {
      const g = D.g, y = X.yOf(h13(u), R13); D.layer(1, () => {
        X.skyBands(g, R13); for (const [x, yy, w] of [[1250, 250, 230], [1800, 640, 260], [560, 340, 200], [1720, 60, 220]]) X.puff(g, x + u * 9, yy, w);
        // 높은 고원: 평평한 윗면에 활주로
        const P = polyP([[300, 1600], [380, 900], [450, 820], [520, 420], [590, 330], [640, YA], [1190, YA], [1230, 290], [1290, 360], [1330, 600], [1420, 760], [1500, 1100], [1620, 1600]]); fillP(g, P, '#9D98CC'); g.save(); g.clip(P); fillP(g, polyP([[1010, YA - 10], [1060, 330], [980, 520], [1090, 760], [1010, 1000], [1100, 1600], [1700, 1600], [1700, YA - 10]]), '#7B76AF'); fillP(g, polyP([[560, YA - 10], [1260, YA - 10], [1240, 246], [1170, 222], [1110, 262], [1030, 226], [960, 258], [880, 224], [800, 262], [720, 226], [640, 256], [560, 220]]), C.cream); g.restore();
        fillP(g, rrectP(660, YA - 8, 520, 16, 4), C.ink); for (let i = 0; i < 11; i++) fillP(g, rrectP(680 + i * 46, YA - 2, 24, 4, 2), C.cream);
        shade(g, rrectP(700, YA - 44, 110, 36, 12), C.cream, C.creamD, 6, 0); fillP(g, rrectP(712, YA - 34, 84, 12, 3), '#86A8E8'); shade(g, polyP([[838, YA - 8], [842, YA - 70], [856, YA - 70], [860, YA - 8]]), C.cream, C.creamD, 5, 0); shade(g, rrectP(830, YA - 92, 38, 24, 5), C.ink, C.deep, 4, 0); fillP(g, rrectP(827, YA - 99, 44, 9, 3), C.coral);
        const tk = seg(u, u44 - .4, u44 + 2.6), px = 960 + 640 * tk * tk; X.plane(g, px, YA - 30 - 190 * Math.pow(seg(tk, .42, 1), 1.5), 120, { rot: -.22 * seg(tk, .42, .6) });
        X.ruler(g, { ...R13, x: 300, max: 5, w: 112, fs: 48 }); X.level(g, 362, lerp(362, 1900, eo(seg(u, uK, uK + 1))), YA, C.sun, 5);
        X.slab(g, s13[0], y, 420); for (let i = 0; i < 6; i++) { const p = (u * .9 + i / 6) % 1; fillP(g, rrectP(s13[0] - 150 + i * 60, y + 130 + p * 110, 7, 40 * (1 - p), 3), '#CFE0FB'); }
      });
      D.label([752, YA - 46], 1, null, '가장 높은 민간 공항 4,411 m', { t0: uK, dx: 26, dy: -112 });
    },
    lupe: { at: [[uK, [1990, 200]], [uK + .7, [1660, 210]], [d13 + 1, [1660, 205]]], size: 190, keys: { look: [[0, [-.8, .4]], [u44 + 1, [-.7, .6]], [u44 + 1.6, [-.3, .95]]], armL: [[uK + .7, .35], [uK + 1, 1.25]], wide: [[u44 + 1.4, 0], [u44 + 1.8, .8]] } },
  }, { type: 'cloud', d: .9 });
  ev(a13 + uK + .5, 'lock'); ev(a13 + u44 + .6, 'whoosh', { d: 1.2 });

  // ── 14) 하늘에서 끊긴 활주로, 나흘째 저녁 (14px = 1m)
  const d14 = a15 - a14, EX = 1180, Y14 = 770, p14 = (u) => { const k = seg(u, -.3, d14 + .9), x = lerp(120, 2300, k * k * .55 + k * .45); return [x, Y14 - 92 - 330 * Math.pow(seg(x, 900, 2300), 1.35), -.2 * seg(x, 860, 1100)]; };
  clock(S('l45'), '4일 뒤'); z = [[0, 1.3], [d14 + 1, .98]];
  add(a14, {
    bg: 'dusk', cam: { at: [[0, [900, 640]], [d14 + 1, [980, 520]]], zoom: z }, fov: fz(137, z),
    draw(D, u, t) {
      const g = D.g; D.layer(.2, () => { G.sky(g, 'dusk', { horizon: 800, band: 120 }); B.sun(g, 1470, 690 + u * 9, 92, { glow: .7, g1: '#FFC27E', g2: '#F08E86', col: C.sun, colD: C.sunD }); }); D.layer(.35, () => X.cloudSea(g, -900, 2900, 800, { r: 62, t: t * 1.3, seed: 41, cols: ['#8A5BB4', '#C9709A', '#F2A08C'] }));
      D.layer(1, () => {
        eastCliff(g, EX, Y14, Y14 + 800, { k: 1.1 }); g.fillStyle = '#34418A'; g.fillRect(-3000, Y14 - 8, 3000 + EX - 2, 14); g.fillStyle = C.ink; g.fillRect(-3000, Y14 + 2, 3000 + EX + 2, 26); for (let i = 0; i < 24; i++) fillP(g, rrectP(-1500 + i * 112, Y14 + 11, 62, 6, 3), C.cream);
        for (let i = 0; i < 9; i++) { const x = EX - 20 - i * 128, on = (Math.floor(t * 7) + i) % 5 !== 0; fillP(g, rrectP(x - 3, Y14 - 20, 6, 16, 2), C.mist); fillP(g, circleP(x, Y14 - 22, on ? 8 : 5), i ? (on ? C.cream : C.mist) : C.red); }
        const [x, y, r] = p14(u); if (x < 1060) for (let i = 0; i < 6; i++) { const p = (u * 2 + i / 6) % 1; fillP(g, rrectP(x - 290 - p * 220, Y14 - 30 - i * 11, 90 * (1 - p), 6, 3), '#B9A6E8'); }
        if (y > Y14 - 100) for (const dx of [-20, 180]) { fillP(g, rrectP(x + dx - 4, y + 30, 8, 36, 2), C.mist); fillP(g, circleP(x + dx, y + 80, 12), C.ink); } X.plane(g, x, y, 520, { rot: r });
      });
    },
  }, { type: 'ring', at: at([c13[0], c13[1], z13], [s13[0], X.yOf(h13(d13), R13) - 6]), d: .9 });
  big(wd('l45', '활주로를') - .15, a15 + .1, '4', '일 남짓', { x: 520, y: 400, size: 230, tag: '활주로를 쓸 수 있는 시간' }); ev(wd('l45', '나흘'), 'tick'); ev(a14 + .4, 'whoosh', { d: 2 });

  // ── 15) 나흘 내내 1분에 한 대씩: 낮과 밤이 지나가도 끊이지 않는 비행기 줄
  const d15 = a15b - a15, LQ = .36;
  add(a15, {
    bg: C.day, light: true, cam: (u) => ({ at: [960 + u * 12, 540], zoom: 1 + .02 * u }), fov: 420,
    draw(D, u, t) {
      const g = D.g; D.layer(1, () => {
        const DW = 900, o = u * 880 + 160, SK = -240, st = [[0, C.day], [.46, C.dusk3], [.54, C.night], [.9, '#F59AA0']];
        for (let i = -1; i < 7; i++) { const X0 = i * DW - o; st.forEach(([k, c], j) => { const a = X0 + k * DW, b = X0 + (j < 3 ? st[j + 1][0] : 1) * DW + 3; fillP(g, polyP([[a, -100], [b, -100], [b + SK, 1200], [a + SK, 1200]]), c); }); const sx = X0 + .23 * DW - 66, mx = X0 + .72 * DW - 66; fillP(g, circleP(sx, 260, 92), C.day2); shade(g, circleP(sx, 260, 62), C.sun, C.sunD, 8, 8); B.moon(g, mx, 260, 52, { phase: .5 }); for (let j = 0; j < 12; j++) { const yy = 40 + hash(j * 2.3 + 1) * 900; if (Math.abs(yy - 260) < 90) continue; fillP(g, circleP(X0 + (.57 + .3 * hash(j * 3.7)) * DW + (SK * (yy + 100)) / 1300, yy, 4), C.cream); } }
        X.cloudSea(g, -200, 2200, 960, { r: 70, t: t * 14, seed: 3 });
        for (let i = -9; i < 12; i++) { const p = (u - i * LQ) / 2.7; if (p < 0 || p > 1) continue; X.plane(g, lerp(-260, 2200, p), lerp(960, 330, Math.pow(p, .9)), 300, { rot: -.24 }); }
      });
    },
    lupe: { at: [[0, [330, 330]], [4, [340, 320]]], size: 210, keys: { look: [[0, [-.2, .8]], [.6, [.9, .2]], [1.2, [.2, .8]], [1.8, [.9, .2]], [2.4, [.2, .8]], [3, [.9, .2]]], armR: [[0, .6], [.4, 1.6]], wide: .5 } },
  }, { type: 'cut' });
  for (let i = 0; i < 8; i++) ev(a15 + i * LQ + .1, 'tick'); ev(a15 + .1, 'whoosh', { d: 2.4 });

  // ── 16) 여덟 명 중 한 명
  const d16 = a16 - a15b, u8 = wd('l46', '여덟') - a15b, u1 = wd('l46', '명꼴') - a15b - .35, PK = 3, P8 = (i) => 306 + i * 187, CN = (i) => u8 - .5 + i * .16;
  z = [[0, 2.5], [.5, 2.3], [u8 - .1, 1.02], [d16 + 1, 1.06]];
  const HR = ['#8A5A4A', '#7A5A8C', '#6F6AA8', '#8A5A4A', '#9A6B4C', '#7A5A8C', '#8A5A4A', '#6F6AA8'];
  add(a15b, {
    bg: C.n2, cam: { at: [[0, [P8(PK), 600]], [.5, [P8(PK) + 20, 600]], [u8 - .1, [960, 545]], [d16 + 1, [960, 560]]], zoom: z }, fov: fz(10.4, z),
    draw(D, u, t) {
      const g = D.g; D.stars(61, 60); D.layer(1, () => {
        fillP(g, ellipseP(960, 1010, 1250, 250), C.n3); fillP(g, ellipseP(P8(PK), 808, 96 * eo(seg(u, u1, u1 + .4)), 20 * eo(seg(u, u1, u1 + .4))), C.mintD);
        for (let i = 0; i < 8; i++) { const on = i === PK && u >= u1, ch = i === 5, hop = 26 * Math.abs(Math.sin(Math.PI * seg(u, CN(i), CN(i) + .3))) + (on ? 46 * Math.sin(Math.PI * seg(u, u1, u1 + .45)) : 0), y = 806 - hop; if (on) suitcase(g, P8(i) + 74, 808, 62, C.coral, C.coralD); G.person(g, P8(i), y, ch ? 262 : 322 + hash(i + 2) * 22, on ? 'wave' : 'stand', { body: ch ? 'child' : 'adult', top: on ? C.mint : C.creamD, topD: on ? C.mintD : '#CDB795', low: '#6A70B4', hair: HR[i], long: i % 3 === 1, phase: u * .9, mood: on ? 'smile' : 'calm' }); }
      });
    },
    lupe: { at: [[u8 - 1, [-200, 280]], [u8 - .4, [270, 300]], [d16 + 1, [280, 300]]], size: 200, keys: { look: [[u8 - .5, [-.1, .9]], [u8 + .75, [.95, .5]], [u1 + .2, [.75, .8]]], armR: [[u1, .35], [u1 + .3, 1.5]] } },
  }, { type: 'ring', at: [1120, 560], d: .8 });
  big(u8 + a15b - .55, a16 + .2, '8명 중 1명', '', { x: 1060, y: 330, size: 150 }); for (let i = 0; i < 8; i++) ev(a15b + CN(i), 'tick'); ev(a15b + u1 + .1, 'chime');

  // ── 17) 온 세계가 보낸 비행기와 헬기 (지구, 실제 비율)
  const d17 = a17 - a16, uP = wd('l47', '온') - a16 - .2, uH2 = wd('l47', '헬기를') - a16 - .3, ER = 400, EC = [1010, 530], SEO = [126.98, 37.57], uL = d17 - 1.05, lo17 = (u) => 122 + 5 * eo(u / 4), la17 = 27;
  const FROM = [[139, 35.7], [116, 40], [104, 1.3], [77, 28.6], [151, -33.8], [210, 61], [37.6, 55.7], [55, 25], [121, 14.6], [202, 21], [100.5, 13.7], [158, 53], [71, 51], [175, -37], [80, 7]];
  const HEL = [[131, 43], [121.5, 31.2], [130.4, 33.6], [117, 36.5], [141, 43]];
  z = [[0, .92], [uL, 1.04], [d17 + 1, 1.12]]; const z17 = Math.exp(track(z.map(([u, v]) => [u, Math.log(v)]))(d17)), cam17 = [[0, [960, 540]], [uL, [980, 510]], [d17 + 1, [990, 480]]], c17 = track(cam17)(d17), sE = B.earthAt(...EC, ER, { lon: lo17(d17), lat: la17 }, ...SEO);
  clock(S('l47') + .25, '5일 뒤');
  add(a16, {
    bg: 'night', cam: { at: cam17, zoom: z }, fov: fz((1920 / ER) * 6.371e6, z),
    draw(D, u, t) {
      const g = D.g, o = { lon: lo17(u), lat: la17 }; D.stars(71, 170); D.layer(.9, () => { fillP(g, circleP(...EC, ER * 1.22), C.n2); fillP(g, circleP(...EC, ER * 1.09), C.n3); });
      D.layer(1, () => {
        B.earth(g, ...EC, ER, { ...o, clouds: false, phase: .28 });
        const pos = (lo, la, s) => { const p = B.earthAt(...EC, ER, o, lerp(lo, SEO[0], s), lerp(la, SEO[1], s) + 9 * Math.sin(Math.PI * s)), h = 1 + .07 * Math.sin(Math.PI * s); return [EC[0] + (p[0] - EC[0]) * h, EC[1] + (p[1] - EC[1]) * h, p[2]]; };
        FROM.forEach(([lo, la], i) => {
          const T0 = uP + hash(i) * .9; if (u < T0) return; const reach = eio(seg(u, T0, T0 + 1.7)), pts = []; for (let j = 0; j <= 22; j++) { const s = (j / 22) * reach, p = pos(lo, la, s); if (p[2] > 0) pts.push([p[0], p[1]]); } if (pts.length > 1) line(g, pts, C.cream, 2.5, [2, 10]);
          for (let n = 0; n < 3; n++) { const s = (u - T0 - n * .85) / 2.5; if (s <= 0 || s >= 1) continue; const p = pos(lo, la, s), q = pos(lo, la, Math.min(1, s + .02)); if (p[2] > .02) jet(g, p[0], p[1], 17, Math.atan2(q[1] - p[1], q[0] - p[0]), C.cream); }
        });
        HEL.forEach(([lo, la], i) => { const s = seg(u, uH2 + i * .16, uH2 + 2.3 + i * .16); if (u < uH2 + i * .16 || s >= 1) return; const p = pos(lo, la, s * .96); X.heli(g, p[0], p[1], 52, { t, flip: lo > 127 }); });
        const p = B.earthAt(...EC, ER, o, ...SEO); fillP(g, circleP(p[0], p[1], 11), C.night); fillP(g, circleP(p[0], p[1], 7 + 1.5 * Math.sin(t * 6)), C.sun);
      });
      const p = B.earthAt(...EC, ER, o, ...SEO); if (u > uL - .7) { const Q = D.at([p[0], p[1]]), L = D.lupeLens(); D.sight(L, [lerp(L[0], Q[0], .93), lerp(L[1], Q[1], .93)], uL - .7, { dur: .6 }); } D.ring([p[0], p[1]], 1, 46, { t0: uL });
    },
    lupe: { at: [[0, [310, 430]], [d17 + 1, [300, 410]]], size: 240, keys: { look: [[0, [0, 0]], [.5, [.9, .1]]], armL: [[0, .35]], armR: [[.6, .35], [.9, 2.7], [1.2, 1.9], [1.5, 2.7], [1.8, 1.9], [2.1, 2.7], [2.4, 1.9], [2.7, 2.7], [3, 1.3]], smile: [[uP, 0], [uP + .3, 1], [uL - 1.1, 1], [uL - .8, 0]], hop: [1, 2.1] } },
  }, { type: 'out', at: at([960, 540, .95], sE), d: 1 });
  ev(a16 + uP, 'whoosh', { d: 2 }); ev(a16 + uL - .7, 'sight', { n: 12, dur: .6 }); ev(a16 + uL + .05, 'lock');

  // ── 18) 차례로 내려가는 사람들, 마지막까지 불 켜진 한 집
  const d18 = aEnd - a17, uJ = wd('l48', '지우네는') - a17, NF = 8, NC = 5, CW = 86, FH = 92, AX = 520, AY = 960, TF = 5, TC = 3, wx = (c) => AX + 18 + c * CW, wy = (f) => AY - (f + 1) * FH + 14, WC = [wx(TC) + 32, wy(TF) + 30];
  const uLb = uJ - .95; z = [[0, 1], [uJ - 1.1, 1.22], [uJ + 1.1, 5], [d18 + 1, 5.5]];
  add(a17, {
    bg: 'night', cam: { at: [[0, [1060, 480]], [uJ - 1.1, [980, 480]], [uJ + 1.1, [WC[0] + 14, WC[1] - 6]], [d18 + 1, [WC[0] + 8, WC[1] - 2]]], zoom: z }, fov: fz(64, z),
    draw(D, u, t) {
      const g = D.g; D.stars(88, 150); D.layer(.3, () => { B.moon(g, 1560, 190, 62, { phase: .7 }); X.cloudSea(g, -900, 3000, 840, { r: 70, t: t * 1.4, seed: 13, cols: ['#3C4489', '#6A71B4', '#9AA0DA'] }); });
      // 내려가는 비행기와 헬기(오른쪽 아래로)
      D.layer(.8, () => { for (let i = 0; i < 4; i++) { const p = (u + 1.6 - i * 1.5) / 5; if (p > 0 && p < 1) { const x = lerp(1020, 2300, p), y = lerp(330 + i * 34, 820 + i * 20, p * p * .5 + p * .5); X.plane(g, x, y, 250, { rot: .2 }); } } });
      D.layer(1, () => {
        eastCliff(g, 1250, AY, AY + 900, { k: 1.1 }); fillP(g, rrectP(-3000, AY - 14, 3000 + 1254, 24, 6), '#34418A'); for (const [x, h] of [[1090, 120], [1180, 92], [380, 130], [270, 104], [140, 140]]) G.tree(g, x, AY - 8, h, { col: '#2F6E8C', colD: '#285D7C', trunk: '#4C4388' });
        shade(g, rrectP(60, AY - 470, 300, 470, 6), '#2F387E', '#283070', 18, 0); for (let i = 0; i < 20; i++) fillP(g, rrectP(84 + (i % 4) * 66, AY - 440 + Math.floor(i / 4) * 86, 42, 50, 3), '#232A66');
        // 지우네 아파트
        const W = NC * CW + 36; shade(g, rrectP(AX, AY - NF * FH - 16, W, NF * FH + 16, 6), '#4A55A0', '#3E488F', 24, 0); fillP(g, rrectP(AX - 8, AY - NF * FH - 30, W + 16, 18, 4), '#8A8DC8'); fillP(g, rrectP(AX + 60, AY - NF * FH - 44, 130, 14, 3), C.mist);
        for (let f = 0; f < NF; f++) { fillP(g, rrectP(AX + 6, wy(f) + 66, W - 30, 7, 2), '#5D68B6'); for (let c = 0; c < NC; c++) { const me = f === TF && c === TC, off = .1 + hash(f * 5 + c + 3) * (uJ - 1), on = me || u < off; fillP(g, rrectP(wx(c), wy(f), 64, 60, 3), on ? (me ? '#FFDD95' : C.sunD) : '#262E6C'); if (!me) { if (on) { const px = wx(c) + 32, hk = hash(f + c * 3); if (hk < .6) { fillP(g, rrectP(px - 9, wy(f) + 34, 18, 26, 7), '#7A5A8C'); fillP(g, circleP(px, wy(f) + 27, 8), '#7A5A8C'); } } fillP(g, rrectP(wx(c) + 30.5, wy(f), 3, 60, 1), on ? '#C9822A' : '#3A4288'); } } }
        // 마지막 집: 창가의 세 사람
        const [x0, y0] = [wx(TC), wy(TF)]; g.save(); g.beginPath(); g.rect(x0, y0, 64, 60); g.clip(); g.fillStyle = '#F2C27A'; g.fillRect(x0, y0 + 46, 64, 20); fillP(g, circleP(x0 + 54, y0 + 8, 13), '#FFF0C6'); fillP(g, circleP(x0 + 54, y0 + 8, 5), C.cream);
        G.person(g, x0 + 15, y0 + 70, 56, 'stand', { top: C.coral, hair: '#7A5A8C', long: true, mood: u > uJ + .9 ? 'smile' : 'calm' }); G.person(g, x0 + 50, y0 + 72, 60, 'stand', { top: C.lilacD, flip: true, mood: 'calm' }); G.person(g, x0 + 33, y0 + 66, 40, u > uJ + .4 ? 'wave' : 'stand', { body: 'child', top: C.mint, phase: u * .8, mood: 'smile' }); g.restore();
        fillP(g, rrectP(x0 - 3, y0 - 3, 70, 4, 1), '#8A8DC8'); fillP(g, rrectP(x0 - 3, y0 + 59, 70, 5, 1), '#8A8DC8'); for (const q of [x0 - 3, x0 + 63]) fillP(g, rrectP(q, y0 - 3, 4, 64, 1), '#8A8DC8');
        // 옥상에서 떠나는 헬기
        for (let i = 0; i < 3; i++) { const p = u - i * 1.5 + .5; if (p < 0) continue; const x = AX + 125 + 130 * Math.max(0, p - .5) ** 1.5, y = AY - NF * FH - 78 - 70 * eo(p) + 62 * Math.max(0, p - 1) ** 1.6; X.heli(g, x, y, 190, { t, rot: .12 * seg(p, .4, 1) }); }
      });
      D.label([WC[0] + 30, wy(TF) + 4], 1, null, '지우네', { t0: uLb, dx: 70, dy: -80, light: true });
    },
  }, { type: 'ring', at: at([c17[0], c17[1], z17], sE), d: 1 });
  for (let i = 0; i < 5; i++) ev(a17 + .5 + i * .42, 'click'); ev(a17 + uLb, 'lock'); ev(a17 + uJ - .7, 'whoosh', { d: 1.5 });
}
