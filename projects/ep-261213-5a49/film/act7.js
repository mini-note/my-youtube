// 7막 — 진짜 우리 하늘 (l100~l112). 처음 질문으로: 밤의 지구, 서울에 링 → 불 꺼진 단지 위 붉은 오로라(답) →
// 불이 다시 켜지고 오로라는 옅어진다, 하늘의 위성이 잠깐 흔들린다 → 구름 띠 → 2024년 보현산 전천 카메라 →
// 물러나 한반도: 강원 화천의 오로라 사진 → 렌즈 속 해: 11년 주기, 정점을 막 지난 지금 → 물러나 남쪽 지도: 제주의 우주 날씨 예보 →
// 제주 연구소의 안테나가 해를 따라 돈다 → 구름 띠 → 해와 지구 사이 L1 위성이 구름을 먼저 맞고 알린다 →
// 렌즈 속 1859년 전신줄의 불꽃 → 물러나 지금의 지구(방패 링) → 베란다의 가족이 북쪽 하늘을 본다 → 렌즈 속 서울 밤하늘의 옅은 오로라, 루페의 인사.
import { C, rng, circleP, fillP, rrectP, polyP, line, sparkle, shade } from '../kit/flat.js';
import * as B from '../kit/bodies.js';
import * as G from '../kit/ground.js';
import * as SC from '../kit/scale.js';
import * as ST from '../kit/storm.js';
import * as BO from '../kit/blackout.js';
import * as RC from '../kit/recover.js';
import * as N7 from '../kit/now7.js';
import { lupeLens, lupePose } from '../kit/lupe.js';

const D2R = Math.PI / 180, KX = Math.cos(37 * D2R);
const EARTH = (r) => 1920 / r * 6.371e6, SUN = (r) => 1920 / r * 6.96e8;
const fovZ = (base, zk) => zk.map(([u, z]) => [u, base / z]);
const scr = (p, at, z) => [(p[0] - at[0]) * z + 960, (p[1] - at[1]) * z + 540];
function mapBox(lon0, lon1, lat0, lat1, sc, cLon, cLat, cx = 960, cy = 540) {
  const bx = cx - (cLon - lon0) * KX * sc, by = cy - (lat1 - cLat) * sc;
  return { box: [bx, by, (lon1 - lon0) * KX * sc, (lat1 - lat0) * sc], o: { lon0, lon1, lat0, lat1 }, at: (lon, lat) => [bx + (lon - lon0) * KX * sc, by + (lat1 - lat) * sc] };
}
const SEOUL = B.CITY.서울, JEJU = B.CITY.제주, BOH = [128.98, 36.16], HWA = [127.71, 38.11];
const MAP_SC = 1920 * 111.2e3 / 1.5e6;

// ── 가족(4·6막과 같은 옷 색: 아빠 짙은 청록, 엄마 겨자, 아이 연두), 길 위의 사람들
const DAD = { top: '#1E6E68', low: C.ink, hair: C.hair };
const MOM = { top: '#D8A31A', low: '#3A3F86', hair: '#3B2A4A', long: true };
const KID = { top: '#8CCB3E', low: '#3A3F86', body: 'child' };
const WALKERS = [[860, 14, 17, { top: C.lilac, low: C.ink }], [960, 12, 16, { top: C.mint, low: '#3A3F86', long: true }], [1240, -13, 17, { top: C.blue, low: C.ink }], [1290, -13, 12, { top: C.sand, low: '#3A3F86', body: 'child' }]];

// ── 서울 단지(4막과 같은 크기: 한 층 26px = 2.8 m → 화면 폭 약 210 m)
const FH = 26, BASE = 1110, FOV_APT = 1920 / (FH / 2.8);
const BLOCKS = [{ x: -300, w: 320, f: 16 }, { x: 150, w: 300, f: 13 }, { x: 600, w: 340, f: 17 }, { x: 1080, w: 300, f: 14 }, { x: 1500, w: 320, f: 16 }, { x: 1950, w: 300, f: 13 }, { x: 2380, w: 320, f: 15 }];
const CITY = { y: 760, night: true, tower: 760, spire: 1320 };

// ── 베란다(사람 크기, 1 m = 160px → 화면 폭 12 m)
const FLOORS = [4, 452, 900, 1348], FLH = 448, FX0 = -1400, FX1 = 1500, RAIL = 176;
const AH = 280, MH = 266, CH = 192;

