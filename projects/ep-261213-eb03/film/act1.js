// 1막 「중력 2배의 출근길」(l1~l12, T+0초). 훅: 지하철역 계단 → 휴대폰 → 서울 아침 → 우리 집 → 인트로 → 140kg → 난간 → 엘리베이터 → 지구(가정) → 루페 → 시계.
import { C, clamp, lerp, rng, circleP, ellipseP, rrectP, polyP, fillP, shade, line } from '../kit/flat.js';
import * as B from '../kit/bodies.js';
import * as G from '../kit/ground.js';
import * as SC from '../kit/scale.js';

// ── 지하철역 계단(옆에서 본 단면). zoom 1 에서 사람 키 420px = 1.7 m → 화면 폭 7.77 m. 단 높이 42px(17cm), 너비 72px(29cm)
const ST = { x0: 260, y0: 1000, run: 72, rise: 42, n: 16 };
const TOPX = ST.x0 + ST.n * ST.run, TOPY = ST.y0 - ST.n * ST.rise;
const PH = 420, STATION_FOV = 1920 / PH * 1.7;
function stairY(x) { const q = (x - ST.x0) / ST.run; if (q < 0) return ST.y0; const i = Math.floor(q); if (i >= ST.n) return TOPY; return ST.y0 - ST.rise * (i + Math.min(1, (q - i) / .2)); }
const railY = (x) => (x < ST.x0 ? ST.y0 : x > TOPX ? TOPY : ST.y0 - (x - ST.x0) * ST.rise / ST.run) - 230;
const STAIR_P = (() => { const pts = [[-1800, ST.y0], [ST.x0, ST.y0]]; for (let i = 0; i < ST.n; i++) { const x = ST.x0 + i * ST.run, y = ST.y0 - (i + 1) * ST.rise; pts.push([x, y], [x + ST.run, y]); } pts.push([TOPX + 3200, TOPY], [TOPX + 3200, ST.y0 + 1600], [-1800, ST.y0 + 1600]); return polyP(pts); })();
const SKY_R = rng(31), EXIT_BLD = [...Array(7)].map((_, i) => [TOPX + 20 + i * 105 + SKY_R() * 30, 60 + SKY_R() * 90, 70 + SKY_R() * 30]);
function station(g) {
  fillP(g, rrectP(-1800, -900, 5600, 2600, 0), C.n2);
  for (let y = 40; y < 1500; y += 96) fillP(g, rrectP(-1800, y, 5600, 4, 0), C.n3);
  for (let r = 0, y = 40; y < 1500; y += 96, r++) for (let x = -1800 + (r % 2) * 80; x < 3800; x += 160) fillP(g, rrectP(x, y, 4, 96, 0), C.n3);
  fillP(g, rrectP(-1800, 150, 5600, 26, 0), C.mint);   // 노선 색 띠
  fillP(g, rrectP(-1800, -900, 5600, 940, 0), C.deep);   // 천장
  for (let x = -1700; x < 3800; x += 420) fillP(g, rrectP(x, 8, 220, 16, 8), C.cream);
  // 위쪽 출구: 바깥 아침 빛
  g.save(); g.beginPath(); g.rect(TOPX - 20, 40, 900, TOPY - 40); g.clip();
  fillP(g, rrectP(TOPX - 20, 40, 900, TOPY, 0), C.day2); fillP(g, rrectP(TOPX - 20, 200, 900, TOPY, 0), C.day3);
  for (const [x, h, w] of EXIT_BLD) shade(g, rrectP(x, TOPY - h - 40, w, h + 60, 3), C.cream, C.creamD, 8, 0);
  g.restore();
  fillP(g, rrectP(TOPX - 40, 30, 22, TOPY - 30, 0), C.n3);
  // 계단 덩어리 + 디딤판 앞날
  fillP(g, STAIR_P, C.rockD);
  fillP(g, rrectP(-1800, ST.y0, ST.x0 + 1800, 12, 0), C.rock);
  for (let i = 0; i < ST.n; i++) { const x = ST.x0 + i * ST.run, y = ST.y0 - (i + 1) * ST.rise; fillP(g, rrectP(x, y, ST.run + 1, 12, 0), C.rock); fillP(g, rrectP(x, y, 10, 12, 0), C.creamD); }
  fillP(g, rrectP(TOPX, TOPY, 3200, 12, 0), C.rock);
  // 난간(벽 쪽)
  for (let i = 0; i <= ST.n; i += 4) { const x = ST.x0 + i * ST.run + 30; line(g, [[x, railY(x)], [x, stairY(x)]], C.mintD, 8); }
  const rp = [-1800, ST.x0, TOPX, TOPX + 3200].map((x) => [x, railY(x)]);
  line(g, rp, C.mintD, 18); line(g, rp.map(([x, y]) => [x, y - 4]), C.mint, 10);
}
// 출근길 직장인 여섯(같은 세계 좌표, 숏 1·2 가 같이 쓴다). 무릎이 꺾이는 시각 tb 뒤로는 'sit' 으로 털썩
const CREW = [
  { x: 330, v: 34, top: C.coral, hair: C.hair },
  { x: 505, v: 40, top: C.blue, long: true, hair: '#5A3A6E' },
  { x: 690, v: 31, top: C.mint, low: '#2E3470' },
  { x: 870, v: 38, top: C.lilac, long: true },
  { x: 1050, v: 35, top: C.sand, low: '#2E3470' },
  { x: 1220, v: 42, top: '#5E6BD0' },
];
function crew(g, t, T0, tb, o = {}) {
  CREW.forEach((c, i) => {
    const ti = tb + i * .07, tt = Math.min(t, ti), x = c.x + c.v * (tt - T0), down = t > ti;
    const y = stairY(x) + (down ? -70 + 70 * clamp(K_spr(t, ti, 15, 6), 0, 1.2) : 0);
    G.person(g, x, down ? y + 70 : y, PH, down ? 'sit' : 'walk', { top: c.top, low: c.low, hair: c.hair, long: c.long, phase: (tt - T0) * 1.25 + i * .31, mood: down && t > ti + .25 ? (i % 3 === 1 ? 'wow' : 'worry') : 'calm' });
  });
}
let K_spr = () => 1;
const footOf = (i, t, T0) => { const c = CREW[i], x = c.x + c.v * (t - T0); return [x + 30, stairY(x) - 110]; };

