// 7막 「우주에 닿은 서울」 (l97~l114). 100km 의 서울 → 뜨지 않는 냄비 → 97% 중력 → 5일째까지라는 답 → 실제 비행기 객실 → 얇은 공기 → 오늘의 따뜻한 냄비.
import { C, TAU, circleP, rrectP, ellipseP, polyP, fillP, shade, sparkle, line, ring } from '../kit/flat.js';
import * as B from '../kit/bodies.js';
import * as G from '../kit/ground.js';
import * as SC from '../kit/scale.js';
import * as X from '../kit/sky-seoul.js';
import * as N from '../kit/ramen.js';
import * as ST from '../kit/strato.js';
import * as O from '../kit/orbit.js';
import { lupe, drawLupe, lupePose, lupeLens } from '../kit/lupe.js';

const WALL = '#F8E4C6', WOOD = '#E0A469', WOODD = '#C28756', SEO = [126.98, 37.57];
const kitchen = (g) => { g.fillStyle = '#EDCDA2'; g.fillRect(-3000, -3000, 8000, 6000); for (let i = 0; i < 9; i++) { g.fillStyle = '#E2BD8E'; g.fillRect(-3000, -700 + i * 190, 8000, 5); for (let j = 0; j < 26; j++) g.fillRect(-2200 + j * 250 + (i % 2) * 125, -700 + i * 190, 5, 190); } };
// 지우네(실제 세계와 땅에 내린 뒤: 겉옷 없이). 옷 색은 편 내내 같다
const FAM = { dad: { top: C.lilacD, low: C.n2 }, mom: { top: C.coral, low: C.ink, long: true, hair: '#7A5A8C' }, jiwoo: { body: 'child', top: C.mint, low: C.n3 } };
const who = (g, k, x, y, h, pose, o = {}) => G.person(g, x, y, h, pose, { ...FAM[k], ...o });
const breath = (g, x, y, q, s) => { if (q <= 0 || q >= 1) return; const r = s * Math.sin(Math.PI * q); for (const [a, b, c] of [[0, 0, 1], [1.05, .25, .75], [-.8, .3, .65]]) fillP(g, circleP(x + q * s * 3 + a * r, y - q * s * 1.2 + b * r, r * c), C.cream); };

