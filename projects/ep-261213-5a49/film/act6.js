// 6막 — 몇 달의 복구 (l86~l99). 새벽 서울: 오로라가 걷히고 창문 불빛이 아래층부터 다시 켜진다 → 단지 옆 변전소로 →
// 그을린 큰 변압기와 작업자 → 물러나면 집채만 하다 → 새 변압기를 실은 트럭(5~16개월) → 물러나 한반도: 예보가 오면 대비(방패 링) →
// 구름 띠 → 잎이 돋는 몇 달 뒤 공원의 가족 → 별밭의 루페: 그냥 상상일까? → 렌즈 속으로 2012년 7월, 위에서 본 해와 지구 궤도:
// 캐링턴급 구름이 지구 없는 쪽으로 → 1주일 일찍이었다면(점선 유령 구름이 지구로) → 탐사선 STEREO-A 가 맞고 기록 →
// 물러나 고요한 해 → 해 속으로: 언제일지는 아무도 모른다.
import { C, line, ring, fillP, rrectP } from '../kit/flat.js';
import * as B from '../kit/bodies.js';
import * as G from '../kit/ground.js';
import * as ST from '../kit/storm.js';
import * as BO from '../kit/blackout.js';
import * as RC from '../kit/recover.js';
import { lupeLens, lupePose } from '../kit/lupe.js';

const D2R = Math.PI / 180, KX = Math.cos(37 * D2R);
const EARTH = (r) => 1920 / r * 6.371e6, SUN = (r) => 1920 / r * 6.96e8;
const fovZ = (base, zk) => zk.map(([u, z]) => [u, base / z]);
const scr = (p, at, z) => [(p[0] - at[0]) * z + 960, (p[1] - at[1]) * z + 540];
function mapBox(lon0, lon1, lat0, lat1, sc, cLon, cLat, cx = 960, cy = 540) {
  const bx = cx - (cLon - lon0) * KX * sc, by = cy - (lat1 - cLat) * sc;
  return { box: [bx, by, (lon1 - lon0) * KX * sc, (lat1 - lat0) * sc], o: { lon0, lon1, lat0, lat1 }, at: (lon, lat) => [bx + (lon - lon0) * KX * sc, by + (lat1 - lat) * sc] };
}

// ── 가족(4막과 같은 옷 색: 아빠 짙은 청록, 엄마 겨자, 아이 연두), 작업자
const DAD = { top: '#1E6E68', low: C.ink, hair: C.hair };
const MOM = { top: '#D8A31A', low: '#3A3F86', hair: '#3B2A4A', long: true };
const KID = { top: '#8CCB3E', low: '#3A3F86', body: 'child' };
const WK1 = { top: C.blue, low: C.ink }, WK2 = { top: C.lilacD, low: '#3A3F86' };

// ── 1) 새벽 단지(4막과 같은 크기: 한 층 26px = 2.8 m → 화면 폭 약 210 m). 가운데 틈에 작은 변전소
const FH = 26, BASE = 1110, FOV_APT = 1920 / (FH / 2.8);
const BLOCKS = [{ x: -300, w: 320, f: 15 }, { x: 110, w: 320, f: 17 }, { x: 520, w: 300, f: 13 }, { x: 1290, w: 320, f: 16 }, { x: 1700, w: 300, f: 14 }, { x: 2110, w: 320, f: 15 }];
const CITY = { y: 760, night: true, tower: 760, spire: 1320 };
const SUBP = [1065, BASE - 24];

// ── 2·3) 변전소 마당(사람 크기, 1 m = 160 px → 화면 폭 12 m). 변압기 폭 8 m, 몸통 높이 4.25 m
const GY = 860, TFX = 760, TFW = 1300, TFH = 680, SCORCH = [TFX + 330, GY - 380];

// ── 4) 길 위의 트럭(1 m = 64 px → 화면 폭 30 m)
const TM = 64, ROAD = 860;

// ── 8~12) 위에서 본 해와 지구 궤도(2012년 7월). 궤도 반지름 RO px = 1억 4,960만 km
const SUNW = [900, 560], RO = 400, AU = 1.496e11, FOV_SS = 1920 / RO * AU, SUNR = 6.96e8 / AU * RO;
const polarP = (a, d) => [SUNW[0] + Math.cos(a) * d, SUNW[1] + Math.sin(a) * d];
// 지구는 화면 오른쪽 위, 구름은 지구에서 궤도 방향으로 120° 남짓 앞선 STEREO-A 쪽(왼쪽)으로. 1주일 전엔 해가 덜 돌아 그 자리가 지구 쪽을 봤다
const EA = -60 * D2R, SA = 179 * D2R, GA = -63 * D2R;
const EW = polarP(EA, RO), STA = polarP(SA, RO * .96);