// ── 손과 휴대폰(큰 그림). k: 아래로 끌려 내려간 정도 0..1
const WR = [1120, 650];
function phoneHand(g, k) {
  line(g, [[1600, 1250], [WR[0] + 40, WR[1] + 40 + 50 * k]], C.blueD, 170); line(g, [[1575, 1250], [WR[0] + 22, WR[1] + 28 + 50 * k]], C.blue, 140);
  g.save(); g.translate(WR[0], WR[1] + 60 * k); g.rotate(-.35 * k); g.translate(-WR[0], -WR[1]);
  fillP(g, rrectP(WR[0] - 60, WR[1] - 30, 150, 80, 30), C.cream);   // 소매 끝
  shade(g, ellipseP(1015, 560, 150, 118, -.3), C.skin, C.skinD, 10, 10);   // 손바닥(폰 뒤)
  shade(g, rrectP(860, 200, 250, 470, 36), C.n3, '#262C6A', 10, 10);   // 휴대폰
  fillP(g, rrectP(880, 226, 210, 410, 24), C.blue);
  fillP(g, rrectP(950, 236, 70, 14, 7), C.n3);
  fillP(g, rrectP(900, 280, 132, 38, 19), C.cream); fillP(g, rrectP(950, 338, 120, 38, 19), C.mint); fillP(g, rrectP(900, 396, 150, 38, 19), C.cream); fillP(g, rrectP(900, 454, 96, 38, 19), C.cream); fillP(g, rrectP(980, 512, 90, 38, 19), C.mint);
  for (const [y, w] of [[330, 96], [396, 104], [462, 100], [528, 88]]) shade(g, rrectP(830, y, w, 52, 26), C.skin, C.skinD, 4, 6);   // 손가락(왼쪽 모서리를 감싼다)
  shade(g, rrectP(1078, 410, 64, 150, 32), C.skin, C.skinD, 4, 6);   // 엄지
  g.restore();
}
const phonePt = (p, k) => { const a = -.35 * k, dx = p[0] - WR[0], dy = p[1] - WR[1]; return [WR[0] + dx * Math.cos(a) - dy * Math.sin(a), WR[1] + 60 * k + dx * Math.sin(a) + dy * Math.cos(a)]; };

