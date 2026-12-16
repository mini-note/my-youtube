// 6막 「불 없이 끓는 물」 (l81~l96). 날씨가 끝나는 성층권 → 남색 하늘 → 19km 의 37도 물이 저절로 끓는다 → 압력복 → 39km, 50km, 별똥별 높이.
import { C, TAU, circleP, rrectP, ellipseP, polyP, blobP, fillP, shade, sparkle, line, ring } from '../kit/flat.js';
import * as B from '../kit/bodies.js';
import * as X from '../kit/sky-seoul.js';
import * as N from '../kit/ramen.js';
import * as WN from '../kit/wind.js';
import * as ST from '../kit/strato.js';
import { drawLupe, lupePose, lupeLens } from '../kit/lupe.js';

// 빈집의 식탁 구석(컵 가까운 숏의 바탕): 어두운 벽과 검은 하늘이 보이는 창
const TB = '#C99A86', TBD = '#A67A78';
const nook = (g, t, yT, win) => { g.fillStyle = '#454D98'; g.fillRect(-3000, -3000, 8000, 6000); for (let i = 0; i < 14; i++) { g.fillStyle = '#3E468F'; g.fillRect(-1600 + i * 330, -3000, 120, 6000); } if (win) { const [x, y, w, h] = win; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); ST.outHigh(g, win, t); X.frost(g, x, y, w, h, .4, 3); g.restore(); for (const [a, b, c, d] of [[x - 24, y - 24, w + 48, 24], [x - 24, y, 24, h], [x + w, y, 24, h], [x + w / 2 - 8, y, 16, h]]) { g.fillStyle = C.creamD; g.fillRect(a, b, c, d); } shade(g, rrectP(x - 50, y + h, w + 100, 30, 6), C.creamD, '#BFA98F', 0, 10); } };
const tableTop = (g, yT) => { g.fillStyle = TB; g.fillRect(-3000, yT, 8000, 2000); g.fillStyle = TBD; g.fillRect(-3000, yT + 26, 8000, 2000); for (let i = 0; i < 14; i++) fillP(g, rrectP(-900 + i * 300 + (i % 3) * 60, yT + 66 + (i % 3) * 44, 170, 7, 3), '#946A6C'); };

