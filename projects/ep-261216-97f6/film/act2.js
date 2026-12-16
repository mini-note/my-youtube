// 2막 「귀가 먹먹한 출근길」 (l17~l31). 몸과 집의 작은 변화(귀, 과자 봉지) → 남산타워에서 절벽 밑까지 → 강물·전기·수돗물이 끊긴다 → 구름을 뚫고 나온다 → 물이 언다.
// 방위: 화면 오른쪽이 동쪽(한강 상류), 왼쪽이 서쪽(폭포). 절벽 높이는 1일 뒤의 1km.
import { C, TAU, circleP, rrectP, ellipseP, polyP, fillP, shade, sparkle, line, ring } from '../kit/flat.js';
import * as G from '../kit/ground.js';
import * as SC from '../kit/scale.js';
import * as X from '../kit/sky-seoul.js';
import { drawLupe } from '../kit/lupe.js';

// ── 이 막의 모양
// 굵은 화살표: 꼬리 (x, y) 에서 ang 쪽으로 길이 L
const arrow = (g, x, y, ang, L, w, col, colD) => { g.save(); g.translate(x, y); g.rotate(ang); const P = polyP([[0, -w * .5], [L - w * 1.1, -w * .5], [L - w * 1.1, -w * 1.1], [L, 0], [L - w * 1.1, w * 1.1], [L - w * 1.1, w * .5], [0, w * .5]]); fillP(g, P, col); g.save(); g.clip(P); g.fillStyle = colD; g.fillRect(-10, w * .12, L + 20, w * 2); g.restore(); g.restore(); };
// 뭉게구름 한 덩이(가운데 x, 바닥 y, 폭 w)
const CUM = [[-.36, -.1, .14], [-.18, -.22, .2], [.06, -.28, .24], [.28, -.16, .18], [.42, -.08, .1]];
const cum = (g, x, y, w, a = C.cream, b = C.creamD) => { const p = new Path2D(); p.roundRect(x - w * .5, y - w * .2, w, w * .2, w * .1); for (const [dx, dy, r] of CUM) { p.moveTo(x + (dx + r) * w, y + dy * w); p.arc(x + dx * w, y + dy * w, r * w, 0, TAU); } fillP(g, p, b); g.save(); g.clip(p); g.translate(-w * .02, -w * .045); fillP(g, p, a); g.restore(); };
// 동쪽을 보는 절벽(서울이 왼쪽)
const eastCliff = (g, cx, yTop, yBot, o = {}) => { g.save(); g.translate(cx * 2, 0); g.scale(-1, 1); X.cliff(g, cx, cx + 3600, yTop, yBot, { road: false, ...o }); g.restore(); };
// 절벽 밑으로 흘러오는 강: 벽이 x = 0, 물이 닿는 곳이 y = 0. grow 0..1 고인 물
const RIV = [[-30, 0, 62], [190, -66, 46], [430, -128, 29], [690, -206, 16], [930, -262, 8], [1500, -296, 3]];
const rivAt = (s) => { const k = s * (RIV.length - 1), i = Math.min(RIV.length - 2, Math.floor(k)), f = k - i, e = f * f * (3 - 2 * f); return [RIV[i][0] + (RIV[i + 1][0] - RIV[i][0]) * f, RIV[i][1] + (RIV[i + 1][1] - RIV[i][1]) * e, RIV[i][2] + (RIV[i + 1][2] - RIV[i][2]) * f]; };
const band = (g, pad, col) => { const a = [], b = []; for (let i = 0; i <= 60; i++) { const [x, y, w] = rivAt(i / 60); a.push([x, y - w - pad * w / 62]); b.unshift([x, y + w + pad * w / 62]); } fillP(g, polyP([...a, ...b]), col); };
const river = (g, ox, oy, k, grow, t) => {
  g.save(); g.translate(ox, oy); g.scale(k, k); g.beginPath(); g.rect(-34, -400, 3000, 900); g.clip();
  band(g, 16, C.sand); fillP(g, ellipseP(20, 16, 130 + 290 * grow, 78 + 40 * grow), C.sand); band(g, 0, C.blue); fillP(g, ellipseP(20, 14, 110 + 290 * grow, 64 + 42 * grow), C.blue);
  for (let i = 0; i < 26; i++) { const s = 1 - ((t * .075 + i / 26) % 1), [x, y, w] = rivAt(Math.max(.06, s)); fillP(g, rrectP(x, y + (i % 5 - 2) * w * .34, w * 1.1, w * .09, w * .05), C.day3); }
  // 벽에 부딪혀 되돌아오는 물결
  for (let i = 0; i < 3; i++) { const p = (t * .55 + i / 3) % 1; g.save(); g.beginPath(); g.ellipse(20, 14, 110 + 290 * grow, 64 + 42 * grow, 0, 0, TAU); g.clip(); g.strokeStyle = C.day3; g.lineWidth = 7 * (1 - p); g.beginPath(); g.ellipse(-30, 10, 60 + 300 * p, 22 + 80 * p, 0, -1.3, 1.3); g.stroke(); g.restore(); }
  for (let i = 0; i < 9; i++) { const q = .5 + .5 * Math.sin(t * 5 + i * 2.1); fillP(g, circleP(-24 + (i % 3) * 13, -50 + i * 14, (8 + 9 * q) * (.5 + grow * .6)), i % 2 ? C.cream : C.day3); }
  g.restore();
};