// ── 아파트 한 동(낮): 단색 면 + 오른쪽 그림자, 창 격자
function apt(g, x, y, w, h, col = C.mist, colD = '#8088C8') {
  shade(g, rrectP(x, y - h, w, h, 4), col, colD, 14, 0);
  for (let wy = y - h + 22; wy < y - 20; wy += 28) for (let wx = x + 12; wx < x + w - 16; wx += 24) fillP(g, rrectP(wx, wy, 12, 15, 2), C.cream);
  fillP(g, rrectP(x + w * .3, y - h - 18, w * .4, 18, 3), colD);
}
// ── 엘리베이터(역 안). 문 두 장 + 층 표시판
function elevator(g, u, t, tAlarm) {
  fillP(g, rrectP(-1200, 690, 4400, 900, 0), C.n3);
  for (let x = -1200; x < 3200; x += 120) fillP(g, rrectP(x, 690, 4, 900, 0), C.n2);
  shade(g, rrectP(810, 236, 300, 460, 10), C.rock, C.rockD, 8, 8);
  const jit = t > tAlarm ? 3 * Math.sin(t * 50) * Math.exp(-(t - tAlarm) * 1.2) : 0, gap = t > tAlarm ? 6 : 2;
  shade(g, rrectP(848 + jit, 272, 110 - gap, 418, 4), C.cream, C.creamD, 6, 0);
  shade(g, rrectP(962 + gap - jit, 272, 110 - gap, 418, 4), C.cream, C.creamD, 6, 0);
  fillP(g, rrectP(870, 186, 180, 44, 12), C.deep);
  const on = t > tAlarm && Math.floor((t - tAlarm) / .28) % 2 === 0;
  for (let i = 0; i < 5; i++) fillP(g, rrectP(884 + i * 32, 198, 22, 20, 5), on ? C.coral : (t > tAlarm ? C.coralD : C.n3));
  shade(g, rrectP(1136, 430, 46, 96, 10), C.rock, C.rockD, 4, 4); fillP(g, circleP(1159, 458, 11), t > tAlarm ? C.coral : C.cream); fillP(g, circleP(1159, 498, 11), C.cream);
}