export function build(add, K, F) {
  const { S, E, wd, ev, chapter, clock, big, fact, myth, title, seg, eo, eio, spr, wob, track, hash, lerp } = K;
  const fz = (m, zoom) => zoom.map(([u, z]) => [u, m / z]);
  const at = (cam, p) => [(p[0] - cam[0]) * cam[2] + 960, (p[1] - cam[1]) * cam[2] + 540];
  const camAt = (A, Z, u) => { const a = track(A)(u); return [a[0], a[1], Math.exp(track(Z.map(([q, v]) => [q, Math.log(v)]))(u))]; };
  const lensAt = (lp, size, keys, u, t) => { const P = lupePose(u, keys, t); return lupeLens(lp[0], lp[1] + P.dy * size, size, P); };
  let z;

  // ── 막 카드
  const c0 = S('l97') - .65, c1 = c0 + 5;
  chapter(c0, c1, '7막', '100일 뒤', '우주에 닿은 서울');
  clock(S('l97') - .3, '100일 뒤');

  const a1 = S('l97') - .32, a3 = S('l99') - .15, a4 = S('l100') - .15, a5 = S('l101') - .15, a6 = S('l102') - .2, a7 = S('l103') - .2, a8 = S('l104') - .15, a9 = S('l105') - .2, a10 = S('l106') - .12, a11 = S('l107') + .34, a12 = S('l108') - .15, a13 = S('l109') - .15, a14 = S('l110') - .15, a15 = S('l111') - .28, a16 = wd('l112', '그') - .25, a17 = wd('l112', '사방에서') - .25, a18 = S('l113') - .2, a19 = S('l114') - .2;

  // ── 1) 100km 선에 닿고, 넘어선다: 한낮인데 검은 하늘
  const d1 = a3 - a1, uc = c1 - a1 - .4, uT = E('l97') - a1 - .15, uH = wd('l98', '여기부터') - a1, LY = 450, y1 = track([[0, 640], [uc, 510], [uT, LY], [d1 + 1, 350]]), X1 = 1270;
  const A1 = [[0, [960, 640]], [uc, [960, 580]], [uT + .4, [960, 540]], [d1 + 1, [1010, 460]]]; z = [[0, .96], [uc, 1], [d1 + 1, 1.12]];
  add(a1, {
    bg: 'deep', cam: { at: A1, zoom: z }, fov: fz(2.4e5, z),
    draw(D, u, t) {
      const g = D.g; D.stars(140, 130, .18, { avoid: (x, y) => y > 780 }); D.layer(.3, () => B.sun(g, 1660, 180, 54)); D.layer(.6, () => ST.limb(g, 960, 830, 3600, { t }));
      D.layer(1, () => {
        X.level(g, -700, lerp(-700, 2700, eo(seg(u, uc - .3, uT))), LY, C.sun, 5);
        for (let i = 0; i < 8; i++) { const p = (u * .9 + i / 8) % 1; fillP(g, rrectP(X1 - 180 + i * 50, y1(u) + 170 + p * 130, 6, 42 * (1 - p), 3), C.mist); }
        X.slab(g, X1, y1(u), 640); const q = seg(u, uT, uT + .8); if (q > 0 && q < 1) for (const s of [-1, 1]) for (let i = 0; i < 5; i++) fillP(g, circleP(X1 + s * (330 + 130 * eo(q) * (.4 + hash(i + 2))), LY + (i - 2) * 26 * q, 12 * (1 - q)), C.sun);
        drawLupe(g, X1 - 120, y1(u) - 150, 150, u, { look: [[0, [0, -.4]], [uH - .5, [0, -.4]], [uH, [-.8, .6]], [uH + 1.2, [.3, -.8]]], hop: [uH + .1], smile: [[uH + .2, 0], [uH + .5, 1]], armL: [[uH, .4], [uH + .3, 2.3]], armR: [[uH, .4], [uH + .3, 2.3]] }, t);
      });
      D.label([560, LY], 1, null, '우주의 경계', { t0: uH - .2, dx: 80, dy: -120 });
    },
  }, { type: 'cut' });
  big(c1 - .25, wd('l98', '여기부터') - .25, '100', 'km', { x: 520, y: 400, size: 210, tag: '서울의 높이' });
  ev(a1 + uT, 'lock'); ev(wd('l98', '우주라고'), 'bell'); ev(a1 + uH + .1, 'pop');

  // ── 2) 서울에서 물러나니 한반도가 한눈에 (실제 투시: 100km 위의 서울, 실제 폭 28km)
  const d3 = a4 - a3, uK = wd('l99', '한반도가') - a3, F3 = 1400, V3 = track([[0, [35.4, 175, 37.57, 100]], [uK - .4, [29.4, 520, 37.3, 70]], [d3 + 1, [27.6, 640, 37, 50]]]);
  const gv = (u) => { const [lat, h, tlat, th] = V3(u); return { lon: 127.2, lat, h, tlon: 127.1, tlat, th, F: F3 }; };
  add(a3, {
    bg: 'deep', cam: { at: [[0, [960, 540]], [d3 + 1, [950, 530]]], zoom: [[0, 1], [d3 + 1, 1.04]] }, fov: [[0, 3.6e5], [uK - .4, 1.4e6], [d3 + 1, 1.75e6]],
    draw(D, u, t) {
      const g = D.g; D.stars(150, 150, .18, { avoid: (x, y) => y > 420 }); D.layer(.3, () => B.sun(g, 1500, 140, 50)); let p, q, gr;
      D.layer(1, () => { const W = O.globe(g, { ...gv(u), t }); p = W.at(...SEO, 100); gr = W.at(...SEO, 0); q = W.at(127.9, 36.2); X.level(g, p[0], p[0], p[1]); line(g, [[p[0], p[1] + 8], [gr[0], gr[1]]], C.cream, 4, [2, 12]); fillP(g, circleP(gr[0], gr[1], 7), C.night); fillP(g, circleP(gr[0], gr[1], 4), C.cream); X.slab(g, p[0], p[1], 28 * p[2]); if (u > uK - .9) ring(g, p[0], p[1], 44 * spr(u, uK - .9), C.sun, 4); });
      D.label(q, 1, null, '한반도', { t0: uK - .25, dx: 230, dy: -30 });
    },
    lupe: { at: [[0, [300, 330]], [d3 + 1, [310, 350]]], size: 210, keys: { look: [[0, [.4, -.7]], [uK - 1, [.6, -.5]], [uK - .4, [.8, .6]]], wide: [[uK, 0], [uK + .3, 1]], zoom: [[uK - .6, 0], [uK - .2, .8]] } },
  }, { type: 'out', at: [960, 540], d: 1 });
  ev(a3 + .2, 'whoosh', { d: 1.6 }); ev(a3 + uK, 'hit', { kind: 'harp' });

  // ── 3) 땅의 지우네가 올려다본 서울 밑면과 보름달 서른 개 (둘은 같은 각도 비율)
  const d4 = a5 - a4, uM = wd('l100', '서울은') - a4 - .1, uM2 = wd('l100', '개만') - a4, SW = 1320, SX = 960, SY = 235, A4 = [[0, [1120, 850]], [1.4, [1120, 830]], [uM - .1, [960, 545]], [d4 + 1, [960, 520]]]; z = [[0, 2.5], [1.4, 2.35], [uM - .1, 1], [d4 + 1, 1.05]]; const c4 = camAt(A4, z, d4);
  add(a4, {
    bg: C.n3, cam: { at: A4, zoom: z }, fov: fz(15, z),
    draw(D, u, t) {
      const g = D.g; D.layer(.35, () => { [[-3000, C.n3], [420, C.dusk1], [640, '#5A4DA0'], [800, C.dusk2], [900, C.dusk3]].forEach(([y, c]) => { g.fillStyle = c; g.fillRect(-3000, y, 8000, 5000); }); }); D.stars(160, 60, .18, { avoid: (x, y) => y > 560 });
      D.layer(.7, () => { G.hills(g, 960, '#3A4A98', '#323F88', 4); });
      D.layer(1, () => {
        O.under(g, SX, SY, SW, 330);
        const n = Math.min(30, Math.floor(1 + 29 * seg(u, uM + .25, uM2 + .1))); if (u > uM + .2) for (let i = 0; i < n; i++) B.moon(g, SX - SW / 2 + 22 + i * 44, 505, 21 * spr(u, uM + .2 + (i / 29) * (uM2 - uM - .1), 18, 9), { phase: .12, seed: i % 4 + 2 });
        g.fillStyle = '#1E7F78'; g.fillRect(-2000, 985, 6000, 900); g.fillStyle = '#2A9A8A'; g.fillRect(-2000, 985, 6000, 12); for (let i = 0; i < 5; i++) G.tree(g, [700, 800, 1480, 1600, 1740][i], 992, 90 + 30 * hash(i), { col: '#2A9A8A', colD: '#1E7F78', trunk: '#4C4388' });
        const pt = u > .9; who(g, 'dad', 1010, 1010, 200, 'up', { mood: 'calm', arms: [.15, u > 2 ? 1.1 : .2] }); who(g, 'jiwoo', 1110, 1016, 146, pt ? 'point' : 'up', { mood: pt ? 'wow' : 'calm', arms: pt ? [.3, 2.7 + .08 * Math.sin(t * 5)] : null }); who(g, 'mom', 1215, 1010, 194, 'up', { flip: true, mood: 'smile' });
      });
      if (u > d4 - .65) D.ring([SX + 30, SY], 1, 70, { t0: d4 - .65 });
    },
  }, { type: 'cloud', d: 1 });
  big(a4 + uM + .6, a5 + .1, '30', '개', { x: 960, y: 735, size: 170, tag: '보름달을 늘어놓으면' }); for (let i = 0; i < 10; i++) ev(a4 + uM + .25 + i * (uM2 - uM - .1) / 9, 'tick'); ev(a5 - .62, 'lock');

  // ── 4) 그럼 냄비는 둥둥 뜰까? (점선 냄비 = 상상)
  const d5 = a6 - a5, uD = wd('l101', '냄비는') - a5 - .1, uN = wd('l102', '아닙니다') - a6, A5 = [[0, [930, 540]], [uD, [940, 580]], [d5 + 1, [950, 600]]]; z = [[0, 1.12], [uD, 1.36], [d5 + 1, 1.5]];
  myth(S('l101') + .1, wd('l102', '그대로') + .1, '100 km 위에서는 무게가 없다?', wd('l102', '아닙니다'));
  K.overlay((g, t) => { const a = S('l101') + .1, b = wd('l102', '그대로') + .1, k = eo(seg(t, a, a + .35)) * (1 - eio(seg(t, b - .3, b))); if (k <= 0) return; g.font = '700 52px Pretendard'; const w = (g.measureText('100 km 위에서는 무게가 없다?').width + 110) * k; fillP(g, rrectP(960 - w / 2, 66, w, 166, 22), C.night); });
  const win = (g, w, t) => ST.outHigh(g, w, t, 10), chops = (g) => { X.chop(g, 858, 696, 196, .05, C.lilacD, '#6F57BC'); X.chop(g, 872, 702, 196, -.06, C.coral, C.coralD); X.chop(g, 850, 706, 158, .1, C.mint, C.mintD); };
  add(a5, {
    bg: '#454D98', cam: { at: A5, zoom: z }, fov: fz(5, z),
    draw(D, u, t) {
      D.layer(1, () => { const g = D.g; X.room(g, { pal: 'cold', t, frost: .42, inside: (h, w) => win(h, w, t), onTable: (h) => { const q = eo(seg(u, uD, uD + 1.5)); if (q > 0) for (let i = 2; i >= 1; i--) O.ghostPot(h, 860 + 10 * Math.sin(u * 1.4 + i), 790 - q * i * 128 + 6 * Math.sin(u * 2 + i), 170, (.06 * i * (i % 2 ? 1 : -1) + .02 * Math.sin(u * 2)) * q, [C.cream, C.mist][i - 1]); } }); });
    },
    lupe: { at: [[0, [1480, 620]], [d5 + 1, [1440, 600]]], size: 240, keys: { look: [[0, [-.8, .4]], [uD, [-.8, .4]], [uD + 1.2, [-.8, -.5]]], armL: [[.4, .35], [.9, 1.75], [uD + .3, 1.75], [uD + 1.4, 2.3]], tilt: [[uD + .6, 0], [uD + 1, 10]], zoom: [[.4, 0], [.8, .7]] } },
  }, { type: 'ring', at: at(c4, [SX + 30, SY]), d: .95 });
  ev(a5 + .5, 'servo'); ev(a5 + uD + .1, 'appear');

  // ── 5) 꼼짝하지 않는다
  const d6 = a7 - a6, A6 = [[0, [930, 712]], [d6 + 1, [925, 706]]]; z = [[0, 2.35], [uN + .4, 2.42], [d6 + 1, 2.65]]; const fall = (u) => 1 - Math.min(1, Math.max(0, (u - uN) / .28)) ** 2;
  add(a6, {
    bg: '#454D98', cam: { at: A6, zoom: z }, fov: fz(5, z),
    draw(D, u, t) {
      D.layer(1, () => { const g = D.g, q = fall(u); X.room(g, { pal: 'cold', t, frost: .42, inside: (h, w) => win(h, w, t), onTable: (h) => { if (q > 0) for (let i = 2; i >= 1; i--) O.ghostPot(h, 860, 790 - q * i * 118 + 4 * Math.sin(u * 2 + i) * q, 170, .06 * i * (i % 2 ? 1 : -1) * q, [C.cream, C.lilac][i - 1]); const p = seg(u, uN + .26, uN + .9); if (p > 0 && p < 1) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) line(h, [[860 + s * (100 + 46 * eo(p) + i * 12), 782 - i * 22], [860 + s * (112 + 62 * eo(p) + i * 12), 776 - i * 28]], C.cream, 5 * (1 - p)); } }); });
    },
    lupe: { at: [[0, [1530, 560]], [uN + 1.2, [1500, 560]], [d6 + 1, [1430, 570]]], size: 320, keys: { look: [[0, [-.8, -.3]], [uN, [-.8, -.3]], [uN + .3, [-.9, .6]]], tilt: [[uN + .6, 0], [uN + 1, -12], [uN + 2, -12], [uN + 2.4, 0]], wide: [[uN + .1, 0], [uN + .35, 1], [uN + 1.6, 1], [uN + 2, 0]], armL: [[0, 2], [uN, 2], [uN + .3, .5], [uN + 2, .5], [uN + 2.4, 1.5]], hop: [uN + .25] } },
  }, { type: 'cut' });
  ev(E('l101') + .02, 'silence', { d: Math.max(.6, wd('l102', '아닙니다') - E('l101') - .05) }); ev(a6 + uN + .27, 'hit', { kind: 'glock' }); ev(a6 + uN + .27, 'click');

  // ── 6) 지구는 여기서도 97% 로 당긴다: 지구 반지름에 견주면 100km 는 얇은 틈 (실제 비율)
  const d7 = a8 - a7, ER = 640, EC = [640, 800], sa = -SEO[1] * Math.PI / 180, dir = [Math.cos(sa), Math.sin(sa)], SP = [EC[0] + dir[0] * ER * (1 + 100 / 6371), EC[1] + dir[1] * ER * (1 + 100 / 6371)], uP = wd('l103', '땅에서의') - a7 - .3;
  z = [[0, 34], [.5, 28], [uP - .2, 1], [d7 + 1, 1.05]]; const s7 = track([[0, [960, 540]], [.5, [960, 540]], [uP - .2, SP], [d7 + 1, [SP[0] + 4, SP[1] - 2]]]), z7 = track(z.map(([q, v]) => [q, Math.log(v)])), A7 = Array.from({ length: Math.ceil((d7 + 1) / .02) + 1 }, (_, i) => { const u = i * .02, Z = Math.exp(z7(u)), s = s7(u); return [u, [SP[0] - (s[0] - 960) / Z, SP[1] - (s[1] - 540) / Z]]; });   // 서울이 늘 화면 안에 있게 물러난다
  add(a7, {
    bg: 'night', cam: { at: A7, zoom: z }, fov: fz((1920 / ER) * 6.371e6, z),
    draw(D, u, t) {
      const g = D.g; D.stars(170, 170); D.layer(1, (L) => {
        fillP(g, circleP(...EC, ER * (1 + 100 / 6371)), C.n3); B.earth(g, ...EC, ER, { lon: SEO[0] - 90, lat: 0, clouds: D.cam.zoom < 5 ? 5 : false, cloudT: t * .4, phase: .1 });
        const w = (28 / 6371) * ER * 1.0; g.save(); g.translate(...SP); g.rotate(Math.PI / 2 + sa); X.slab(g, 0, 0, w); g.restore();
        for (let i = 0; i < 9; i++) { const a = sa + .42 + i * .6, k = spr(u, uP - .5 + i * .05, 13, 8), m = 10 * Math.sin(t * 4); if (k > 0 && i < 9) ST.arrow(g, EC[0] + Math.cos(a) * (ER - 190 - m), EC[1] + Math.sin(a) * (ER - 190 - m), a + Math.PI, 160 * k, 50, C.lilac, C.lilacD); }
        const k = spr(u, uP, 13, 7), m = 10 * Math.sin(t * 4); if (k > 0) { ST.arrow(g, SP[0] - dir[0] * (290 * k + m), SP[1] - dir[1] * (290 * k + m), sa + Math.PI, 262 * k, 84, C.coral, C.coralD); ring(g, ...SP, 26 * k, C.sun, 5); fillP(g, circleP(...SP, 8 * k), C.sun); }
      });
    },
    lupe: { at: [[uP - .3, [2120, 640]], [uP + .4, [1580, 690]], [d7 + 1, [1570, 685]]], size: 200, keys: { look: [[0, [-.9, -.4]], [uP + 1, [-.9, -.2]]], wide: [[uP + .6, 0], [uP + .9, .7]], armL: [[uP + .4, .35], [uP + .8, 1.9]] } },
  }, { type: 'out', at: [960, 540], d: .95 });
  big(wd('l103', '구십칠') - .45, a8 + .1, '97', '%', { x: 1550, y: 440, size: 230, tag: '땅과 비교한 중력' }); ev(a7 + .4, 'whoosh', { d: 1.4 }); ev(wd('l103', '구십칠'), 'pop');

  // ── 7) 우주정거장은 지구를 돌며 계속 떨어진다 (궤도 높이는 실제 비율)
  fact(S('l104') + .1, E('l104') + .05, 'NASA');
  const d8 = a9 - a8, R8 = 400, E8 = [760, 640], OR = R8 * (1 + 400 / 6371), ang = track([[0, -2.75], [d8 + 1, -1.25]]), uFl = wd('l104', '계속') - a8, uIn = wd('l104', '사람들은') - a8 - .5, stn = (u) => [E8[0] + Math.cos(ang(u)) * OR, E8[1] + Math.sin(ang(u)) * OR];
  add(a8, {
    bg: 'night', cam: { at: [[0, [760, 560]], [d8 + 1, [960, 535]]], zoom: [[0, 1.16], [d8 + 1, 1]] }, fov: [[0, 2.64e7], [d8 + 1, 3.06e7]],
    draw(D, u, t) {
      const g = D.g, s = stn(u), a = ang(u), tx = -Math.sin(a), ty = Math.cos(a); D.stars(180, 170); D.layer(1, () => {
        B.earth(g, ...E8, R8, { lon: 100 + u * 5, lat: 18, clouds: 7, cloudT: t * .5, phase: .4 }); B.orbit(g, ...E8, OR, OR, 0, C.mist, { w: 3 });
        const q = eo(seg(u, uFl - .9, uFl - .2)); if (q > 0) { line(g, [s, [s[0] + tx * 260 * q, s[1] + ty * 260 * q]], C.cream, 4, [2, 12]); ST.arrow(g, s[0] - Math.cos(a) * (46 + 110 * q + 6 * Math.sin(t * 6)), s[1] - Math.sin(a) * (46 + 110 * q + 6 * Math.sin(t * 6)), a + Math.PI, 110 * q, 46, C.coral, C.coralD); }
        fillP(g, circleP(...s, 19), C.night); g.save(); g.translate(...s); g.rotate(a + Math.PI / 2); B.satellite(g, 0, 0, 16, 0); g.restore();
      });
      const p = D.at(s); D.screen((h) => SC.inset(h, p[0], p[1], 1500, 420, 250, seg(u, uIn, uIn + .6), (k) => {
        k.fillStyle = '#C6D5F6'; k.fillRect(-300, -300, 600, 600); k.fillStyle = '#A9BEEA'; for (const x of [-170, 0, 170]) k.fillRect(x - 5, -300, 10, 600); k.fillStyle = '#9FB4E6'; k.fillRect(-300, -300, 600, 110); k.fillRect(-300, 190, 600, 110); for (let i = 0; i < 6; i++) { fillP(k, rrectP(-240 + i * 84, -182 + 340, 60, 16, 6), i % 2 ? C.mint : C.lilac); } fillP(k, circleP(-95, -60, 64), C.cream); fillP(k, circleP(-95, -60, 50), C.deep); k.save(); k.clip(circleP(-95, -60, 50)); fillP(k, circleP(-95, 60, 96), C.blue); k.restore();
        const fl = (x, y, r, o, h) => { k.save(); k.translate(x + 9 * Math.sin(t * 1.1 + r * 3), y + 11 * Math.sin(t * 1.3 + r)); k.rotate(r + .16 * Math.sin(t * .9)); G.person(k, 0, h * .48, h, 'stand', { mood: 'smile', ...o }); k.restore(); };
        fl(70, -30, .5, { top: C.blue, low: C.n3, arms: [1.5, 1.9] }, 230); fl(-70, 95, -1.25, { top: C.coral, low: C.n2, long: true, hair: '#7A5A8C', arms: [1.2, 2.2] }, 220); const bx = 150 + 8 * Math.sin(t * 1.7), by = 120 + 10 * Math.sin(t * 1.2); shade(k, circleP(bx, by, 17), C.coral, C.coralD, 4, 4); fillP(k, rrectP(bx - 2, by - 26, 4, 12, 2), C.mintD);
      }));
      D.label(s, 1, null, '우주정거장', { t0: .35, dx: -60, dy: -130 });
    },
  }, { type: 'cut' });
  ev(a8 + .3, 'sight', { n: 12, dur: 1 }); ev(a8 + uIn + .1, 'appear'); ev(a8 + uFl - .3, 'whoosh', { d: .7 });

  // ── 8) 지나온 100km 를 거꾸로 훑어 내려간다 (세로 실제 비율, 30px = 1km)
  clock(S('l105') - .1, null);
  const R9 = { y0: 3300, ppk: 30 }, Y9 = (km) => X.yOf(km, R9), d9 = a10 - a9, uE = d9 - .75, A9 = [[0, [960, Y9(96)]], [.35, [960, Y9(93)]], [uE, [930, Y9(7)]], [d9 + 1, [900, Y9(6)]]]; z = [[0, 1], [.35, 1], [uE, 1.2], [d9 + 1, 1.4]]; const c9 = camAt(A9, z, d9), ly = track([[0, Y9(97)], [.45, Y9(96)], [uE - .05, Y9(7.2)], [9, Y9(7)]]);
  add(a9, {
    bg: 'night', cam: { at: A9, zoom: z }, fov: fz(6.4e4, z),
    draw(D, u, t) {
      const g = D.g; D.layer(1, () => {
        X.skyBands(g, R9); for (let i = 0; i < 260; i++) { const y = Y9(22) - hash(i * 1.7) * 2900; i % 23 === 4 ? sparkle(g, -200 + hash(i) * 2400, y, 11, C.cream) : fillP(g, circleP(-200 + hash(i) * 2400, y, 1.8 + 2 * hash(i + 3)), i % 3 ? C.mist : C.cream); }
        g.fillStyle = C.mintD; g.fillRect(-2000, R9.y0, 6000, 900); X.cloudSea(g, -600, 2600, Y9(2), { r: 22, t, seed: 4, h: 20 });
        X.ruler(g, { ...R9, x: 560, max: 101, step: 10, w: 120, fs: 46 });
        for (const km of [100, 60, 39, 19, 9]) X.level(g, 626, 1080, Y9(km), C.mist, 3);
        X.slab(g, 1260, Y9(100), 420); for (let i = 0; i < 3; i++) ST.meteor(g, 1180 + i * 170 + u * 120, Y9(60) + i * 70 - 50, 220, .05, 20, t); for (const [x, y] of [[1150, 50], [1290, 48], [1430, 51]]) ST.ozone(g, x, Y9(y), 24, t * .4 + x);
        ST.balloon(g, 1230, Y9(39), 84); ST.glass(g, 1180, Y9(19) + 30, 96, { level: .7, boil: 1, t }); X.plane(g, 1120 + u * 90, Y9(9), 250); X.mountain(g, 1500, R9.y0, 8.849 * 30, 330); X.mountain(g, 1190, R9.y0, 5.3 * 30, 230, { kind: 'andes' });
        drawLupe(g, 760, ly(u), 190, u, { look: [[0, [.2, .5]], [uE - .3, [.2, .9]], [uE, [-.4, .7]]], armL: [[0, 2.5], [uE - .2, 2.5], [uE + .1, .5]], armR: [[0, 2.5], [uE - .2, 2.5], [uE + .1, .5]], wide: [[.3, 0], [.6, 1], [uE, 1], [uE + .2, 0]], tilt: [[.3, 0], [.7, -10], [uE - .2, -10], [uE, 0]] }, t);
      });
      if (u > uE + .05) D.ring([566, Y9(5)], 1, 50, { t0: uE + .05 });
    },
  }, { type: 'cloud', d: .8 });
  ev(a9 + .4, 'whoosh', { d: 2 }); ev(a9 + uE + .08, 'lock');

  // ── 9) 답: 5일째까지. 하루에 한 칸씩 쌓이는 서울 (세로 실제 비율, 140px = 1km)
  const R10 = { y0: 930, ppk: 140 }, Y10 = (km) => X.yOf(km, R10), d10 = a11 - a10, u5 = wd('l106', '오') - a10, km10 = track([[0, .6], [.7, 1], [u5 - .05, 5], [9, 5]]), BX = [440, 620];
  const blocks = (g, t, km, warn, bad) => { for (let i = 0; i < 7; i++) { const k = Math.min(1, Math.max(0, km - i)); if (k <= 0) break; const y = Y10(i + k), h = k * R10.ppk - 8, b = i >= bad ? warn : 0; if (h < 4) continue; shade(g, rrectP(BX[0], y, BX[1], h, 16), b ? C.coral : C.mint, b ? C.coralD : C.mintD, 12, 10); if (k > .8) { fillP(g, circleP(BX[0] + 62, y + h * .56, 25), C.cream); for (let j = 0; j < 8; j++) { const a = (j / 8) * TAU + t * .3; line(g, [[BX[0] + 62 + Math.cos(a) * 34, y + h * .56 + Math.sin(a) * 34], [BX[0] + 62 + Math.cos(a) * 43, y + h * .56 + Math.sin(a) * 43]], C.cream, 5); } } } };
  const sky10 = (g, t) => { X.skyBands(g, R10); for (const [x, km, w] of [[1250, .9, 260], [1700, 2.2, 300], [110, 4.7, 190], [200, 2.9, 200], [1750, 5.2, 190]]) X.puff(g, x + (t % 60) * 5, Y10(km), w); g.fillStyle = C.mintD; g.fillRect(-2000, R10.y0, 6000, 900); };
  z = [[0, 1.3], [u5 - .1, 1.02], [d10 + 1, 1.06]];
  add(a10, {
    bg: 'day', light: true, cam: { at: [[0, [720, 720]], [u5 - .1, [960, 505]], [d10 + 1, [970, 495]]], zoom: z }, fov: fz(13700, z),
    draw(D, u, t) {
      const g = D.g, km = km10(u); D.layer(1, () => { sky10(g, t); X.ruler(g, { ...R10, x: 330, max: 6.2, w: 100, fs: 46 }); blocks(g, t, km, 0, 9); X.level(g, 384, lerp(384, 1180, eo(seg(u, u5 - .2, u5 + .3))), Y10(5), C.sun, 7); X.slab(g, 750, Y10(km) - 14 + 6 * wob(u, u5, 14, 5), 560); });
      if (u > u5) D.ring([330, Y10(5)], 1, 60, { t0: u5 });
    },
    lupe: { at: [[u5 - 1.2, [2120, 700]], [u5 - .4, [1290, 720]], [d10 + 1, [1280, 712]]], size: 220, keys: { look: [[0, [-.9, -.4]], [u5, [-.9, -.8]]], armL: [[u5 - .2, .35], [u5 + .2, 2.2]], smile: [[u5 + .4, 0], [u5 + .7, 1]], hop: [u5 + .1] } },
  }, { type: 'ring', at: at(c9, [566, Y9(5)]), d: .9 });
  big(a10 + u5 - .5, a11 + .2, '5', '일째까지', { x: 1500, y: 450, size: 230, tag: '사람이 눌러살 수 있는 서울', tagCol: C.cream, unitCol: C.night }); for (let i = 1; i < 5; i++) ev(a10 + lerp(.7, u5 - .05, (i - 1) / 4), 'tick'); ev(a10 + u5, 'lock'); ev(a10 + u5 + .02, 'hit', { kind: 'timp' });

  // ── 10) 하지만 몸은 사흘째(3km)부터 벅차다
  const d11 = a12 - a11, u3 = wd('l107', '사흘째부터') - a11 - .1, km11 = track([[0, 2.2], [u3, 3.04], [d11 - .6, 4], [d11 + 1, 4.1]]); z = [[0, 1.5], [d11 + 1, 1.34]]; const A11 = [[0, [930, 640]], [u3, [960, 545]], [d11 + 1, [970, 510]]];
  add(a11, {
    bg: 'day', light: true, cam: { at: A11, zoom: z }, fov: fz(13700, z),
    draw(D, u, t) {
      const g = D.g, km = km11(u); D.layer(1, () => { sky10(g, t); X.ruler(g, { ...R10, x: 400, max: 6.2, w: 92, fs: 44 }); g.save(); g.translate(40, 0); blocks(g, t, km, 1, 3); X.level(g, 410, lerp(410, 1090, eo(seg(u, .5, 1.2))), Y10(3), C.sun, 7); X.slab(g, 700, Y10(km) - 14, 470); g.restore(); });
      const p = D.at([820, Y10(km) - 30]), b = Math.sin(u * 5); D.screen((h) => SC.inset(h, p[0], p[1], 1540, 400, 240, seg(u, u3 - .9, u3 - .35), (k) => {
        k.fillStyle = '#A9C6F5'; k.fillRect(-300, -300, 600, 600); k.fillStyle = '#8FB2EE'; k.fillRect(-300, 90, 600, 300); X.puff(k, 130, -120, 130); who(k, 'dad', -70, 470 + b * 5, 640, 'stand', { mood: b > 0 ? 'wow' : 'worry', arms: [.2, .2] }); breath(k, 10, -62, (u * .9) % 1, 20);      }));
      D.label([1130, Y10(3)], 1, null, '벅찬 높이 3 km', { t0: .85, dx: 50, dy: 250 });
    },
  }, { type: 'cut' });
  ev(a11 + u3, 'heartbeat'); ev(a11 + u3 + .9, 'heartbeat'); ev(a11 + .6, 'tick');

  // ── 11) 실제 세계: 땅에 붙어 있는 서울 위로 비행기가 날아오른다
  const d12 = a13 - a12, pp = track([[0, [560, 1190]], [2.2, [1180, 760]], [d12 + 1, [2060, 240]]]), prot = track([[0, -.3], [2.2, -.28], [d12, -.1]]), PS = 620, wnd = (u) => { const [x, y] = pp(u), a = prot(u), k = PS / 400, wx = 26 * k, wy = -13 * k; return [x + wx * Math.cos(a) - wy * Math.sin(a), y + wx * Math.sin(a) + wy * Math.cos(a)]; };
  const follow = (u) => { const p = pp(u), w = wnd(u), k = eio(seg(u, 2.2, d12 - .2)), o = track([[0, [330, -170]], [2.2, [150, 40]], [d12, [0, 0]]])(u); return { at: [lerp(p[0], w[0], k) + o[0], lerp(p[1], w[1], k) + o[1]], zoom: Math.exp(track([[0, Math.log(.95)], [2.2, Math.log(1.1)], [d12, Math.log(2.6)], [d12 + 1, Math.log(3)]])(u)) }; };
  add(a12, {
    bg: 'day', light: true, cam: follow, fov: 125,
    draw(D, u, t) {
      const g = D.g; D.layer(.15, () => { g.fillStyle = C.day; g.fillRect(-4000, -4000, 10000, 9000); g.fillStyle = C.day2; g.fillRect(-4000, 560, 10000, 4000); g.fillStyle = C.day3; g.fillRect(-4000, 720, 10000, 4000); });
      D.layer(.55, () => G.seoul(g, { y: 1080, tower: 640, spire: 1330, x0: -900, x1: 3200 }));
      D.layer(.8, () => { for (let i = 0; i < 9; i++) X.puff(g, 700 + i * 260, 560 - (i % 3) * 190 - i * 34, 260 + 60 * hash(i)); });
      D.layer(1, () => { const [x, y] = pp(u); for (let i = 0; i < 5; i++) { const q = (u * 1.4 + i / 5) % 1; line(g, [[x - 330 - q * 320, y + 96 + i * 14 - 40 + q * 90], [x - 440 - q * 320, y + 130 + i * 14 - 40 + q * 90]], C.cream, 7 * (1 - q)); } X.plane(g, x, y, PS, { rot: prot(u) }); });
      D.layer(1.25, () => X.puff(g, 640, 1130, 340));
      if (u > d12 - .7) D.ring(wnd(u), 1, 64, { t0: d12 - .7 });
    },
  }, { type: 'cloud', d: 1 });
  ev(a12 + .3, 'whoosh', { d: 2.2 }); ev(a13 - .68, 'lock');

  // ── 12) 객실 단면: 바깥은 공기가 드물고, 안은 2.4km 산 위만큼 채워져 있다
  fact(S('l109') + .1, E('l110') + .05, '미국 연방규정');
  const d13 = a14 - a13, u24 = wd('l109', '이') - a13, uMt = wd('l109', '위와') - a13 - .55, STS = [140, 460, 780, 1100, 1420, 1740], A13 = [[0, [830, 690]], [1.6, [850, 660]], [u24 - .1, [960, 560]], [d13 - 1, [960, 545]], [d13 + .5, [960, 560]]]; z = [[0, 1.9], [1.6, 1.7], [u24 - .1, 1], [d13 - .9, 1.02], [d13 + .5, 1.12]]; const c13 = camAt(A13, z, d13), TB = [902, 704];
  add(a13, {
    bg: '#37499F', cam: { at: A13, zoom: z }, fov: fz(10, z),
    draw(D, u, t) {
      const g = D.g; D.layer(.3, () => { g.fillStyle = '#37499F'; g.fillRect(-3000, -3000, 8000, 7000); X.cloudSea(g, -1500, 3500, 960, { r: 60, t: t * 4, seed: 6, cols: ['#7F95DE', '#A9BEEA', C.creamD] }); });
      D.layer(1, () => {
        for (let i = 0; i < 15; i++) { const x = 2300 - ((t * (260 + 120 * hash(i)) + hash(i + 4) * 2700) % 2700), y = 60 + hash(i * 2.3) * 320, k = u < u24 - .5 ? 1 : seg(Math.abs(x - 1440), 340, 430); if (k <= 0) continue; fillP(g, circleP(x, y, 9 * k), '#A9C6F5'); line(g, [[x + 26, y], [x + 26 + 44 * k, y]], '#5466BC', 5 * k); }
        O.tube(g, { t }); for (let i = 0; i < 76; i++) { const x = -260 + hash(i * 1.9) * 2500 + 12 * Math.sin(t * .9 + i), y = 520 + hash(i * 4.3) * 300 + 10 * Math.cos(t * 1.1 + i * 2); fillP(g, circleP(x, y, 8), i % 3 ? '#8FB2EE' : C.day2); }
        STS.forEach((x, i) => { O.seat(g, x, 762, 1, i % 2 ? C.lilac : '#A99AF0'); const o = [['p', { top: C.sand, mood: 'calm' }, 320], ['mom', { mood: 'smile' }, 320], ['jiwoo', { mood: u > 1.8 ? 'smile' : 'calm', arms: [.5, 1.15] }, 240], ['dad', { mood: 'smile' }, 330], ['p', { top: C.blue, long: true, hair: '#5C4864' }, 310], ['p', { top: C.mintD }, 325]][i], lg = o[0] === 'jiwoo' ? 52 : 70, y = 756 + (lg * o[2]) / 180; o[0] === 'p' ? G.person(g, x, y, o[2], 'sit', o[1]) : who(g, o[0], x, y, o[2], 'sit', o[1]); fillP(g, rrectP(x + 88, TB[1] + 4, 92, 9, 4), '#CDB795'); fillP(g, rrectP(x + 172, TB[1] - 30, 9, 110, 4), '#CDB795'); });
        X.bag(g, TB[0] + 8, TB[1] + 5, 46, { puff: .75, hi: '#FFB0A7' });
      });
      D.screen((h) => SC.inset(h, ...D.at([1010, 560]), 640, 235, 170, seg(u, uMt, uMt + .5), (k) => { k.fillStyle = C.day; k.fillRect(-200, -200, 400, 400); k.fillStyle = C.day2; k.fillRect(-200, 60, 400, 200); X.mountain(k, 10, 190, 190, 470, { kind: 'halla' }); X.puff(k, -105, 95, 100); X.puff(k, 125, 120, 110); G.person(k, -2, 8, 92, 'wave', { top: C.coral, mood: 'smile', phase: t * .5 }); for (let i = 0; i < 22; i++) fillP(k, circleP(-150 + hash(i * 1.9) * 300 + 5 * Math.sin(t + i), -150 + hash(i * 3.7) * 150, 6.5), i % 3 ? '#CFE0FB' : C.cream); }));
      if (u > d13 - .65) D.ring([TB[0] + 8, TB[1] - 26], 1, 52, { t0: d13 - .65 });
    },
  }, { type: 'ring', at: (() => { const f = follow(d12), w = wnd(d12); return [(w[0] - f.at[0]) * f.zoom + 960, (w[1] - f.at[1]) * f.zoom + 540]; })(), d: .95 });
  big(a13 + u24 - .3, a14 - .35, '2.4', 'km', { x: 1420, y: 300, size: 190, tag: '객실 기압의 높이' }); ev(a13 + u24, 'pop'); ev(a13 + uMt + .1, 'appear'); ev(a14 - .63, 'lock');

  // ── 13) 그래서 기내의 과자 봉지도 빵빵하다 (2막의 그 봉지)
  const d14 = a15 - a14, uB = wd('l110', '빵빵해지는') - a14, puf = (u) => lerp(.3, .78, eo(seg(u, .3, uB + .2))) + .1 * spr(u, uB, 12, 5) + .07 * wob(u, uB + .75, 20, 5), A14 = [[0, [880, 640]], [uB - .3, [880, 630]], [uB + .8, [960, 540]], [d14 + 1, [965, 535]]]; z = [[0, 1.7], [uB - .3, 1.62], [uB + .8, 1.06], [d14 + 1, 1]];
  add(a14, {
    bg: '#F6E2C4', light: true, cam: { at: A14, zoom: z }, fov: fz(1.7, z),
    draw(D, u, t) {
      const g = D.g; D.layer(.75, () => { g.fillStyle = '#F6E2C4'; g.fillRect(-2000, -2000, 6000, 5000); g.fillStyle = '#EBCFA8'; g.fillRect(-2000, 800, 6000, 2000); for (const x of [-420, 1160]) { shade(g, rrectP(x, 70, 480, 640, 190), '#FFF9EF', C.creamD, 12, 12); const P = rrectP(x + 56, 126, 368, 528, 150); g.save(); g.clip(P); g.fillStyle = '#4B7CEA'; g.fillRect(x, 60, 520, 700); g.fillStyle = C.day2; g.fillRect(x, 470, 520, 300); X.cloudSea(g, x - 100, x + 700, 520, { r: 44, t: t * 3, seed: 5 }); if (x > 0) { shade(g, polyP([[x + 40, 560], [x + 440, 420], [x + 440, 452], [x + 120, 660], [x + 40, 660]]), '#C3CBF0', '#8F9BD8', 0, 12); } g.restore(); } });
      D.layer(1, () => {
        who(g, 'jiwoo', 360, 1560, 1250, 'stand', { mood: u > uB ? 'wow' : 'calm', arms: [.3, 1.2] }); g.fillStyle = '#D9C7B0'; fillP(g, rrectP(200, 858, 1900, 52, 22), C.creamD); fillP(g, rrectP(200, 858, 1900, 26, 13), '#FFF9EF'); fillP(g, rrectP(230, 905, 1800, 500, 0), '#CDBBE8');
        X.bag(g, 880, 862, 300, { puff: puf(u), hi: '#FFB0A7' }); for (let i = 0; i < 6; i++) { const q = seg(u, uB + i * .02, uB + .6), s = i % 2 ? 1 : -1; if (q > 0 && q < 1) line(g, [[880 + s * (250 + 40 * q), 560 + (i >> 1) * 90], [880 + s * (285 + 70 * q), 548 + (i >> 1) * 96]], C.coralD, 11 * (1 - q)); } X.cup(g, 1570, 862, 130, { level: .6 });
        const pk = .4 * Math.max(0, wob(u, uB + .7, 9, 2)); drawLupe(g, 1290 - 60 * pk, 690, 330, u, { look: [[0, [-.9, .1]]], armL: [[uB + .2, .5], [uB + .65, 1.75]], smile: [[uB + .9, 0], [uB + 1.2, 1]], wide: [[uB - .2, 0], [uB + .1, 1], [uB + .8, 1], [uB + .9, 0]], tilt: [[uB + .4, 0], [uB + .7, -8]] }, t);
      });
    },
  }, { type: 'ring', at: at(c13, [TB[0] + 8, TB[1] - 26]), d: .85 });
  ev(a14 + uB, 'pop'); ev(a14 + uB + .75, 'pop');

  // ── 14) 위로 100km, 옆으로 140km: 자를 눕혀 보면 대전에 못 미친다 (7px = 1km, 위아래·옆 같은 비율)
  const d15 = a16 - a15, P0 = [430, 830], PK = 7, uDj = wd('l111', '대전까지보다') - a15 - .35, sw = (u) => eio(seg(u, uDj + .25, uDj + 1.35)), A15 = [[0, [900, 600]], [d15 + 1, [960, 535]]]; z = [[0, 1.12], [uDj, 1], [d15 + 1, .98]];
  add(a15, {
    bg: 'night', cam: { at: A15, zoom: z }, fov: fz((1920 / PK) * 1e3, z),
    draw(D, u, t) {
      const g = D.g, [x0, y0] = P0, tp = y0 - 100 * PK, q = sw(u); D.stars(210, 150, .18, { avoid: (x, y) => y > 640 });
      D.layer(1, () => {
        X.skyBands(g, { y0, ppk: PK }); for (let i = 0; i < 90; i++) { const y = y0 - 24 * PK - hash(i * 1.7) * 900; fillP(g, circleP(-300 + hash(i) * 2600, y, 1.7 + 2 * hash(i + 3)), i % 3 ? C.mist : C.cream); }
        X.level(g, x0, lerp(x0, 2500, eo(seg(u, .5, 1.3))), tp, C.mist, 4); g.fillStyle = C.mint; g.fillRect(-2000, y0, 6000, 900); g.fillStyle = C.mintD; g.fillRect(-2000, y0 + 60, 6000, 900);
        for (const [x, n, sd] of [[x0, 11, 3], [x0 + 140 * PK, 7, 8]]) for (let i = 0; i < n; i++) { const h = 20 + 34 * hash(i * 2.1 + sd), bx = x + (i - n / 2) * 15; fillP(g, rrectP(bx, y0 - h, 12, h + 2, 2), i % 3 ? C.cream : C.creamD); } fillP(g, rrectP(x0 - 3, y0 - 78, 5, 60, 2), C.creamD); fillP(g, rrectP(x0 - 9, y0 - 70, 17, 12, 4), C.coral);
        if (q > 0) { g.save(); g.strokeStyle = C.sun; g.lineWidth = 4; g.lineCap = 'round'; g.setLineDash([2, 13]); g.beginPath(); g.arc(x0, y0 + 14, 100 * PK, -Math.PI / 2, -Math.PI / 2 + (Math.PI / 2) * q); g.stroke(); g.restore(); }
        line(g, [[x0 + 100 * PK + 14, y0 + 14], [lerp(x0 + 100 * PK + 14, x0 + 140 * PK, eo(seg(u, uDj + 1.3, uDj + 1.8))), y0 + 14]], u > uDj + 1.3 ? C.coral : C.mint, 9, [2, 16]);
        const a = -Math.PI / 2 + (Math.PI / 2) * q, A = [x0, y0 + 14 * q], L = 100 * PK; SC.tape(g, A, [A[0] + Math.cos(a) * L, A[1] + Math.sin(a) * L], seg(u, .1, 1), { ticks: 10 });
      });
      D.label([x0 + 190, tp], 1, null, '우주 100 km', { t0: .45, t1: uDj + 1.5, dx: 70, dy: 130, dot: true }); D.label([x0 + 140 * PK, y0 - 56], 1, null, '대전 약 140 km', { t0: uDj - .1, dx: 60, dy: -110 });
    },
    lupe: { at: [[0, [1440, 360]], [d15 + 1, [1450, 350]]], size: 210, keys: { look: [[0, [-.9, -.4]], [uDj, [-.9, -.3]], [uDj + 1.3, [0, .9]]], tilt: [[uDj + .2, 0], [uDj + 1.2, 12]], wide: [[uDj + 1.2, 0], [uDj + 1.45, 1]] } },
  }, { type: 'out', at: at(camAt(A15, z, 0), [P0[0] + 150, P0[1] - 70]), d: .95 });
  ev(a15 + .2, 'whoosh', { d: .7 }); ev(a15 + 1, 'tick'); ev(a15 + uDj + .4, 'whoosh', { d: .8 }); ev(a15 + uDj + 1.35, 'lock');

  // ── 15) 지구 가장자리의 얇은 공기(실제 비율)
  const d16 = a17 - a16, V16 = track([[0, [8, 3000]], [d16 + 1, [24, 850]]]), g16 = (u) => { const [lat, h] = V16(u); return { lon: 127, lat, h, tlon: SEO[0], tlat: SEO[1], th: 0, F: 1500 }; };
  add(a16, {
    bg: 'deep', cam: { at: [[0, [960, 470]], [d16 + 1, [960, 500]]], zoom: [[0, 1], [d16 + 1, 1.05]] }, fov: [[0, 5.6e6], [d16 + 1, 2.1e6]],
    draw(D, u, t) { const g = D.g; let p; D.stars(220, 150, .18, { avoid: (x, y) => y > 420 }); D.layer(1, () => { p = O.globe(g, { ...g16(u), t }).at(...SEO, 0); }); D.ring(p, 1, 46, { t0: Math.max(.9, d16 - .9) }); },
  }, { type: 'out', at: [960, 610], d: .95 });
  ev(a16 + .6, 'chime'); ev(a17 - .85, 'lock');

  // ── 16) 그 공기가 사방에서 꾹 눌러 준다
  const d17 = a18 - a17, uG = wd('l112', '꾹') - a17, l17 = [1420, 640], k17 = { look: [[0, [-.7, -.3]], [uG + .9, [-.4, 0]], [d17 - .3, [0, 0]]], sq: [[uG - .1, 0], [uG + .12, .34], [uG + .55, .1], [uG + 1, 0]], smile: [[uG + .5, 0], [uG + .8, 1], [d17 - .7, 1], [d17 - .4, 0]], zoom: [[d17 - .5, 0], [d17 - .1, 1]], blinkSeed: 2.2 };
  z = [[0, 1.22], [d17 + 1, 1.06]];
  add(a17, {
    bg: 'day', light: true, cam: { at: [[0, [930, 600]], [d17 + 1, [960, 560]]], zoom: z }, fov: fz(8, z),
    draw(D, u, t) {
      const g = D.g; D.layer(.25, () => { G.sky(g, 'day', { horizon: 700 }); G.skyClouds(g, 31, 5, { drift: t * 10, h: 200, y0: 60 }); }); D.layer(.6, () => { X.cityRow(g, -700, 2700, 800, { seed: 71, h0: 70, h1: 190, k: .7 }); G.hills(g, 800, '#58DDB9', '#35B48B', 6); });
      D.layer(1, () => {
        g.fillStyle = C.mint; g.fillRect(-2000, 860, 6000, 900); g.fillStyle = C.mintD; g.fillRect(-2000, 900, 6000, 900); G.tree(g, 250, 880, 260); G.tree(g, 1680, 880, 230);
        const pr = eo(seg(u, uG - .1, uG + .12)) * (1 - eio(seg(u, uG + .35, uG + .9))), sq = (x, f) => { g.save(); g.translate(x, 905); g.scale(1 - .05 * pr, 1 - .05 * pr); g.translate(-x, -905); f(); g.restore(); }, md = u > uG + .5 ? 'smile' : u > uG - .1 ? 'wow' : 'calm';
        sq(780, () => who(g, 'dad', 780, 905, 430, 'stand', { mood: md, arms: [.15, .5] })); sq(920, () => who(g, 'jiwoo', 920, 908, 306, 'stand', { mood: md, arms: [.5, .5] })); sq(1060, () => who(g, 'mom', 1060, 905, 416, 'stand', { flip: true, mood: md, arms: [.15, .5] }));
        for (let i = 0; i < 13; i++) { const a = Math.PI * (.93 + (i / 12) * 1.14), k = spr(u, .1 + i * .03, 14, 8), off = 34 * (1 - pr) + 8 * Math.sin(t * 5 + i), x = 920 + Math.cos(a) * (265 + off), y = 700 + Math.sin(a) * (275 + off); ST.arrow(g, x, y, a + Math.PI, 96 * k, 54, i % 2 ? C.cream : '#CFE0FB', i % 2 ? C.creamD : C.day3); }
      });
    },
    lupe: { at: [[0, l17], [d17 + 1, l17]], size: 230, keys: k17 },
  }, { type: 'ring', at: (() => { const c = track([[0, [960, 470]], [d16 + 1, [960, 500]]])(d16), zz = Math.exp(track([[0, 0], [d16 + 1, Math.log(1.05)]])(d16)); return [(960 - c[0]) * zz + 960, (540 - c[1]) * zz + 540]; })(), d: .85 });
  ev(a17 + uG, 'pop'); ev(a18 - .45, 'servo');

  // ── 17) 그 덕분에 오늘 라면 물도 100도쯤에서 끓는다
  const d18 = a19 - a18, uBo = wd('l113', '라면') - a18, u100 = wd('l113', '도쯤에서') - a18 - .1, uNo = wd('l113', '끓습니다') - a18, P18 = [800, 900, 820], A18 = [[0, [760, 760]], [uBo, [800, 700]], [u100 + .2, [940, 540]], [d18 + 1, [950, 530]]]; z = [[0, 1.6], [uBo, 1.45], [u100 + .2, 1.02], [d18 + 1, 1]]; const bo = (u) => lerp(.12, 1, eio(seg(u, uBo, u100 + .4)));
  add(a18, {
    bg: WALL, light: true, cam: { at: A18, zoom: z }, fov: fz(.5, z),
    draw(D, u, t) {
      const g = D.g; D.layer(.6, () => kitchen(g)); D.layer(1, () => {
        const p = u - uNo + .15, ny = p < .26 ? lerp(-260, 500, Math.max(0, p / .26) ** 2) : 560 + 20 * wob(u, uNo + .1, 9, 3) + 8 * Math.sin(t * 5), on = p > 0;
        N.flames(g, 800, 952, 600, .34, t, 12); if (on && p < .26) N.brick(g, 640, ny, 360, -.15); N.cutPot(g, ...P18, { boil: bo(u), t, level: .74, inside: (h) => { if (p >= .26) N.brick(h, (640 - 800) / 4.1, (ny - 900) / 4.1, 88, -.08 + .05 * Math.sin(t * 4)); } });
        const Y = N.tempBoard(g, 890, 862, 800, lerp(80, 100, eo(seg(u, .1, u100))) + (u > u100 ? .4 * Math.sin(u * 13) : 0)), q = spr(u, u100, 14, 7), yy = Y(100); if (q > 0) { fillP(g, polyP([[966, yy], [966 + 46 * q, yy - 26 * q], [966 + 46 * q, yy + 26 * q]]), C.coralD); fillP(g, rrectP(1004, yy - 8, 90 * q, 16, 6), C.coralD); }
        X.steam(g, 560, 360, 430, t, bo(u) * .9); X.steam(g, 1120, 400, 360, t + 1.4, bo(u) * .8);
      });
    },
    lupe: { at: [[0, [1640, 560]], [d18 + 1, [1500, 560]]], size: 270, keys: { look: [[0, [-.9, .2]], [u100, [-.9, -.3]], [uNo, [-.9, .3]]], smile: [[u100 + .1, 0], [u100 + .4, 1]], hop: [u100 + .15], armL: [[u100, .4], [u100 + .3, 2]] } },
  }, { type: 'lens', at: lensAt(l17, 230, k17, d17, a18), d: .85 });
  for (let i = 0; i < 6; i++) ev(a18 + uBo + .2 + i * .2, 'tick'); ev(a18 + u100, 'hit', { kind: 'glock' }); ev(a18 + uNo + .1, 'splash');

  // ── 18) 1막과 같은 거실, 봄 저녁: 세 사람과 따뜻한 냄비. 루페가 손을 흔들고 렌즈를 닫는다
  const END = K.T.DUR, dE = END - a19, uO = wd('l114', '렌즈를') - a19, uZ = wd('l114', '닫습니다') - a19, uTi = 2.2, A19 = [[0, [880, 690]], [1.1, [890, 660]], [uTi + .4, [900, 285]], [dE + .2, [900, 258]]]; z = [[0, 1.6], [1.1, 1.5], [uTi + .4, .86], [dE + .2, .8]];
  const sit = (h, l = 70) => 850 + (l * h) / 180;
  add(a19, {
    bg: '#F2C9A2', light: true, cam: { at: A19, zoom: z }, fov: fz(5, z),
    draw(D, u, t) {
      D.layer(1, () => X.room(D.g, {
        pal: 'dusk', t, pot: null, clockT: 18.9,
        inside(g, [x, y, w, h]) { [[0, C.dusk2], [.3, C.dusk3], [.58, C.dusk4]].forEach(([k, c]) => { g.fillStyle = c; g.fillRect(x, y + h * k, w, h); }); g.save(); g.translate(x - 60, y + h - 60 - 760 * .6); g.scale(.6, .6); G.seoul(g, { y: 760, night: true, lights: 1, tower: 560, spire: 1560, x0: -200, x1: 2100 }); g.restore(); },
        people(g) {
          line(g, [[860, -1200], [860, -150]], '#8F5A4A', 7); shade(g, polyP([[800, -150], [920, -150], [1010, -50], [710, -50]]), C.coral, C.coralD, 16, 0); fillP(g, ellipseP(860, -50, 150, 16), C.coralD); fillP(g, ellipseP(860, -46, 62, 22), C.cream);
          const b = 4 * Math.sin(t * 2.2); who(g, 'jiwoo', 640, 968 + b * .6, 470, 'stand', { mood: 'smile', arms: [.3, u < 2.2 ? 1.1 : 1.25 + .1 * Math.sin(t * 3)] }); who(g, 'mom', 405, sit(600) + b * .3, 600, 'sit', { mood: 'smile', arms: [.6, 1.1] }); who(g, 'dad', 1322, sit(615) - b * .3, 615, 'sit', { flip: true, mood: 'smile', arms: [.6, 1.15] });
        },
        onTable(g) {
          const y = X.burner(g, 860, 790, 190, { on: .8, t }); X.pot(g, 860, y, 170, { state: 'boil', t });
          for (const [x, c, d] of [[600, C.mint, C.mintD], [1190, C.lilac, C.lilacD]]) shade(g, new Path2D(`M${x - 42} 752 Q${x - 36} 790 ${x - 12} 790 L${x + 12} 790 Q${x + 36} 790 ${x + 42} 752 Z`), c, d, 8, 5);
          const P = lupePose(u, { look: [[0, [-.5, .2]], [.35, [0, 0]]], smile: [[.35, 0], [.6, 1], [uO - .2, 1], [uO + .05, 0]], armR: [[.3, .4], ...Array.from({ length: 11 }, (_, i) => [.55 + i * .24, i % 2 ? 2.85 : 2.05]), [3.4, .5]], zoom: [[uO - .1, 0], [uO + .3, 1], [uZ + .1, 1], [uZ + .7, 0]], blush: [[.4, 0], [.7, 1]], blinkSeed: 99 }, t); P.lid = eio(seg(u, uZ + .1, uZ + .85)); lupe(g, 1050, 684 + P.dy * 210, 210, P);
        },
      }));
    },
  }, { type: 'out', at: at(camAt(A19, z, 0), [860, 700]), d: 1 });
  title(a19 + uTi, END + .6, '서울, 5일째까지', '관측루페 #0005'); ev(a19 + .5, 'pop'); ev(a19 + uTi + .1, 'bell'); ev(a19 + uO, 'servo'); ev(a19 + uZ + .85, 'click');
}