export function build(add, K, F) {
  const { S, E, wd, ev, chapter, clock, big, seg, eo, eio, ei, spr, wob, track, hash, lerp } = K;
  const fz = (m, zoom) => zoom.map(([u, z]) => [u, m / z]);
  const at = (cam, p) => [(p[0] - cam[0]) * cam[2] + 960, (p[1] - cam[1]) * cam[2] + 540];
  let z;

  // ── 막 카드
  const c0 = S('l17') - .58, c1 = c0 + 4.9;
  chapter(c0, c1, '2막', '1일 뒤', '귀가 먹먹한 출근길');
  clock(S('l17'), '1일 뒤');

  const a1 = S('l17') - .3, a2 = wd('l18', '공기가') + .2, a3 = S('l19') + .5, a4 = S('l20') - .1, a5 = S('l21') - .1, a6 = S('l22') - .2, a8 = S('l24') - .05, a9 = S('l25') - .1, a10 = S('l26') - .05, a11 = S('l27') + .05, a12 = S('l28') - .25, a13 = S('l29') + .1, a14 = S('l30') - .1, a15 = S('l31') + .05;

  // ── 1) 높이 자의 1km (세로만 실제 비율, 300px = 1km)
  const R1 = { y0: 1000, ppk: 300 }, d1 = a2 - a1, uo = c1 - a1 - .4, h1 = track([[0, .3], [uo, .82], [uo + 1.1, 1], [d1 + 2, 1.005]]);
  z = [[0, 1], [uo, 1.12], [d1, 1.3]];
  add(a1, {
    bg: C.day, light: true, cam: { at: [[0, [960, 820]], [uo, [960, 730]], [d1, [960, 640]]], zoom: z }, fov: fz(6400, z),
    draw(D, u, t) {
      const g = D.g, y = X.yOf(h1(u), R1);
      D.layer(1, () => {
        X.skyBands(g, R1); for (const [x, yy, w] of [[760, 420, 230], [1640, 520, 260], [1260, 210, 200], [520, 180, 170]]) X.puff(g, x + u * 14, yy, w);
        X.field(g, { y: 1000 }); X.ruler(g, { ...R1, x: 420, max: 4, w: 112, fs: 46 }); X.level(g, 480, 820, y, C.cream, 5);
        X.withHole(g, 1120, 1000, 600, () => X.slab(g, 1120, y, 600));
      });
      D.label([1120 + 262 * .6, y - 226 * .6], 1, null, '서울 1 km', { t0: c1 - a1 - .45, t1: d1 - .05, dx: 60, dy: -70 });
    },
  });

  // ── 2) 서울을 누르던 공기 아홉 장 가운데 한 장이 발밑으로 빠진다 (9장 중 1장 = 약 11%)
  const u11 = wd('l18', '십일') - a2 - .45, d2 = a3 - a2, CX2 = 780, PH = 62;
  z = [[0, 1], [d2, 1.07]];
  add(a2, {
    bg: C.day, light: true, cam: { at: [[0, [960, 560]], [d2, [965, 540]]], zoom: z }, fov: fz(5.4e4, z),
    draw(D, u, t) {
      const g = D.g, k = eio(seg(u, u11, u11 + 1)), sy = 815 - PH * k;
      D.layer(.25, () => { G.sky(g, 'day', { horizon: 900 }); for (const [x, y, w] of [[150, 190, 210], [1290, 640, 230], [1790, 720, 260]]) X.puff(g, x + u * 10, y, w); });
      D.layer(1, () => {
        const pill = (x, y, i, sq) => { const w = 590, h = PH - 8; shade(g, rrectP(x - w / 2, y - h / 2 * sq, w, h * sq, h / 2), i % 2 ? '#BCD6FC' : '#D7E7FF', i % 2 ? '#97BEF9' : '#B4D0FB', 0, 8); for (const dx of [-170, 0, 170]) { const q = 5 * Math.sin(t * 4 - i * .7); line(g, [[x + dx - 17, y - 8 + q], [x + dx, y + 8 + q], [x + dx + 17, y - 8 + q]], C.blueD, 7); } };
        const y0 = 815 - 188 - PH / 2, out = seg(u, u11, u11 + 1.15);   // 맨 아래 장: 옆으로 빠져 서울 밑으로
        if (out > 0) { const e = eio(Math.min(1, out * 1.7)), dn = eio(seg(out, .42, 1)); pill(CX2 + 600 * e - 385 * dn, y0 + 395 * dn, 0, 1); }
        X.slab(g, CX2, sy, 780);
        for (let i = 8; i >= 1; i--) pill(CX2, y0 - i * PH + 3 * Math.sin(t * 2 + i), i, 1); if (out <= 0) pill(CX2, y0, 0, 1);
      });
    },
    lupe: { at: [[0, [250, 560]], [d2, [250, 520]]], size: 220, keys: { look: [[0, [.7, -.8]], [u11, [.8, -.2]], [u11 + .9, [.9, .5]]], wide: [[u11, 0], [u11 + .3, .9], [u11 + 1.6, .2]], armR: [[0, .35], [.5, 2.3], [u11, 2.3], [u11 + .4, 1.4]] } },
  }, { type: 'ring', at: at([960, 640, 1.3], [1120, 1000 - 300 - 30]), d: 1 });
  big(wd('l18', '십일') - .45, a3 + .05, '−11', '%', { x: 1500, y: 450, size: 210, tag: '누르는 힘', tagCol: C.night }); ev(a2 + u11 + .1, 'pop'); ev(a2 + u11 + .2, 'whoosh', { d: .7 });

  // ── 3) 귀가 먹먹한 출근길 (240px = 1m)
  const d3 = a4 - a3, uE = wd('l19', '귀가') - a3 - .15, uG = wd('l19', '삼키게') - a3 + .1, wx = (u) => 640 + 165 * u;
  z = [[0, 1.5], [1.6, 1.42], [d3 + 1, 1.16]];
  add(a3, {
    bg: 'day', light: true, cam: (u) => ({ at: [wx(u) + 110 + 20 * u, 560 + 6 * u], zoom: Math.exp(track(z.map(([a, b]) => [a, Math.log(b)]))(u)) }), fov: 5.8,
    draw(D, u, t) {
      const g = D.g, GY = 880;
      D.layer(.2, () => { G.sky(g, 'day', { horizon: 700 }); G.skyClouds(g, 41, 6, { drift: t * 8, h: 240, y0: 120 }); }); D.layer(.45, () => X.cityRow(g, -400, 3200, 860, { seed: 31, h0: 220, h1: 520, k: 1.1 }));
      D.layer(1, () => {
        for (let i = 0; i < 9; i++) G.tree(g, 120 + i * 430, GY - 14, 330);
        g.fillStyle = '#E9CFA6'; g.fillRect(-900, GY - 16, 5000, 130); g.fillStyle = C.cream; g.fillRect(-900, GY - 16, 5000, 12); for (let i = 0; i < 40; i++) fillP(g, polyP([[-600 + i * 110, GY], [-594 + i * 110, GY], [-616 + i * 110, GY + 114], [-624 + i * 110, GY + 114]]), '#D6B88A'); X.road(g, -900, 4000, GY + 114); g.fillStyle = '#4B5086'; g.fillRect(-900, GY + 138, 5000, 600);
        // 뒤에서 마주 오는 사람, 앞의 두 직장인
        const ear = eo(seg(u, uE, uE + .4)), pop = seg(u, uG, uG + .45), ox = 2330 - 110 * u;
        G.person(g, ox, GY - 4, 372, 'walk', { top: C.lilac, long: true, hair: '#7A5A8C', flip: true, phase: u * 1.1, ear: .01 + eo(seg(u, uE + .7, uE + 1.1)), mood: 'worry' });
        const bx = wx(u) + 290, ax = wx(u);
        G.person(g, bx, GY + 34, 400, 'walk', { top: C.sand, low: '#3A428A', long: true, hair: '#5B3F63', phase: u * 1.25 + .3, ear: .01 + eo(seg(u, uE + .9, uE + 1.3)), mood: u > uG + .5 ? 'wow' : 'worry' });
        const A = G.person(g, ax, GY + 40, 430, 'walk', { top: C.blue, phase: u * 1.25, ear: .01 + ear, mood: pop >= 1 ? 'smile' : u > uG - .25 ? 'wow' : u > uE ? 'worry' : 'calm' });
        const hx = A.hand[0], hy = A.hand[1]; shade(g, rrectP(hx - 46, hy + 8, 92, 66, 9), '#8A5A4A', '#6E4438', 6, 8); line(g, [[hx - 14, hy + 8], [hx - 10, hy - 4], [hx + 10, hy - 4], [hx + 14, hy + 8]], '#6E4438', 6);
        // 먹먹함: 귀를 감싼 두 겹 링 → 침을 삼키면 톡 터진다
        const ex = A.head[0] - 106, ey = A.head[1] + 4; if (ear > 0 && pop < .3) for (let i = 0; i < 2; i++) { const r = (56 + i * 26 + 4 * Math.sin(t * 6 + i)) * ear * (1 + pop * .6); ring(g, ex, ey, r, i ? C.cream : C.coral, (i ? 6 : 9) * (1 - pop), [20, 18], t * .6 * (i ? -1 : 1)); }
        if (pop > 0 && pop < 1) for (let i = 0; i < 6; i++) { const a = Math.PI * (.6 + i * .175); line(g, [[ex + Math.cos(a) * (60 + 60 * pop), ey + Math.sin(a) * (60 + 60 * pop)], [ex + Math.cos(a) * (84 + 80 * pop), ey + Math.sin(a) * (84 + 80 * pop)]], C.cream, 9 * (1 - pop)); }
      });
    },
  }, { type: 'ring', at: at([965, 540, 1.07], [CX2 - 60, 735]), d: .9 });
  ev(a3 + uE + .2, 'tick'); ev(a3 + uG, 'pop');

  // ── 4) 지우네 부엌: 찬장 속 과자 봉지가 부풀었다 (400px = 1m)
  const d4 = a5 - a4, uP = wd('l20', '부풀었습니다') - a4 - .1, puff = (u, i) => .42 + .5 * spr(u, uP + i * .12, 13, 6) + .03 * Math.sin(u * 3 + i);
  const uJ = wd('l20', '지우네') - a4, BAGS = [[680, C.lilac, C.lilacD, '#D6C6FF'], [880, C.coral, C.coralD], [1080, C.mint, C.mintD, '#8BE3C4']];
  z = [[0, 2.5], [.9, 2.35], [uJ + .5, 1.12], [d4 + 1, 1.2]];
  add(a4, {
    bg: '#F8E4C6', light: true, cam: { at: [[0, [880, 330]], [.9, [885, 335]], [uJ + .5, [960, 520]], [d4 + 1, [970, 470]]], zoom: z }, fov: fz(4.8, z),
    draw(D, u, t) {
      const g = D.g; D.layer(1, () => {
        g.fillStyle = '#F8E4C6'; g.fillRect(-800, -800, 3600, 2000); for (let r = 0; r < 4; r++) for (let i = 0; i < 12; i++) fillP(g, rrectP(170 + i * 92, 448 + r * 60, 86, 54, 6), (i + r) % 2 ? '#CFE0F8' : '#DDE9FA');
        g.fillStyle = '#D79E6C'; g.fillRect(-800, 1010, 3600, 600); g.fillStyle = '#C28756'; g.fillRect(-800, 1010, 3600, 10);
        // 창문(1km 하늘)
        G.windowFrame(g, 150, 150, 270, 250, (h) => { h.fillStyle = C.day; h.fillRect(100, 100, 400, 400); X.puff(h, 230 + u * 7, 230, 130); X.puff(h, 370 + u * 7, 330, 150); h.fillStyle = C.day2; h.fillRect(100, 370, 400, 60); }, { col: '#FFF9EF' });
        // 아래 찬장과 조리대, 냄비, 컵
        shade(g, rrectP(150, 700, 1100, 320, 6), C.mint, C.mintD, 8, 8); for (let i = 0; i < 4; i++) { fillP(g, rrectP(170 + i * 268, 742, 250, 262, 8), '#58DDB9'); fillP(g, rrectP(285 + i * 268, 762, 22, 8, 4), C.cream); } shade(g, rrectP(130, 682, 1140, 26, 6), C.cream, C.creamD, 0, 8);
        X.burner(g, 420, 682, 190, { on: 0 }); X.pot(g, 420, 627, 180, { state: 'water' }); X.cup(g, 1060, 682, 52, { level: .5 }); X.cup(g, 1130, 682, 52, { level: 0 });
        // 위 찬장(열린 안쪽) → 봉지 셋 → 문 두 짝
        shade(g, rrectP(540, 110, 680, 330, 10), C.sand, C.sandD, 8, 8); fillP(g, rrectP(560, 130, 640, 290, 4), '#8A5A4A'); g.fillStyle = '#74483B'; g.fillRect(560, 130, 640, 44); g.fillStyle = '#A66F58'; g.fillRect(560, 404, 640, 16);
        BAGS.forEach(([x, c, cd, hi], i) => X.bag(g, x, 408, 126, { puff: puff(u, i), col: c, colD: cd, hi }));
        const op = eo(seg(u, .15, 1.15)), c = Math.cos(op * 1.95), w = 320;
        for (const k of [-1, 1]) { const hx = k < 0 ? 560 : 1200, e = hx - k * w * c, sk = 26 * Math.sin(op * 1.95); fillP(g, polyP([[hx, 124], [e, 124 - sk], [e, 426 + sk], [hx, 426]]), c > 0 ? C.cream : C.creamD); if (c > .05) fillP(g, polyP([[hx - k * w * c * .12, 152], [hx - k * w * c * .86, 152 - sk * .8], [hx - k * w * c * .86, 398 + sk * .8], [hx - k * w * c * .12, 398]]), C.creamD); fillP(g, circleP(hx - k * w * c * .92, 330, 9), C.coral); }
        // 냉장고, 발판 위의 지우
        shade(g, rrectP(1620, 250, 330, 770, 18), C.lilac, C.lilacD, 12, 8); fillP(g, rrectP(1620, 520, 330, 8, 0), C.lilacD); for (const yy of [430, 560]) fillP(g, rrectP(1644, yy, 12, 70, 6), C.cream);
        shade(g, rrectP(1345, 800, 170, 24, 6), C.sand, C.sandD, 0, 8); for (const a of [1360, 1482]) fillP(g, rrectP(a, 822, 18, 196, 4), C.sandD);
        const j = 12 * Math.abs(Math.sin(Math.PI * seg(u, uP, uP + .45))); G.person(g, 1425, 800 - j, 450, 'point', { body: 'child', top: C.mint, flip: true, mood: u > uP - .6 ? 'wow' : 'calm', arms: [u > uP ? 2.4 : .3, 2.45] });
      });
      D.label([1690, 250], 1, null, '지우네 부엌', { t0: uJ, t1: d4 - .1, dx: -50, dy: -70 });
    },
  });
  ev(a4 + .2, 'click'); BAGS.forEach((b, i) => ev(a4 + uP + i * .12, 'pop'));

  // ── 5) 봉지 단면: 안의 공기 알갱이는 그대로, 밖에서 누르는 화살표만 짧아진다
  const d5 = a6 - a5, uW = wd('l21', '약해지자') - a5 - .1, uS = wd('l21', '퍼진') - a5 - .5, cx5 = 800, cy5 = 500;
  const sz5 = (u) => .2 * eio(seg(u, uW, uW + .9)) + .8 * eio(seg(u, uS, uS + 1)) + .05 * wob(u, uS + 1, 10, 4);
  const bagP = (b, T, w) => new Path2D(`M${cx5 - w} ${cy5 - T} Q${cx5 - w - b * 2} ${cy5} ${cx5 - w} ${cy5 + T} L${cx5 + w} ${cy5 + T} Q${cx5 + w + b * 2} ${cy5} ${cx5 + w} ${cy5 - T} Z`);
  z = [[0, 1], [d5 + 1, 1.12]];
  add(a5, {
    bg: '#3E5FC6', cam: { at: [[0, [960, 530]], [d5 + 1, [920, 520]]], zoom: z }, fov: fz(.6, z),
    draw(D, u, t) {
      const g = D.g, s = sz5(u), b = 22 + 108 * s, T = 290, w = 190, hw = (y) => w + b * (1 - (y / T) ** 2);   // 중심에서 y 만큼 떨어진 곳의 반폭
      D.layer(.6, () => { for (let i = 0; i < 46; i++) { const x = -200 + hash(i) * 2400, y = -60 + hash(i + 50) * 1200; fillP(g, circleP(x + 14 * Math.sin(t * .8 + i), y + 12 * Math.cos(t * .7 + i * 2), 8), '#5A7CE0'); } });
      D.layer(1, () => {
        for (const yy of [-T - 34, T - 4]) { const q = []; for (let i = 0; i <= 18; i++) q.push([cx5 - w + i * (w / 9), cy5 + yy + (yy < 0 ? (i % 2 ? 0 : 12) : (i % 2 ? 50 : 38))]); if (yy < 0) q.push([cx5 + w, cy5 + yy + 50], [cx5 - w, cy5 + yy + 50]); else q.push([cx5 + w, cy5 + yy - 10], [cx5 - w, cy5 + yy - 10]); fillP(g, polyP(q), C.coralD); }
        fillP(g, bagP(b, T, w), C.coral); const IN = bagP(b, T - 14, w - 18); fillP(g, IN, C.n3); g.save(); g.clip(IN); g.fillStyle = C.n2; g.beginPath(); g.ellipse(cx5 + 80, cy5 + 80, w + b, T, 0, 0, TAU); g.fill(); g.restore();
        // 과자 몇 조각은 바닥에, 공기 알갱이 26개는 처음부터 끝까지 26개
        for (const [x, y, r] of [[-120, 250, .2], [-40, 258, -.3], [50, 252, .1], [130, 256, -.15], [0, 222, .4]]) { g.save(); g.translate(cx5 + x * (1 + s * .12), cy5 + y); g.rotate(r); shade(g, ellipseP(0, 0, 50, 22), C.sand, C.sandD, 5, 6); g.restore(); }
        for (let i = 0; i < 26; i++) { const vy = (hash(i * 1.7) * 1.78 - .95), y = vy * 235 - 10, lim = hw(y) - 46, x = (hash(i * 3.1 + 4) * 2 - 1) * lim; fillP(g, circleP(cx5 + x + 10 * Math.sin(t * 2.2 + i * 1.3), cy5 + y + 10 * Math.cos(t * 1.9 + i * 2.2), 13), i % 3 ? C.day3 : C.cream); }
        const L = lerp(200, 104, eio(seg(u, uW, uW + .9))), wd5 = lerp(30, 17, eio(seg(u, uW, uW + .9))), pu = 9 * Math.sin(t * 5);
        for (const y of [-190, -64, 64, 190]) for (const k of [-1, 1]) { const tip = hw(y) + 22 + pu; arrow(g, cx5 + k * (tip + L), cy5 + y, k > 0 ? Math.PI : 0, L, wd5, C.cream, C.creamD); }
      });
    },
    lupe: { at: [[0, [1560, 360]], [d5 + 1, [1580, 380]]], size: 230, keys: { look: [[0, [-.9, .2]]], zoom: [[.4, 0], [.8, 1]], armL: [[uS, .35], [uS + .4, 1.75]], smile: [[uS + 1, 0], [uS + 1.3, 1]] } },
  }, { type: 'ring', at: at([966, 480, 1.19], [880, 325]), d: 1 });
  ev(a5 + .5, 'servo'); ev(a5 + uW + .2, 'whoosh', { d: .6 }); ev(a5 + uS + .6, 'pop');

  // ── 6·7) 남산타워 꼭대기(해발 약 500m)에서 절벽 밑까지 한 번에 내려간다 (2px = 1m)
  const d6 = a8 - a6, uT = wd('l22', '꼭대기는') - a6, uD = wd('l23', '하지만') - a6 - .1, uF = wd('l23', '시작됩니다') - a6 + .25, G6 = 900, TX = 800, TOP = -112, CL = 1700, RB = 2940;
  z = [[0, .8], [uT + .7, 1.28], [uD, 1.34], [uF, .86], [d6 + 1, .9]];
  const TOWER = (g, t) => {
    fillP(g, ellipseP(TX, G6, 690, 560), C.mintD); fillP(g, ellipseP(TX - 26, G6 + 6, 655, 545), C.mint); for (let i = 0; i < 46; i++) { const a = Math.PI * (1.06 + .88 * hash(i)), q = .5 + .46 * hash(i + 9); fillP(g, circleP(TX + Math.cos(a) * 640 * q, G6 + Math.sin(a) * 520 * q, 13 + hash(i + 3) * 12), i % 2 ? C.mintD : '#58DDB9'); }
    // 케이블카
    line(g, [[TX - 470, 650], [TX - 60, 352]], C.ink, 3); const p = .5 - .5 * Math.cos(t * .5), kx = lerp(TX - 450, TX - 90, p), ky = lerp(636, 374, p); line(g, [[kx, ky], [kx, ky + 16]], C.ink, 3); shade(g, rrectP(kx - 17, ky + 14, 34, 24, 7), C.coral, C.coralD, 4, 5); fillP(g, rrectP(kx - 12, ky + 18, 24, 9, 3), C.day3);
    // 탑: 받침 → 기둥 → 전망대 → 안테나
    shade(g, rrectP(TX - 46, 318, 92, 40, 6), C.cream, C.creamD, 8, 0); shade(g, polyP([[TX - 15, 330], [TX - 11, 110], [TX + 11, 110], [TX + 15, 330]]), C.cream, C.creamD, 9, 0);
    shade(g, polyP([[TX - 20, 128], [TX - 44, 100], [TX - 44, 64], [TX + 44, 64], [TX + 44, 100], [TX + 20, 128]]), C.cream, C.creamD, 10, 6); fillP(g, rrectP(TX - 46, 74, 92, 16, 4), C.ink); for (let i = 0; i < 6; i++) fillP(g, rrectP(TX - 40 + i * 14, 77, 9, 10, 2), C.day3); shade(g, rrectP(TX - 32, 40, 64, 25, 6), C.cream, C.creamD, 8, 4);
    for (let i = 0; i < 5; i++) fillP(g, rrectP(TX - 6 + i * .7, 40 - (i + 1) * 30.4, 12 - i * 1.4, 31, 1), i % 2 ? C.cream : C.coral); fillP(g, circleP(TX, TOP, 5), C.coralD);
  };
  add(a6, {
    bg: C.day, light: true, cam: { at: [[0, [860, 420]], [uT + .7, [960, 130]], [uD, [970, 100]], [uF, [1960, 2640]], [d6 + 1, [1990, 2660]]], zoom: z }, fov: fz(960, z),
    draw(D, u, t) {
      const g = D.g; D.layer(.2, () => { g.fillStyle = C.day; g.fillRect(-3000, -3000, 9000, 9000); G.skyClouds(g, 52, 8, { drift: t * 8, h: 800, y0: -60 }); });
      D.layer(1, () => {
        X.field(g, { y: RB - 296 * 2.2 + 130 }); river(g, CL, RB, 2.2, .25, t);
        for (const [x, y, w] of [[2150, 1500, 330], [2500, 1180, 280], [1980, 980, 240], [2420, 1950, 300]]) X.puff(g, x + t * 10 % 200, y, w);
        eastCliff(g, CL, G6, RB + 260, { k: 2 }); fillP(g, rrectP(-2400, G6 - 14, 2400 + CL + 6, 24, 6), C.mintD);
        g.save(); g.beginPath(); g.rect(-3000, -2000, 6000, 2000 + G6 - 2); g.clip(); TOWER(g, t); g.restore(); X.cityRow(g, -700, CL - 20, G6 - 8, { seed: 22, h0: 70, h1: 180, k: .5 }); for (let i = 0; i < 26; i++) G.tree(g, -300 + i * 78 + hash(i) * 30, G6 + 2, 34 + hash(i + 5) * 14);
        X.level(g, TX + 14, TX + 490 * eo(seg(u, .5, 1.1)), TOP, C.cream, 4);
      });
      const A = D.at([1300, G6 - 14]), B = D.at([1300, TOP]), k = seg(u, .4, 2); if (u < uD + 1.6) D.screen((h) => SC.tape(h, A, B, k, { ticks: 10 }));
      D.label([TX, TOP], 1, null, '남산타워 약 500 m', { t0: .5, t1: uD + .25, dx: -90, dy: 20 });
    },
    lupe: { at: [[0, [1660, 560]], [uT + .5, [1640, 400]], [uD, [1640, 390]], [uF, [1500, 330]], [d6 + 1, [1500, 320]]], size: 210, keys: { look: [[0, [-.9, -.5]], [uT + .4, [-.9, 0]], [uD, [-.9, 0]], [uD + .5, [-.3, .95]], [uF, [-.5, .9]]], hop: [uT + .1], smile: [[uT + .3, 0], [uT + .6, 1], [uD - .3, 1], [uD, 0]], wide: [[uD + .4, 0], [uD + .8, 1]], armL: [[uD, .35], [uD + .4, 2.1]], armR: [[uD, .35], [uD + .4, 2.1]] } },
  });
  ev(a6 + uT + .1, 'pop'); ev(a6 + uD + .3, 'whoosh', { d: 2.4 }); ev(a6 + uD + 1.4, 'rumble', { d: 2 });

  // ── 8) 동쪽: 흘러오던 강이 1km 벽 밑에서 막힌다 (0.64px = 1m: 벽 전체가 보인다)
  const d8 = a9 - a8, uB = wd('l24', '절벽') - a8, W8 = 560, Y8 = 790, g8 = (u) => .12 + .88 * eio(seg(u, uB - .2, d8 + .2));
  z = [[0, 1.75], [uB - .2, 1.2], [d8 + 1, 1.06]];
  add(a8, {
    bg: C.day, light: true, cam: { at: [[0, [1290, 600]], [uB - .2, [900, 560]], [d8 + 1, [880, 520]]], zoom: z }, fov: fz(3000, z),
    draw(D, u, t) {
      const g = D.g; D.layer(.25, () => { G.sky(g, 'day', { horizon: 640 }); G.skyClouds(g, 63, 5, { drift: t * 8, h: 200, y0: 130 }); });
      D.layer(1, () => {
        X.field(g, { y: Y8 - 296 + 130 }); river(g, W8, Y8, 1, g8(u), t);
        // 강에 뜬 배 두 척: 물살을 따라오다 벽 앞에서 맴돈다
        for (const [s0, c] of [[.62, C.coral], [.44, C.cream]]) { const s = Math.max(.2 + s0 * .16, s0 - u * .085), [x, y, w] = rivAt(s), q = .26 + w / 70; g.save(); g.translate(W8 + x, Y8 + y + Math.sin(t * 3 + s0 * 9) * 2); g.scale(q, q); shade(g, polyP([[-46, -16], [46, -16], [30, 8], [-30, 8]]), c, c === C.cream ? C.creamD : C.coralD, 0, 8); fillP(g, rrectP(-14, -38, 34, 22, 4), C.lilacD); g.restore(); }
        eastCliff(g, W8, Y8 - 640, Y8 + 130, { k: .8 }); fillP(g, rrectP(-2400, Y8 - 652, 2400 + W8 + 4, 14, 5), C.mintD); X.cityRow(g, -900, W8 - 10, Y8 - 648, { seed: 37, h0: 24, h1: 66, k: .24 });
        // 벽 밑에서 튀는 물
        const p = g8(u); for (let i = 0; i < 14; i++) { const q = (t * (.9 + hash(i) * .5) + hash(i + 4)) % 1; fillP(g, circleP(W8 + 6 + q * 90 * hash(i + 2), Y8 - 30 + (i % 5) * 18 - Math.sin(Math.PI * q) * 90 * p * hash(i + 6), 8 * (1 - q) * (.4 + p)), i % 2 ? C.cream : C.day3); }
      });
      D.label([W8 + 430, Y8 - 128], 1, null, '한강 상류', { t0: .3, dx: 70, dy: -130 });
    },
  }, { type: 'ring', at: at([1984, 2656, .893], [CL + 190, RB - 40]), d: .9 });
  ev(a8 + uB + .1, 'splash'); ev(a8 + uB + .9, 'splash');

  // ── 9) 서쪽: 남은 강물이 폭포가 되어 떨어진다 (2px = 1m, 아래로 길게)
  const d9 = a10 - a9, uf = wd('l25', '폭포가') - a9, EX = 900, T9 = 400, B9 = 2400;
  z = [[0, 1.35], [uf - .5, 1.12], [d9 + .6, .92]];
  add(a9, {
    bg: C.day, light: true, cam: { at: [[0, [1210, 380]], [uf - .5, [880, 520]], [d9 + .2, [800, 2060]], [d9 + 1.2, [800, 2080]]], zoom: z }, fov: fz(960, z),
    draw(D, u, t) {
      const g = D.g; D.layer(.2, () => { g.fillStyle = C.day; g.fillRect(-3000, -3000, 9000, 9000); G.skyClouds(g, 71, 7, { drift: t * 8, h: 620, y0: 60 }); });
      D.layer(1, () => {
        X.field(g, { y: B9 - 170 }); for (const [x, y, w] of [[180, 900, 320], [560, 1330, 260], [80, 1650, 300]]) X.puff(g, x + u * 12, y, w);
        G.hills(g, T9 - 30, '#58DDB9', C.mintD, 5); g.fillStyle = C.day; g.fillRect(-2000, T9 - 200, 2000 + EX + 60, 900);   // 서울 안의 언덕만 남긴다
        for (const [x, y, w] of [[260, 560, 300]]) X.puff(g, x + u * 12, y, w);
        X.cityRow(g, EX + 90, 3400, T9 - 6, { seed: 44, h0: 90, h1: 230, k: .7 }); G.tree(g, EX + 66, T9 + 2, 118); for (let i = 0; i < 18; i++) G.tree(g, EX + 110 + i * 92 + hash(i) * 30, T9 + 2, 46 + hash(i + 5) * 16);
        X.cliff(g, EX, 3600, T9, B9 + 260, { road: false, k: 2 });
        // 윗면의 강(왼쪽으로 흐른다)
        g.fillStyle = C.mint; g.fillRect(EX + 4, T9 - 6, 2800, 16); g.fillStyle = C.blue; g.fillRect(EX + 40, T9 + 8, 2800, 62); g.fillStyle = C.blueD; g.fillRect(EX + 40, T9 + 60, 2800, 10);
        for (let i = 0; i < 30; i++) { const x = EX + 60 + ((i * 97 - t * 260) % 2600 + 2600) % 2600; fillP(g, rrectP(x, T9 + 18 + (i % 4) * 11, 60, 5, 2.5), C.day3); }
        // 폭포
        fillP(g, ellipseP(EX - 90, B9 + 20, 470, 74), C.sand); fillP(g, ellipseP(EX - 90, B9 + 16, 440, 60), C.blue);
        const P = new Path2D(`M${EX + 62} ${T9 + 8} Q${EX - 120} ${T9 + 6} ${EX - 150} ${T9 + 220} L${EX - 205} ${B9 + 20} L${EX + 22} ${B9 + 20} L${EX - 14} ${T9 + 190} Q${EX - 10} ${T9 + 70} ${EX + 62} ${T9 + 70} Z`); fillP(g, P, C.blue); g.save(); g.clip(P); g.fillStyle = C.blueD; g.fillRect(EX - 26, T9 + 70, 90, 2400);
        for (let i = 0; i < 64; i++) { const L = 90 + hash(i) * 170, y = T9 + ((hash(i + 11) * 2300 + t * (760 + hash(i + 5) * 340)) % 2300) - 100, k = (y - T9) / 2000; fillP(g, rrectP(EX - 160 - 44 * k + hash(i + 23) * (150 + 70 * k), y, 7 + hash(i + 7) * 8, L, 7), i % 3 ? C.day3 : C.cream); }
        g.restore();
        for (let i = 0; i < 16; i++) { const q = (t * .7 + hash(i)) % 1, y = T9 + 260 + hash(i + 3) * 1700 + q * 200; fillP(g, circleP(EX - 170 - 50 * ((y - T9) / 2000) - 30 * q, y, 7 * (1 - q)), C.day3); }
        // 물보라
        for (let j = 0; j < 2; j++) for (let i = 0; i < 11; i++) { const a = hash(i + j * 20), r = (50 + 46 * a) * (1 + .12 * Math.sin(t * 4 + i * 1.9)); fillP(g, circleP(EX - 340 + i * 50, B9 + 4 + j * 34 - 26 * hash(i + 5 + j), r * (j ? .8 : 1)), j ? C.cream : '#CFE0FB'); }
      });
    },
    lupe: { at: [[0, [330, 330]], [uf, [330, 330]], [d9 + 1, [360, 400]]], size: 220, keys: { look: [[0, [.9, 0]], [uf - .5, [.9, .1]], [uf, [.6, .95]]], wide: [[uf - .4, 0], [uf, 1]], hop: [uf - .3], armL: [[uf - .4, .35], [uf, 2.3]], armR: [[uf - .4, .35], [uf, 2.3]] } },
  }, { type: 'cloud', d: 1 });
  ev(a9 + .8, 'wave'); ev(a9 + uf, 'whoosh', { d: 1.6 }); ev(a9 + uf + 1.4, 'splash');

  // ── 10) 끊긴 전선과 수도관, 불이 꺼지는 서울 (밤, 약 9px = 1m)
  const d10 = a11 - a10, uL = wd('l26', '전기와') - a10, uP2 = wd('l26', '수돗물도') - a10, uX = wd('l26', '끊깁니다') - a10, E10 = 430, Y10 = 720;
  const lit = (u) => (u < uL ? 1 : u < uL + .35 ? .72 : u < uP2 + .1 ? .5 : u < uX ? .3 : u < uX + .3 ? .14 : .05);
  const pylon = (g, x, y, h) => { const c = '#8A8DC8', w = h * .17; for (const k of [-1, 1]) line(g, [[x + k * w, y], [x + k * w * .28, y - h * .62], [x + k * 5, y - h]], c, 7); for (let i = 0; i < 5; i++) { const a = i / 5 * .62, b = (i + 1) / 5 * .62, wa = w * (1 - a / .62 * .72), wb = w * (1 - b / .62 * .72); line(g, [[x - wa, y - h * a], [x + wb, y - h * b]], c, 4); line(g, [[x + wa, y - h * a], [x - wb, y - h * b]], c, 4); } for (const q of [.66, .82]) { line(g, [[x - h * .22, y - h * q], [x + h * .22, y - h * q]], c, 7); for (const k of [-1, 1]) fillP(g, rrectP(x + k * h * .2 - 4, y - h * q, 8, 20, 4), C.cream); } };
  z = [[0, 1.62], [.9, 1.52], [uX - .1, 1.04], [d10 + 1, .98]];
  add(a10, {
    bg: 'night', cam: { at: [[0, [560, 730]], [.9, [590, 715]], [uX - .1, [1000, 610]], [d10 + 1, [1030, 600]]], zoom: z }, fov: fz(210, z),
    draw(D, u, t) {
      const g = D.g; D.stars(14, 150);
      D.layer(.35, () => { G.hills(g, 800, C.n3, C.n2, 6); for (let i = 0; i < 46; i++) fillP(g, rrectP(-300 + hash(i) * 1300, 806 + hash(i + 8) * 90, 6, 6, 2), i % 3 ? C.sun : C.sunD); });   // 아래 세상은 불이 켜져 있다
      D.layer(1, () => { g.clip(polyP([[E10 + 2, Y10 + 6], [E10 + 2, Y10 - 12], [E10 + 70, Y10 - 226], [E10 + 420, Y10 - 420], [E10 + 420, -3000], [7000, -3000], [7000, Y10 + 6]])); D.layer(.55, () => G.seoul(g, { y: 770, night: true, lights: lit(u), tower: 1230, spire: 1720, bridge: false })); });
      D.layer(1, () => {
        X.cliff(g, E10, 4200, Y10, Y10 + 900, { road: false, k: 1.2 });        g.fillStyle = '#34418A'; g.fillRect(E10 - 2, Y10 - 12, 4200, 22);
        // 수도관: 잘린 끝에서 쏟아지던 물이 방울로
        const fl = 1 - eio(seg(u, uP2 - .5, uP2 + .4)), px = E10 - 66, py = Y10 + 92; if (fl > .02) { const w = 40 * fl; fillP(g, new Path2D(`M${px + 26} ${py - w / 2} Q${px - 40} ${py - w / 2} ${px - 62} ${py + 150} L${px - 72} ${py + 900} L${px - 72 + w} ${py + 900} L${px - 62 + w} ${py + 150} Q${px - 30} ${py + w / 2} ${px + 26} ${py + w / 2} Z`), C.blue); for (let i = 0; i < 9; i++) fillP(g, rrectP(px - 66 + w * hash(i), py + 130 + (hash(i + 2) * 700 + t * 700) % 740, 6 * fl, 60, 3), C.day3); }
        else for (let i = 0; i < 3; i++) { const q = (u * 1.1 + i / 3) % 1; fillP(g, ellipseP(px + 8, py + 22 + 300 * q * q, 6, 9), C.blue); }
        shade(g, rrectP(px, py - 32, 130, 64, 6), C.rock, C.rockD, 0, 16); shade(g, rrectP(px - 12, py - 40, 26, 80, 5), '#C6C3E4', C.rockD, 0, 18); fillP(g, ellipseP(px - 10, py, 8, 28), C.ink);
        // 송전탑 둘, 이어진 줄과 절벽에서 끊긴 줄
        const x1 = E10 + 170, x2 = E10 + 900, h = 340; for (const q of [.66, .82]) for (const k of [-1, 1]) { const a = [x1 + k * h * .2, Y10 - 12 - h * q + 20], b = [x2 + k * h * .2, Y10 - 12 - h * q + 20], pt = []; for (let i = 0; i <= 12; i++) { const s = i / 12; pt.push([lerp(a[0], b[0], s), a[1] + 46 * 4 * s * (1 - s)]); } line(g, pt, C.mist, 3); }
        for (const [k, q, L] of [[-1, .66, 236], [-1, .82, 268]]) { const ax = x1 + k * h * .2, ay = Y10 - 12 - h * q + 20, sw = Math.sin(t * 1.7 + q * 9) * 14, ex = E10 - 96 - (q - .66) * 420 + sw, ey = ay + L; const pt = []; for (let i = 0; i <= 14; i++) { const s = i / 14; pt.push([lerp(ax, ex, 1 - (1 - s) ** 2.4), lerp(ay, ey, s ** 1.6)]); } line(g, pt, C.mist, 4); const sp = u < uX && hash(Math.floor(t * 11) + q * 10) > .45; if (sp) { sparkle(g, ex, ey, 30, C.sun); sparkle(g, ex + 12, ey + 14, 14, C.cream); } else fillP(g, circleP(ex, ey, 6), C.coral); }
        pylon(g, x1, Y10 - 12, h); pylon(g, x2, Y10 - 12, h);
      });
    },
  }, { type: 'out', at: [700, 690], d: 1 });
  ev(a10 + uL, 'vanish'); ev(a10 + uL + .35, 'click'); ev(a10 + uP2 + .1, 'click'); ev(a10 + uX, 'vanish');

  // ── 11) 이틀째: 거실 창밖이 하얗게 덮인다 (구름이 위에서 내려온다)
  const d11 = a12 - a11, uC = wd('l27', '창밖이') - a11 - .35, uC2 = wd('l27', '하얘집니다') - a11 + .55, jx = track([[0, 470], [1.5, 800]]);
  z = [[0, 1.02], [uC, 1.12], [d11 + 1, 1.75]];
  clock(a11 + .45, '2일 뒤');
  add(a11, {
    bg: '#F8E4C6', light: true, cam: { at: [[0, [960, 540]], [uC, [930, 500]], [d11 + 1, [890, 390]]], zoom: z }, fov: fz(5, z),
    draw(D, u, t) {
      const g = D.g; D.layer(1, () => X.room(g, {
        pal: 'day', pot: null, t,
        inside: (h, [wx, wy, ww, wh]) => {
          h.fillStyle = C.day; h.fillRect(wx, wy, ww, wh); h.fillStyle = C.day2; h.fillRect(wx, wy + 300, ww, 200); X.cityRow(h, wx - 60, wx + ww + 90, wy + wh + 30, { seed: 52, h0: 130, h1: 280, k: .9 });
          const ye = lerp(wy - 120, wy + wh + 170, eio(seg(u, uC, uC2))); h.save(); h.translate(0, ye); h.scale(1, -1); X.cloudSea(h, wx - 60, wx + ww + 60, 0, { r: 58, t: t * 1.2, seed: 8, h: 1200 }); h.restore();
          if (u > uC + .5) { h.save(); h.beginPath(); h.rect(wx, wy, ww, Math.max(0, ye - wy - 150)); h.clip(); for (let i = 0; i < 6; i++) { const y = wy - 80 + ((hash(i) * 640 + u * 70) % 640); fillP(h, rrectP(wx - 40 + i * 180, y, 250, 40, 20), '#F8E8D0'); } h.restore(); }
        },
        people: (h) => { const w = u < 1.5; G.person(h, jx(u), 880, 440, w ? 'walk' : 'stand', { body: 'child', top: C.mint, phase: u * 1.5, back: !w, mood: 'calm', arms: w ? null : [.3 + 2 * eo(seg(u, uC + .5, uC + .9)), .3 + 2 * eo(seg(u, uC + .5, uC + .9))] }); },
        onTable: (h) => { X.cup(h, 640, 790, 48, { level: .6 }); X.bag(h, 1060, 790, 84, { puff: .95 }); },
      }));
    },
  }, { type: 'ring', at: [825, 500], d: 1 });
  ev(a11 + uC + .3, 'wind', { d: 1.8 });

  // ── 12) 안개가 아니라 구름 속 (구름 덩이들이 아래로 지나간다)
  const d12 = a13 - a12, uN = wd('l28', '안개가') - a12, uK = wd('l28', '구름') - a12;
  const falls = (g, n, sd, sp, wA, wB, a, b, u) => { for (let i = 0; i < n; i++) { const w = lerp(wA, wB, hash(i * 2.3 + sd)), H0 = 2100, y = ((hash(i * 5.1 + sd) * H0 + u * sp) % H0) - 400, x = -250 + ((i + .5 * hash(i + sd)) / n) * 2500; cum(g, x, y, w, a, b); } };
  z = [[0, 1.02], [d12 + 1, 1.16]];
  add(a12, {
    bg: '#E9DDE0', light: true, cam: { at: [[0, [960, 540]], [d12 + 1, [1000, 520]]], zoom: z }, fov: fz(5.4e4, z),
    draw(D, u, t) {
      const g = D.g; D.layer(.4, () => falls(g, 8, 3, 70, 420, 620, '#D9D8EE', '#C6C9E8', u));
      D.layer(1, () => { falls(g, 5, 17, 150, 480, 640, '#F3E4D4', '#DDCFD2', u); X.slab(g, 1180, 520 + 8 * Math.sin(t * 1.3), 860); });
      D.layer(1.1, () => { cum(g, 1480, 820 + u * 46, 820); cum(g, 820, 880 + u * 52, 640); });
      D.layer(1.2, () => falls(g, 3, 41, 260, 360, 460, C.cream, C.creamD, u + .6));
    },
    lupe: { at: [[0, [400, 760]], [.9, [400, 400]], [d12 + 1, [410, 385]]], size: 240, keys: { look: [[0, [.2, 0]], [uN, [0, 0]], [uN + .22, [-.9, 0]], [uN + .5, [.9, 0]], [uN + .78, [-.9, 0]], [uN + 1.05, [.2, 0]], [uK, [.9, .1]]], tilt: [[uN, 0], [uN + .22, -9], [uN + .5, 9], [uN + .78, -9], [uN + 1.05, 0]], smile: [[uK + .7, 0], [uK + 1, 1]], armR: [[uK, .35], [uK + .4, 1.8]] } },
    after(D, u, t) { D.screen((g) => { cum(g, 390, 835 + 10 * Math.sin(t * 1.1), 660); }); },
  }, { type: 'cloud', d: 1 });
  ev(a12 + uN + .25, 'servo'); ev(a12 + uK, 'pop');

  // ── 13) 구름을 뚫고 나와 한라산과 나란히 (세로만 실제 비율, 330px = 1km)
  const R13 = { y0: 1000, ppk: 330 }, d13 = a14 - a13, uH = wd('l29', '한라산') - a13 - .35, h13 = track([[0, 1.3], [uH, 1.9], [uH + .9, 2], [d13 + 2, 2.01]]);
  z = [[0, 1.5], [uH, 1.2], [d13 + 1, 1.28]];
  add(a13, {
    bg: C.day, light: true, cam: { at: [[0, [1330, 560]], [uH, [985, 430]], [d13 + 1, [985, 400]]], zoom: z }, fov: fz(1920 / 330 * 1000, z),
    draw(D, u, t) {
      const g = D.g, y = X.yOf(h13(u), R13);
      D.layer(1, () => {
        X.skyBands(g, R13); g.fillStyle = C.blue; g.fillRect(-3000, 985, 8000, 900); for (let i = 0; i < 24; i++) fillP(g, rrectP(-400 + hash(i) * 3000, 1000 + hash(i + 3) * 90, 90, 6, 3), C.day3);
        X.mountain(g, 900, 1000, 1.947 * 330, 1240, { kind: 'halla' }); X.ruler(g, { ...R13, x: 300, max: 4, w: 112, fs: 48 });
        for (const [x, yy, w] of [[700, 640, 330], [1120, 690, 360], [1760, 640, 420]]) cum(g, x + u * 8, yy, w, '#DCE6FB', '#B9C6EE');
        X.level(g, 362, 1490 - 250, X.yOf(2, R13), C.cream, 4); X.slab(g, 1480, y, 460);
        for (const [x, yy, w] of [[1310, 700, 420], [1620, 720, 480], [2000, 690, 420], [440, 730, 330]]) cum(g, x - u * 10, yy, w);
      });
      D.label([846, 1000 - 1.947 * 330], 1, null, '한라산 1,947 m', { t0: uH - .05, dx: -50, dy: -110 });
    },
  }, { type: 'cloud', d: .9 });
  ev(a13 + uH + .85, 'lock');

  // ── 14) 발아래 구름 바다를 보는 지우네 (어깨너머 → 거실로 물러나기)
  const d14 = a15 - a14, uY = wd('l30', '여기까지는') - a14;
  z = [[0, 2.5], [1.2, 2.2], [uY + .5, 1.16], [d14 + 1, 1.08]];
  add(a14, {
    bg: '#F8E4C6', light: true, cam: { at: [[0, [900, 330]], [1.2, [890, 345]], [uY + .5, [910, 480]], [d14 + 1, [920, 495]]], zoom: z }, fov: fz(5, z),
    draw(D, u, t) {
      const g = D.g; D.layer(1, () => X.room(g, {
        pal: 'day', pot: null, t, chairs: false,
        inside: (h, [wx, wy, ww, wh]) => {
          h.fillStyle = C.day; h.fillRect(wx, wy, ww, wh); h.fillStyle = C.day2; h.fillRect(wx, wy + 130, ww, wh); h.fillStyle = C.day3; h.fillRect(wx, wy + 210, ww, wh); X.puff(h, 480 + u * 5, 190, 110); X.puff(h, 1270 + u * 5, 215, 130);
          X.cloudSea(h, wx - 60, wx + ww + 60, wy + 235, { r: 34, t: t * .8, seed: 12, cols: ['#B9C6EE', '#DCE6FB', '#F3E9E2'] });
          drawLupe(h, 965, 402, 112, u, { look: [[0, [-.8, 0]], [uY, [-.9, .3]]], smile: [[.8, 0], [1.1, 1]], armR: [[1.2, .35], [1.5, 2.6], [1.8, 2.1], [2.1, 2.6], [2.4, 2.1], [2.7, .35]], hop: [1.2] }, t);
          X.cloudSea(h, wx - 60, wx + ww + 60, wy + 320, { r: 46, t, seed: 5 });
        },
        people: (h) => {
          G.person(h, 545, 890, 610, 'stand', { top: C.coral, hair: '#7A5A8C', long: true, back: true, arms: [.15, .5] }); G.person(h, 1215, 890, 640, 'stand', { top: C.lilacD, back: true });
          const tn = u > uY + .55; G.person(h, 800, 890 - 22 * Math.abs(Math.sin(Math.PI * seg(u, uY + .3, uY + .75))), 440, 'stand', { body: 'child', top: C.mint, back: !tn, flip: true, mood: 'smile', arms: tn ? [2.2, .4] : [.3, u > .9 ? 1.9 : .3] });
        },
        onTable: (h) => { X.cup(h, 1000, 790, 48, { level: .5 }); X.bag(h, 1090, 790, 84, { puff: 1 }); },
      }));
    },
  }, { type: 'cloud', d: .9 });
  ev(a14 + 1.2, 'chime');

  // ── 15) 사흘째 아침: 봄꽃 옆 양동이의 물이 언다 (500px = 1m)
  const uI = wd('l31', '봄인데') - a15 - .2, uI2 = wd('l31', '얼어붙습니다') - a15 + .55, BX = 800, BY = 600, RX = 185, RY = 66;
  z = [[0, 1.04], [1.2, 1.12], [uI2, 1.95], [uI2 + 3, 2.1]];
  clock(wd('l31', '사흘째'), '3일 뒤');
  add(a15, {
    bg: '#4B7CEA', light: true, cam: { at: [[0, [930, 560]], [1.2, [920, 560]], [uI2, [845, 560]], [uI2 + 3, [840, 565]]], zoom: z }, fov: fz(3.84, z),
    draw(D, u, t) {
      const g = D.g, k = seg(u, uI, uI2), cold = eo(seg(u, .6, 3));
      D.layer(.35, () => { g.fillStyle = '#4B7CEA'; g.fillRect(-2000, -2000, 6000, 4000); g.fillStyle = '#6A95F0'; g.fillRect(-2000, 560, 6000, 2000); X.cloudSea(g, -600, 2600, 650, { r: 64, t: t * 1.2, seed: 15 }); });
      D.layer(1, () => {
        // 난간과 바닥, 오른쪽 벽
        g.fillStyle = '#C9D3F2'; g.fillRect(-900, 860, 4000, 900); g.fillStyle = '#AEBBE6'; g.fillRect(-900, 860, 4000, 12); for (let i = 0; i < 14; i++) fillP(g, polyP([[-400 + i * 200, 872], [-394 + i * 200, 872], [-470 + i * 216, 1500], [-480 + i * 216, 1500]]), '#AEBBE6');
        for (let i = 0; i < 26; i++) fillP(g, rrectP(-500 + i * 92, 430, 14, 432, 4), '#E6ECFC'); shade(g, rrectP(-900, 408, 4000, 30, 10), C.cream, C.creamD, 0, 8);
        // 봄꽃 화분: 꽃잎에 서리
        const fx = 400, fy = 880; for (let i = 0; i < 5; i++) { const a = -.62 + i * .31, L = 210 + hash(i) * 70, ex = fx + Math.sin(a) * L, ey = fy - 130 - Math.cos(a) * L + cold * 26 * Math.abs(a); line(g, [[fx, fy - 110], [fx + Math.sin(a) * L * .4, fy - 130 - Math.cos(a) * L * .6], [ex, ey]], C.mintD, 11); for (let j = 0; j < 5; j++) { const b = (j / 5) * TAU + i; fillP(g, circleP(ex + Math.cos(b) * 21, ey + Math.sin(b) * 21, 18), '#FF9EB5'); } fillP(g, circleP(ex, ey, 13), C.cream); if (cold > .1) for (let j = 0; j < 4; j++) X.crystal(g, ex, ey, 34 * cold, (j / 4) * TAU + .5 + i, .15, X.ICEL, X.ICED); }
        shade(g, polyP([[fx - 92, fy - 128], [fx + 92, fy - 128], [fx + 66, fy + 20], [fx - 66, fy + 20]]), C.coral, C.coralD, 16, 0); shade(g, rrectP(fx - 102, fy - 146, 204, 30, 6), '#FF8A7E', C.coralD, 0, 8);
        // 양동이
        const bd = new Path2D(`M${BX - RX} ${BY} L${BX - RX * .76} ${BY + 300} Q${BX} ${BY + 350} ${BX + RX * .76} ${BY + 300} L${BX + RX} ${BY} Z`); shade(g, bd, C.blue, C.blueD, 30, 10); g.save(); g.clip(bd); g.fillStyle = '#7FA4FF'; g.fillRect(BX - RX * .62, BY, 26, 330); g.restore();
        fillP(g, ellipseP(BX, BY, RX + 12, RY + 9), '#7FA4FF'); const W2 = ellipseP(BX, BY + 8, RX - 8, RY - 5); fillP(g, W2, C.blueD);
        g.save(); g.clip(W2); fillP(g, ellipseP(BX, BY + 18, RX - 6, RY - 5), '#2F6BE0'); fillP(g, ellipseP(BX - 50, BY - 10, 70, 10), C.day3);
        if (k < .5) for (let i = 0; i < 2; i++) { const q = (u * .7 + i / 2) % 1; g.strokeStyle = C.day3; g.lineWidth = 5 * (1 - q) * (1 - k * 2); g.beginPath(); g.ellipse(BX + 20, BY + 10, 20 + 130 * q, 7 + 46 * q, 0, 0, TAU); g.stroke(); }
        // 테에서 가운데로 자라는 각진 얼음, 다 얼면 얼음판
        g.translate(BX, BY + 8); g.scale(1, RY / RX); for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU + hash(i) * .2, kk = eo(Math.max(0, Math.min(1, k * 1.5 - hash(i + 4) * .45))); if (kk > 0) X.fern(g, Math.cos(a) * RX, Math.sin(a) * RX, RX * (1.05 + .3 * hash(i + 2)), a + Math.PI + (hash(i + 7) - .5) * .5, kk, { n: 6 }); }
        const pl = seg(k, .62, 1); if (pl > 0) { for (let i = 0; i < 9; i++) { const a0 = (i / 9) * TAU + .2, a1 = ((i + 1) / 9) * TAU + .2, r1 = RX * 1.1, r0 = RX * 1.1 * (1 - eo(Math.min(1, pl * 1.3 - hash(i) * .3))); fillP(g, polyP([[Math.cos(a0) * r0, Math.sin(a0) * r0], [Math.cos(a0) * r1, Math.sin(a0) * r1], [Math.cos(a1) * r1, Math.sin(a1) * r1], [Math.cos(a1) * r0, Math.sin(a1) * r0]]), [X.ICE, X.ICEL, '#B4DAFB'][i % 3]); } }
        g.restore();
        if (k > .95) for (const [a, b, r] of [[-96, -18, 17], [40, 22, 13], [110, -14, 11], [-20, -26, 10]]) sparkle(g, BX + a, BY + 8 + b, r * Math.max(0, Math.sin(u * 4 + a)), C.cream);
        for (let i = 0; i < 7; i++) if (k > .3 + i * .07) { const a = .35 + i * .4, x = BX + Math.cos(a) * (RX + 8), y = BY + Math.sin(a) * (RY + 8), L = (24 + 30 * hash(i)) * eo(seg(k, .3 + i * .07, 1)); fillP(g, polyP([[x - 8, y], [x + 8, y], [x, y + L]]), X.ICEL); fillP(g, polyP([[x, y], [x + 8, y], [x, y + L]]), X.ICED); }
        // 들여다보는 지우: 입김
        const lean = .12 * eio(seg(u, .8, 1.8)); g.save(); g.translate(1230, 930); g.rotate(-lean); G.person(g, 0, 0, 570, 'stand', { body: 'child', top: C.mint, flip: true, mood: u > uI + .4 ? 'wow' : 'calm', arms: [.25, u > uI + .4 ? 1.25 : .4] }); g.restore();
        for (let i = 0; i < 2; i++) { const q = (u * .5 + i / 2) % 1; if (u > 1.6) { const r = 15 * Math.sin(Math.PI * q), x = 1092 - q * 64, y = 520 - q * 30; for (const [a, b, c] of [[0, 0, 1], [-20, 5, .8], [17, 6, .7]]) fillP(g, circleP(x + a * r / 15, y + b * r / 15, r * c), C.cream); } }
      });
    },
  }, { type: 'ring', at: at([916, 493, 1.1], [840, 225]), d: .9 });
  ev(a15 + uI + .2, 'sparkle'); ev(a15 + uI2 - .1, 'chime');
}
