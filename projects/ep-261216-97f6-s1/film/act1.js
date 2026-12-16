// 1막 「서울이 떠오른 아침」 (l1~l16). 훅(9일 뒤의 빈 거실) → 되감기 → 서울 경계에서 땅이 떠오른다.
// 막 카드는 없다(PLAN.md: 첫 막은 '9일 뒤'로 열고 되감아서 카드 넣을 틈이 없다). 인트로는 내레이션이 쉬는 l9~l10 사이 2초 안에 넣는다.
import { C, TAU, circleP, rrectP, ellipseP, polyP, fillP, shade, sparkle, line } from '../kit/flat.js';
import * as G from '../kit/ground.js';
import * as SC from '../kit/scale.js';
import * as X from '../kit/sky-seoul.js';
import { lupePose, lupeLens } from '../kit/lupe.js';

export function build(add, K, F) {
  const { S, E, wd, ev, ident, clock, big, seg, eo, eio, ei, spr, wob, track, hash, lerp } = K;
  F.setStops([5, 200, 4e4, 1.2e6, 1.274e7]);
  const fz = (m, zoom) => zoom.map(([u, z]) => [u, m / z]);   // 확대 1 일 때 화면 폭 m → 계기판 열쇠
  const at = (cam, p) => [(p[0] - cam[0]) * cam[2] + 960, (p[1] - cam[1]) * cam[2] + 540];   // cam = [x, y, zoom] 일 때 화면 자리
  const lensAt = (lp, size, keys, u, t) => { const P = lupePose(u, keys, t); return lupeLens(lp[0], lp[1] + P.dy * size, size, P); };

  // ── 1) 9일 뒤의 빈 거실
  const a1 = S('l1') - .6, a2 = S('l2') - .2, a3 = S('l3') - .35, a4 = S('l4') - .3, a5 = S('l5') - .2, a6 = S('l6') - .3, a7 = S('l7') - .3, a8 = S('l8') - .4, a9 = S('l9') - .4;
  clock(0, '9일 뒤');
  let z = [[0, 1], [a2 - a1, 1.2]];
  add(a1, {
    bg: '#454D98', cam: { at: [[0, [960, 540]], [a2 - a1, [900, 470]]], zoom: z }, fov: fz(5, z),
    draw(D, u, t) { D.layer(1, () => X.room(D.g, { pal: 'cold', t, frost: .62, inside: (g, w) => X.out9(g, w, t, (D.cam.at[0] - 960) * .6) })); },
  });
  ev(a1 + .1, 'wind', { d: 3 });
  // ── 2) 창밖으로 여객기가 눈높이에서
  const pl = track([[0, -40], [a3 - a2, 1480]]);
  z = [[0, 1.62], [a3 - a2, 1.78]];
  add(a2, {
    bg: '#454D98', cam: { at: [[0, [730, 392]], [a3 - a2 + .6, [1010, 380]]], zoom: z }, fov: fz(5, z),
    draw(D, u, t) { D.layer(1, () => X.room(D.g, { pal: 'cold', t, frost: .62, inside: (g, w) => { X.out9(g, w, t, (D.cam.at[0] - 960) * .6); X.plane(g, pl(u), 318 + Math.sin(u * 1.4) * 5, 520, { rot: -.015 }); } })); },
    lupe: { at: [[0, [1290, 800]], [4.4, [1230, 806]]], size: 200, keys: { look: [[0, [-.9, -.3]], [1.4, [-.8, -.7]], [2.6, [0, -.9]], [4, [.8, -.6]]], wide: [[.7, 0], [1.1, 1]], hop: [1.1], armL: [[.9, .35], [1.2, 2.2]], armR: [[.9, .35], [1.2, 2.2]] } },
  });
  ev(a2 + 1, 'whoosh', { d: 2 }); ev(a2 + 1.1, 'pop');

  // ── 3) 높이 자: 에베레스트 꼭대기보다 높은 서울 (세로만 실제 비율, 96px = 1km)
  const R3 = { y0: 1000, ppk: 96 }, s3 = [1300, X.yOf(9, R3)];
  z = [[0, .92], [1, .95], [3.1, 1.74], [5, 1.82]];
  add(a3, {
    bg: C.day, light: true, cam: { at: [[0, [960, 530]], [1, [960, 510]], [3.1, [985, 262]], [5, [985, 250]]], zoom: z }, fov: fz(2e4, z),
    draw(D, u, t) {
      const g = D.g;
      D.layer(1, () => {
        X.skyBands(g, R3); for (const [x, y, w] of [[300, 830, 190], [1420, 760, 230], [1720, 560, 170]]) X.puff(g, x + u * 12, y, w);
        g.fillStyle = C.mintD; g.fillRect(-2000, 1000, 6000, 900);
        X.mountain(g, 900, 1000, 8.849 * 96, 800); X.ruler(g, { ...R3, x: 530, max: 12 });
        X.level(g, 572, s3[0] - 150, s3[1]); X.slab(g, s3[0], s3[1], 320);
      });
      D.label([900, 1000 - 8.849 * 96], 1, null, '에베레스트 8,849 m', { t0: .75, dx: -58, dy: -88 });
    },
  }, { type: 'cloud', d: 1 });
  ev(a3 + 2.7, 'lock');

  // ── 4) 성에가 자라는 창유리: 영하 43도 (링: 자 위의 서울 속으로)
  const c3 = [985, 252, 1.8];
  const FERN = [[-30, 1120, 620, -.62, 0], [300, 1130, 420, -1.2, .2], [-40, 560, 420, -.25, .5], [1960, 1120, 720, -2.4, .1], [1600, 1130, 440, -1.95, .35], [1960, 420, 480, 2.9, .45], [1970, -30, 560, 2.35, .25], [1380, -40, 330, 1.75, .6], [-30, -30, 560, .7, .3], [420, -40, 320, 1.35, .7]];
  const a4b = a5 - a4; z = [[0, 1], [a4b, 1.1]];
  add(a4, {
    bg: C.n3, cam: { at: [[0, [960, 540]], [a4b, [960, 525]]], zoom: z }, fov: fz(.9, z),
    draw(D, u, t) {
      D.layer(.5, () => X.out9(D.g, [-400, -300, 2720, 1480], t * 2, 0));
      D.layer(1, () => { for (const [x, y, L, a, d] of FERN) X.fern(D.g, x, y, L, a, eo(seg(u, -.4 + d, 3 + d)), { n: 10 }); for (let i = 0; i < 7; i++) sparkle(D.g, 150 + i * 270, [880, 180, 960, 120, 900, 250, 820][i], 13 * Math.max(0, Math.sin(u * 2 + i * 2.1)), X.ICEL); });
    },
  }, { type: 'ring', at: at(c3, [s3[0], s3[1] - 10]), d: 1 });
  big(wd('l4', '바깥은') - .1, a5, '−43', '도', { x: 960, y: 560, size: 230, tag: '바깥 기온' }); ev(wd('l4', '사십삼'), 'chime');

  // ── 5) 식탁에 남은 언 라면 냄비: 아주 가까이에서 물러난다
  const d5 = a6 - a5; z = [[0, 4.1], [1.1, 3.8], [3.6, 1.34], [d5 + 1, 1.2]];
  add(a5, {
    bg: '#454D98', cam: { at: [[0, [862, 742]], [1.1, [862, 738]], [3.6, [880, 640]], [d5 + 1, [890, 610]]], zoom: z }, fov: fz(5, z),
    draw(D, u, t) { D.layer(1, () => { X.room(D.g, { pal: 'cold', t, frost: .62, inside: (g, w) => X.out9(g, w, t, -50) }); for (let i = 0; i < 4; i++) sparkle(D.g, 800 + i * 42, [700, 716, 704, 728][i], 6 * Math.max(0, Math.sin(u * 2.4 + i * 1.7)), X.ICEL); }); },
    lupe: { at: [[2.3, [2120, 360]], [3.3, [1690, 420]]], size: 210, keys: { look: [[0, [-.9, .5]]], tilt: [[3.4, 0], [3.9, -10]] } },
  });
  ev(wd('l5', '꽁꽁'), 'tick'); ev(a5 + 1.2, 'whoosh', { d: 1.6 });

  // ── 6) 며칠째까지 살 수 있을까: 밤색 하늘에 떠 있는 서울 (물러나기: 거실이 서울 안의 점으로)
  const d6 = a7 - a6, k6 = { look: [[0, [.8, .5]]], zoom: [[1.2, 0], [1.6, 1]], tilt: [[2.6, 0], [3, 8]] }, l6 = [330, 300];
  z = [[0, 1.3], [d6 + 1, .98]];
  add(a6, {
    bg: 'night', cam: { at: [[0, [960, 470]], [d6 + 1, [960, 520]]], zoom: z }, fov: fz(5.4e4, z),
    draw(D, u, t) {
      D.stars(5, 130); D.layer(.5, () => { fillP(D.g, circleP(1010, 440, 420), C.n2); fillP(D.g, circleP(1010, 440, 300), C.n3); });
      D.layer(1, () => { X.slab(D.g, 1010, 520 - u * 9, 1000); });
      D.layer(1.15, () => X.cloudSea(D.g, -700, 2700, 830 + u * 16, { r: 74, t: t * 1.5, seed: 9, cols: ['#4A5296', '#8A90CC', '#B8BCE6'] }));
    },
    lupe: { at: [[0, l6]], size: 210, keys: k6 },
  }, { type: 'out', at: [1060, 470], d: 1.1 });
  ev(wd('l6', '며칠째까지'), 'bell'); ev(a6 + 1.2, 'servo');

  // ── 7) 왜 라면을 두고 떠났을까: 위에서 본 식탁, 젓가락 세 벌 (루페의 렌즈 속으로)
  z = [[0, 1], [a8 - a7 + 1, 1.16]];
  add(a7, {
    bg: '#E0B48B', light: true, cam: { at: [[0, [960, 540]], [a8 - a7 + 1, [930, 500]]], zoom: z }, fov: fz(1.1, z),
    draw(D, u, t) {
      D.layer(1, () => {
        const g = D.g; for (let i = -1; i < 6; i++) { g.fillStyle = i % 2 ? '#D8A97F' : '#E0B48B'; g.fillRect(-500, i * 230 - 40, 3000, 230); g.fillStyle = '#C6936C'; g.fillRect(-500, i * 230 - 44, 3000, 5); }
        for (const [x, y, L, a] of [[-60, 120, 260, .3], [-60, 170, 200, -.2], [1990, 900, 300, -2.9], [760, -60, 240, 1.4], [1700, 1120, 260, -2]]) X.fern(g, x, y, L, a, 1, { n: 7 });
        X.bowlTop(g, 350, 300, 112, { col: C.lilac, colD: C.lilacD, in: '#CDBBFF' }); X.bowlTop(g, 1500, 640, 112, { col: '#FF8A7E', colD: C.coralD, in: '#FFB0A7' }); X.bowlTop(g, 400, 700, 92, { col: C.mint, colD: C.mintD, in: '#8BE3C4' });
        X.potTop(g, 930, 480, 262, { state: 'frozen' });
        // 젓가락 세 벌이 냄비 테에 걸쳐 있다(두 벌은 길고 한 벌은 아이 것)
        X.chop(g, 800, 300, 480, Math.PI + .35, C.lilacD, '#6F57BC'); X.chop(g, 1110, 560, 480, .22, C.coral, C.coralD); X.chop(g, 800, 630, 370, Math.PI - .5, C.mint, C.mintD);
        for (let i = 0; i < 6; i++) sparkle(g, 780 + i * 66, [360, 600, 420, 560, 350, 500][i], 12 * Math.max(0, Math.sin(u * 1.9 + i * 1.6)), X.ICEL);
      });
    },
    lupe: { at: [[0, [1600, 330]], [5, [1570, 320]]], size: 250, keys: { look: [[0, [-.9, .4]], [2.2, [-.9, .7]]], tilt: [[2.2, 0], [2.7, -16], [4.4, -16]], blink: [2.3] } },
  }, { type: 'lens', at: lensAt(l6, 210, k6, d6, a7), d: 1.1 });
  ev(wd('l7', '왜'), 'servo');

  // ── 8) 되감기: 서울이 거꾸로 내려가 땅에 맞물린다 (300px = 1km, 땅은 y 900)
  const G0 = 900, land = wd('l8', '되감아', true) - a8, y8 = (u) => (u >= land ? G0 + 10 * wob(u, land, 22, 8) : G0 - 2700 * (1 - eio(seg(u, .1, land)) * .55 - ei(seg(u, .1, land)) * .45));
  const c8 = (u) => ({ at: [960, Math.min(y8(u) - 70, 800)], zoom: lerp(1.16, 1.26, eio(seg(u, land - 1.2, land + .6))) });
  clock(S('l8'), null);
  add(a8, {
    bg: C.day, light: true, cam: c8, fov: 5.4e4 / 1.2,
    draw(D, u, t) {
      const g = D.g;
      D.layer(1, () => {
        X.skyBands(g, { y0: G0, ppk: 300 }); for (let i = 0; i < 26; i++) X.puff(g, -100 + hash(i * 2.7) * 2200, G0 - 260 - i * 98, 180 + hash(i) * 260, i < 14 ? {} : { col: '#B9C6EE', colD: '#8E9FD8' });
        X.field(g, { y: G0 }); X.withHole(g, 960, G0, 1000, () => X.slab(g, 960, y8(u), 1000));
        const p = seg(u, land, land + .7); if (p > 0 && p < 1) for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1, k = hash(i + 2); fillP(g, circleP(960 + s * (500 - k * 130 + p * 70), G0 + 10 + k * 46 - p * 40 * k, 20 * (1 - p) * (.5 + k)), C.cream); }
      });
      // 되감기 표시(왼쪽을 보는 세모 둘): 내려오는 동안만
      const b = seg(u, .5, .8) * (1 - seg(u, land - .2, land)); if (b > .05) D.screen((h) => { const q = 10 * Math.sin(u * 9); fillP(h, rrectP(1650, 80, 190, 120 * b, 24), C.night); if (b > .9) for (const x of [1690, 1755]) fillP(h, polyP([[x + q * .4, 140], [x + 58 + q * .4, 104], [x + 58 + q * .4, 176]]), C.cream); });
    },
  }, { type: 'cloud', d: 1 });
  ev(a8 + .7, 'whoosh', { d: 2.2 }); ev(a8 + land, 'lock'); ev(a8 + land, 'rumble', { d: .8 });

  // ── 9) 서울 경계: 출근 버스가 갑자기 멈춘다 (32px = 1m, 길 y 760, 경계 x 1300)
  const RD = 760, BX = 1300, stop = wd('l9', '갑자기') + .25;
  const street = (g, t, rise, o = {}) => {   // 왼쪽 경기도, 오른쪽 서울(rise px 만큼 떠오름)
    for (let i = 0; i < 9; i++) G.tree(g, -200 + i * 190 + hash(i) * 60, RD, 120 + hash(i + 4) * 60);
    X.cityRow(g, BX + 30, 2900, RD - rise, { seed: 9, h0: 170, h1: 400 });
    g.fillStyle = C.sandD; g.fillRect(-1600, RD, 1640 + BX, 900); g.fillStyle = C.sand; g.fillRect(-1600, RD, 1640 + BX, 90); for (let i = 0; i < 16; i++) fillP(g, rrectP(-500 + i * 130, RD + 120 + hash(i) * 120, 60 + hash(i + 3) * 70, 9, 4), '#C08A4C'); X.road(g, -1600, BX, RD);
    X.cliff(g, BX, 3200, RD - rise, RD + 900);
    // 경계 표지(글자 없는 초록 판)
    const q = BX - 92; fillP(g, rrectP(q - 62, RD - 250, 12, 250, 4), '#8F8ABD'); shade(g, rrectP(q - 136, RD - 290, 160, 92, 10), C.mintD, '#178C6B', 5, 7); fillP(g, polyP([[q - 88, RD - 252], [q - 52, RD - 252], [q - 52, RD - 266], [q - 24, RD - 244], [q - 52, RD - 222], [q - 52, RD - 236], [q - 88, RD - 236]]), C.cream);
  };
  const sky = (D, t) => D.layer(.25, () => { G.sky(D.g, 'day', { horizon: 640 }); G.skyClouds(D.g, 6, 6, { drift: t * 9, h: 260 }); });
  const far = (D) => D.layer(.6, () => { G.hills(D.g, 700, '#8CB2F4', '#79A0EA', 4); });
  const us = stop - a9, bx = (u) => { const k = seg(u, 0, us), e = k < .75 ? k * 1.18 : .885 + .115 * eo((k - .75) / .25); return 230 + 700 * e; };
  z = [[0, 1.2], [us, 1.32], [us + 2, 1.4]];
  clock(a9 + .3, '0초');
  add(a9, {
    bg: 'day', light: true, cam: { at: [[0, [760, 570]], [us, [1010, 585]], [us + 2, [1040, 585]]], zoom: z }, fov: fz(60, z),
    draw(D, u, t) {
      sky(D, t); far(D); const r = 12 * eo(seg(u, us - .05, us + .5));
      D.layer(1, () => { const g = D.g; street(g, t, r); X.bus(g, bx(u), RD + 4, 352, { roll: bx(u) / 22, lean: .05 * wob(u, us - .1, 12, 4) + .022 * seg(u, us - .5, us) * (1 - seg(u, us, us + .2)), brake: u > us - .55, sway: wob(u, us - .1, 12, 4) * 2 }); const p = seg(u, us, us + .9); if (p > 0 && p < 1) for (let i = 0; i < 9; i++) fillP(g, circleP(BX + (hash(i) - .5) * 60 * (1 + p), RD - 10 - 46 * p * hash(i + 5), 11 * (1 - p)), C.creamD); });
      D.label([BX - 148, RD - 290], 1, null, '서울 경계', { t0: .55, dx: -60, dy: -80 });
    },
  }, { type: 'ring', at: at([960, 800, 1.26], [960 - 470, G0 - 4]), d: 1 });
  ev(stop - .1, 'rumble', { d: 1.5 }); ev(stop, 'click');

  // ── 관측루페 인트로: 내레이션이 쉬는 2초(l9 끝 ~ l10 앞)
  const id = E('l9') + .12; ident(id, { no: '#0005', verse: '지구와 우주' });

  // ── 10) 도로의 턱이 10분 만에 7미터
  const a10 = id + .9, M7 = 7 * 32, t10 = wd('l10', '턱이') - a10, u7 = wd('l10', '칠') - a10 - .3, rise = (u) => (u < t10 ? 12 : 12 + (M7 - 12) * (.12 * eo(seg(u, t10, t10 + .5)) + .88 * eio(seg(u, t10 + .4, u7))));
  const a11 = wd('l11', '서울') - .45, d10 = a11 - a10; z = [[0, 1.32], [d10 + 1, 1.5]];
  const cam10 = [[0, [1130, 610]], [d10 + 1, [1230, 560]]];
  clock(wd('l10', '십'), '10분 뒤');
  add(a10, {
    bg: 'day', light: true, cam: { at: cam10, zoom: z }, fov: fz(60, z),
    draw(D, u, t) {
      sky(D, t); far(D); const r = rise(u);
      D.layer(1, () => {
        const g = D.g; street(g, t, r); X.bus(g, 930, RD + 4, 352, { roll: 42, brake: true });
        G.person(g, 1180, RD + 8, 78, u > t10 + .3 ? 'up' : 'stand', { top: C.lilacD, mood: u > t10 + .3 ? 'wow' : 'calm' }); G.person(g, 1134, RD + 10, 74, u > u7 - .6 ? 'point' : 'up', { top: C.sand, long: true, hair: '#7A5A8C', mood: 'worry' });
        for (let i = 0; i < 12; i++) { const p = (u * .9 + hash(i)) % 1; if (u > t10 && u < u7 + .3) fillP(g, circleP(BX - 6 - 26 * p * hash(i + 3), lerp(RD - r * hash(i + 8), RD, p), 6 * (1 - p * .6)), i % 2 ? C.sandD : C.rockD); }
      });
      const A = D.at([BX - 34, RD]), B = D.at([BX - 34, RD - r]); if (u > t10 + .2) D.screen((g) => { SC.tape(g, A, B, 1, { ticks: 7 }); });
      D.label([BX - 26, RD - M7 * .62], 1, null, '7 m', { t0: u7 - .1, dx: 74, dy: -20, dot: false });
    },
    lupe: { at: [[0, [1560, 640]], [t10 + .4, [1560, 600]], [u7, [1590, 372]], [d10 + 1, [1560, 330]]], size: 200, keys: { look: [[0, [-.6, .3]], [t10, [-.8, .9]]], wide: [[t10, 0], [t10 + .3, 1], [u7 + .5, .3]], hop: [t10] } },
  });
  ev(a10 + t10, 'click'); ev(a10 + t10, 'rumble', { d: 2 }); ev(a10 + u7, 'lock');

  // ── 11) 서울 땅이 통째로 떨어진다 (물러나기)
  const a12 = S('l12') - .25, d11 = a12 - a11, up11 = (u) => 14 + 150 * eio(seg(u, .3, d11 + .4));
  z = [[0, 1.9], [d11 + .5, 1.02]];
  add(a11, {
    bg: C.day, light: true, cam: { at: [[0, [640, 830]], [d11 + .5, [960, 745]]], zoom: z }, fov: fz(5.4e4, z),
    draw(D, u, t) {
      const g = D.g; D.layer(.25, () => { G.sky(g, 'day', { horizon: 660 }); G.skyClouds(g, 12, 6, { drift: t * 10, h: 240, y0: 60 }); });
      D.layer(1, () => { X.field(g, { y: G0 }); X.withHole(g, 960, G0, 1000, () => { X.slab(g, 960, G0 - up11(u), 1000); for (let i = 0; i < 16; i++) { const p = (u * .8 + hash(i)) % 1; fillP(g, circleP(960 + (hash(i + 2) - .5) * 900, G0 - up11(u) + 70 + p * 190, 7 * (1 - p * .5)), i % 2 ? C.sandD : C.rockD); } }); });
    },
  }, { type: 'out', at: at([640, 830, 1.9], [500, 872]), d: 1.1 });
  ev(wd('l11', '떠오르기') - .1, 'boom'); ev(a11 + .3, 'rumble', { d: 3 });

  // ── 12) 하루에 1킬로미터
  const a13 = S('l13') - .15, d12 = a13 - a12, y12 = (u) => 720 - 110 * eio(seg(u, .2, 2.2)) - u * 4;
  z = [[0, 1], [d12 + 1, 1.05]];
  add(a12, {
    bg: C.day, light: true, cam: { at: [[0, [1200, 620]], [d12 + 1, [1200, 600]]], zoom: z }, fov: fz(5.4e4, z),
    draw(D, u, t) {
      const g = D.g; D.layer(.25, () => { G.sky(g, 'day', { horizon: 660 }); G.skyClouds(g, 18, 4, { drift: t * 4, x0: -260, w: 1150, h: 150, y0: 60 }); });
      D.layer(1, () => { X.field(g, { y: G0 }); X.withHole(g, 960, G0, 1000, () => X.slab(g, 960, y12(u), 1000)); X.level(g, 1400, 1560, y12(u), C.cream, 4); });
      const A = D.at([1520, G0 - 4]), B = D.at([1520, y12(u)]); D.screen((h) => SC.tape(h, A, B, 1, { ticks: 10 }));
    },
    lupe: { at: [[0, [1690, 560]], [4, [1680, 545]]], size: 210, keys: { look: [[0, [-.8, .3]]], armL: [[.5, .35], [.8, 1.9]], smile: [[1.6, 0], [1.9, 1]] } },
  });
  big(wd('l12', '하루에') - .75, a13, '1', 'km', { x: 1590, y: 330, size: 170, tag: '하루에 오르는 높이', tagCol: C.night }); ev(wd('l12', '킬로미터'), 'pop');

  // ── 13) 엘리베이터보다 훨씬 느려서: 고요한 현관 앞, 유리 승강기만 쌩 올라간다 (링: 아파트 속으로)
  const a14 = S('l14') - .1, d13 = a14 - a13;
  z = [[0, 1.04], [d13 + 1, 1.12]];
  const px = track([[0, 330], [2.3, 640]]);
  add(a13, {
    bg: '#F8E4C6', light: true, cam: { at: [[0, [940, 540]], [d13 + 1, [900, 560]]], zoom: z }, fov: fz(6, z),
    draw(D, u, t) {
      const g = D.g; D.layer(1, () => {
        g.fillStyle = '#F8E4C6'; g.fillRect(-600, -600, 3200, 1500); g.fillStyle = '#EBCFA8'; g.fillRect(-600, 700, 3200, 180); g.fillStyle = '#D79E6C'; g.fillRect(-600, 870, 3200, 900); g.fillStyle = '#C28756'; g.fillRect(-600, 870, 3200, 12); for (let i = 0; i < 12; i++) fillP(g, polyP([[-300 + i * 220, 882], [-296 + i * 220, 882], [-380 + i * 240, 1300], [-388 + i * 240, 1300]]), '#C28756');
        // 유리 승강기 통로
        const sx = 960, sw = 360, sy = 90, sh = 780; g.save(); g.beginPath(); g.rect(sx, sy, sw, sh); g.clip(); g.fillStyle = '#5E6BB4'; g.fillRect(sx, sy, sw, sh); for (let i = 0; i < 5; i++) { g.fillStyle = '#4C58A0'; g.fillRect(sx, sy + i * 190 + 60, sw, 18); } for (const c of [60, 290]) fillP(g, rrectP(sx + c, sy, 8, sh, 0), '#8A90CC');
        for (const [s0, tp, cd] of [[.5, C.coral, 0], [2.7, C.mint, 1]]) { const k = (u - s0) / 1.5; if (k < -.2 || k > 1.2) continue; const cy = 1400 - 1750 * k; shade(g, rrectP(sx + 26, cy - 400, sw - 52, 400, 12), C.cream, C.creamD, 10, 0); fillP(g, rrectP(sx + 48, cy - 372, sw - 96, 340, 8), '#A9C6F5'); G.person(g, sx + 130, cy - 32, 270, 'stand', { top: tp, mood: 'smile' }); if (!cd) G.person(g, sx + 230, cy - 32, 200, 'stand', { body: 'child', top: C.lilac, mood: 'wow' }); }
        g.restore();
        for (const [a, b, c, d] of [[sx - 26, sy - 30, sw + 52, 30], [sx - 26, sy, 26, sh], [sx + sw, sy, 26, sh], [sx + sw / 2 - 5, sy, 10, sh]]) fillP(g, rrectP(a, b, c, d, 3), '#8F8ABD');
        const arr = Math.sin(u * 7) > -.2; fillP(g, rrectP(sx + sw / 2 - 46, 14, 92, 40, 12), C.night); fillP(g, polyP([[sx + sw / 2 - 14, 44], [sx + sw / 2, 22], [sx + sw / 2 + 14, 44]]), arr ? C.coral : C.n3);
        // 창밖 구름은 그대로, 탁자 위 물컵은 잔잔하다
        G.windowFrame(g, 120, 230, 330, 300, (h) => { h.fillStyle = C.day; h.fillRect(100, 200, 400, 400); h.fillStyle = C.day2; h.fillRect(100, 430, 400, 200); X.puff(h, 260 + u * 5, 340, 170); X.puff(h, 420 + u * 5, 470, 130); }, { col: C.cream });
        shade(g, rrectP(1440, 640, 250, 22, 6), C.lilac, C.lilacD, 0, 8); for (const a of [1462, 1652]) fillP(g, rrectP(a, 660, 16, 212, 3), C.lilacD); X.cup(g, 1520, 640, 84, { level: .62 }); G.tree(g, 1620, 640, 110, { trunk: C.coralD });
        const w = u < 2.3; G.person(g, px(u), 900, 400, w ? 'walk' : 'stand', { top: C.lilacD, low: C.n2, phase: u * 1.5, mood: u > 3.1 ? 'smile' : 'calm', lookUp: u > 2.5 && u < 3.1, arms: w ? null : [.15, 1.0] }); if (!w) { const hx = px(u) + 22 * 2.22 + Math.sin(1) * 56 * 2.22, hy = 900 - (142 - 12) * 2.22 + Math.cos(1) * 56 * 2.22; shade(g, rrectP(hx - 17, hy - 46, 36, 52, 6), C.cream, C.creamD, 6, 0); fillP(g, rrectP(hx - 20, hy - 54, 42, 11, 4), C.coral); }
      });
    },
  }, { type: 'ring', at: at([1200, 604, 1.04], [960 - 330, 560]), d: 1 });
  ev(a13 + .9, 'whoosh', { d: .8 }); ev(a13 + 3, 'whoosh', { d: .8 }); ev(wd('l13', '거의'), 'click');

  // ── 14) 한 시간이면 42미터, 아파트 14층 (16px = 1m)
  const a15 = S('l15') - .15, d14 = a15 - a14, t42 = wd('l14', '사십이') - a14, tF = wd('l14', '아파트') - a14, tF2 = wd('l14', '층') - a14;
  const GY = 930, h14 = (u) => 16 * lerp(27, 42, eo(seg(u, .1, t42 + .2)));
  z = [[0, 1.5], [2.4, 1.12], [d14 + 1, .98]];
  clock(wd('l14', '한'), '1시간 뒤');
  add(a14, {
    bg: 'day', light: true, cam: { at: [[0, [820, 760]], [2.4, [930, 560]], [d14 + 1, [960, 500]]], zoom: z }, fov: fz(120, z),
    draw(D, u, t) {
      sky(D, t); D.layer(.5, () => G.hills(D.g, 760, '#8CB2F4', '#79A0EA', 9));
      const g = D.g, h = h14(u), lit = u < tF ? 0 : 14 * seg(u, tF, tF2) + .01;
      D.layer(1, () => {
        X.cityRow(g, 1010, 2500, GY - h, { seed: 14, h0: 130, h1: 260, k: .8 }); for (let i = 0; i < 6; i++) G.tree(g, 1030 + i * 210, GY - h, 60 + hash(i) * 20);
        g.fillStyle = C.sandD; g.fillRect(-900, GY, 1915, 700); g.fillStyle = C.sand; g.fillRect(-900, GY, 1915, 60); X.cliff(g, 980, 2700, GY - h, GY + 700, { k: .85 }); X.road(g, -900, 980, GY);
        X.apt(g, 470, GY, 330, 14, 48, { lit }); for (let i = 0; i < 4; i++) G.tree(g, 120 + i * 92, GY, 92 + hash(i) * 30);
        X.bus(g, 230, GY + 3, 176, {}); for (let i = 0; i < 4; i++) G.person(g, 850 + i * 30, GY + 5, 32, i % 2 ? 'up' : 'point', { top: [C.coral, C.lilacD, C.mint, C.sand][i] });
        if (u > tF) X.level(g, 800, 800 + 180 * eo(seg(u, tF2 - .2, tF2 + .4)), GY - 42 * 16, C.sun, 5);
      });
    },
  });
  big(wd('l14', '한') - .1, a15, '42', 'm', { x: 1470, y: 640, size: 210, tag: '1시간 뒤 높이', tagCol: C.night }); ev(wd('l14', '사십이'), 'hit', { kind: 'timp' }); for (let i = 0; i < 5; i++) ev(a14 + lerp(tF, tF2, i / 4), 'tick');

  // ── 15) 떠오르는 땅만 상상, 하늘은 실제 과학 (하늘 띠를 따라 위로)
  const a16 = S('l16') - .3, d15 = a16 - a15, u15 = wd('l15', '하늘에서') - a15, R15 = { y0: 1010, ppk: 100 };
  z = [[0, 1.22], [u15 - .6, 1.16], [u15 + 1.4, .86], [d15 + 1, .8]];
  add(a15, {
    bg: C.day, light: true, cam: { at: [[0, [960, 800]], [u15 - .6, [960, 770]], [u15 + 1.4, [960, 60]], [d15 + 1, [960, -60]]], zoom: z }, fov: fz(5.4e4, z),
    draw(D, u, t) {
      const g = D.g; D.layer(1, () => {
        X.skyBands(g, R15); X.field(g, { y: 1010 });
        X.withHole(g, 900, 1010, 900, () => X.slab(g, 900, 905 - u * 5, 900));
        // 위로 갈수록 겪게 될 일: 구름 → 얼음 → 여객기 → 별
        for (const [x, y, w] of [[420, 560, 250], [1500, 600, 300], [1010, 470, 230]]) X.puff(g, x + u * 14, y, w);
        for (const [x, y, s] of [[1420, 300, 70], [620, 250, 54], [1120, 200, 44]]) for (let i = 0; i < 6; i++) X.crystal(g, x, y, s, (i / 6) * TAU + u * .12, .13);
        X.plane(g, 300 + u * 120, -20, 330); for (let i = 0; i < 26; i++) sparkle(g, -300 + hash(i) * 2500, -170 - hash(i + 7) * 560, 7 + 6 * hash(i + 3), C.cream);
      });
      D.label([900 - 250, 880 - u * 5], 1, null, '상상', { t0: .35, t1: u15 - .25, dx: -80, dy: -190 });
      D.label([1420, 300], 1, null, '실제 과학', { t0: u15 + .35, dx: 90, dy: -90 });
    },
  }, { type: 'out', at: at([960, 800, 1.22], [900 - 400, 880]), d: 1.1 });
  ev(a15 + .4, 'tick'); ev(a15 + u15 + .4, 'tick');

  // ── 16) 루페가 렌즈를 당겨 하늘을 올려다본다 (하늘이 렌즈 속으로 줄어든다)
  const zs = wd('l16', '렌즈를') - a16, sg = Math.min(wd('l16', '하늘을') - a16, zs + .65), l16 = [600, 560], k16 = { look: [[0, [.2, 0]], [zs, [.3, -.2]], [zs + .7, [.8, -.8]]], zoom: [[zs, 0], [zs + .4, 1]], wide: [[sg + .8, 0], [sg + 1.1, .8]], armR: [[zs, .35], [zs + .4, 2.5]] };
  z = [[0, 1], [6, 1.12]];
  add(a16, {
    bg: 'day', light: true, cam: { at: [[0, [960, 560]], [6, [1010, 470]]], zoom: z }, fov: fz(400, z),
    draw(D, u, t) {
      D.layer(.2, () => { G.sky(D.g, 'day', { horizon: 760 }); G.skyClouds(D.g, 21, 6, { drift: t * 10, h: 300 }); }); D.layer(.6, () => G.seoul(D.g, { y: 900, tower: 1250, spire: 1680 }));
      const P = [1440, 210]; const B = D.at(P, .2); if (D.lupeLens()) D.sight(D.lupeLens(), B, sg, { dur: .7, col: C.cream });
      D.ring(P, .2, 78, { t0: sg + .75 });
    },
    lupe: { at: [[0, l16], [6, [590, 550]]], size: 440, keys: k16 },
  }, { type: 'out', at: lensAt(l16, 440, k16, 0, a16), d: 1.1 });
  ev(a16 + zs, 'servo'); ev(a16 + sg, 'sight', { n: 12, dur: .7 }); ev(a16 + sg + .78, 'lock');

}