export function build(add, K, F) {
  const { S, E, wd, ev, chapter, clock, big, fact, seg, eo, eio, spr, wob, track, hash, lerp } = K;
  const fz = (m, zoom) => zoom.map(([u, z]) => [u, m / z]);
  const at = (cam, p) => [(p[0] - cam[0]) * cam[2] + 960, (p[1] - cam[1]) * cam[2] + 540];
  const camAt = (A, Z, u) => { const a = track(A)(u); return [a[0], a[1], Math.exp(track(Z.map(([q, v]) => [q, Math.log(v)]))(u))]; };
  const lensAt = (lp, size, keys, u, t) => { const P = lupePose(u, keys, t); return lupeLens(lp[0], lp[1] + P.dy * size, size, P); };
  let z;

  // ── 막 카드
  const c0 = S('l81') - .65, c1 = c0 + 4.7;
  chapter(c0, c1, '6막', '12일 뒤', '불 없이 끓는 물');
  clock(S('l81') - .3, '12일 뒤');

  const a1 = S('l81') - .32, a2 = wd('l82', '성층권') - .15, a3 = wd('l83', '여기서부터는') + .1, a4 = S('l84') - .15, a5 = S('l85') - .15, a6 = S('l86') - .15, a7 = S('l87') - .12, a8 = S('l88') - .15, a9 = S('l89') - .3, a10 = S('l90') - .15, a11 = S('l91') - .15, a12 = S('l92') - .12, a13 = S('l93') - .15, a14 = S('l94') - .15, a15 = S('l95') - .15, a16 = S('l96') - .15;

  // ── 1) 비를 뿌리는 모루구름이 발아래에 있다
  const uc = c1 - a1 - .4, d1 = a2 - a1, s1 = [1130, 330], A1 = [[0, [960, 640]], [uc, [960, 600]], [d1 + 1, [985, 470]]]; z = [[0, .98], [uc, 1], [d1 + 1, 1.1]];
  add(a1, {
    bg: C.n2, light: true, cam: { at: A1, zoom: z }, fov: fz(4e4, z),
    draw(D, u, t) {
      const g = D.g; D.layer(.3, () => { g.fillStyle = C.n2; g.fillRect(-3000, -3000, 8000, 7000); [[430, C.n3], [600, '#3E5FC6'], [760, '#4B7CEA']].forEach(([y, c]) => { g.fillStyle = c; g.fillRect(-3000, y, 8000, 4000); }); }); D.stars(121, 40, .18, { avoid: (x, y) => y > 400 });
      D.layer(.7, () => { ST.anvil(g, 1620, 640, 330, { t, col: '#DDE4F8', colD: '#B9C6EE', low: '#8FA6E0' }); ST.anvil(g, 830, 665, 270, { t, col: '#DDE4F8', colD: '#B9C6EE', low: '#8FA6E0' }); X.cloudSea(g, -1200, 3400, 985, { r: 46, t, seed: 4, cols: ['#8FA6E0', '#A9BEEA', '#B9C6EE'] }); });
      D.layer(1, () => {
        ST.anvil(g, 420, 560, 470, { t, rain: true }); ST.anvil(g, 1480, 660, 420, { t: t + .4, rain: true }); X.cloudSea(g, -1200, 3400, 1290, { r: 70, t, seed: 9 });
        X.slab(g, s1[0], s1[1] - u * 5, 620);
      });
      D.label([s1[0] - 200, s1[1] - u * 5 - 50], 1, null, '서울 12 km', { t0: uc - .25, dx: -90, dy: -90 });
    },
  }, { type: 'cut' });

  // ── 2) 구름 위의 고요: 바람 줄은 아래에 남는다
  const d2 = a3 - a2, s2 = [1080, 430], A2 = [[0, [960, 530]], [d2 + 1, [990, 500]]]; z = [[0, 1], [d2 + 1, 1.1]];
  add(a2, {
    bg: C.night, cam: { at: A2, zoom: z }, fov: fz(1.2e5, z),
    draw(D, u, t) {
      const g = D.g; D.layer(.3, () => { g.fillStyle = C.night; g.fillRect(-3000, -3000, 8000, 7000); [[330, C.n2], [610, C.n3], [760, '#3E5FC6']].forEach(([y, c]) => { g.fillStyle = c; g.fillRect(-3000, y, 8000, 4000); }); }); D.stars(33, 60, .18, { avoid: (x, y) => y > 600 });
      D.layer(1, () => {
        WN.gust(g, { x0: -700, x1: 2700, n: 15, t, sp: 1000, yf: (x, j) => 720 + hash(j * 1.9) * 150 + 8 * Math.sin(x * .004 + j), len: 330, w: 7, cols: ['#86A8E8', '#CFE0FB', C.cream] });
        X.cloudSea(g, -900, 2900, 890, { r: 38, t, seed: 6 }); for (const [x, y, s] of [[250, 800, 130], [1620, 790, 150], [760, 826, 100]]) ST.anvil(g, x, y, s, { t }); X.cloudSea(g, -900, 2900, 940, { r: 50, t, seed: 2 });
        X.level(g, -600, lerp(-600, 2600, eo(seg(u, .1, .9))), 690, C.sun, 4); X.slab(g, s2[0], s2[1], 400);
      });
      D.label([1560, 690], 1, null, '성층권', { t0: .2, dx: 60, dy: -110 }); if (u > d2 - .7) D.ring([s2[0] - 38, s2[1] - 40], 1, 50, { t0: d2 - .7 });
    },
    lupe: { at: [[0, [430, 380]], [d2 + 1, [430, 400]]], size: 210, keys: { look: [[.3, [.8, -.3]], [1.4, [.3, .7]], [d2, [.8, .2]]], smile: [[.3, 0], [.6, 1], [1.3, 1], [1.5, 0]] } },
  }, { type: 'out', at: [1080 - 18, 435], d: 1 });
  ev(a2 + .3, 'chime'); ev(a2 + d2 - .68, 'lock'); const c2 = camAt(A2, z, d2);

  // ── 3) 휘던 탑과 나무가 곧게 선다: 바람이 잦아든다
  const d3 = a4 - a3, uF = wd('l83', '약해집니다') - a3 - .25, TX = 690, TY = 800, blow = (u) => lerp(.85, .06, eio(seg(u, uF - .9, uF + .35))), sway = (u) => blow(u) * (1 + .12 * Math.sin(u * 9)) - .22 * wob(u, uF + .1, 8, 2.4);
  const A3 = [[0, [900, 560]], [uF, [930, 540]], [d3 + 1, [960, 500]]]; z = [[0, 1.22], [uF, 1.1], [d3 + 1, .98]];
  add(a3, {
    bg: C.n2, light: true, cam: { at: A3, zoom: z }, fov: fz(810, z),
    draw(D, u, t) {
      const g = D.g, s = sway(u), bl = blow(u); D.layer(.25, () => WN.sky9(g, t, { top: C.n2, cy: 760 })); D.stars(52, 60, .18, { avoid: (x, y) => y > 380 });
      D.layer(.5, () => WN.gust(g, { x0: -900, x1: 2900, n: 22, t, sp: 1100, yf: (x, j) => 60 + hash(j * 2.3) * 700 + 24 * Math.sin(x * .004 + j), len: 400, w: 8, cols: ['#7F95DE', '#5466BC', '#A9C6F5'], k: bl }));
      D.layer(.8, () => { X.cityRow(g, -900, 500, 1010, { seed: 41, h0: 150, h1: 360 }); X.cityRow(g, 1180, 3000, 1010, { seed: 47, h0: 170, h1: 400 }); });
      D.layer(1, () => {
        shade(g, blobP([[-600, 1300], [-200, 1010], [260, 850], [TX, TY - 14], [1180, 846], [1640, 980], [2300, 1300]]), '#58DDB9', C.mintD, 0, -14); for (const [x, y, h] of [[130, 930, 170], [330, 872, 190], [960, 840, 180], [1330, 888, 200], [1530, 950, 180], [1720, 1020, 190]]) WN.bendTree(g, x, y, h, .7 * s + .05 * bl * Math.sin(u * 8 + x), { col: C.mint, colD: '#1E9C78' });
        ST.tower(g, TX, TY, s, t);
        drawLupe(g, 1150, 690 - 24 * bl, 230, u, { look: [[0, [-.7, -.2]], [uF, [-.2, -.5]], [uF + .8, [-.8, -.6]]], wide: [[0, .8], [uF, .8], [uF + .3, 0]], tilt: [[0, 24], [uF - .8, 22], [uF + .25, -4], [uF + .7, 0]], armL: [[0, 2], [uF - .5, 2], [uF + .3, .4]], armR: [[0, 2.1], [uF - .5, 2.1], [uF + .3, .4]], smile: [[uF + .5, 0], [uF + .8, 1]] }, t);
      });
      D.layer(1.15, () => { WN.gust(g, { x0: -1200, x1: 3200, n: 16, t, sp: 1700, yf: (x, j) => 40 + hash(j * 3.1) * 860 + 20 * Math.sin(x * .004 + j), len: 460, w: 10, cols: [C.cream, '#CFE0FB'], k: Math.max(0, bl - .12), seed: 5 }); for (let i = 0; i < 12; i++) { const q0 = u * (.3 + .2 * hash(i + 3)), x = 100 + hash(i) * 1900 + 620 * (q0 - .5) * (1 - .6 * seg(u, uF, d3)), y = 130 + hash(i + 6) * 420 + 260 * eio(seg(u, uF - .4, d3 + .8)) + 30 * Math.sin(u * 2 + i); g.save(); g.translate(x, y); g.rotate(Math.sin(u * 2.4 + i) * .9 + i); fillP(g, ellipseP(0, 0, 13, 6), [C.mint, C.sand, '#8BE3C4'][i % 3]); g.restore(); } });
    },
  }, { type: 'ring', at: at(c2, [s2[0] - 38, s2[1] - 40]), d: .95 });
  ev(a3 + .2, 'wind', { d: 1.6 }); ev(a3 + uF + .2, 'vanish');

  // ── 4) 하늘의 파랑이 한 단계씩 사라진다: 낮은 하늘에서 12km 까지 (110px = 1km)
  const R4 = { y0: 1000, ppk: 110 }, d4 = a5 - a4, uN = wd('l84', '짙은') - a4, Y4 = (km) => X.yOf(km, R4), l4 = [470, 560], k4 = { look: [[0, [.4, -.5]], [uN, [.7, -.9]], [d4 - .7, [.5, -.6]], [d4 - .3, [0, 0]]], tilt: [[uN - .2, 0], [uN + .2, 10], [d4 - .6, 10], [d4 - .2, 0]], zoom: [[d4 - .55, 0], [d4 - .15, 1]], blinkSeed: 1.9 };
  const A4 = [[0, [960, Y4(2)]], [.9, [960, Y4(3.1)]], [uN + .35, [980, Y4(11.4)]], [d4 + 1, [1000, Y4(13.2)]]]; z = [[0, 1.02], [uN, 1], [d4 + 1, 1.1]];
  add(a4, {
    bg: 'day', light: true, cam: { at: A4, zoom: z }, fov: fz((1920 / 110) * 1e3, z),
    draw(D, u, t) {
      const g = D.g; D.layer(1, () => {
        X.skyBands(g, R4); for (let i = 0; i < 30; i++) { const y = Y4(11.2) - hash(i * 1.7) * 900; i % 7 === 3 ? sparkle(g, -200 + hash(i) * 2400, y, 11, C.cream) : fillP(g, circleP(-200 + hash(i) * 2400, y, 2 + 2 * hash(i + 3)), i % 3 ? C.mist : C.cream); }
        X.cloudSea(g, -900, 3000, Y4(.6), { r: 66, t, seed: 12 }); for (const [x, km, w] of [[1500, 2.6, 300], [300, 3.4, 240], [1240, 4.7, 200], [640, 5.8, 250], [1680, 6.6, 220]]) X.puff(g, x + u * 14, Y4(km), w, km > 5 ? { col: '#B9C6EE', colD: '#8E9FD8' } : {});
        const px = 380 + u * 190, py = Y4(9.6); for (const e of [-7, 7]) line(g, [[px - 900, py + e + 10], [px - 190, py + e]], '#7F95DE', 7); X.plane(g, px, py, 330, { rot: -.02 });
        X.slab(g, 1220, Y4(12), 560);
      });
    },
    lupe: { at: [[0, [l4[0], 660]], [uN, [l4[0], 600]], [uN + .8, l4], [d4 + 1, l4]], size: 230, keys: k4 },
  }, { type: 'cloud', d: .85 });
  for (const km of [5.5, 8.6, 11]) { const y = Y4(km); let u = 0; const tr = track(A4); while (u < d4 && tr(u)[1] > y) u += .04; ev(a4 + u, 'tick'); } ev(a5 - .45, 'servo');

  // ── 5) 빽빽한 공기는 햇빛의 파랑을 사방으로 흩고, 드문 공기는 그냥 지나 보낸다
  fact(S('l85') + .1, E('l85') + .05, 'NASA');
  const d5 = a6 - a5, uG = wd('l85', '얼마') - a5 - .35, A5 = [[0, [560, 520]], [uG, [620, 520]], [uG + 1.1, [1330, 530]], [d5 + 1, [1370, 530]]]; z = [[0, 1.16], [uG, 1.12], [uG + 1.1, 1], [d5 + 1, 1.04]];
  const MOL = [...Array(58)].map((_, i) => [-420 + ((i * 7) % 29) * 46 + hash(i) * 30, 40 + Math.floor(i / 6) * 98 + hash(i + 50) * 64]), FEW = [[1120, 300], [1480, 610], [1760, 230], [2020, 520]];
  const M0 = MOL.reduce((a, b) => (Math.hypot(b[0] - 520, b[1] - 480) < Math.hypot(a[0] - 520, a[1] - 480) ? b : a));
  const burst = (g, x, y, p, col, n = 7) => { for (let j = 0; j < n; j++) { const a = (j / n) * TAU + x, r0 = 24 + p * 62, r1 = r0 + 30 * (1 - p); line(g, [[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * r1, y + Math.sin(a) * r1]], col, 8 * (1 - p * .7)); } };
  add(a5, {
    bg: C.day3, light: true, cam: { at: A5, zoom: z }, fov: 12e3,
    draw(D, u, t) {
      const g = D.g; D.layer(1, () => {
        g.fillStyle = C.day3; g.fillRect(-3000, -3000, 4000, 7000); g.fillStyle = C.n2; g.fillRect(1000, -3000, 5000, 7000); for (let i = 0; i < 26; i++) fillP(g, circleP(1040 + hash(i * 1.7) * 1300, hash(i * 3.1) * 1080, 2 + 2 * hash(i)), i % 3 ? C.mist : C.cream);
        g.save(); g.beginPath(); g.rect(-3000, -3000, 3994, 7000); g.clip(); for (let i = 0; i < 7; i++) ST.beam(g, [-560 + i * 250, -60], [-330 + i * 250, 1140], t + i * .37, '#FFF9EF', 12, { L: 130, gap: 60, sp: 520 });
        MOL.forEach(([x, y], i) => { const p = (t * .85 + hash(i * 2.7)) % 1; burst(g, x, y, p, i % 2 ? C.blue : C.blueD); shade(g, circleP(x + 4 * Math.sin(t * 2 + i), y, 15), C.cream, C.creamD, 4, 4); }); g.restore();
        g.save(); g.beginPath(); g.rect(1000, -3000, 5000, 7000); g.clip(); for (let i = 0; i < 6; i++) ST.beam(g, [990 + i * 240, -60], [1220 + i * 240, 1140], t + i * .37, C.creamD, 12, { L: 130, gap: 60, sp: 520 }); FEW.forEach(([x, y], i) => { const p = (t * .6 + i * .27) % 1; burst(g, x, y, p, C.blue, 6); shade(g, circleP(x, y, 15), C.cream, C.creamD, 4, 4); }); g.restore();
        fillP(g, rrectP(992, -3000, 14, 7000, 0), C.cream);
      });
      D.label(M0, 1, null, '땅', { t0: 0, t1: uG + .45, dx: 90, dy: -90 }); D.label(FEW[0], 1, null, '12 km 위', { t0: uG + .75, dx: 70, dy: -90 });
    },
    lupe: { at: [[uG + .3, [2120, 520]], [uG + 1.2, [1500, 400]], [d5 + 1, [1490, 410]]], size: 210, keys: { look: [[uG + 1.2, [-.6, -.5]], [uG + 1.7, [.5, .8]], [uG + 2.3, [.9, -.6]]], wide: [[uG + 1, 0], [uG + 1.4, .7]], armL: [[uG + 1.2, .35], [uG + 1.6, 1.6]] } },
  }, { type: 'lens', at: lensAt(l4, 230, k4, d4, a5), d: .95 });
  ev(a5 + .4, 'sparkle'); ev(a5 + uG + .8, 'pop');

  // ── 6) 빈집 식탁: 언 냄비 옆에서 루페가 물을 따른다
  clock(S('l86') - .1, '19일 뒤');
  const d6 = a7 - a6, uP = wd('l86', '미지근한') - a6, uE = wd('l86', '따릅니다') - a6 + .35, CX = 1080, A6 = [[0, [930, 520]], [uP - .1, [950, 540]], [uP + .9, [1120, 680]], [d6 + 1, [1110, 690]]]; z = [[0, 1.08], [uP - .1, 1.2], [uP + .9, 2], [d6 + 1, 2.2]]; const c6 = camAt(A6, z, d6), o6 = camAt(A6, z, 0);
  add(a6, {
    bg: '#454D98', cam: { at: A6, zoom: z }, fov: fz(5, z),
    draw(D, u, t) {
      D.layer(1, () => X.room(D.g, { pal: 'cold', t, frost: .5, inside: (g, w) => ST.outHigh(g, w, t, -30), onTable(g) {
        const rise = eo(seg(u, uP - .75, uP - .1)), lift = eio(seg(u, uE, uE + .4)), pour = seg(u, uP, uP + .15) * (1 - seg(u, uE - .1, uE + .05)), fill = seg(u, uP + .1, uE), rot = lerp(-.15, -1.95, rise) + 1.1 * lift, hx = 1166, hy = lerp(690, 622, rise) - 30 * lift;
        const gl = ST.glass(g, CX, 790, 84, { level: .72 * fill, t, wave: pour }), bx = hx - Math.sin(rot) * 50, by = hy + Math.cos(rot) * 50, mx = bx + Math.sin(rot) * 108, my = by - Math.cos(rot) * 108;
        if (pour > 0) fillP(g, new Path2D(`M${mx + 3} ${my - 4} Q${CX + 6} ${my + 2} ${CX + 6 * pour} ${gl.yw} L${CX - 6 * pour} ${gl.yw} Q${CX - 8} ${my - 2} ${mx} ${my - 8} Z`), C.day2);
        drawLupe(g, 1302, 625, 200, u, { look: [[0, [-.4, -.4]], [uP - .6, [-.8, .5]]], armL: [[uP - .75, .9], [uP - .1, 1.75], [uE, 1.75], [uE + .4, 2.1]], smile: [[uE + .1, 0], [uE + .35, 1]], tilt: [[uP - .5, 0], [uP, -7]] }, t);
        N.bottle(g, bx, by, 120, { rot, level: lerp(.85, .5, fill), cap: u < uP - .5 }); if (rise > .9 && lift < .1) { fillP(g, circleP(hx + 6, hy + 15, 12), C.coral); fillP(g, circleP(hx + 4, hy + 13, 9), '#FF8A7E'); }
      } }));
      D.label([760, 330], 1, null, '서울 19 km', { t0: .2, t1: uP + 1.3, dx: 70, dy: -70, light: true }); if (u > d6 - .6) D.ring([CX, 735], 1, 100, { t0: d6 - .6 });
    },
  }, { type: 'out', at: at(o6, [890, 340]), d: .95 });
  ev(a6 + uP + .1, 'splash'); ev(a6 + d6 - .58, 'lock');

  // ── 7) 컵 속 온도계: 37도
  const d7 = a8 - a7, u37 = wd('l87', '삼십칠') - a7, GX = 1190, l7 = [470, 690], k7 = { look: [[0, [.9, -.1]], [d7 - .6, [.9, 0]], [d7 - .2, [0, 0]]], armR: [[.5, .35], [.9, 1.5], [d7 - .8, 1.5], [d7 - .5, .35]], zoom: [[d7 - .6, 0], [d7 - .2, 1]], blush: [[u37, 0], [u37 + .3, 1]], blinkSeed: 1.2 };
  const A7 = [[0, [1010, 590]], [d7 + 1, [960, 545]]]; z = [[0, 1.14], [d7 + 1, 1.02]];
  add(a7, {
    bg: '#454D98', cam: { at: A7, zoom: z }, fov: fz(.36, z),
    draw(D, u, t) {
      const g = D.g; D.layer(.6, () => nook(g, t, 930, [1500, -60, 560, 560])); D.layer(1, () => {
        tableTop(g, 930); ST.glass(g, GX, 930, 420, { level: .7, t }); const Y = N.tempBoard(g, GX, 884, 700, lerp(14, 37, eo(seg(u, .25, u37 + .15)))), q = spr(u, u37 - .05, 14, 7), yy = Y(37);
        if (q > 0) { fillP(g, polyP([[GX - 70, yy], [GX - 70 - 40 * q, yy - 23 * q], [GX - 70 - 40 * q, yy + 23 * q]]), C.sun); fillP(g, rrectP(GX - 100 - 70 * q, yy - 7, 70 * q, 14, 6), C.sun); }
      });
    },
    lupe: { at: [[0, l7], [d7 + 1, l7]], size: 230, keys: k7 },
  }, { type: 'ring', at: at(c6, [CX, 735]), d: .85 });
  big(a7 + u37 - .8, a8 + .1, '37', '도', { x: 500, y: 430, size: 240, tag: '물의 온도' }); ev(a7 + u37, 'lock');

  // ── 8) 불도 없는데: 빈 식탁 위의 컵이 저절로 끓는다
  const d8 = a9 - a8, u1 = wd('l88', '물이') - a8, uK = wd('l88', '시작합니다') - a8, bo = (u) => .1 * seg(u, u1 + .45, uK - .1) + .9 * eio(seg(u, uK - .1, uK + .85));
  const A8 = [[0, [960, 960]], [u1 - .2, [960, 915]], [u1 + .7, [970, 700]], [d8 + 1, [1010, 560]]]; z = [[0, 2], [u1 - .2, 1.9], [u1 + .7, 1.42], [d8 + 1, 1]];
  add(a8, {
    bg: '#3A428A', cam: { at: A8, zoom: z }, fov: fz(.45, z),
    draw(D, u, t) {
      const g = D.g, b = bo(u); D.layer(.6, () => nook(g, t, 1060, [180, 40, 620, 600])); D.layer(1, () => { tableTop(g, 1060); g.fillStyle = TBD; fillP(g, ellipseP(960, 1064, 210, 20), '#946A6C'); ST.glass(g, 960 + (b > .7 ? 2.5 * Math.sin(u * 39) : 0), 1060, 480, { level: .74, boil: b, t, n: 74, first: seg(u, u1 - .1, u1 + .75) }); });
    },
    lupe: { at: [[0, [1560, 560]], [d8 + 1, [1570, 500]]], size: 250, keys: { look: [[.1, [-.9, .9]], [.7, [-.3, .9]], [1.1, [-.9, .9]], [u1 + .1, [-.9, .8]], [u1 + .8, [-.9, 0]]], tilt: [[.4, 0], [.8, -14], [u1, -14], [u1 + .4, 0]], wide: [[u1 + .3, 0], [uK, 1]], hop: [uK + .25], armL: [[uK, .35], [uK + .3, 2.4]], armR: [[uK, .35], [uK + .3, 2.4]] } },
  }, { type: 'lens', at: lensAt(l7, 230, k7, d7, a8), d: .85 });
  ev(a8 + .02, 'silence', { d: 1.3 }); ev(a8 + u1 + .7, 'pop'); for (let i = 0; i < 9; i++) ev(a8 + uK - .2 + i * .16, 'tick'); ev(a8 + uK + .25, 'pop');

  // ── 9) 땅에서는 열여섯 장이 누르던 공기가 한 장만 남는다
  fact(S('l89') + .1, E('l89') + .05, 'NASA');
  const d9 = a10 - a9, uQ = wd('l89', '십육분의') - a9, PX = 700, PW = 330, PH = 35, top9 = (i) => 694 - i * (PH + 5), off = (i) => .95 + (15 - i) * ((uQ + .2 - .95) / 15), A9 = [[0, [700, 800]], [.85, [940, 545]], [d9 + 1, [960, 530]]]; z = [[0, 1.9], [.85, 1], [d9 + 1, 1.05]];
  add(a9, {
    bg: 'night', cam: { at: A9, zoom: z }, fov: fz(1.4, z),
    draw(D, u, t) {
      const g = D.g, left = [...Array(16)].filter((_, i) => i === 0 || u < off(i)).length; D.stars(63, 80); D.layer(.9, () => { fillP(g, circleP(700, 500, 560), C.n2); });
      D.layer(1, () => {
        shade(g, rrectP(430, 908, 540, 34, 12), C.lilac, C.lilacD, 0, 12); ST.glass(g, PX, 908, 124, { level: .72, boil: lerp(0, 1, seg(left, 12, 1)), t });
        const pr = 4 * Math.sin(t * 5) * (left / 16);
        for (let i = 15; i >= 0; i--) { const y = top9(i), P = rrectP(PX - PW / 2, y, PW, PH, PH / 2); if (i) fillP(g, P, C.n3); const q = i ? seg(u, off(i), off(i) + .5) : 0; if (q >= 1) continue; const dir = i % 2 ? 1 : -1, w = PW * (1 - q * .7), h = PH * (1 - q * .5), x = PX + dir * 360 * eo(q), yy = y - 240 * q * q + (q ? 0 : pr); if (q > .85) continue; shade(g, rrectP(x - w / 2, yy, w, h, h / 2), i ? (i % 2 ? '#A9C6F5' : '#CFE0FB') : C.mint, i ? '#86A8E8' : C.mintD, 0, 9); }
      });
    },
  }, { type: 'out', at: [960, 560], d: .85 });
  big(a9 + uQ - .45, a10 + .12, '1/16', '', { x: 1400, y: 500, size: 250, tag: '땅과 비교한 기압' }); for (let i = 15; i > 0; i -= 2) ev(a9 + off(i), 'pop');

  // ── 10) 산소마스크만으로는 모자라다: 몸을 눌러 줄 공기가 없다
  const FX = 1180, FY = 985, FH = 760, fp = (x, y) => [FX + (x * FH) / 360, FY + (y * FH) / 360], AR = [[-66, -226, Math.PI], [66, -226, 0], [-104, -158, Math.PI - .25], [104, -158, .25], [-58, -70, Math.PI], [58, -70, 0], [-40, -340, -2.4], [40, -340, -.74]];
  const d10 = a11 - a10, uO = wd('l90', '산소마스크') - a10 + .4, A10 = [[0, fp(0, -285)], [uO, fp(2, -280)], [uO + .9, [960, 545]], [d10 + 1, [975, 555]]]; z = [[0, 2], [uO, 1.85], [uO + .9, .98], [d10 + 1, 1.03]]; const c10 = camAt(A10, z, d10);
  const stage = (g, t) => { fillP(g, circleP(FX, 560, 520), C.n2); fillP(g, circleP(FX, 560, 390), C.n3); fillP(g, ellipseP(FX, FY + 4, 250, 22), C.deep); };
  add(a10, {
    bg: 'night', cam: { at: A10, zoom: z }, fov: fz(4.4, z),
    draw(D, u, t) {
      const g = D.g; D.stars(71, 90); D.layer(1, () => {
        stage(g, t); ST.body(g, FX, FY, FH, { mask: true, t });
        // 마스크로 드는 산소 알갱이는 넉넉하다. 그러나 몸 둘레에는 밀어 줄 것이 없다
        for (let i = 0; i < 7; i++) { const q = (u * .6 + i / 7) % 1, [mx, my] = fp((i % 2 ? 6 : -6) * (1 - q) + 3 * Math.sin(q * 9 + i), lerp(-239, -268, q)); fillP(g, circleP(mx, my, 6 * Math.min(1, q * 5, (1 - q) * 5)), C.coral); }
        AR.forEach(([x, y, a], i) => { const k = spr(u, uO + .55 + i * .05, 14, 8), [px, py] = fp(x, y), m = 12 * Math.sin(t * 4 + i); if (k > 0) ST.arrow(g, px + Math.cos(a) * (26 + 92 * k + m), py + Math.sin(a) * (26 + 92 * k + m), a, 88 * k, 46, C.coral, C.coralD); });
      });
      if (u > d10 - .6) D.ring(fp(0, -24), 1, 92, { t0: d10 - .6 });
    },
    lupe: { at: [[uO + .1, [-240, 470]], [uO + .9, [440, 470]], [d10 + 1, [450, 480]]], size: 240, keys: { look: [[0, [.9, 0]]], tilt: [[uO + 1.2, 0], [uO + 1.6, 13]], wide: [[uO + 1, 0], [uO + 1.3, .6]] } },
  }, { type: 'cut' });
  ev(a10 + uO + .6, 'vanish'); ev(a10 + d10 - .58, 'lock');

  // ── 11) 발끝에서 헬멧까지, 몸을 눌러 주는 옷
  const d11 = a12 - a11, uS = 1.35, A11 = [[0, fp(0, -30)], [uS, fp(0, -290)], [uS + .75, [1000, 540]], [d11 + 1, [990, 535]]]; z = [[0, 1.8], [uS, 1.65], [uS + .75, 1], [d11 + 1, 1.05]];
  add(a11, {
    bg: 'night', cam: { at: A11, zoom: z }, fov: fz(4.4, z),
    draw(D, u, t) {
      const g = D.g; D.stars(71, 90); D.layer(1, () => {
        const k = lerp(.1, 1.02, seg(u, .15, uS + .05)); stage(g, t); if (k < 1) { g.save(); g.beginPath(); g.rect(0, -600, 3000, fp(0, -372 * k)[1] + 600); g.clip(); ST.body(g, FX, FY, FH, {}); g.restore(); } ST.suit(g, FX, FY, FH, k); if (k < 1) line(g, [fp(-105, -372 * k), fp(105, -372 * k)], C.sun, 7);
        AR.forEach(([x, y, a], i) => { const kk = spr(u, uS + .75 + i * .05, 14, 8), [px, py] = fp(x, y), m = 9 * Math.sin(t * 4 + i * .2); if (kk > 0) ST.arrow(g, px + Math.cos(a) * (30 + m), py + Math.sin(a) * (30 + m), a + Math.PI, 84 * kk, 46, C.mint, C.mintD); });
      });
      D.label(fp(40, -206), 1, null, '압력복', { t0: uS + .05, dx: 290, dy: -110 });
    },
    lupe: { at: [[uS + .1, [-240, 520]], [uS + .85, [470, 500]], [d11 + 1, [480, 490]]], size: 240, keys: { look: [[0, [.9, 0]]], smile: [[uS + .9, 0], [uS + 1.15, 1]], armR: [[uS + .8, .35], [uS + 1.1, 2.5]], hop: [uS + 1.1] } },
  }, { type: 'ring', at: at(c10, fp(0, -24)), d: .8 });
  ev(a11 + uS, 'click'); ev(a11 + uS + 1.1, 'chime');

  // ── 12) 아무도 없는 서울은 계속 올라간다: 지평선이 휘기 시작한다
  const d12 = a13 - a12, y12 = track([[0, 560], [d12 + 1, 400]]), A12 = [[0, [1000, 540]], [d12 + 1, [960, 520]]]; z = [[0, 1.16], [d12 + 1, .94]]; const c12 = camAt(A12, z, d12);
  add(a12, {
    bg: 'deep', cam: { at: A12, zoom: z }, fov: fz(1.6e5, z),
    draw(D, u, t) {
      const g = D.g; D.stars(88, 110); D.layer(.8, () => ST.limb(g, 960, 800, 5200, { t })); D.layer(1, () => { for (let i = 0; i < 7; i++) { const p = (u * .8 + i / 7) % 1; fillP(g, rrectP(1080 - 120 + i * 40, y12(u) + 110 + p * 120, 5, 40 * (1 - p), 2.5), C.mist); } X.slab(g, 1080, y12(u), 440, { night: true, lights: 0 }); });
      if (u > d12 - .65) D.ring([1080, y12(u) - 20], 1, 56, { t0: d12 - .65 });
    },
  }, { type: 'out', at: at(camAt(A12, z, 0), [1080, 540]), d: 1 });
  ev(a12 + .2, 'whoosh', { d: 1.4 }); ev(a12 + d12 - .63, 'lock');

  // ── 13) 낙하산을 멘 사람이 뛰어내린 39km (세로만 실제 비율, 60px = 1km)
  clock(S('l93') - .05, '39일 뒤');
  const R13 = { y0: 2600, ppk: 60 }, d13 = a14 - a13, Y39 = X.yOf(39, R13), uJ = wd('l93', '낙하산') - a13, uL = wd('l93', '뛰어내렸던') - a13, uZ = wd('l93', '지납니다') - a13, km13 = track([[0, 33.4], [uJ, 34.6], [uZ + .2, 39], [d13 + 1, 40.2]]), y13 = (u) => X.yOf(km13(u), R13);
  const A13 = [[0, [900, 600]], [uJ + .4, [960, 400]], [d13 + 1, [940, 330]]]; z = [[0, 1.12], [uJ + .4, .98], [d13 + 1, 1.04]]; const c13 = camAt(A13, z, d13);
  add(a13, {
    bg: 'deep', cam: { at: A13, zoom: z }, fov: fz(3.2e4, z),
    draw(D, u, t) {
      const g = D.g; D.stars(95, 110); D.layer(.5, () => ST.limb(g, 960, 800, 5200, { t }));
      D.layer(1, () => {
        X.ruler(g, { ...R13, x: 300, max: 45, step: 5, w: 112, fs: 46 }); X.level(g, 362, lerp(362, 1900, eo(seg(u, uJ - .5, uJ + .4))), Y39, C.sun, 5);
        for (let i = 0; i < 6; i++) { const p = (u * .9 + i / 6) % 1; fillP(g, rrectP(790 - 130 + i * 52, y13(u) + 120 + p * 90, 6, 36 * (1 - p), 3), C.mist); } X.slab(g, 790, y13(u), 420, { night: true, lights: 0 });
        ST.balloon(g, 1350, Y39, 118); const f = u - uL; if (f > 0) { const q = f, x = 1350 + 92 * Math.min(1, q * 1.4) + 24 * q, y = Y39 + 6 - 26 * Math.sin(Math.min(Math.PI, q * 4)) + 62 * q * q; for (const e of [-26, 0, 26]) if (q > .6) line(g, [[x + e, y - 90], [x + e, y - 90 - 46 * Math.min(1, q - .5)]], C.mist, 5); ST.jumper(g, x, y, 78, .5 * q); }
        drawLupe(g, 700, y13(u) - 104, 130, u, { look: [[0, [.4, -.7]], [uJ, [.9, -.5]], [uL + .6, [.9, 0]], [d13, [.9, .4]]], armR: [[uL, .4], ...Array.from({ length: 12 }, (_, i) => [uL + .3 + i * .22, i % 2 ? 2.9 : 2.1])], smile: [[uL + .2, 0], [uL + .5, 1]] }, t);
      });
      D.label([1412, Y39], 1, null, '낙하산 점프 39 km', { t0: uJ - .15, dx: 90, dy: -70 }); if (u > d13 - .6) D.ring([790, y13(u) - 30], 1, 62, { t0: d13 - .6 });
    },
  }, { type: 'ring', at: at(c12, [1080, y12(d12) - 20]), d: .95 });
  ev(a13 + uL, 'whoosh', { d: 1 }); ev(a13 + uZ + .2, 'lock'); ev(a13 + d13 - .58, 'lock');

  // ── 14) 50km: 고드름이 녹아 떨어지고 루페의 떨림이 멎는다
  clock(S('l94') - .05, '50일 뒤');
  const d14 = a15 - a14, uW = wd('l94', '뜻밖에') - a14 + .1, melt = (u) => seg(u, uW - .4, d14 + .4), SUN = [1600, 190], A14 = [[0, [990, 590]], [d14 + 1, [960, 520]]]; z = [[0, 1.2], [d14 + 1, 1.04]]; const c14 = camAt(A14, z, d14);
  add(a14, {
    bg: 'deep', cam: { at: A14, zoom: z }, fov: fz(58, z),
    draw(D, u, t) {
      const g = D.g, m = melt(u), cold = 1 - seg(u, uW - .1, uW + .5); D.stars(102, 100); D.layer(.5, () => B.sun(g, 960 + (SUN[0] - 960) * 1, SUN[1], 82)); D.layer(.35, () => ST.limb(g, 960, 830, 5200, { t }));
      D.layer(.8, () => { X.cityRow(g, -900, 560, 1130, { seed: 61, h0: 260, h1: 470 }); X.cityRow(g, 1330, 3000, 1130, { seed: 67, h0: 240, h1: 440 }); });
      D.layer(1, () => {
        const x0 = 520, w = 960, yr = 640; shade(g, rrectP(x0, yr, w, 900, 5), C.cream, '#DCC49F', 30, 0);
        for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const x = x0 + 46 + c * 222, y = yr + 92 + r * 190; fillP(g, rrectP(x, y, 176, 126, 4), '#5A6FC0'); fillP(g, polyP([[x + 96, y], [x + 136, y], [x + 76, y + 126], [x + 36, y + 126]]), '#7F95DE'); X.frost(g, x, y, 176, 126, .95 * (1 - m * .85), r * 4 + c); fillP(g, rrectP(x + 85, y, 7, 126, 1), C.creamD); }
        fillP(g, rrectP(x0 + 640, yr - 96, 190, 100, 5), C.creamD); fillP(g, rrectP(x0 - 18, yr - 26, w + 36, 34, 6), C.coral); fillP(g, rrectP(x0 - 18, yr - 2, w + 36, 10, 3), C.coralD);
        // 지붕의 서리 → 물기, 고드름
        for (let i = 0; i < 15; i++) X.crystal(g, x0 + 10 + i * 66, yr - 26, (22 + 24 * hash(i + 2)) * (1 - m), -Math.PI / 2 + (hash(i) - .5) * .9, .24);
        for (let i = 0; i < 24; i++) { const x = x0 + 6 + i * 41, L = (44 + 60 * hash(i * 2.3)) * (1 - m * .8); fillP(g, polyP([[x - 9, yr + 8], [x + 9, yr + 8], [x, yr + 8 + L]]), X.ICEL); fillP(g, polyP([[x, yr + 8], [x + 9, yr + 8], [x, yr + 8 + L]]), X.ICED); const q = (u * (.7 + .5 * hash(i + 5)) + hash(i + 9)) % 1; if (m > .04 + .3 * hash(i + 1)) fillP(g, ellipseP(x, yr + 12 + L + q * q * 420, 6, 10), C.day2); }
        const sh = cold * 6 * Math.sin(u * 46); drawLupe(g, 900 + sh * .6, yr - 26 - 128, 270, u, { look: [[0, [0, .5]], [uW, [0, .4]], [uW + .5, [.9, -.7]]], wide: [[uW, 0], [uW + .3, .9], [uW + 1.1, .9], [uW + 1.4, 0]], armL: [[0, -.5], [uW, -.5], [uW + .5, .9]], armR: [[0, -.5], [uW, -.5], [uW + .5, 1.6]], smile: [[uW + 1.3, 0], [uW + 1.6, 1]], tilt: sh, blush: 1 }, t);
        if (cold > .1) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) line(g, [[900 + s * (176 + i * 17), 440 + i * 12], [900 + s * (190 + i * 17), 466 + i * 12], [900 + s * (176 + i * 17), 492 + i * 12]], X.ICE, 6 * cold);
      });
      D.label([x14, 614], 1, null, '서울 50 km', { t0: .55, dx: -70, dy: -150, light: true }); if (u > d14 - .65) D.ring(SUN, .5, 108, { t0: d14 - .65 });
    },
  }, { type: 'ring', at: at(c13, [790, y13(d13) - 30]), d: .95 });
  ev(a14 + uW, 'sparkle'); for (let i = 0; i < 4; i++) ev(a14 + uW + .5 + i * .45, 'tick'); ev(a14 + d14 - .63, 'lock');
  const z14 = Math.pow(c14[2], .5), C14 = [960 + (c14[0] - 960) * .5, 540 + (c14[1] - 540) * .5], p14 = [(SUN[0] - C14[0]) * z14 + 960, (SUN[1] - C14[1]) * z14 + 540];

  // ── 15) 햇빛 속 자외선(보라)은 오존에 붙잡히고, 그 둘레 공기가 데워진다
  fact(S('l95') + .1, E('l95') + .05, '미국 해양대기청');
  const d15 = a16 - a15, uV = wd('l95', '자외선을') - a15, uH = wd('l95', '공기를') - a15, SN = [330, -620], OZ = [[250, 470], [520, 590], [760, 430], [980, 640], [1210, 500], [1450, 620], [1660, 450], [90, 660], [1830, 620], [640, 730], [1330, 740], [-120, 500], [2040, 480]];
  const A15 = [[0, [480, -420]], [.35, [500, -380]], [uV + .5, [930, 420]], [d15 + 1, [970, 455]]]; z = [[0, 1.05], [uV + .5, .98], [d15 + 1, 1.08]]; const c15 = camAt(A15, z, d15), s15 = [1500, 250];
  add(a15, {
    bg: 'deep', cam: { at: A15, zoom: z }, fov: fz(7e4, z),
    draw(D, u, t) {
      const g = D.g; D.stars(111, 100); D.layer(1, () => {
        fillP(g, rrectP(-2000, 360, 6000, 1500, 0), C.n2); fillP(g, rrectP(-2000, 400, 6000, 420, 0), '#29466F'); ST.limb(g, 960, 900, 9000, { t, band: .7 });
        B.sun(g, ...SN, 170);
        // 보이는 빛은 지나가고, 보랏빛 점선은 오존에서 멈춘다
        for (let i = 0; i < 5; i++) { const x = -100 + i * 470; ST.beam(g, [lerp(SN[0], x, .16), lerp(SN[1], 900, .16)], [x + 60, 905], t + i * .3, C.cream, 6, { L: 70, gap: 70, sp: 620 }); }
        OZ.forEach(([x, y], i) => { const dx = x - SN[0], dy = y - SN[1], L = Math.hypot(dx, dy), k = seg(u, .1, uV + .3); ST.beam(g, [SN[0] + (dx / L) * 200, SN[1] + (dy / L) * 200], [x - (dx / L) * 44, y - (dy / L) * 44], t + i * .21, i % 2 ? C.lilac : C.lilacD, 11, { L: 20, gap: 26, sp: 520, k }); });
        OZ.forEach(([x, y], i) => { const h = seg(u, uH - .5 + i * .05, uH + i * .05), p = (t * .9 + i * .31) % 1; if (u > uV + .2) ring(g, x, y, 38 + 34 * p, C.lilac, 5 * (1 - p)); ST.ozone(g, x, y, 25, i * .8 + .2 * Math.sin(t * 2 + i)); if (h > 0) for (let j = 0; j < 7; j++) { const a = (j / 7) * TAU + i, q = (t * .5 + j * .37) % 1, r = (52 + 50 * q) * h; shade(g, circleP(x + Math.cos(a) * r, y + Math.sin(a) * r, 10 * h * (1 - q * .4)), C.coral, C.coralD, 3, 3); } });
        X.slab(g, s15[0], s15[1] + 6 * Math.sin(u), 380, { night: true, lights: 0 });
      });
      D.label(OZ[2], 1, null, '오존', { t0: uV - .1, dx: 90, dy: -130, light: true }); if (u > d15 - .6) D.ring([s15[0], s15[1] - 20], 1, 58, { t0: d15 - .6 });
    },
  }, { type: 'ring', at: p14, d: 1 });
  ev(a15 + .3, 'sight', { n: 12, dur: 1.2 }); ev(a15 + uH, 'pop'); ev(a15 + d15 - .58, 'lock');

  // ── 16) 60km: 별똥별이 창문 높이에서 옆으로 탄다
  clock(S('l96') - .05, '60일 뒤');
  const d16 = S('l97') - a16, uM = wd('l96', '별똥별이') - a16, A16 = [[0, [930, 500]], [uM, [900, 430]], [d16 + 1, [870, 360]]]; z = [[0, 1.12], [uM, 1.3], [d16 + 1, 1.85]];
  const MT = [[uM - .45, 1.6, 250, 420, 30], [uM + .75, 1.35, 400, 300, 22], [uM + 1.35, 1.5, 170, 460, 34], [uM + 2.3, 1.5, 320, 380, 28]];
  add(a16, {
    bg: '#454D98', cam: { at: A16, zoom: z }, fov: fz(5, z),
    draw(D, u, t) {
      D.layer(1, () => X.room(D.g, { pal: 'cold', t, frost: .42, inside(g, w) { ST.outHigh(g, w, t, 40); for (const [q0, dur, y, L, wd0] of MT) { const q = (u - q0) / dur; if (q > 0 && q < 1.35) ST.meteor(g, w[0] - 60 + q * (w[2] + 160), y + q * 46, L * Math.min(1, q * 3), .045, wd0, t); } } }));
    },
    lupe: { at: [[0, [1660, 600]], [d16 + 1, [1690, 620]]], size: 240, keys: { look: [[0, [-.6, -.2]], [uM - .1, [-.95, -.2]], [uM + .7, [-.3, -.3]], [uM + .9, [-.95, 0]], [uM + 1.8, [-.2, -.4]]], wide: [[uM, 0], [uM + .25, 1]], armL: [[uM + .1, .35], [uM + .5, 2]], hop: [uM + .2] } },
  }, { type: 'ring', at: at(c15, [s15[0], s15[1] - 20]), d: .95 });
  for (const [q] of MT.slice(0, 3)) ev(a16 + q + .1, 'sparkle'); ev(a16 + uM, 'whoosh', { d: 1.2 });
}
const x14 = 640;