export function build(add, K, F) {
  const { S, E, wd, ev, ident, clock, big, seg, eo, eio, spr, wob } = K;
  K_spr = spr;
  F.setStops([3, 300, 3e4, 1.4e7, 4e8]);

  // 1) 지하철역 계단: 맨 앞 사람 구두에서 물러나며 계단 전체가 드러난다
  const a1 = S('l1') - .4, tb = wd('l2', '꺾입니다'), a2 = S('l2') - .2;
  // 카메라 열쇠: 처음 1초는 걸어가는 구두를 따라가고, 그 뒤 로그 줌으로 계단 전체까지 물러난다
  const Z1 = [[0, 3.8], [.5, 3.6], [1.0, 3.0], [3.6, 1]], A1 = [[0, footOf(0, a1, a1)], [.5, footOf(0, a1 + .5, a1)], [1.0, footOf(0, a1 + 1, a1)], [3.6, [960, 500]]];
  add(a1, {
    bg: C.n2, cam: { at: A1, zoom: Z1 }, fov: Z1.map(([u, z]) => [u, STATION_FOV / z]),
    draw(D, u, t) { D.layer(1, () => { station(D.g); crew(D.g, t, a1, tb); }); D.label([1124, 494], 0, 'SEOUL', '월요일 아침 8시', { t0: .8, dx: 130, dy: 190, light: true }); },
  });

  // 2) 같은 계단, 더 가까이·낮게: 무릎이 일제히 꺾인다(털썩 + 세로 흔들림)
  const z2 = (u) => 1.55 * Math.pow(1.6 / 1.55, clamp(u / 4.2));
  add(a2, {
    bg: C.n2, cam: (u) => ({ at: [lerp(800, 830, clamp(u / 4.2)), 570 + 7 * wob(u + a2, tb, 30, 5)], zoom: z2(u) }), fov: STATION_FOV / 1.57,
    draw(D, u, t) { D.layer(1, () => { station(D.g); crew(D.g, t, a1, tb); }); },
  });
  ev(tb, 'rumble', { d: 1.2 }); ev(tb + .05, 'hit', { kind: 'timp' });

  // 3) 손과 휴대폰: 벽돌처럼 아래로 끌려간다
  const a3 = S('l3') - .4, tp = wd('l3', '벽돌처럼');
  add(a3, {
    bg: C.n2, cam: { at: [[0, [960, 500]], [tp - a3, [960, 505]], [tp - a3 + 1.2, [940, 600]]], zoom: [[0, 1], [4, 1.04]] }, fov: [[0, .62], [4, .6]],
    draw(D, u, t) {
      const k = clamp(spr(t, tp, 9, 4.5), 0, 1.15);
      D.layer(.4, (L) => { const g = D.g; fillP(g, rrectP(-400, -400, 2800, 2000, 0), C.n2); for (let y = -380; y < 1500; y += 240) fillP(g, rrectP(-400, y, 2800, 8, 0), C.n3); for (let x = -400; x < 2400; x += 380) fillP(g, rrectP(x, -400, 8, 2000, 0), C.n3); fillP(g, rrectP(-400, 120, 2800, 60, 0), C.mint); });
      D.layer(1, () => phoneHand(D.g, k));
      if (t > tp && t < tp + .35) D.layer(1, () => { for (const x of [900, 980, 1060]) line(D.g, [[x - 40, 250 + 60 * k], [x - 40, 300 + 60 * k]], C.cream, 8); });
      D.label(phonePt([860, 300], k), 1, 'PHONE', '느낌 2배', { t0: 1.0, dx: -150, dy: -60 });
    },
  });
  ev(tp, 'hit', { kind: 'glock' });

  // 4) 구름 넘김 → 서울 아침: '두 배'에 하늘의 구름이 털썩 내려앉는다
  const a4 = S('l4') - .2, tg = wd('l4', '두');
  add(a4, {
    bg: 'day', light: true, cam: { at: [[0, [960, 610]], [4, [960, 540]]], zoom: [[0, 1], [4, 1.04]] }, fov: [[0, 3e4], [4, 3e4 / 1.04]],
    draw(D, u, t) {
      const dip = 46 * spr(t, tg, 12, 5);
      D.layer(.2, () => G.sky(D.g, 'day', { horizon: 760 }));
      D.layer(.35, () => G.skyClouds(D.g, 4, 7, { drift: t * 14, y0: 60 + dip, h: 300 }));
      D.layer(.7, () => { D.g.translate(0, dip * .18); G.seoul(D.g, { y: 780 }); });
    },
  }, { type: 'cloud', d: 1.1 });
  big(wd('l4', '지구'), E('l4') + .9, '2', '배', { x: 960, y: 340, tag: '지구 중력' });
  ev(tg, 'boom');

  // 5) 우리 집: 앞쪽 아파트 단지로 밀고, 한 동에 다음 목적지 링이 잠긴다(질문은 목소리로)
  const a5 = S('l5') - .1, tr5 = wd('l5', '집은');
  add(a5, {
    bg: 'day', light: true, cam: { at: [[0, [830, 560]], [6, [770, 540]]], zoom: [[0, 1.3], [6, 1.36]] }, fov: [[0, 170], [6, 163]],
    draw(D, u, t) {
      D.layer(.2, () => G.sky(D.g, 'day', { horizon: 700 }));
      D.layer(.3, () => G.skyClouds(D.g, 4, 6, { drift: t * 14, y0: 100, h: 240 }));
      D.layer(.5, () => G.seoul(D.g, { y: 760, bridge: false }));
      D.layer(1, () => { const g = D.g; fillP(g, rrectP(-600, 800, 3000, 600, 0), C.mintD); fillP(g, rrectP(-600, 800, 3000, 14, 0), C.mint); apt(g, 430, 800, 150, 360); apt(g, 640, 800, 150, 420, C.coral, C.coralD); apt(g, 850, 800, 150, 380); apt(g, 1060, 800, 150, 330); for (const x of [380, 610, 820, 1030, 1240]) G.tree(g, x, 812, 90); });
      if (t > tr5 - .1) D.ring(D.at([715, 500]), 0, 88, { t0: tr5 - a5 });
    },
  });
  ev(tr5 + .05, 'lock');
  ev(E('l5'), 'silence', { d: 1.0 });
  // 관측루페 인트로(훅 바로 뒤, l5 의 쉼 안)
  const ti = E('l5') + .05; ident(ti, { no: '#0003', verse: '지구와 우주' });

  // 6) 계단 위 한 사람 옆모습 + 무게 막대: 70kg → 140kg(등에 짐이 얹힌다)
  const a6 = E('l5') + .9, t70 = wd('l6', '칠십'), t140 = wd('l6', '백사십');
  add(a6, {
    bg: C.n2, cam: { at: [[0, [760, 520]], [5, [1040, 520]]], zoom: [[0, 1.08], [5, 1]] }, fov: [[0, STATION_FOV / 1.3 / 1.08], [5, STATION_FOV / 1.3]],
    draw(D, u, t) {
      D.layer(1, () => {
        const g = D.g; g.save(); g.translate(-280, -300); g.scale(1.3, 1.3); station(g);
        const x = 640 + 12 * u, y = stairY(x), ks = clamp(spr(t, t140, 11, 5), 0, 1.1);
        if (t > t140) { g.save(); g.translate(0, -260 * (1 - ks)); shade(g, rrectP(x - 118, y - 330, 104, 170, 30), C.sand, C.sandD, -8, 8); line(g, [[x - 66, y - 330], [x - 8, y - 300]], C.sandD, 10); g.restore(); }
        G.person(g, x, y, PH, 'walk', { top: C.blue, hair: '#5A3A6E', long: true, phase: u * .6, mood: t > t140 + .3 ? 'worry' : 'calm' });
        g.restore();
        if (t > t70 - .3) fillP(g, rrectP(1046, 334, 700 * eo(seg(t, t70 - .3, t70)), 284, 22), C.night);   // 판: 계단 면 위에서도 글자가 읽힌다
        const b1 = SC.bars(g, 1080, 400, 300, [{ name: '평소 70kg', v: 70, col: C.mist }], seg(t, t70 - .2, t70 + 1.2));
        const b2 = SC.bars(g, 1080, 530, 600, [{ name: '느끼는 무게 140kg', v: 140, col: C.sun }], seg(t, t140 - .4, t140 + 1.0));
        if (t > t70 - .2) K.note('bar', '평소 70kg', screenBox(D, b1[0]));
        if (t > t140 - .4) K.note('bar', '느끼는 무게 140kg', screenBox(D, b2[0]));
      });
    },
  });
  ev(t70, 'tick'); ev(t140, 'tick');

  // 7) 난간을 잡은 팔(가까이): 부들부들
  const a7 = S('l7') - .3, tw = wd('l7', '부들부들');
  add(a7, {
    bg: C.n2, cam: { at: [[0, [960, 540]], [4.2, [990, 530]]], zoom: [[0, 1], [4.2, 1.015]] }, fov: [[0, 1.4], [4.2, 1.38]],
    draw(D, u, t) {
      D.layer(.45, () => { const g = D.g; g.save(); g.translate(500, 130); g.scale(.55, .55); station(g); CREW.slice(1, 5).forEach((c, i) => { const x = c.x + 250 + i * 40, y = stairY(x); G.person(g, x, y, PH, 'sit', { top: c.top, low: c.low, long: c.long, hair: c.hair, mood: 'worry' }); }); g.restore(); });
      D.layer(1, () => {
        const g = D.g, ry = (x) => 860 - (x + 200) * .3;
        const rp = [[-300, ry(-300)], [2300, ry(2300)]];
        line(g, rp, C.mintD, 64); line(g, rp.map(([x, y]) => [x, y - 9]), C.mint, 44);
        line(g, [[420, ry(420) + 30], [420, 1200]], C.mintD, 26);
        const amp = 2 + 9 * seg(t, tw - .6, tw + .2), jx = amp * Math.sin(t * 47), jy = amp * .6 * Math.sin(t * 39 + 1.3);
        g.save(); g.translate(jx, jy);
        line(g, [[1500, 1250], [1120, 560]], C.blueD, 150); line(g, [[1478, 1250], [1105, 556]], C.blue, 122);
        fillP(g, rrectP(1040, 500, 150, 90, 34), C.cream);
        shade(g, ellipseP(1000, ry(1000) - 6, 92, 70, -.3), C.skin, C.skinD, 6, 8);
        for (let i = 0; i < 4; i++) { const x = 930 + i * 42; g.save(); g.translate(x, ry(x)); g.rotate(-.29); shade(g, rrectP(-19, -44, 38, 96, 19), C.skin, C.skinD, 4, 6); g.restore(); }
        g.restore();
      });
    },
  });
  ev(a7 + .4, 'heartbeat'); ev(a7 + 1.4, 'heartbeat'); ev(tw, 'heartbeat');

  // 8) 역 엘리베이터: 무게 초과, 표시판이 깜박이고 멈춰 선다
  const a8 = S('l8') - .3, tal = wd('l8', '경보를');
  add(a8, {
    bg: C.n2, cam: { at: [[0, [930, 470]], [5.6, [990, 462]]], zoom: [[0, 1.6], [5.6, 1.64]] }, fov: [[0, 9.9 / 1.6], [5.6, 9.9 / 1.64]],
    draw(D, u, t) {
      D.layer(1, () => {
        const g = D.g; fillP(g, rrectP(-1200, -800, 4400, 1490, 0), C.n2); for (let y = 80; y < 690; y += 96) fillP(g, rrectP(-1200, y, 4400, 4, 0), C.n3); fillP(g, rrectP(-1200, 120, 4400, 22, 0), C.mint);
        elevator(g, u, t, tal);
        G.person(g, 700, 700, 330, 'stand', { top: C.coral, mood: t > tal ? 'worry' : 'calm' });
        G.person(g, 590, 700, 330, t > tal + .5 ? 'point' : 'stand', { top: C.mint, low: '#2E3470', long: true, hair: '#5A3A6E', mood: t > tal ? 'wow' : 'calm' });
        G.person(g, 1250, 700, 330, 'hold', { top: C.sand, flip: true, mood: t > tal ? 'worry' : 'calm' });
      });
      D.label([1050, 208], 1, 'OVERLOAD', '무게 초과', { t0: wd('l8', '무게') - a8 - .2, dx: 150, dy: -20 });
    },
  });
  ev(tal, 'bell');

  // 9) 물러나기 → 지구: 이 모든 것은 가정. 루페가 왼쪽 위에서 튀어 들어온다
  const a9 = S('l9') - .3, ER = 270, EO = { lon: 127, lat: 32 };
  const seoul9 = B.earthAt(960, 540, ER, EO, 126.98, 37.57);
  add(a9, {
    bg: 'night', cam: { at: [[0, [960, 540]], [5, [965, 548]]], zoom: [[0, 1], [5, 1.03]] }, fov: [[0, 1920 / ER * 6.371e6], [5, 1920 / ER * 6.371e6 / 1.03]],
    draw(D, u, t) {
      D.stars(5, 170);
      D.layer(1, () => { const g = D.g; fillP(g, circleP(960, 540, ER + 26), C.n2); fillP(g, circleP(960, 540, ER + 12), C.n3); B.earth(g, 960, 540, ER, { ...EO, sun: [-1, -.35], phase: .45, clouds: 5, cloudT: t, lights: .5, mark: [{ lon: 126.98, lat: 37.57, r: 6 }] }); });
      D.label([1215, 430], 1, 'ASSUMPTION', '가정: 중력 2배', { t0: .9, dx: 90, dy: -110 });
    },
    lupe: { at: [[0, [-160, 150]], [.9, [330, 290]]], size: 220, keys: { look: [[0, [.5, .3]], [1.6, [.9, .4]]], hop: [1.0], wide: [[1.2, 0], [1.5, .6], [3, .2]] } },
  }, { type: 'out', at: [seoul9[0], seoul9[1]], d: 1.2 });
  ev(a9 + 1.0, 'pop');

  // 10) 더 가까운 지구: 루페가 한국을 보고, 시선 점선 → 링이 잠긴다. 링으로 천천히 민다
  const a10 = S('l10') - .2, R10 = 460, X10 = 760, Y10 = 720, O10 = { lon: 127, lat: 22 };
  const s10 = B.earthAt(X10, Y10, R10, O10, 126.98, 37.57), CAM10 = [880, 570], Z10 = 1.08;
  const ring10 = [(s10[0] - CAM10[0]) * Z10 + 960, (s10[1] - CAM10[1]) * Z10 + 540];
  add(a10, {
    bg: 'night', cam: { at: [[0, [960, 560]], [4.4, CAM10]], zoom: [[0, 1], [4.4, Z10]] }, fov: [[0, 1920 / R10 * 6.371e6], [4.4, 1920 / R10 * 6.371e6 / Z10]],
    draw(D, u, t) {
      D.stars(8, 160);
      D.layer(1, () => { const g = D.g; fillP(g, circleP(X10, Y10, R10 + 34), C.n2); fillP(g, circleP(X10, Y10, R10 + 16), C.n3); B.earth(g, X10, Y10, R10, { ...O10, sun: [-1, -.4], phase: .4, clouds: 6, cloudT: a10 - 2, lights: .5 }); });   // 구름은 멈춰 둔다(한국 위 링을 가리지 않게)
      const rp = D.at([s10[0], s10[1]]);
      D.sight(D.lupeLens(), rp, .7, { dur: .7 });
      D.ring(rp, 0, 40, { t0: 1.5 });
    },
    lupe: { at: [[0, [1490, 380]], [4.4, [1470, 390]]], size: 240, keys: { look: [[0, [.3, -.3]], [.45, [-.9, .55]]], zoom: [[2.2, 0], [2.6, 1]], smile: [[3.4, 0], [3.8, .4]] } },
  });
  ev(a10 + .7, 'sight', { n: 12, dur: .7 }); ev(a10 + 1.5, 'lock'); ev(a10 + 2.2, 'servo');

  // 11) 링으로 뛰어들어 서울 아침 거리: 루페가 크게, 렌즈를 내밀어 이 아침을 지켜본다
  const a11 = S('l11') - .2;
  add(a11, {
    bg: 'day', light: true, cam: { at: [[0, [960, 540]], [5.4, [985, 530]]], zoom: [[0, 1], [5.4, 1.025]] }, fov: [[0, 12.6], [5.4, 12.3]],
    draw(D, u, t) {
      D.layer(.2, () => G.sky(D.g, 'day', { horizon: 700 }));
      D.layer(.3, () => G.skyClouds(D.g, 9, 6, { drift: t * 10, y0: 70, h: 200 }));
      D.layer(.5, () => G.seoul(D.g, { y: 720, bridge: false }));
      D.layer(1, () => {
        const g = D.g;
        fillP(g, rrectP(-600, 850, 3200, 600, 0), C.rock); fillP(g, rrectP(-600, 850, 3200, 14, 0), C.rockD);
        for (let x = -600; x < 2600; x += 180) fillP(g, rrectP(x, 864, 6, 600, 0), C.rockD);
        // 지하철 출입구: 지붕 + 기둥 + 내려가는 어두운 입구
        fillP(g, rrectP(250, 640, 22, 214, 4), C.mintD); fillP(g, rrectP(700, 640, 22, 214, 4), C.mintD);
        fillP(g, rrectP(272, 690, 428, 164, 0), C.n3); for (let i = 0; i < 5; i++) fillP(g, rrectP(272, 740 + i * 24, 428, 8, 0), C.n2);
        shade(g, rrectP(220, 610, 530, 48, 20), C.mint, C.mintD, 0, -8);
        G.person(g, 520, 900, 250, 'sit', { top: C.lilac, long: true, mood: 'worry' });
        G.person(g, 860 + 10 * u, 900, 250, 'walk', { top: C.coral, phase: u * .5, mood: 'worry' });
        G.person(g, 1080, 900, 250, 'hold', { top: C.sand, low: '#2E3470', flip: true, mood: 'worry' });
      });
    },
    lupe: { at: [[0, [1500, 420]], [5.4, [1480, 430]]], size: 280, keys: { look: [[0, [-.2, -.2]], [.8, [-.75, .5]]], zoom: [[1.2, 0], [1.6, 1]], blink: [2.7], smile: [[3.4, 0], [3.9, .7]] } },
  }, { type: 'ring', at: ring10, d: 1.2 });
  ev(a11 + 1.2, 'servo');

  // 12) 루페의 시계: 커다란 시계판 앞에서 루페가 오른쪽 아래 계기판을 가리킨다 → T+0초
  const a12 = S('l12') - .3, tc = wd('l12', '시계로');
  add(a12, {
    bg: 'deep', cam: { at: [[0, [960, 540]], [5, [975, 545]]], zoom: [[0, 1], [5, 1.01]] }, fov: [[0, 3], [5, 2.97]],
    draw(D, u, t) {
      D.stars(12, 90);
      D.layer(1, () => {
        const g = D.g, cx = 560, cy = 500;
        fillP(g, circleP(cx, cy, 340), C.n2); fillP(g, circleP(cx, cy, 316), C.n3);
        shade(g, circleP(cx, cy, 290), C.cream, C.creamD, -10, -10);
        for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, big5 = i % 5 === 0, r0 = big5 ? 236 : 256; line(g, [[cx + Math.sin(a) * r0, cy - Math.cos(a) * r0], [cx + Math.sin(a) * 272, cy - Math.cos(a) * 272]], big5 ? C.night : C.mist, big5 ? 9 : 4); }
        const ha = .5 * Math.max(0, wob(t, tc, 18, 7));
        g.save(); g.translate(cx, cy); g.rotate(ha); fillP(g, rrectP(-9, -230, 18, 250, 9), C.sun); g.restore();
        fillP(g, circleP(cx, cy, 26), C.coral); fillP(g, circleP(cx, cy, 11), C.coralD);
      });
      D.sight(D.lupeLens(), [1600, 930], .45, { dur: .6 });
    },
    lupe: { at: [[0, [1230, 470]]], size: 280, keys: { look: [[0, [-.6, .1]], [.6, [.85, .9]]], point: [[0, null], [.35, [1640, 960]]], smile: [[1.6, 0], [2.0, .8]], armL: [[0, .35], [1.2, .8]] } },
  });
  ev(a12 + .45, 'sight', { n: 10, dur: .6 });
  clock(tc, 'T+0초');
}
// 세계 층(f=1) 상자 → 화면 상자
function screenBox(D, b) { const p = D.at([b[0], b[1]]), q = D.at([b[0] + b[2], b[1] + b[3]]); return [p[0], p[1], q[0] - p[0], q[1] - p[1]]; }