export function build(add, K, F) {
  const { S, E, wd, ev, chapter, clock, fact, big, seg, eo, spr, track } = K;
  const hash = K.hash;

  // 막 카드(앞 막 마지막 문장이 끝나는 자리에서 열려 l86 을 덮는다)
  const ch0 = E('l85') - .5, ch1 = ch0 + 5.0;
  chapter(ch0, ch1, '6막', 'T+몇 달', '몇 달의 복구');
  clock(ch1 - .2, 'T+며칠');

  // ════ 1) l86~l87 — (카드 뒤에서 시작) 새벽: 붉은 오로라가 걷히고, 하늘에서 단지로 틸트. 창문 불빛이 아래층부터 다시 켜진다
  const a1 = S('l86') - .4, a2 = S('l88') - .3, end1 = a2 - a1;
  const uT0 = Math.max(1, ch1 - a1 - .6), uT1 = uT0 + 3.6, CAM1b = [990, 840];
  const z1 = [[0, 1.08], [uT0, 1.07], [end1, 1.02]];
  const tL0 = wd('l87', '전기도') - .2, tL1 = wd('l87', '돌아올', true) + .3;
  const floorsOn = (t) => Math.ceil(17 * eo(seg(t, tL0, tL1)));
  const baseLit = (i, r, c) => hash(i * 97.3 + r * 13.1 + c * 7.7) < .55;
  const sos = (i, r, c) => hash(i * 31.7 + r * 5.3 + c * 17.9 + 3) < .05;
  const uR1 = end1 - 1.3, RING1 = scr(SUBP, CAM1b, 1.02);
  const substation = (g) => {
    fillP(g, rrectP(870, BASE - 3, 400, 8, 2), '#2F2A5E');
    for (const x of [925, 1215]) BO.pylon(g, x, BASE, 112, '#4A5196', '#3A4290');
    BO.wire(g, [925 - 33, BASE - 80], [1215 - 33, BASE - 80], 8, C.mist, 1.5); BO.wire(g, [925 + 33, BASE - 80], [1215 + 33, BASE - 80], 8, C.mist, 1.5);
    BO.transformer(g, 1015, BASE, 76, 40, 0, { plate: false });
    BO.transformer(g, 1120, BASE, 76, 40, 0, { plate: false });
    BO.fence(g, 885, 1255, BASE, 20);
  };
  add(a1, {
    bg: 'night', light: true, cam: { at: [[0, [960, 330]], [uT0 + .8, [960, 350]], [uT1, [985, 815]], [end1, CAM1b]], zoom: z1 }, fov: fovZ(FOV_APT, z1),
    draw(D, u, t) {
      D.layer(.2, () => G.sky(D.g, 'dawn', { horizon: 600, band: 140 }));
      D.stars(91, 50);
      const ak = .6 * (1 - eo(seg(u, uT0 + .3, uT0 + 1.7)));
      if (ak > .03) D.layer(.3, () => B.aurora(D.g, -700, 2700, 470, 430, t, 'red', ak));
      D.layer(.5, () => G.seoul(D.g, { ...CITY, lights: .1 + .9 * eo(seg(t, tL0, tL1)) }));
      const on = floorsOn(t);
      const calm = (b, r, c) => { const p = D.at([b.x + (c + .5) * b.w / 6, BASE - b.f * FH + (r + .5) * FH]); return p[0] > 1380 && p[1] > 850; };
      D.layer(1, () => {
        const g = D.g;
        substation(g);
        BLOCKS.forEach((b, i) => BO.aptBlock(g, b.x, BASE, b.w, b.f, FH, 6, (r, c) => !calm(b, r, c) && (sos(i, r, c) || (baseLit(i, r, c) && b.f - 1 - r < on))));
      });
      D.ring(SUBP, 1, 66, { t0: uR1 });
    },
    lupe: { at: [[0, [1660, 230]]], size: 160, keys: { look: [[0, [-.4, .5]], [uT0 + 1.5, [-.5, .8]]], smile: [[tL1 - a1 - .6, 0], [tL1 - a1 - .1, .8]] } },
  });
  ev(ch1 - .4, 'wind', { d: 3 });
  for (let i = 0; i < 4; i++) ev(tL0 + (tL1 - tL0) * (i + .5) / 4, 'click');
  ev(a1 + uR1 + .15, 'lock');

  // ── 변전소 마당(2·3 숏)
  const yard = (D, t, people) => {
    D.layer(.2, () => G.sky(D.g, 'day', { horizon: 820 }));
    D.layer(.3, () => G.skyClouds(D.g, 23, 7, { drift: t * 12, y0: -520, h: 700 }));
    D.layer(.45, () => G.hills(D.g, 760, C.mint, C.mintD, 9));
    D.layer(1, () => {
      const g = D.g;
      fillP(g, rrectP(-3200, GY, 7400, 900, 0), C.sandD); fillP(g, rrectP(-3200, GY, 7400, 36, 0), C.sand);
      RC.house(g, -1500, GY, 1100, 700);
      BO.transformer(g, TFX, GY, TFW, TFH, 0, { plate: true });
      RC.scorch(g, SCORCH[0], SCORCH[1], 380, 300, 5);
      people(g);
    });
  };
  const workers = (g, t, o) => {
    const h1 = 280, h2 = 270;
    const p1 = G.person(g, 1560, GY, h1, o.point ? 'point' : 'stand', { ...WK1, flip: true, mood: o.mood1 || 'worry' }); RC.helmet(g, p1.head, h1);
    const p2 = G.person(g, o.x2, GY, h2, o.walk ? 'walk' : 'stand', { ...WK2, flip: true, phase: t * 1.6, mood: o.mood2 || 'calm' }); RC.helmet(g, p2.head, h2);
  };

  // ════ 2) l88 — 링으로 → 사람 크기: 작업자 둘에서 위로 틸트, 한쪽이 검게 그을린 큰 변압기
  const a3 = S('l89') - .15, end2 = a3 - a2, CAM2b = [1360, 420], z2 = [[0, 1.5], [end2, 1.15]];
  const uP2 = .9, x2 = track([[0, 2250], [2.4, 1780]]);
  add(a2, {
    bg: 'day', light: true, cam: { at: [[0, [1620, 650]], [end2, CAM2b]], zoom: z2 }, fov: fovZ(12, z2),
    draw(D, u, t) {
      yard(D, t, (g) => workers(g, t, { point: u > uP2, x2: x2(u), walk: u < 2.4, mood2: u > 2.4 ? 'worry' : 'calm' }));
      D.screen((g) => { const p = D.at([SCORCH[0] + 40, SCORCH[1] - 120]); ST.flash(g, p[0], p[1], 46, seg(u, uP2 - .2, uP2 + .7)); });
    },
  }, { type: 'ring', at: RING1, d: 1.2 });
  clock(S('l88'), 'T+몇 달');
  ev(a2 + uP2 - .15, 'strike');

  // ════ 3) l89 — (같은 마당) 크게 물러나기: 옆집과 나란히, 집채만 한 변압기
  const a4 = S('l90') - .3, end3 = a4 - a3, z3 = [[0, 1.15], [2.4, .52], [end3, .5]];
  const uL3 = 1.1;
  add(a3, {
    bg: 'day', light: true, cam: { at: [[0, CAM2b], [2.4, [300, 380]], [end3, [270, 372]]], zoom: z3 }, fov: fovZ(12, z3),
    draw(D, u, t) {
      yard(D, t, (g) => workers(g, t, { point: false, x2: 1780, mood1: 'calm', mood2: 'calm' }));
      D.label([SCORCH[0] + 150, SCORCH[1] - 40], 1, null, '집채만 한 변압기', { t0: uL3, dx: 170, dy: -230 });
    },
  });
  ev(a3 + uL3, 'tick');

  // ════ 4) l90 — 길 위: 새 변압기를 실은 큰 트럭이 천천히 들어온다(따라가기). 큰 숫자 5~16개월
  const a5 = S('l91') - .3, end4 = a5 - a4, z4 = [[0, 1], [end4, 1.03]];
  const trX = (u) => -260 + 85 * u, uW4 = 1.0;
  add(a4, {
    bg: 'day', light: true, cam: { at: [[0, [trX(0) + 560, 520]], [end4, [trX(end4) + 600, 515]]], zoom: z4 }, fov: fovZ(1920 / TM, z4),
    draw(D, u, t) {
      D.layer(.2, () => G.sky(D.g, 'day', { horizon: 760 }));
      D.layer(.3, () => G.skyClouds(D.g, 29, 6, { drift: t * 10, y0: -200, h: 360 }));
      D.layer(.45, () => G.hills(D.g, 720, C.mint, C.mintD, 14));
      D.layer(.7, () => { for (let i = 0; i < 9; i++) G.tree(D.g, -300 + i * 420 + (i % 3) * 60, 780, 150 + (i % 2) * 40); });
      D.layer(1, () => {
        const g = D.g;
        fillP(g, rrectP(-2000, ROAD - 150, 6000, 900, 0), C.mintD);
        fillP(g, rrectP(-2000, ROAD - 120, 6000, 170, 0), '#4A4E8C'); fillP(g, rrectP(-2000, ROAD + 50, 6000, 14, 0), '#3A3F86');
        for (let x = -2000; x < 4000; x += 220) fillP(g, rrectP(x, ROAD - 40, 110, 8, 4), C.cream);
        const deck = RC.truck(g, trX(u), ROAD, TM);
        BO.transformer(g, deck[0], deck[1], 8 * TM, 4.25 * TM, 0, { plate: true });
      });
    },
    lupe: { at: [[0, [1700, 300]]], size: 170, keys: { look: [[0, [-.5, .6]], [uW4, [-.9, -.2]]], wide: [[uW4, 0], [uW4 + .3, .8]] } },
  });
  ev(a4 + .2, 'rumble', { d: 2 });
  big(a4 + .5, a5 + .1, '5~16', '개월', { x: 640, y: 250, tag: '새 변압기 들이는 기간' });

  // ════ 5) l91 — 물러나기 → 한반도: 예보가 닿으면 도시를 잇는 송전망 마디마다 방패 링
  const a6 = S('l92') - .3, end5 = a6 - a5, z5 = [[0, 1], [end5, 1.03]];
  const M5 = mapBox(118, 137, 31, 44.5, 1920 * 111.2e3 / 1.5e6, 127.6, 36.2);
  const NODES = ['서울', '인천', '강릉', '대전', '광주', '대구', '부산'].map((c) => M5.at(...B.CITY[c]));
  const LINKS = [[0, 1], [0, 2], [0, 3], [3, 4], [3, 5], [5, 6], [4, 6], [2, 5]];
  const uF5 = .4, uSh = (i) => 1.3 + i * .2;
  add(a5, {
    bg: 'night', cam: { at: [[0, [960, 540]], [end5, [935, 520]]], zoom: z5 }, fov: fovZ(1.5e6, z5),
    draw(D, u, t) {
      D.layer(1, () => {
        const g = D.g;
        B.koreaMap(g, M5.box, M5.o);
        LINKS.forEach(([i, j]) => line(g, [NODES[i], NODES[j]], C.cream, 4, [2, 9]));
        NODES.forEach(([x, y], i) => { RC.shieldRing(g, x, y, 24, Math.min(1.12, spr(u, uSh(i)))); fillP(g, rrectP(x - 6, y - 6, 12, 12, 3), C.cream); });
      });
      D.sight([1230, -30], D.at(NODES[0]), uF5, { dur: .9 });
      D.label(NODES[0], 1, null, '예보가 오면 대비', { t0: 1.1, dx: -130, dy: -120 });
    },
    lupe: { at: [[0, [1640, 400]]], size: 180, keys: { look: [[0, [-.3, -.7]], [uF5 + .9, [-.9, .1]]], point: [[0, null], [uSh(0), null], [uSh(0) + .3, NODES[0]]] } },
  }, { type: 'out', at: NODES[0], d: 1.2 });
  ev(a5 + uF5, 'sight', { n: 12, dur: .9 });
  [0, 3, 6].forEach((i) => ev(a5 + uSh(i), 'appear'));

  // ════ 6) l92 — 구름 띠 → 몇 달 뒤 한강 공원(사람 크기, 1 m = 96 px → 화면 폭 20 m): 나무에 잎이 돋고 가족이 걷는다
  const a7 = S('l93') - .3, end6 = a7 - a6, PM = 96, PGY = 880, uStop = end6 - 1.9;
  const fx = (u) => 520 + 105 * Math.min(u, uStop) + 30 * eo(seg(u, uStop, uStop + .6));
  const z6 = [[0, 1], [end6, 1.03]];
  add(a6, {
    bg: 'day', light: true, cam: { at: [[0, [fx(0) - 180, 560]], [end6, [fx(end6) - 150, 550]]], zoom: z6 }, fov: fovZ(1920 / PM, z6),
    draw(D, u, t) {
      D.layer(.2, () => G.sky(D.g, 'day', { horizon: 660 }));
      D.layer(.3, () => G.skyClouds(D.g, 31, 7, { drift: t * 14, y0: -160, h: 360 }));
      D.layer(.4, () => G.seoul(D.g, { y: 700, x0: -900, x1: 3000 }));
      const leaf = .25 + .75 * eo(seg(u, .2, end6 - .4));
      D.layer(1, () => {
        const g = D.g;
        fillP(g, rrectP(-1500, 780, 5000, 900, 0), C.mint); fillP(g, rrectP(-1500, 780, 5000, 24, 0), C.mintD);
        for (let i = 0; i < 9; i++) RC.budTree(g, -500 + i * 380, 800, 430 + (i % 3) * 40, Math.min(1, leaf * (.85 + .15 * (i % 2))), i + 3);
        fillP(g, rrectP(-1500, PGY - 40, 5000, 90, 0), C.sand); fillP(g, rrectP(-1500, PGY + 38, 5000, 12, 0), C.sandD);
        const walking = u < uStop, x = fx(u), ph = t * 1.6;
        G.person(g, x - 120, PGY, 168, walking ? 'walk' : 'stand', { ...DAD, phase: ph, mood: 'smile' });
        G.person(g, x, PGY, 115, walking ? 'walk' : 'point', { ...KID, phase: ph + .3, mood: walking ? 'calm' : 'smile' });
        G.person(g, x + 120, PGY, 160, walking ? 'walk' : 'stand', { ...MOM, phase: ph + .6, mood: 'smile' });
      });
    },
  }, { type: 'cloud', d: 1.1 });
  ev(a6 + uStop + .2, 'pop');

  // ════ 7) l93 — 물러나기 → 별밭: 작은 지구 곁의 큰 루페가 고개를 든다. 그냥 상상일까? (침묵) 렌즈를 내민다
  const a8 = S('l94') - .3, end7 = a8 - a7, ER7 = 46, EP7 = [520, 650], z7 = [[0, 1], [end7, 1.025]];
  const uQ7 = Math.max(.8, wd('l93', '상상') - a7 - .4), LP7 = [1220, 470], LS7 = 300;
  const K7 = { look: [[0, [-.8, .5]], [uQ7, [-.9, -.6]]], wide: [[uQ7, 0], [uQ7 + .3, .3]], tilt: [[uQ7 + .2, 0], [uQ7 + .7, -10]], zoom: [[end7 - 1.0, 0], [end7 - .6, 1]] };
  const P7 = lupePose(end7, K7, a8), LENS7 = lupeLens(LP7[0], LP7[1] + P7.dy * LS7, LS7, P7);
  add(a7, {
    bg: 'night', cam: { at: [[0, [960, 540]], [end7, [940, 532]]], zoom: z7 }, fov: fovZ(EARTH(ER7), z7),
    draw(D, u, t) {
      D.stars(95, 230);
      D.layer(1, () => B.earth(D.g, EP7[0], EP7[1], ER7, { lon: 127, lat: 30, sun: [-1, -.6], phase: .6, clouds: 3, cloudT: t }));
    },
    lupe: { at: [[0, LP7]], size: LS7, keys: K7 },
  }, { type: 'out', at: EP7, d: 1.2 });
  clock(S('l93'), null);
  ev(E('l93') + .05, 'silence', { d: 1.5 }); ev(a7 + end7 - 1.0, 'servo');

  // ── 위에서 본 해와 지구 궤도. 2012년 구름: 캐링턴급 → STEREO-A 를 '맞고'에 지난다
  const tE = wd('l94', '캐링턴급') - .1, tH = wd('l97', '맞고');
  const dC = (t) => (t < tE ? 0 : RO * .96 * (t - tE) / (tH - tE));
  const rC = (d) => 10 + d * .32;
  const solar = (D, t, o = {}) => {
    D.stars(97, 220);
    D.layer(1, (L) => {
      const g = D.g, z = L.z;
      B.orbit(g, SUNW[0], SUNW[1], RO, RO, 0, C.mist, { w: 2.5 / z, dash: [2 / z, 12 / z] });
      o.under?.(g, z);
      const d = dC(t);
      if (d > 0 && d < RO * 1.8) { const p = polarP(SA, d); B.cme(g, p[0], p[1], rC(d), SA, 7); }
      o.mid?.(g, z);
    });
    D.screen((g) => {
      const sp = D.at(SUNW); B.sun(g, sp[0], sp[1], Math.max(7, SUNR * D.cam.zoom), { glow: 2.2 });   // 실제 지름이 몇 px 뿐이라 점 크기로
      const s = D.at(STA); B.satellite(g, s[0], s[1], 11, .4);
      const e = D.at(EW); B.marker(g, e[0], e[1], 7, o.earthCol || C.blue);
      ST.flash(g, sp[0], sp[1], 34, seg(t, tE, tE + .9));
    });
  };

  // ════ 8) l94 — 렌즈 속으로 → 2012년 7월, 해 곁에서: 캐링턴급 구름이 터져 나온다(구름 따라가며 물러나기)
  const a9 = S('l95') - .3, end8 = a9 - a8, uE8 = tE - a8;
  const z8 = [[0, 3.4], [uE8, 3.2], [end8, 1.9]];
  add(a8, {
    bg: 'night', cam: { at: [[0, SUNW], [uE8, [890, 560]], [end8, [790, 560]]], zoom: z8 }, fov: fovZ(FOV_SS, z8),
    draw(D, u, t) {
      solar(D, t);
      D.label(polarP(SA, Math.max(20, dC(t))), 1, '2012.7', '캐링턴급 구름', { t0: uE8 - .15, dx: -70, dy: -150 });
    },
    lupe: { at: [[0, [1690, 620]]], size: 180, keys: { look: [[0, [-.9, -.2]], [uE8 + .3, [-1, -.1]]], wide: [[uE8, 0], [uE8 + .3, .8]] } },
  }, { type: 'lens', at: LENS7, d: 1.2 });
  fact(S('l94') + .1, E('l97') + .2, 'NASA · 2012');
  ev(tE, 'boom'); ev(tE + .3, 'whoosh', { d: 2 });

  // ════ 9) l95 — 넓게: 구름은 지구가 없는 쪽(왼쪽)으로. 지구는 오른쪽 위에 그대로
  const a10 = wd('l96', '일주일') - .4, end9 = a10 - a9, z9 = [[0, 1.25], [end9, 1.3]];
  add(a9, {
    bg: 'night', cam: { at: [[0, [880, 410]], [end9, [905, 400]]], zoom: z9 }, fov: fovZ(FOV_SS, z9),
    draw(D, u, t) {
      solar(D, t, {
        under: (g, z) => line(g, [polarP(SA, 30), polarP(SA, RO * 1.6)], C.coralD, 3 / z, [8 / z, 10 / z]),
        mid: (g, z) => ring(g, EW[0], EW[1], 22 / z, C.cream, 2.5 / z, [4 / z, 6 / z]),
      });
      D.label(EW, 1, 'EARTH', '지구', { t0: .6, dx: 110, dy: 70 });
    },
    lupe: { at: [[0, [1640, 640]]], size: 190, keys: { look: [[0, [-.9, .3]], [1.4, [-.5, -.8]]], smile: [[1.2, 0], [1.7, .9]], blush: [[1.4, 0], [1.9, .8]] } },
  });
  ev(a9 + 1.3, 'chime');

  // ════ 10) l96 — 해와 지구 사이로 밀기: 1주일 일찍 터졌다면(해가 덜 돈 자리) 점선 유령 구름이 지구로 간다
  const a11 = S('l97') - .3, end10 = a11 - a10, z10 = [[0, 1.55], [end10, 1.7]];
  const uG10 = .5, uGe = Math.min(end10 - 1.2, uG10 + 2.8), dG = (u) => RO * eo(seg(u, uG10, uGe));
  add(a10, {
    bg: 'night', cam: { at: [[0, [990, 410]], [end10, [1010, 385]]], zoom: z10 }, fov: fovZ(FOV_SS, z10),
    draw(D, u, t) {
      const hit = u > uGe - .1;
      solar(D, t, {
        earthCol: hit ? C.coral : C.blue,
        mid: (g, z) => {
          RC.spinArrow(g, SUNW[0], SUNW[1], 34, GA, SA - 2 * Math.PI, C.mist, 2.5 / z);
          const d = dG(u); if (u > uG10) { const p = polarP(GA, Math.max(8, d)); RC.ghostCloud(g, p[0], p[1], rC(d), GA, t, C.cream, 3 / z); }
        },
      });
      D.screen((g) => { const e = D.at(EW); ST.flash(g, e[0], e[1], 30, seg(u, uGe - .1, uGe + .8)); });
      D.label(EW, 1, null, '1주일 일찍 터졌다면', { t0: .9, dx: 120, dy: 90 });
    },
    lupe: { at: [[0, [330, 420]]], size: 180, keys: { look: [[0, [.8, .5]], [uG10 + 1, [.9, -.3]]], wide: [[uGe - .2, 0], [uGe + .1, 1]], point: [[0, null], [uG10 + .3, null], [uG10 + .6, scr(EW, [1000, 398], 1.62)]] } },
  });
  ev(a10 + uGe, 'heartbeat');

  // ════ 11) l97 — 탐사선 쪽으로 밀기: 구름이 STEREO-A 를 지나간다(맞고 기록)
  const a12 = S('l98') - .3, end11 = a12 - a11, z11 = [[0, 1.6], [end11, 2.0]];
  const uR11 = Math.max(.6, wd('l97', '탐사선') - a11 - 1.3), uH11 = tH - a11;
  add(a11, {
    bg: 'night', cam: { at: [[0, [660, 600]], [end11, [590, 620]]], zoom: z11 }, fov: fovZ(FOV_SS, z11),
    draw(D, u, t) {
      solar(D, t);
      D.screen((g) => { const s = D.at(STA); ST.flash(g, s[0], s[1], 40, seg(u, uH11, uH11 + .9)); });
      D.ring(STA, 1, 38, { t0: uR11 });
      D.label(STA, 1, 'STEREO-A', '구름을 맞고 기록', { t0: uR11, dx: -120, dy: -320 });
    },
    lupe: { at: [[0, [1690, 330]]], size: 180, keys: { look: [[0, [-.9, .3]], [uR11, [-1, .4]]], wide: [[uH11, 0], [uH11 + .3, .7]] } },
  });
  ev(a11 + uR11 + .15, 'lock'); ev(tH, 'click');

  // ════ 12) l98 — 천천히 물러나기: 궤도 전체, 다시 고요한 해. 해에 링
  const a13 = S('l99') - .6, end12 = a13 - a12, z12 = [[0, 1.5], [end12, .95]], CAM12b = [900, 500];
  const uR12 = end12 - 1.3, RING12 = scr(SUNW, CAM12b, .95);
  add(a12, {
    bg: 'night', cam: { at: [[0, [700, 520]], [end12, CAM12b]], zoom: z12 }, fov: fovZ(FOV_SS, z12),
    draw(D, u, t) {
      solar(D, t);
      D.ring(SUNW, 1, 44, { t0: uR12 });
    },
    lupe: { at: [[0, [300, 340]]], size: 190, keys: { look: [[0, [.9, .4]]], blink: [1.6, 3.4], smile: [[2, 0], [2.6, .4]] } },
  });
  ev(a12 + uR12 + .15, 'lock');

  // ════ 13) l99 — 링으로 → 해 가까이(지름이 화면 절반 남짓): 흑점이 천천히 돈다. 언제일지는 아무도 모른다
  const R13 = 445, SC13 = [1230, 560], z13 = [[0, 1], [6, 1.03]];
  add(a13, {
    bg: 'night', cam: { at: [[0, [1080, 540]], [6, [1100, 530]]], zoom: z13 }, fov: fovZ(SUN(R13), z13),
    draw(D, u, t) {
      D.stars(99, 150);
      D.layer(1, () => {
        const g = D.g;
        B.sun(g, SC13[0], SC13[1], R13, { glow: .3 });
        ST.sunSpots(g, SC13[0], SC13[1], R13, Math.PI + .5 - u * .012, .62, 5, 4);
        ST.sunSpots(g, SC13[0], SC13[1], R13, Math.PI - .3 - u * .012, .45, 4, 8);
        ST.sunSpots(g, SC13[0], SC13[1], R13, -.9 - u * .012, .7, 3, 11);
      });
    },
    lupe: { at: [[0, [380, 380]]], size: 220, keys: { look: [[0, [.9, .2]]], tilt: [[1.2, 0], [1.8, 12]], blink: [2.4] } },
  }, { type: 'ring', at: RING12, d: 1.2 });
}