// ── 화천 오로라 사진(돋보기 속): 별 자리
const PSTARS = (() => { const R = rng(77); return [...Array(26)].map(() => [R() * 2 - 1, -R() * .9, R() < .8 ? 1.3 : 2.4]); })();
function photo(g, R, t) {
  fillP(g, circleP(0, 0, R), C.night);
  for (const [x, y, s] of PSTARS) fillP(g, circleP(x * R, y * R, s * R / 165), C.mist);
  B.aurora(g, -R * 1.1, R * 1.1, R * .42, R * 1.0, t, 'red', .85);
  fillP(g, polyP([[-R, R * .32], [-R * .55, R * .12], [-R * .2, R * .3], [R * .25, R * .08], [R * .6, R * .24], [R, R * .14], [R, R], [-R, R]]), '#20265E');
  fillP(g, polyP([[-R, R * .5], [-R * .3, R * .4], [R * .3, R * .48], [R, R * .38], [R, R], [-R, R]]), '#181C48');
}

export function build(add, K, F) {
  const { S, E, wd, ev, chapter, clock, fact, big, title, seg, eo, spr, track } = K;
  const hash = K.hash;

  // 막 카드(앞 막 마지막 문장이 끝나는 자리에서 열려 l100 을 덮는다)
  const ch0 = E('l99') - .5, ch1 = ch0 + 4.7;
  chapter(ch0, ch1, '7막', '지금', '진짜 우리 하늘');
  clock(ch1 - .2, '지금');

  // ── 서울 그림(4막과 같은 단지): 하늘 · 별 · (오로라) · 도시(먼 층) · 단지(앞 층) · (땅과 사람)
  const baseLit = (i, r, c) => hash(i * 97.3 + r * 13.1 + c * 7.7) < .55;
  const sos = (i, r, c) => hash(i * 31.7 + r * 5.3 + c * 17.9 + 3) < .05;
  const seoulScene = (D, t, o = {}) => {
    D.layer(.2, () => G.sky(D.g, 'night', { horizon: 760 }));
    D.stars(o.seed ?? 104, 200);
    if ((o.ak ?? 0) > 0) D.layer(.3, () => B.aurora(D.g, -700, 2700, 600, 470, t, 'red', o.ak));
    D.layer(.5, () => G.seoul(D.g, { ...CITY, lights: o.city ?? 1 }));
    const calm = (b, r, c) => { const p = D.at([b.x + (c + .5) * b.w / 6, BASE - b.f * FH + (r + .5) * FH]); return p[0] > 1380 && p[1] > 850; };
    D.layer(1, () => { BLOCKS.forEach((b, i) => BO.aptBlock(D.g, b.x, BASE, b.w, b.f, FH, 6, (r, c) => !calm(b, r, c) && (o.lit ? o.lit(i, b.f - 1 - r, r, c) : baseLit(i, r, c)))); o.front?.(D.g); });
  };

  // ════ 1) l100 — (카드 뒤에서 시작) 밤의 지구, 한반도 쪽. 서울로 밀며 '처음 질문' 링
  const a1 = S('l100') - .4, a2 = wd('l101', '서울') - .5, end1 = a2 - a1;
  const EP1 = [860, 600], ER1 = 430, V1 = { lon: 127, lat: 40 };
  const SP1 = B.earthAt(EP1[0], EP1[1], ER1, V1, ...SEOUL);
  const CAM1a = [900, 560], CAM1b = [900 + (SP1[0] - 900) * .3, 560 + (SP1[1] - 560) * .3], z1 = [[0, 1], [end1, 1.12]];
  const uR1 = Math.min(end1 - 1.2, ch1 - a1 + .1), RING1 = scr(SP1, CAM1b, 1.12);
  add(a1, {
    bg: 'night', cam: { at: [[0, CAM1a], [end1, CAM1b]], zoom: z1 }, fov: fovZ(EARTH(ER1), z1),
    draw(D, u, t) {
      D.stars(101, 190);
      D.layer(1, () => B.earth(D.g, EP1[0], EP1[1], ER1, { ...V1, sun: [-1, -.15], phase: 1.4, lights: 1, clouds: 12, cloudT: t }));
      D.ring(SP1, 1, 34, { t0: uR1, tag: 'SEOUL', text: '처음 질문', dx: -1 });
    },
    lupe: { at: [[0, [1640, 470]]], size: 200, keys: { look: [[0, [-.6, .2]], [uR1 - .3, [-.9, .1]]], wide: [[uR1, 0], [uR1 + .3, .6]] } },
  });
  ev(a1 + uR1 + .15, 'lock');

  // ════ 2) l101 — 링으로 → 불 꺼진 단지, 단지에서 하늘로 틸트하며 물러나기. 붉은 오로라가 걸린다(답)
  const a3 = S('l102'), end2 = a3 - a2, uA2 = wd('l101', '붉은') - a2, z2 = [[0, 1.4], [end2, 1.04]];
  add(a2, {
    bg: 'night', cam: { at: [[0, [1250, 860]], [end2, [960, 500]]], zoom: z2 }, fov: fovZ(FOV_APT, z2),
    draw(D, u, t) {
      seoulScene(D, t, { city: .1, ak: .3 + .7 * eo(seg(u, uA2 - .8, uA2 + .8)), lit: (i, fl, r, c) => sos(i, r, c) });
      D.label([700, 230], .3, null, '붉은 오로라', { t0: Math.min(1.0, uA2 - .4), dx: 140, dy: -70 });
    },
  }, { type: 'ring', at: RING1, d: 1.2 });
  ev(a2 + uA2, 'sparkle'); ev(a2 + uA2 + .1, 'hit', { kind: 'harp' });

  // ════ 3) l102 — 같은 단지(땅 가까이): 사람들은 길을 걷고, 불빛이 아래층부터 다시 켜진다(몇 창은 깜박), 오로라는 옅어지고 하늘의 위성이 흔들린다
  const a4 = S('l103') - .3, end3 = a4 - a3, z3 = [[0, 1.3], [end3, 1.26]];
  const tL0 = S('l102') + .2, tL1 = wd('l102', '괜찮지만', true) + .4, tE3 = wd('l102', '전기와'), tS3 = wd('l102', '위성은'), uOK = wd('l102', '괜찮지만') - a3;
  const floorsOn = (t) => Math.ceil(17 * eo(seg(t, tL0, tL1)));
  const flick = (i, r, c, t) => hash(i * 11.3 + r * 3.7 + c * 5.1) < .2 && t > tE3 && t < tE3 + 2.6 && Math.floor(t * 7 + hash(i + r * 7 + c) * 3) % 2 === 0;
  add(a3, {
    bg: 'night', cam: { at: [[0, [1160, 826]], [end3, [1200, 832]]], zoom: z3 }, fov: fovZ(FOV_APT, z3),
    draw(D, u, t) {
      const on = floorsOn(t);
      seoulScene(D, t, {
        city: .1 + .9 * eo(seg(t, tL0, tL1)), ak: .9 - .55 * eo(seg(u, .6, 4)),
        lit: (i, fl, r, c) => (sos(i, r, c) || (baseLit(i, r, c) && fl < on)) && !flick(i, r, c, t),
        front: (g) => {
          fillP(g, rrectP(-2000, BASE, 6000, 700, 0), '#20265E'); fillP(g, rrectP(-2000, BASE, 6000, 5, 0), '#2F3A7E');
          WALKERS.forEach(([x0, v, h, st], j) => { const stop = u > uOK + j * .15; G.person(g, x0 + v * Math.min(u, uOK + j * .15), BASE, h, stop ? 'up' : 'walk', { ...st, flip: v < 0, phase: t * 1.6 + j * .3, mood: stop ? 'smile' : 'calm' }); });
        },
      });
      D.screen((g) => [[-120, 150, 110], [2040, 235, -95]].forEach(([x0, y, v], j) => { const w = t > tS3 ? Math.sin((t - tS3) * 9 + j) * Math.exp(-(t - tS3) * .7) : 0; B.satellite(g, x0 + v * u, y + 10 * w, 15, .25 + .6 * w); }));
    },
  });
  for (let i = 0; i < 4; i++) ev(tL0 + (tL1 - tL0) * (i + .5) / 4, 'click');
  ev(tS3 + .05, 'tick');

  // ════ 4) l103 — 구름 띠 → 2024년 5월 보현산 꼭대기 밤(1막과 같은 곳, 다른 카메라: 오른쪽에서 돔 쪽으로 옮겨 가기). 전천 카메라 화면이 열린다
  const a5 = S('l104') - .3, end4 = a5 - a4, DOME = [760, 880];
  const SKY = (D, t, aur) => {
    D.stars(5, 210);
    D.layer(.25, () => B.aurora(D.g, -300, 2300, 800, 200, t, 'red', aur));
    D.layer(.5, () => G.hills(D.g, 790, '#2A3274', '#232A66', 4));
    let cam = null;
    D.layer(1, () => {
      const p = new Path2D(); p.moveTo(-700, 1500); p.lineTo(-700, 960); p.bezierCurveTo(100, 900, 400, 870, 900, 872); p.bezierCurveTo(1400, 874, 1900, 920, 2700, 1000); p.lineTo(2700, 1500); p.closePath();
      D.g.fillStyle = '#20265E'; D.g.fill(p);
      cam = ST.observatory(D.g, DOME[0], DOME[1] - 8, 110, { open: 1 });
      for (const [x, h] of [[200, 120], [290, 90], [1400, 110], [1490, 80], [1580, 130]]) G.tree(D.g, x, 905 + (x > 1000 ? 4 : 0), h, { col: '#2C5F77', colD: '#244E66', trunk: '#252B63' });
    });
    return cam;
  };
  const uC4 = wd('l103', '이천이십사') - a4, uI4 = Math.max(1.2, uC4 - 1.4), INS4 = [1430, 330, 190], z4 = [[0, .94], [end4, 1]];
  add(a4, {
    bg: 'night', cam: { at: [[0, [1260, 530]], [end4, [1000, 610]]], zoom: z4 }, fov: fovZ(80, z4),
    draw(D, u, t) {
      const camP = SKY(D, t, .55), sp = D.at(camP);
      D.screen((g) => SC.inset(g, sp[0], sp[1], INS4[0], INS4[1], INS4[2], seg(u, uI4, uI4 + .9), (gg, s) => ST.allSky(gg, INS4[2] * s, t, .85)));
      D.label([INS4[0] + INS4[2] * .5, INS4[1] + INS4[2] * .87], 0, 'MAY 2024', '보현산 전천 카메라', { t0: uI4 + .4, dx: -30, dy: 130 });
    },
    lupe: { at: [[0, [300, 330]]], size: 180, keys: { look: [[0, [.5, .6]], [uC4 - .6, [.9, -.4]]], smile: [[uC4 + .4, 0], [uC4 + .9, 1]] } },
  }, { type: 'cloud', d: 1.1 });
  fact(S('l103') + .3, E('l104') + .2, 'KASI · 2024');
  ev(a4 + uI4, 'servo'); ev(a4 + uC4 + .2, 'chime');

  // ════ 5) l104 — 물러나기 → 한반도: 보현산 점, 그리고 강원 화천. 화천에서 찍힌 붉은 오로라 사진(돋보기). 끝에 루페가 렌즈를 내민다
  const a6 = S('l105') - .3, end5 = a6 - a5;
  const M5 = mapBox(118, 137, 31, 44.5, MAP_SC, 127.6, 37.0), boh5 = M5.at(...BOH), hwa5 = M5.at(...HWA);
  const CAM5a = [960, 540], CAM5b = [935, 505], z5 = [[0, 1], [end5, 1.04]];
  const uB5 = Math.max(.6, wd('l104', '보현산의') - a5), uH5 = wd('l104', '화천') - a5, uG5 = Math.min(uH5 - .6, wd('l104', '그리고') - a5 - .2), INS5 = [560, 360, 165];
  const K5 = { look: [[0, [-.7, .3]], [uH5 - .6, [-.9, -.1]]], wide: [[uH5, 0], [uH5 + .3, .5]], zoom: [[end5 - 1.0, 0], [end5 - .6, 1]] };
  const LP5 = [1650, 330], LS5 = 190, P5 = lupePose(end5, K5, a6), LENS5 = lupeLens(LP5[0], LP5[1] + P5.dy * LS5, LS5, P5);
  add(a5, {
    bg: 'night', light: true, cam: { at: [[0, CAM5a], [end5, CAM5b]], zoom: z5 }, fov: fovZ(1.5e6, z5),
    draw(D, u, t) {
      D.layer(1, () => {
        const g = D.g; B.koreaMap(g, M5.box, M5.o);
        B.marker(g, boh5[0], boh5[1], 7 * (1 + .25 * Math.max(0, Math.sin(Math.PI * seg(u, uB5, uB5 + .6)))), C.sun);
        if (u > uG5) B.marker(g, hwa5[0], hwa5[1], 7 * Math.min(1, spr(u, uG5)), C.coral);
      });
      const hp = D.at(hwa5);
      D.screen((g) => SC.inset(g, hp[0], hp[1], INS5[0], INS5[1], INS5[2], seg(u, uH5 - .4, uH5 + .4), (gg, s) => photo(gg, INS5[2] * s, t)));
      D.label(hwa5, 1, 'HWACHEON', '강원 화천', { t0: uG5, dx: 90, dy: -80 });
    },
    lupe: { at: [[0, LP5]], size: LS5, keys: K5 },
  }, { type: 'out', at: scr(boh5, CAM5a, 1), d: 1.2 });
  ev(a5 + uB5, 'tick'); ev(a5 + uG5 + .1, 'tick'); ev(a5 + uH5 - .4, 'appear'); ev(a5 + end5 - 1.0, 'servo');

  // ════ 6) l105 — 렌즈 속으로 → 해 가까이(흑점이 많다, 활발한 때). 11년 주기, 정점을 막 지난 지금(주기 곡선 위 점)
  const a7 = S('l106') - .3, end6 = a7 - a6, SC6 = [560, 650], R6 = 520, z6 = [[0, 1], [end6, 1.03]];
  const u11 = wd('l105', '십일') - a6, uNow = wd('l105', '지금은') - a6;
  const SPOTS = [[-.7, .55, 6, 3], [-.1, .42, 5, 7], [2.5, .5, 6, 9], [-2.3, .62, 4, 12], [1.6, .66, 5, 15], [-1.35, .3, 4, 18]];
  add(a6, {
    bg: 'night', cam: { at: [[0, [960, 540]], [end6, [945, 548]]], zoom: z6 }, fov: fovZ(SUN(R6), z6),
    draw(D, u, t) {
      D.stars(103, 160);
      D.layer(1, () => {
        const g = D.g; B.sun(g, SC6[0], SC6[1], R6, { glow: .3 });
        for (const [a, at, n, sd] of SPOTS) ST.sunSpots(g, SC6[0], SC6[1], R6, a - u * .012, at, n, sd);
        ST.flareLoop(g, SC6[0], SC6[1], R6, -1.0, 70, t, .7);
      });
      D.screen((g) => { const at = N7.cycle(g, 1110, 660, 600, 130, 2, eo(seg(u, u11 + .2, uNow + .1))); if (u > uNow) { const p = at(.83); B.marker(g, p[0], p[1], 9 * Math.min(1, spr(u, uNow)), C.sun); } });
    },
  }, { type: 'lens', at: LENS5, d: 1.2 });
  big(a6 + u11 - .15, a7 + .1, '11', '년', { x: 1410, y: 400, tag: '해의 활동 주기' });
  fact(S('l105') + .2, E('l105') + .2, 'NASA · NOAA');
  ev(a6 + u11, 'hit', { kind: 'glock' }); ev(a6 + uNow + .05, 'tick');

  // ════ 7) l106 — 물러나기(해가 하늘 구석의 점으로) → 남쪽 한반도 지도: 루페의 시선이 제주로, '우주 날씨 예보' 링
  const a8 = S('l107') - .3, end7 = a8 - a7;
  const M7 = mapBox(118, 137, 31, 44.5, MAP_SC, 127.4, 34.9), jeju7 = M7.at(...JEJU), SUN7 = [1540, 190];
  const CAM7a = [960, 540], CAM7b = [935, 580], z7 = [[0, 1], [end7, 1.05]];
  const uS7 = Math.max(.6, wd('l106', '한국에도') - a7 - .2), uR7 = uS7 + .9, RING7 = scr(jeju7, CAM7b, 1.05);
  add(a7, {
    bg: 'night', light: true, cam: { at: [[0, CAM7a], [end7, CAM7b]], zoom: z7 }, fov: fovZ(1.5e6, z7),
    draw(D, u, t) {
      D.layer(1, () => { B.koreaMap(D.g, M7.box, M7.o); B.marker(D.g, jeju7[0], jeju7[1], 6, C.cream); });
      D.screen((g) => B.sun(g, SUN7[0], SUN7[1], 15, { glow: 1.2 }));
      D.sight(D.lupeLens(), D.at(jeju7), uS7, { dur: .8 });
      D.ring(jeju7, 1, 32, { t0: uR7, tag: 'JEJU', text: '우주 날씨 예보', dx: -1 });
    },
    lupe: { at: [[0, [1600, 560]]], size: 180, keys: { look: [[0, [-.3, -.7]], [uS7 - .3, [-.9, .4]]], point: [[0, null], [uR7, null], [uR7 + .3, scr(jeju7, CAM7a, 1.03)]] } },
  }, { type: 'out', at: SUN7, d: 1.2 });
  fact(S('l106') + .2, E('l107') + .2, '한국천문연구원');
  ev(a7 + uS7, 'sight', { n: 12, dur: .8 }); ev(a7 + uR7 + .15, 'lock');

  // ════ 8) l107 — 링으로 → 제주 낮, 연구소 지붕의 전파 안테나가 하루 동안 해를 따라 돈다(빠르게 흐르는 하루)
  const a9 = S('l108') - .3, end8 = a9 - a8, GY8 = 880, LX = 700, LW = 760, LH = 230;
  const uK8 = Math.max(.6, wd('l107', '국립전파연구원') - a8 - .3), uW8 = wd('l107', '지켜보죠') - a8 - .3;
  const sunAt8 = (u) => { const s = u / end8; return [1180 + 760 * s, 640 - 470 * Math.sin(Math.PI * (.15 + .7 * s))]; };
  const z8 = [[0, 1.08], [end8, 1]];
  add(a8, {
    bg: 'day', light: true, cam: { at: [[0, [1000, 570]], [end8, [1060, 530]]], zoom: z8 }, fov: fovZ(1920 / 30, z8),
    draw(D, u, t) {
      D.layer(.2, () => { G.sky(D.g, 'day', { horizon: 760 }); const s = sunAt8(u); B.sun(D.g, s[0], s[1], 34, { glow: .9, g1: C.day3, g2: C.day2 }); });
      D.layer(.3, () => G.skyClouds(D.g, 41, 5, { drift: t * 12, y0: 40, h: 260 }));
      D.layer(.4, () => shade(D.g, polyP([[-900, 820], [200, 600], [700, 470], [860, 450], [1020, 470], [1500, 600], [2900, 820], [2900, 1500], [-900, 1500]]), '#7E9EE6', '#6B8FE0', 0, -12));
      const sp = D.at(sunAt8(u), .2);
      D.layer(1, () => {
        const g = D.g;
        fillP(g, rrectP(-2000, GY8, 6000, 800, 0), C.mint); fillP(g, rrectP(-2000, GY8, 6000, 22, 0), C.mintD);
        for (const [x, h] of [[200, 150], [330, 120], [1700, 160], [1850, 120]]) G.tree(g, x, GY8 + 6, h);
        const roof = N7.lab(g, LX, GY8, LW, LH);
        for (const [x, s] of [[LX + LW - 170, 150], [LX + 170, 84]]) { const base = [x, roof[2]], pc = D.at([x, roof[2] - s * .95]); N7.dish(g, base[0], base[1], s, Math.atan2(sp[1] - pc[1], sp[0] - pc[0])); }
      });
      const dc = D.at([LX + LW - 170, GY8 - LH - 18 - 150 * .95]);
      D.sight(dc, sp, uW8, { dur: .6 });
      D.label([LX + 40, GY8 - LH - 18], 1, 'KSWC', '우주전파센터', { t0: uK8, dx: -60, dy: -150 });
    },
  }, { type: 'ring', at: RING7, d: 1.2 });
  ev(a8 + .5, 'servo'); ev(a8 + uW8, 'sight', { n: 10, dur: .6 });

  // ════ 9) l108 — 구름 띠 → 해와 지구 사이(화면 폭 1억 8천만 km). 태양 구름이 지구로. 지구 150만 km 앞 L1 위성은 돋보기로: 먼저 맞고 알린다
  const a10 = S('l109') - .3, end9 = a10 - a9, AUPX = 1920 / 1.8e11 * 1.496e11;
  const SUN9 = [175, 250], EAR9 = [175 + AUPX, 250], L1X = EAR9[0] - AUPX * .01;
  const uHit = wd('l108', '닿기') - a9, INS9 = [1230, 670, 200];
  const cmeR = (f) => 40 + Math.max(0, f - 560) * .05;
  const front9 = track([[0, 600], [uHit, L1X], [uHit + 2.4, EAR9[0] - 4]]);
  const fIn = track([[uHit - 1.8, -330], [uHit, -110], [uHit + 2.4, 112]]);
  const K9 = { look: [[0, [.7, -.6]], [1.0, [.9, .3]]], zoom: [[.6, 0], [1.0, 1]], wide: [[uHit, 0], [uHit + .3, .6]] };
  const LP9 = [520, 640], LS9 = 180, P9 = lupePose(end9, K9, a10), LENS9 = lupeLens(LP9[0], LP9[1] + P9.dy * LS9, LS9, P9);
  const l1View = (g, R, u, t) => {
    const k = R / 200, sx = -110 * k, ex = 112 * k;
    line(g, [[-R, 0], [R, 0]], C.n3, 2, [3, 10]);
    const f = fIn(u) * k, r = 95 * k; if (u > uHit - 1.8) B.cme(g, f - r * .7, 0, r, 0, 6);
    B.satellite(g, sx, 0, 15 * k, 0);
    ST.flash(g, sx, 0, 34 * k, seg(u, uHit, uHit + .8));
    if (u > uHit + .1) SC.sight(g, [sx, -22 * k], [ex, -22 * k], u, uHit + .1, { col: C.mint, dur: .35, gap: 20, r: 4.5 });
    B.marker(g, ex, 0, 7 * k, C.blue);
  };
  add(a9, {
    bg: 'night', cam: { at: [[0, [960, 540]], [end9, [975, 535]]], zoom: [[0, 1], [end9, 1.02]] }, fov: fovZ(1.8e11, [[0, 1], [end9, 1.02]]),
    draw(D, u, t) {
      D.stars(105, 200);
      D.layer(1, () => { const g = D.g, f = front9(u), r = cmeR(f); line(g, [SUN9, EAR9], C.n3, 2, [3, 12]); B.cme(g, f - r * .7, SUN9[1], r, 0, 6); });
      D.screen((g) => {
        const s = D.at(SUN9), e = D.at(EAR9);
        B.sun(g, s[0], s[1], 9, { glow: 2.2 }); B.marker(g, e[0], e[1], 7, C.blue);
        SC.inset(g, e[0], e[1], INS9[0], INS9[1], INS9[2], seg(u, .3, 1.1), (gg, k) => l1View(gg, INS9[2] * k, u, t));
      });
      D.label([INS9[0] - INS9[2] * .68, INS9[1] - INS9[2] * .68], 0, 'L1', '150만 km 앞 감시 위성', { t0: 1.0, dx: -40, dy: -70 });
    },
    lupe: { at: [[0, LP9]], size: LS9, keys: K9 },
  }, { type: 'cloud', d: 1.1 });
  fact(S('l108') + .2, E('l109') + .2, 'NOAA');
  ev(a9 + .4, 'servo'); ev(a9 + uHit, 'ring'); ev(a9 + uHit + .3, 'hit', { kind: 'glock' });

  // ════ 10) l109 — 렌즈 속으로 → 1859년 밤, 전신줄을 따라가기: 애자에서 불꽃이 튄다(하늘엔 붉은 오로라)
  const a11 = S('l110') - .3, end10 = a11 - a10, GY10 = 900, PH = 560, POLES = [-500, 300, 1100, 1900, 2700];
  const insAt = (x) => [[x - PH * .26 * .82, GY10 - PH + PH * .045], [x + PH * .26 * .82, GY10 - PH + PH * .045]];
  const INS10 = POLES.map(insAt);
  const uW10 = Math.max(.8, wd('l109', '전신줄') - a10), uF10 = Math.max(uW10 + 1, wd('l109', '불꽃') - a10);
  const SPARKS = [[2, 0, uW10 + .1], [2, 1, uW10 + .7], [3, 0, uF10], [1, 1, uF10 + .35], [3, 1, uF10 + .8]];
  const z10 = [[0, 1], [end10, 1.04]];
  add(a10, {
    bg: 'night', cam: { at: [[0, [640, 540]], [end10, [1330, 520]]], zoom: z10 }, fov: fovZ(1920 / 80, z10),
    draw(D, u, t) {
      D.layer(.2, () => G.sky(D.g, 'night', { horizon: 840 }));
      D.stars(107, 190);
      D.layer(.3, () => B.aurora(D.g, -600, 2800, 720, 360, t, 'red', .4));
      D.layer(.45, () => G.hills(D.g, 800, '#2A3274', '#232A66', 6));
      D.layer(1, () => {
        const g = D.g;
        fillP(g, rrectP(-2000, GY10, 6000, 800, 0), '#262150'); fillP(g, rrectP(-2000, GY10, 6000, 30, 0), '#2F2A5E');
        POLES.forEach((x) => N7.telePole(g, x, GY10, PH));
        for (let i = 0; i + 1 < INS10.length; i++) for (const s of [0, 1]) BO.wire(g, INS10[i][s], INS10[i + 1][s], 26, C.mist, 3);
        for (const [pi, si, ts] of SPARKS) { const [x, y] = INS10[pi][si]; ST.flash(g, x, y, 46, seg(u, ts, ts + .7)); if (u > ts && u < ts + .5) sparkle(g, x, y - 8, 44 * Math.sin(Math.PI * (u - ts) / .5), C.sun); }
      });
      D.label(INS10[2][0], 1, '1859', '전신줄의 불꽃', { t0: 1.3, dx: -90, dy: -150 });
    },
  }, { type: 'lens', at: LENS9, d: 1.2 });
  clock(a10, null);
  SPARKS.forEach(([, , ts], i) => ev(a10 + ts, i % 2 ? 'click' : 'strike'));

  // ════ 11) l110 — 물러나기 → 지금의 지구: 위성들은 제 궤도를 고요히 돈다. 예보가 오면 미리 방패 링. 서울에 링
  const a12 = S('l111') - .3, end11 = a12 - a11, EP11 = [800, 590], ER11 = 360, V11 = { lon: 127, lat: 28 };
  const SP11 = B.earthAt(EP11[0], EP11[1], ER11, V11, ...SEOUL);
  const CAM11a = [960, 540], CAM11b = [930, 556], z11 = [[0, 1], [end11, 1.05]];
  const uP11 = Math.max(1, wd('l110', '미리') - a11), uR11 = end11 - 1.1, RING11 = scr(SP11, CAM11b, 1.05);
  add(a11, {
    bg: 'night', cam: { at: [[0, CAM11a], [end11, CAM11b]], zoom: z11 }, fov: fovZ(EARTH(ER11), z11),
    draw(D, u, t) {
      D.stars(109, 190);
      D.layer(1, () => {
        const g = D.g;
        B.earth(g, EP11[0], EP11[1], ER11, { ...V11, sun: [-1, -.3], phase: .9, lights: .8, clouds: 14, cloudT: t });
        B.orbit(g, EP11[0], EP11[1], ER11 * 1.08, ER11 * 1.08, 0, C.mist, { dash: [2, 10], w: 2 });
        for (let i = 0; i < 4; i++) { const a = -2.7 + i * .85 + t * .02; B.satellite(g, EP11[0] + Math.cos(a) * ER11 * 1.08, EP11[1] + Math.sin(a) * ER11 * 1.08, 11, a + Math.PI / 2); }
        RC.shieldRing(g, SP11[0], SP11[1], 46, Math.min(1.12, spr(u, uP11)));
      });
      D.ring(SP11, 1, 30, { t0: uR11 });
    },
    lupe: { at: [[0, [1620, 420]]], size: 210, keys: { look: [[0, [-.9, .2]]], smile: [[.6, 0], [1.1, 1]], hop: [uP11 + .2] } },
  }, { type: 'out', at: scr(SP11, CAM11a, 1), d: 1.2 });
  clock(a11, '지금');
  ev(a11 + uP11, 'appear'); ev(a11 + uP11 + .2, 'pop'); ev(a11 + uR11 + .15, 'lock');

  // ════ 12) l111 — 링으로 → 베란다(평소 불빛, 하늘엔 별): 가족이 나와 북쪽 하늘을 올려다본다. 사람에서 하늘 쪽으로 틸트하며 물러나기
  const a13 = S('l112') - .3, end12 = a13 - a12, uN12 = Math.max(1.8, wd('l111', '북쪽') - a12);
  const K12 = { look: [[0, [-.6, .5]], [uN12, [.4, -.8]]], smile: [[uN12, 0], [uN12 + .5, .9]], zoom: [[end12 - 1.0, 0], [end12 - .6, 1]] };
  const LP12 = [1720, 260], LS12 = 180, P12 = lupePose(end12, K12, a13), LENS12 = lupeLens(LP12[0], LP12[1] + P12.dy * LS12, LS12, P12);
  const z12 = [[0, 1.2], [end12, .88]];
  add(a12, {
    bg: 'night', cam: { at: [[0, [640, 760]], [end12, [1280, 470]]], zoom: z12 }, fov: fovZ(12, z12),
    draw(D, u, t) {
      D.layer(.3, () => G.sky(D.g, 'night', { horizon: 900 }));
      D.stars(112, 210);
      D.layer(.3, () => G.hills(D.g, 840, C.n3, '#283070', 4));
      const wk = eo(seg(u, .1, 1.6)), up = u > 1.6, kp = u > uN12 - .2, mood = u > uN12 ? 'smile' : 'calm';
      D.layer(1, () => {
        const g = D.g;
        FLOORS.forEach((y, i) => {
          BO.balconyBack(g, FX0, FX1, y, FLH, { lit: true });
          if (i === 2) {
            const off = 300 * (1 - wk), ph = t * 1.6;
            G.person(g, 430 - off, y, AH, up ? 'up' : 'walk', { ...DAD, phase: ph, mood });
            G.person(g, 600 - off, y, CH, kp ? 'point' : up ? 'up' : 'walk', { ...KID, phase: ph + .3, mood: kp ? 'wow' : 'calm' });
            G.person(g, 780 - off, y, MH, up ? 'up' : 'walk', { ...MOM, phase: ph + .6, mood });
          }
          BO.railing(g, FX0, FX1, y, RAIL);
        });
        fillP(g, rrectP(FX1, -1200, 70, 3200, 0), '#232A66');
      });
    },
    lupe: { at: [[0, LP12]], size: LS12, keys: K12 },
  }, { type: 'ring', at: RING11, d: 1.2 });
  ev(a12 + .4, 'wind', { d: 4 }); ev(a12 + end12 - 1.0, 'servo');

  // ════ 13) l112 — 렌즈 속으로 → 서울 밤하늘(북쪽에 옅은 붉은 오로라). 루페가 '관측루페'에서 손을 흔든다. 끝 제목
  const uW13 = Math.max(.8, wd('l112', '관측루페였습니다') - a13 - .2), z13 = [[0, 1.0], [10, 1.05]];
  add(a13, {
    bg: 'night', light: true, cam: { at: [[0, [960, 410]], [10, [975, 395]]], zoom: z13 }, fov: fovZ(FOV_APT, z13),   // light: 끝 제목을 밤색 판 위에(뒤가 도시라 복잡하다)
    draw(D, u, t) { seoulScene(D, t, { seed: 113, ak: .75 * eo(seg(u, .2, 2.2)) }); },
    lupe: { at: [[0, [300, 620]]], size: 200, keys: {
      look: [[0, [.4, -.4]], [uW13 - .4, [.5, -.3]], [uW13, [0, .1]]], hop: [uW13], smile: [[uW13, 0], [uW13 + .4, 1]],
      armR: [[uW13 + .1, .35], [uW13 + .4, 2.5], [uW13 + .7, 2.0], [uW13 + 1.0, 2.6], [uW13 + 1.3, 2.0], [uW13 + 1.6, 2.6], [uW13 + 2.1, .35]],
    } },
  }, { type: 'lens', at: LENS12, d: 1.2 });
  ev(a13 + uW13, 'pop');
  title(a13 + .4, E('l112') + 3.5, '서울 하늘의 붉은 오로라', '관측루페 #0002');
}
