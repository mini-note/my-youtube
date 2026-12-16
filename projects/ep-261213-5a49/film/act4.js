// 4막 — 불 꺼진 서울의 오로라 (l49~l69). 새벽 2시 서울 아파트 단지 → 송전탑: 흔들리는 자기장이 땅과 전선에 전류를 →
// 변전소 변압기 → 달아오르고 보호 장치가 끊는다 → 1989 퀘벡(90초, 600만 명) → 캐링턴은 더 남쪽까지, 한국은 낮은 위도 →
// 이 이야기의 정전: 창문 불빛이 한 줄씩 → 베란다의 가족 → 산 너머 붉은 커튼 → 아이의 질문 → 오해 깨기(두 겹 방패: 자기장·공기층,
// X선과 알갱이는 높은 하늘에서 멈춘다) → 위험한 건 전선과 위성 → 담요를 두른 가족.
import { C, circleP, fillP, line, rrectP } from '../kit/flat.js';
import * as B from '../kit/bodies.js';
import * as G from '../kit/ground.js';
import * as ST from '../kit/storm.js';
import * as BO from '../kit/blackout.js';
import { lupeLens, lupePose } from '../kit/lupe.js';

const D2R = Math.PI / 180;
const EARTH = (r) => 1920 / r * 6.371e6;
const fovZ = (base, zk) => zk.map(([u, z]) => [u, base / z]);
// 카메라(세계 점 at, 배율 z)가 층 f 의 세계 점 p 를 화면 어디에 두는가
const scrF = (p, at, z, f = 1) => { const zf = Math.pow(z, f), cx = 960 + (at[0] - 960) * f, cy = 540 + (at[1] - 540) * f; return [(p[0] - cx) * zf + 960, (p[1] - cy) * zf + 540]; };
const scr = (p, at, z) => scrF(p, at, z, 1);
const POLE = [-72, 80], SEOUL = B.CITY.서울, QUEBEC = [-71.2, 46.8];

// ── 가족(이 편의 옷 색: 아빠 짙은 청록, 엄마 겨자, 아이 연두)
const DAD = { top: '#1E6E68', low: C.ink, hair: C.hair };
const MOM = { top: '#D8A31A', low: '#3A3F86', hair: '#3B2A4A', long: true };
const KID = { top: '#8CCB3E', low: '#3A3F86', body: 'child' };
const NB1 = { top: C.blueD, low: C.ink }, NB2 = { top: C.lilacD, low: '#3A3F86', long: true };

// ── 아파트 단지(서울 장면의 앞 층, 세계 1 = 화면 1px 에서 한 층 26px = 2.8 m → 화면 폭 약 210 m)
const FH = 26, BASE = 1110, M_PX = FH / 2.8, FOV_APT = 1920 / M_PX;
const BLOCKS = [{ x: -300, w: 320, f: 16 }, { x: 150, w: 300, f: 13 }, { x: 600, w: 340, f: 17 }, { x: 1080, w: 300, f: 14 }, { x: 1500, w: 320, f: 16 }, { x: 1950, w: 300, f: 13 }, { x: 2380, w: 320, f: 15 }];
const CITY = { y: 760, night: true, tower: 760, spire: 1320 };

// ── 베란다(사람 크기, 1 m = 160px → 화면 폭 12 m)
const FLOORS = [4, 452, 900, 1348], FLH = 448, FX0 = -1400, FX1 = 1500, RAIL = 176;
const AH = 280, MH = 266, CH = 192;

export function build(add, K, F) {
  const { S, E, wd, ev, chapter, clock, fact, myth, big, seg, eo, spr, track } = K;
  const hash = K.hash;

  // 막 카드(앞 막 문장이 끝나는 자리에서 열려 l49 를 덮는다). 흐른 시간은 다음 날 02:00
  const ch0 = E('l48') - .7, ch1 = ch0 + 5.4;
  chapter(ch0, ch1, '4막', 'T+18시간', '불 꺼진 서울의 오로라');
  clock(ch1 - .2, 'T+18시간');

  // ── 서울 그림: 하늘 · 별 · (오로라) · 도시(먼 층) · 단지(앞 층)
  const baseLit = (i, r, c) => hash(i * 97.3 + r * 13.1 + c * 7.7) < .55;
  const sos = (i, r, c) => hash(i * 31.7 + r * 5.3 + c * 17.9 + 3) < .05;   // 정전 뒤에도 켜진 몇 창(손전등·비상등)
  const seoulScene = (D, t, o = {}) => {
    D.layer(.2, () => G.sky(D.g, 'night', { horizon: 760 }));
    D.stars(o.seed ?? 63, 200);
    if ((o.ak ?? 0) > 0) D.layer(.3, () => B.aurora(D.g, -700, 2700, 600, 470, t, 'red', o.ak));
    D.layer(.5, () => { G.seoul(D.g, { ...CITY, lights: o.city ?? 1 }); o.onCity?.(D.g); });
    // 오른쪽 아래 계기판 자리의 창은 끈다(글자가 노란 창과 겹치지 않게)
    const calm = (b, r, c) => { const p = D.at([b.x + (c + .5) * b.w / 6, BASE - b.f * FH + (r + .5) * FH]); return p[0] > 1380 && p[1] > 850; };
    D.layer(1, () => BLOCKS.forEach((b, i) => BO.aptBlock(D.g, b.x, BASE, b.w, b.f, FH, 6, (r, c) => !calm(b, r, c) && (o.lit ? o.lit(i, b.f - 1 - r, r, c) : baseLit(i, r, c)))));
  };
  const blockWin = (bi, fl, c) => { const b = BLOCKS[bi], r = b.f - 1 - fl, cw = b.w / 6; return [b.x + c * cw + cw / 2, BASE - b.f * FH + r * FH + FH * .22 + FH * .26]; };

  // ── 베란다 그림: 먼 하늘(오로라·산) + 아파트 벽면 네 층 + 사람
  const balcony = (D, t, ak, people) => {
    D.layer(.3, () => G.sky(D.g, 'night', { horizon: 900 }));
    D.stars(66, 170);
    D.layer(.3, () => { B.aurora(D.g, 1100, 3800, 780, 560, t, 'red', ak); G.hills(D.g, 840, C.n3, '#283070', 4); });
    D.layer(1, () => {
      const g = D.g;
      FLOORS.forEach((y, i) => { BO.balconyBack(g, FX0, FX1, y, FLH, { lit: i === 3 }); people(g, i, y); BO.railing(g, FX0, FX1, y, RAIL); });
      fillP(g, rrectP(FX1, -1200, 70, 3200, 0), '#232A66');
    });
  };

  // ════ 1) l49 — (카드 뒤에서 시작) 새벽 2시 서울, 불 켜진 단지. 왼쪽→오른쪽 따라가기. 능선의 송전탑에 링
  const a1 = S('l49') - .4, a2 = wd('l50', '전선에도') - .2, end1 = a2 - a1, z1 = [[0, 1], [end1, 1.03]], CAM1 = [1000, 510];
  const PY1 = [[1560, 402], [1760, 417]], RING1 = scrF([1560, 372], CAM1, 1.03, .5), uR1 = end1 - 1.3;
  add(a1, {
    bg: 'night', cam: { at: [[0, [860, 525]], [end1, CAM1]], zoom: z1 }, fov: fovZ(FOV_APT, z1),
    draw(D, u, t) {
      seoulScene(D, t, {
        onCity: (g) => {
          const arms = PY1.map(([x, y]) => BO.pylon(g, x, y, 80));
          BO.wire(g, arms[0][1], arms[1][1], 10, C.mist, 1.6); BO.wire(g, arms[0][0], arms[1][0], 10, C.mist, 1.6);
          BO.wire(g, [1300, 430], arms[0][0], 12, C.mist, 1.6); BO.wire(g, arms[1][1], [2100, 450], 12, C.mist, 1.6);
        },
      });
      D.ring([1560, 372], .5, 34, { t0: uR1 });
    },
  });
  ev(a1 + uR1 + .15, 'lock');

  // ════ 2) l50 — 링으로 → 송전탑 줄. 하늘의 자기장 선이 흔들리고, 땅과 긴 전선에 전류가 흐른다. 변전소에 링
  const a3 = wd('l51', '큰') - .3, end2 = a3 - a2, z2 = [[0, 1], [end2, 1.06]], CAM2 = [1250, 600];
  const uC2 = Math.max(.6, wd('l50', '전류') - a2), uR2 = end2 - 1.2, SUB2 = [1950, 726], RING2 = scr(SUB2, CAM2, 1.06);
  const GY2 = 780, PX2 = [150, 900, 1650];
  add(a2, {
    bg: 'night', cam: { at: [[0, [760, 560]], [end2, CAM2]], zoom: z2 }, fov: fovZ(350, z2),
    draw(D, u, t) {
      D.layer(.2, () => G.sky(D.g, 'night', { horizon: 780 }));
      D.stars(64, 190);
      D.layer(.6, () => BO.fieldWaves(D.g, 1100, 780, [380, 520, 660], t, 1 + 2 * seg(u, 0, 1.5)));
      D.layer(1, () => {
        const g = D.g;
        BO.soil(g, -800, 2800, GY2, 600);
        const kG = eo(seg(u, .1, 1.1)); BO.currentFlow(g, [[-600, 820], [2600, 820]], t, kG, 13); BO.currentFlow(g, [[2600, 868], [-600, 868]], t + .4, kG, 13);
        BO.fence(g, 1840, 2080, GY2, 46);
        const tops = BO.transformer(g, 1950, GY2, 120, 70, 0, { plate: false });
        const arms = PX2.map((x) => BO.pylon(g, x, GY2, 360));
        const kW = eo(seg(u, uC2, uC2 + 1));
        for (const s of [0, 1]) {
          const w1 = BO.wire(g, [-500, arms[0][s][1] + 20], arms[0][s], 40), w2 = BO.wire(g, arms[0][s], arms[1][s], 60), w3 = BO.wire(g, arms[1][s], arms[2][s], 60);
          BO.currentFlow(g, [...w1, ...w2, ...w3], t + s * .3, kW, 12);
        }
        const w4 = BO.wire(g, arms[2][1], tops[1], 30); BO.currentFlow(g, w4, t, kW, 12);
      });
      D.label([1275, 604], 1, 'CURRENT', '유도 전류', { t0: Math.max(.5, uC2 - .4), dx: -60, dy: -170 });
      D.ring(SUB2, 1, 46, { t0: uR2 });
    },
  }, { type: 'ring', at: RING1, d: 1.2 });
  ev(a2 + .3, 'rumble', { d: 2 }); ev(a2 + uR2 + .15, 'lock');

  // ════ 3) l51 — 링으로 → 변전소: 큰 변압기에 원래 없던 전류가 섞여 든다. 보호 장치에 링
  const a4 = S('l52') - .3, end3 = a4 - a3, z3 = [[0, 1], [end3, 1.04]], CAM3 = [990, 600];
  const uL3 = Math.max(.3, wd('l51', '변압기') - a3 - .2), uM3 = Math.max(1.2, wd('l51', '섞여') - a3 - .6), uR3 = end3 - 1.2;
  const BRK3 = [1500, 900 - 2.05 * 120 + 120 * .45], RING3 = scr(BRK3, CAM3, 1.04);
  add(a3, {
    bg: 'night', cam: { at: [[0, [930, 560]], [end3, CAM3]], zoom: z3 }, fov: fovZ(36, z3),
    draw(D, u, t) {
      D.layer(.2, () => G.sky(D.g, 'night', { horizon: 900 }));
      D.stars(65, 160);
      D.layer(1, () => {
        const g = D.g;
        fillP(g, rrectP(-800, 900, 3600, 600, 0), '#262150'); fillP(g, rrectP(-800, 900, 3600, 40, 0), '#2F2A5E');
        BO.fence(g, -600, 2600, 900, 160);
        for (const x of [480, 1320]) fillP(g, rrectP(x - 10, 110, 20, 790, 3), '#454C92');
        fillP(g, rrectP(460, 100, 880, 22, 4), '#5B62A8');
        const tops = BO.transformer(g, 900, 900, 640, 330, .3 * seg(u, uM3, end3));
        const k = eo(seg(u, uM3, uM3 + .8));
        tops.forEach((p, i) => { const w = BO.wire(g, [600 + i * 200, 122], p, 18); BO.currentFlow(g, w, t + i * .2, k, 13); });
        BO.breaker(g, 1500, 900, 120, 0);
      });
      D.label([1150, 640], 1, 'TRANSFORMER', '변압기', { t0: uL3, dx: 230, dy: -190 });
      D.ring(BRK3, 1, 40, { t0: uR3 });
    },
    lupe: { at: [[0, [300, 330]]], size: 180, keys: { look: [[0, [.8, .3]], [uL3, [.9, .5]]], zoom: [[uL3, 0], [uL3 + .4, 1]] } },
  }, { type: 'ring', at: RING2, d: 1.2 });
  ev(a3 + uL3, 'servo'); ev(a3 + uM3, 'tick'); ev(a3 + uR3 + .15, 'lock');

  // ════ 4) l52 — 링으로 → 사람 크기: 달아오르는 변압기(색이 바뀐다), 작업복 사람, 보호 장치가 전기를 끊는다
  const a5 = S('l53') - .3, end4 = a5 - a4, z4 = [[0, 1], [end4, 1.04]];
  const uH4 = .3, uH4e = Math.max(1.6, wd('l52', '달아오르면', true) - a4 + .3), uB4 = wd('l52', '끊습니다') - a4, uP4 = Math.max(1.4, wd('l52', '보호') - a4 - .6);
  const heat4 = track([[uH4, 0], [uH4e, .85]]);
  add(a4, {
    bg: 'night', cam: { at: [[0, [940, 560]], [end4, [900, 570]]], zoom: z4 }, fov: fovZ(12, z4),
    draw(D, u, t) {
      D.layer(.2, () => G.sky(D.g, 'night', { horizon: 860 }));
      D.stars(67, 140);
      const off = Math.min(1, spr(u, uB4));
      D.layer(1, () => {
        const g = D.g;
        fillP(g, rrectP(-800, 860, 3600, 600, 0), '#262150'); fillP(g, rrectP(-800, 860, 3600, 40, 0), '#2F2A5E');
        BO.transformer(g, 400, 860, 1300, 680, heat4(u), { plate: true });
        BO.heatLines(g, 400, 190, 1100, t, u < uB4 ? seg(u, uH4 + .6, uH4e) : Math.max(0, 1 - (u - uB4) * 1.5));
        const hot = u > uH4 + 1, mood = u > uB4 + .5 ? 'calm' : hot ? 'worry' : 'calm';
        G.person(g, 1420, 860, AH, u > uB4 - .2 && u < uB4 + 1.2 ? 'point' : 'stand', { top: C.blue, low: C.ink, flip: true, mood });
        BO.breaker(g, 1620, 860, 150, off);
      });
      D.label([1620, 560], 1, null, '보호 장치 작동', { t0: uP4, dx: -110, dy: -310 });
    },
  }, { type: 'ring', at: RING3, d: 1.2 });
  ev(a4 + uB4, 'click'); ev(a4 + uB4 + .08, 'strike');

  // ── 지구 원판(5~7): 퀘벡이 보이는 밤쪽. 1989년 3월, 퀘벡 둘레만 불빛이 꺼진다
  const EX = 960, EY = 600, ER = 470, QV = { lon: -74, lat: 38 };
  const QP = B.earthAt(EX, EY, ER, QV, ...QUEBEC), OFFC = B.earthAt(EX, EY, ER, QV, -71, 51);
  const EV = { ...QV, sun: [-1, -.2], phase: 1.55, clouds: 6 };
  const earthQ = (D, t, k) => {
    D.stars(68, 190);
    D.layer(1, () => {
      const g = D.g;
      B.earth(g, EX, EY, ER, { ...EV, lights: 1, cloudT: t });
      if (k > 0) { g.save(); g.clip(circleP(OFFC[0], OFFC[1], ER * .2 * k)); B.earth(g, EX, EY, ER, { ...EV, lights: 0, cloudT: t }); g.restore(); }
      B.marker(g, QP[0], QP[1], 6, k > .5 ? C.coral : C.sun);
    });
  };

  // ════ 5) l53 — 물러나기 → 지구: 실제로 1989년 3월, 캐나다 퀘벡. 퀘벡에 링
  const a6 = S('l54') - .3, end5 = a6 - a5, z5 = [[0, 1], [end5, 1.03]], CAM5a = [960, 560];
  const uQ5 = Math.max(1.3, wd('l53', '퀘벡') - a5 - .3);
  add(a5, {
    bg: 'night', cam: { at: [[0, CAM5a], [end5, [985, 545]]], zoom: z5 }, fov: fovZ(EARTH(ER), z5),
    draw(D, u, t) {
      earthQ(D, t, 0);
      D.ring(QP, 1, 36, { t0: uQ5, tag: 'QUEBEC', text: '캐나다 퀘벡', dx: 1 });
    },
    lupe: { at: [[0, [300, 300]]], size: 190, keys: { look: [[0, [.6, .3]], [uQ5, [.9, .1]]], wide: [[uQ5, 0], [uQ5 + .3, .6]] } },
  }, { type: 'out', at: scr(QP, CAM5a, 1), d: 1.2 });
  ev(a5 + uQ5 + .15, 'lock');
  fact(S('l53') + .1, E('l55') + .2, 'NOAA · 1989');

  // ════ 6) l54 — 퀘벡으로 밀기: 90초도 안 돼 전력망 전체가 멈춘다(퀘벡 둘레 불빛이 꺼진다)
  const a7 = S('l55') - .3, end6 = a7 - a6, z6 = [[0, 1.45], [end6, 1.52]];
  const CAM6a = [QP[0] - 190, QP[1] + 40], CAM6b = [QP[0] - 205, QP[1] + 30];
  const uO6 = Math.max(.6, wd('l54', '전력망') - a6), uO6e = Math.max(uO6 + 1.5, wd('l54', '멈췄습니다', true) - a6);
  add(a6, {
    bg: 'night', cam: { at: [[0, CAM6a], [end6, CAM6b]], zoom: z6 }, fov: fovZ(EARTH(ER), z6),
    draw(D, u, t) { earthQ(D, t, eo(seg(u, uO6, uO6e))); },
  });
  big(Math.max(a6 + .4, wd('l54', '구십') - .1), a7 - .1, '90', '초', { x: 420, y: 300, tag: '전력망이 멈추기까지' });

  // ════ 7) l55 — 더 가까이(퀘벡은 왼쪽): 600만 명이 9시간 가까이
  // 물러나며 지구를 왼쪽으로: 꺼진 퀘벡 자리가 한눈에, 숫자는 오른쪽 빈 우주에
  const a8 = S('l56') - .3, end7 = a8 - a7, z7 = [[0, 1.02], [end7, .96]], CAM7a = [EX + 430, EY - 30];
  add(a7, {
    bg: 'night', cam: { at: [[0, CAM7a], [end7, [EX + 450, EY - 20]]], zoom: z7 }, fov: fovZ(EARTH(ER), z7),
    draw(D, u, t) { earthQ(D, t, 1); },
    lupe: { at: [[0, [1500, 650]]], size: 180, keys: { look: [[0, [-.9, -.3]]], tilt: [[.6, 0], [1.1, -12]] } },
  });
  big(Math.max(a7 + .3, wd('l55', '육백만') - .1), a8 + .2, '600', '만 명', { x: 1460, y: 330, tag: '약 9시간 정전' });

  // ════ 8) l56 — 물러나기 → 북극 쪽에서 본 지구: 1989년의 오로라 띠, 캐링턴급은 더 남쪽까지(점선)
  const a9 = S('l57') + .3, end8 = a9 - a8, EX8 = 960, EY8 = 620, ER8 = 440, PV = { lon: -75, lat: 60 }, z8 = [[0, 1.12], [end8, 1]], CAM8a = [960, 560];
  const QP8 = B.earthAt(EX8, EY8, ER8, PV, ...QUEBEC), uC8 = Math.max(.6, wd('l56', '캐링턴') - a8 - .5), D1859 = 62;
  const edge8 = ST.bandEdge(EX8, EY8, ER8, PV, POLE, D1859, 1);
  add(a8, {
    bg: 'night', cam: { at: [[0, CAM8a], [end8, [960, 600]]], zoom: z8 }, fov: fovZ(EARTH(ER8), z8),
    draw(D, u, t) {
      D.stars(69, 190);
      const dC = 34 + (D1859 - 34) * eo(seg(u, uC8, uC8 + 1.4));
      D.layer(1, () => {
        const g = D.g;
        B.earth(g, EX8, EY8, ER8, { ...PV, sun: [-1, -.2], phase: 1.5, lights: 1, clouds: 7, cloudT: t });
        ST.auroraBand(g, EX8, EY8, ER8, PV, { pole: POLE, d0: 14, d1: 34, t, col: 'red' });
        if (u > uC8) bandLine(g, EX8, EY8, ER8, PV, POLE, dC, C.cream, 6 / D.cam.zoom, [10 / D.cam.zoom, 12 / D.cam.zoom]);
        B.marker(g, QP8[0], QP8[1], 5, C.coral);
      });
      D.label(edge8, 1, 'CARRINGTON', '더 남쪽까지', { t0: uC8 + .2, dx: 110, dy: -70 });
    },
  }, { type: 'out', at: scr(QP8, CAM8a, 1.12), d: 1.2 });
  ev(a8 + uC8, 'whoosh', { d: 1.2 });

  // ════ 9) l57 — 아시아 쪽: 오로라 띠는 북쪽, 한국은 더 낮은 위도. 북→남 따라가기, 서울에 링
  const a10 = S('l58') - .3, end9 = a10 - a9, EX9 = 960, EY9 = 640, ER9 = 520, KV = { lon: 118, lat: 50 }, z9 = [[0, 1.15], [end9, 1.1]], CAM9 = [975, 640];
  const SP9 = B.earthAt(EX9, EY9, ER9, KV, ...SEOUL), uK9 = Math.max(.7, wd('l57', '위도') - a9), uR9 = end9 - 1.2, RING9 = scr(SP9, CAM9, 1.1);
  add(a9, {
    bg: 'night', cam: { at: [[0, [960, 380]], [end9, CAM9]], zoom: z9 }, fov: fovZ(EARTH(ER9), z9),
    draw(D, u, t) {
      D.stars(70, 190);
      D.layer(1, () => {
        const g = D.g;
        B.earth(g, EX9, EY9, ER9, { ...KV, sun: [-1, -.1], phase: 1.45, lights: 1, clouds: 9, cloudT: t });
        ST.auroraBand(g, EX9, EY9, ER9, KV, { pole: POLE, d0: 18, d1: 40, t, col: 'red' });
        B.marker(g, SP9[0], SP9[1], 6, C.cream);
      });
      D.label(SP9, 1, 'KOREA', '더 낮은 위도', { t0: uK9, dx: 100, dy: -60 });
      D.ring(SP9, 1, 40, { t0: uR9 });
    },
    lupe: { at: [[0, [1690, 300]]], size: 180, keys: { look: [[0, [-.6, -.6]], [uK9 - .5, [-.8, .6]]], point: [[0, null], [uK9 - .4, null], [uK9, scr(SP9, CAM9, 1.1)]] } },
  });
  ev(a9 + uK9, 'tick'); ev(a9 + uR9 + .15, 'lock');

  // ════ 10) l58 — 링으로 → 서울 단지(불 켜짐): 이 이야기의 가정
  const a11 = S('l59') - .3, end10 = a11 - a10, z10 = [[0, 1.5], [end10, 1.56]];
  add(a10, {
    bg: 'night', cam: { at: [[0, [760, 870]], [end10, [800, 860]]], zoom: z10 }, fov: fovZ(FOV_APT, z10),
    draw(D, u, t) {
      seoulScene(D, t, {});
      D.label(blockWin(2, 16, 3), 1, null, '이 이야기의 가정', { t0: 1.4, dx: 80, dy: -110 });
    },
  }, { type: 'ring', at: RING9, d: 1.2 });

  // ════ 11) l59 — 앞에서 본 두 동: 창문 불빛이 꼭대기 층부터 한 줄씩 꺼진다. 먼 도시도 어두워진다. 침묵. 베란다 하나에 링
  const a12 = S('l60') - .3, end11 = a12 - a11, z11 = [[0, 2.6], [end11, 2.52]], CAM11 = [800, 875];
  const tA = S('l59') + .2, tB = E('l59') + .1, floorsOn = (t) => 17 - Math.ceil(17 * seg(t, tA, tB));
  const RW11 = blockWin(2, 4, 2), uR11 = Math.min(E('l59') - .45 - a11, end11 - 1.4), RING11 = scr(RW11, CAM11, 2.52);
  add(a11, {
    bg: 'night', cam: { at: [[0, [800, 885]], [end11, CAM11]], zoom: z11 }, fov: fovZ(FOV_APT, z11),
    draw(D, u, t) {
      const on = floorsOn(t);
      seoulScene(D, t, { city: 1 - .9 * seg(t, tA, tB + .6), lit: (i, fl, r, c) => sos(i, r, c) || (baseLit(i, r, c) && fl < on) });
      D.ring(RW11, 1, 30, { t0: uR11 });
    },
  });
  for (let i = 0; i < 5; i++) ev(tA + (tB - tA) * (i + .5) / 5, 'click');
  ev(a11 + uR11 + .15, 'lock'); ev(E('l59') + .05, 'silence', { d: 1.8 });

  // ── 사람(베란다): 위층 이웃 둘
  const neighbors = (g, mood = 'wow') => { G.person(g, 250, FLOORS[1], AH, 'up', { ...NB1, mood }); G.person(g, 1010, FLOORS[1], MH, 'point', { ...NB2, mood, flip: false }); };

  // ════ 12) l60 — 링으로 → 베란다: 가족이 나와 북쪽 하늘을 본다(아래에서 위로 따라가기). 위층 이웃도
  const a13 = S('l61') - .3, end12 = a13 - a12, uUp12 = Math.max(1.9, wd('l60', '하늘을') - a12 - .4);
  add(a12, {
    bg: 'night', cam: { at: [[0, [760, 820]], [1.2, [780, 800]], [end12, [900, 590]]], zoom: [[0, 1.12], [end12, 1.14]] }, fov: fovZ(12, [[0, 1.12], [end12, 1.14]]),
    draw(D, u, t) {
      const wk = eo(seg(u, .15, 1.9)), pose = (dx) => (wk < 1 ? 'walk' : 'up'), mood = u > uUp12 ? 'wow' : 'calm';
      balcony(D, t, .3, (g, i, y) => {
        if (i === 1) neighbors(g, u > uUp12 ? 'wow' : 'calm');
        if (i !== 2) return;
        const off = 320 * (1 - wk);
        G.person(g, 430 - off, y, AH, pose(), { ...DAD, phase: t * 1.6, mood });
        G.person(g, 600 - off, y, CH, pose(), { ...KID, phase: t * 1.6 + .3, mood });
        G.person(g, 780 - off, y, MH, pose(), { ...MOM, phase: t * 1.6 + .6, mood });
      });
    },
  }, { type: 'ring', at: RING11, d: 1.2 });
  ev(a12 + .4, 'wind', { d: 4 });

  // ════ 13) l61 — 물러나기 → 불 꺼진 서울: 산 너머로 붉은 커튼이 드러난다(단지에서 하늘로 틸트하며 물러나기)
  const a14 = S('l62') - .3, end13 = a14 - a13, z13 = [[0, 1.25], [end13, 1]], CAM13a = [960, 700];
  const uA13 = Math.max(1.4, wd('l61', '붉은') - a13 - .3), OUT13 = scr(blockWin(2, 4, 2), CAM13a, 1.25);
  const LP13 = [1660, 640], LS13 = 170, K13 = { look: [[0, [-.4, .3]], [uA13 - .4, [-.6, -.7]]], wide: [[uA13, 0], [uA13 + .3, 1]], blush: [[uA13 + .5, 0], [uA13 + 1, 1]] };
  add(a13, {
    bg: 'night', cam: { at: [[0, CAM13a], [end13, [980, 470]]], zoom: z13 }, fov: fovZ(FOV_APT, z13),
    draw(D, u, t) {
      const off = (i, fl, r, c) => sos(i, r, c);
      seoulScene(D, t, { city: .1, ak: eo(seg(u, .5, uA13 + 1.2)), lit: off });
      D.label([640, 215], .3, 'RED AURORA', '붉은 오로라', { t0: Math.min(uA13 - .6, 1.6), dx: 140, dy: -80 });
    },
    lupe: { at: [[0, LP13]], size: LS13, keys: K13 },
  }, { type: 'out', at: OUT13, d: 1.2 });
  ev(a13 + uA13, 'sparkle'); ev(a13 + uA13 + .1, 'hit', { kind: 'harp' });
  const P13 = lupePose(end13, K13, a14), LENS13 = lupeLens(LP13[0], LP13[1] + P13.dy * LS13, LS13, P13);

  // ════ 14) l62 — 렌즈 속으로 → 아이 가까이: 아이가 하늘을 가리키며 묻는다(걱정), 엄마가 안는다
  const a15 = S('l63') - .3, end14 = a15 - a14, z14 = [[0, 1.7], [end14, 1.77]], uQ14 = Math.max(1.4, wd('l62', '저') - a14);
  add(a14, {
    bg: 'night', cam: { at: [[0, [650, 700]], [end14, [630, 710]]], zoom: z14 }, fov: fovZ(12, z14),
    draw(D, u, t) {
      balcony(D, t, 1, (g, i, y) => {
        if (i === 1) neighbors(g);
        if (i !== 2) return;
        G.person(g, 430, y, AH, 'up', { ...DAD, mood: 'wow' });
        G.person(g, 600, y, CH, u > uQ14 - .6 ? 'point' : 'up', { ...KID, mood: u > uQ14 - .6 ? 'worry' : 'wow' });
        G.person(g, 780, y, MH, u > uQ14 + .6 ? 'hold' : 'up', { ...MOM, flip: u > uQ14 + .6, mood: 'calm' });
      });
    },
  }, { type: 'lens', at: LENS13, d: 1.2 });

  // ════ 15) l63 — 조금 물러나기: 가족과 붉은 하늘. 흔한 오해(사람을 직접 다치게 한다?)
  const a16 = S('l64') - .3, end15 = a16 - a15, z15 = [[0, .82], [end15, .79]];
  add(a15, {
    bg: 'night', cam: { at: [[0, [880, 560]], [end15, [900, 575]]], zoom: z15 }, fov: fovZ(12, z15),
    draw(D, u, t) {
      balcony(D, t, 1, (g, i, y) => {
        if (i === 1) neighbors(g);
        if (i !== 2) return;
        G.person(g, 430, y, AH, 'up', { ...DAD, mood: 'calm' });
        G.person(g, 600, y, CH, 'up', { ...KID, mood: 'worry' });
        G.person(g, 780, y, MH, 'hold', { ...MOM, flip: true, mood: 'calm' });
      });
    },
    lupe: { at: [[0, [200, 520]]], size: 160, keys: { look: [[0, [.6, .2]], [1, [.85, -.7]]], tilt: [[1.2, 0], [1.7, -10]] } },   // 오른쪽 오로라를 가리지 않게 왼쪽 빈 난간 앞
  });
  myth(S('l63'), wd('l64', '방패', true) + .6, '태양폭풍이 사람을 직접 다치게 한다?', wd('l64', '하지만'));

  // ── 자기권(3막과 같은 자리): 지구(밤쪽 오른쪽), 눌린 자기장, 왼쪽에서 오는 태양풍 알갱이
  const MX = 1150, MY = 560, MR = 80, MV = { lon: 60, lat: 18 }, SQ = .85, FRONT = MX - MR * 5.15 * (1 - .35 * SQ);
  const KP = B.earthAt(MX, MY, MR, MV, ...SEOUL);

  // ════ 16) l64~l65 앞 — 물러나기 → 자기권: 첫째 방패, 자기장. 지구에 링
  const a17 = wd('l65', '공기층') - .3, end16 = a17 - a16, z16 = [[0, 1.06], [end16, 1]], CAM16a = [1060, 560], CAM16b = [1090, 560];
  const uS16 = Math.max(1.4, wd('l64', '방패') - a16 - .4), uR16 = end16 - 1.25, RING16 = scr([MX, MY], CAM16b, 1);
  add(a16, {
    bg: 'night', cam: { at: [[0, CAM16a], [end16, CAM16b]], zoom: z16 }, fov: fovZ(EARTH(MR), z16),
    draw(D, u, t) {
      D.stars(46, 180);
      D.layer(1, () => {
        const g = D.g;
        BO.solarWind(g, -700, MY, FRONT, 340, t, { r: 6 });
        B.magnetosphere(g, MX, MY, MR, Math.PI, SQ + .03 * Math.sin(t * 2), { t, w: u > uS16 ? 5 : 3.5 });
        B.earth(g, MX, MY, MR, { ...MV, sun: [-1, 0], phase: 1, lights: 1, clouds: 5, cloudT: t });
      });
      D.label([965, MY + 140], 1, 'SHIELD 1', '자기장', { t0: uS16, dx: -190, dy: 100 });
      D.ring([MX, MY], 1, 120, { t0: uR16 });
    },
    lupe: { at: [[0, [1720, 260]]], size: 180, keys: { look: [[0, [-.8, .3]]], point: [[0, null], [uS16, null], [uS16 + .4, scr([965, MY + 140], CAM16a, 1.03)]] } },
  }, { type: 'out', at: scr(KP, CAM16a, 1.06), d: 1.2 });
  ev(a16 + uS16, 'appear'); ev(a16 + uR16 + .15, 'lock');

  // ── 땅과 공기층 옆모습(17~18): 1 km = 1.6px(화면 폭 1,200 km), 땅 반지름은 실제 비율, 공기층 100 km
  const PK = 1.6, RX = 6371 * PK, GC = [960, 830 + RX], AIR = 100 * PK, FOV_X = 1.2e6;
  const stopY = (x) => GC[1] - Math.sqrt(Math.max(0, (RX + AIR * .85) ** 2 - (x - GC[0]) ** 2));
  const limb = (D, t, kRain) => {
    D.stars(72, 200);
    D.layer(1, () => {
      const g = D.g;
      BO.airLayer(g, GC[0], GC[1], RX, AIR);
      ST.globeSide(g, GC[0], GC[1], RX, 18);
      BO.rainStop(g, -500, 2400, -700, stopY, t, { k: kRain, n: 80, speed: 620 });
    });
  };

  // ════ 17) l65 끝~l66 — 링으로 → 둘째 방패, 두꺼운 공기층. X선과 빠른 알갱이가 높은 하늘에서 멈춘다
  const a18 = S('l67') - .6, end17 = a18 - a17, z17 = [[0, 1], [end17, 1.03]];
  const uX17 = Math.max(1.4, wd('l66', '엑스선') - a17 - .2);
  add(a17, {
    bg: 'night', cam: { at: [[0, [960, 560]], [end17, [960, 600]]], zoom: z17 }, fov: fovZ(FOV_X, z17),
    draw(D, u, t) {
      limb(D, t, eo(seg(u, uX17 - .2, uX17 + 1.2)));
      D.label([560, stopY(560) + 40], 1, 'SHIELD 2', '공기층', { t0: .6, dx: -120, dy: -200 });
    },
    lupe: { at: [[0, [1690, 300]]], size: 180, keys: { look: [[0, [-.4, .7]]], zoom: [[uX17, 0], [uX17 + .4, 1]] } },
  }, { type: 'ring', at: RING16, d: 1.2 });
  ev(a17 + .6, 'appear'); ev(a17 + uX17, 'servo');
  for (let i = 0; i < 4; i++) ev(a17 + uX17 + .9 + i * .8, 'tick');

  // ════ 18) l67 — 물러나기(같은 자리): 땅 위 사람에겐 닿지 않는다. NASA
  const a19 = S('l68') - .3, end18 = a19 - a18, z18 = [[0, 1.03], [end18, .64]], CAM18b = [960, 720];
  const GP = [960, 830], uG18 = 1.1;
  add(a18, {
    bg: 'night', cam: { at: [[0, [960, 600]], [end18, CAM18b]], zoom: z18 }, fov: fovZ(FOV_X, z18),
    draw(D, u, t) {
      limb(D, t, 1);
      const p = D.at(GP); D.screen((g) => B.marker(g, p[0], p[1] - 4, 6, C.cream));
      D.label(GP, 1, null, '땅 위 사람에겐 안 닿는다', { t0: uG18, dx: 90, dy: 120 });
    },
    lupe: { at: [[0, [1690, 300]]], size: 180, keys: { look: [[0, [-.5, .5]]], smile: [[uG18 + 1, 0], [uG18 + 1.5, .8]] } },
  });
  fact(S('l67') + .1, E('l67') + .2, 'NASA');
  ev(wd('l67', '닿지'), 'chime');

  // ════ 19) l68 — 물러나기 → 지구: 위험한 건 몸이 아니라 전선과 위성(링 둘)
  const a20 = S('l69') + .4, end19 = a20 - a19, EX19 = 960, EY19 = 600, ER19 = 420, V19 = { lon: 127, lat: 28 }, z19 = [[0, 1], [end19, 1.06]], CAM19a = [960, 560], CAM19b = [990, 530];
  const SP19 = B.earthAt(EX19, EY19, ER19, V19, ...SEOUL), GRID = ['서울', '대전', '대구', '부산'].map((c) => B.earthAt(EX19, EY19, ER19, V19, ...B.CITY[c]));
  const satAt = (i, u) => { const a = [-2.35, -1.05, -.35][i] + u * .03; return [EX19 + Math.cos(a) * ER19 * 1.08, EY19 + Math.sin(a) * ER19 * 1.08, a]; };
  const uW19 = Math.max(.9, wd('l68', '전선') - a19 - .1), uS19 = Math.max(uW19 + .8, wd('l68', '위성') - a19 - .1), RING19 = scr(SP19, CAM19b, 1.06);
  add(a19, {
    bg: 'night', cam: { at: [[0, CAM19a], [end19, CAM19b]], zoom: z19 }, fov: fovZ(EARTH(ER19), z19),
    draw(D, u, t) {
      D.stars(73, 190);
      D.layer(1, () => {
        const g = D.g;
        B.earth(g, EX19, EY19, ER19, { ...V19, sun: [-1, -.1], phase: 1.2, lights: 1, clouds: 10, cloudT: t });
        line(g, GRID.map((p) => [p[0], p[1]]), C.mint, 3);
        GRID.forEach((p) => fillP(g, rrectP(p[0] - 4, p[1] - 4, 8, 8, 2), C.mint));
        B.orbit(g, EX19, EY19, ER19 * 1.08, ER19 * 1.08, 0, C.mist, { dash: [2, 10], w: 2 });
        for (let i = 0; i < 3; i++) { const s = satAt(i, u); B.satellite(g, s[0], s[1], 11, s[2] + Math.PI / 2); }
      });
      const s1 = satAt(1, u);
      D.ring(SP19, 1, 34, { t0: uW19, text: '전선', dx: -1 });
      D.ring([s1[0], s1[1]], 1, 30, { t0: uS19, text: '위성', dx: 1 });
    },
    lupe: { at: [[0, [300, 330]]], size: 180, keys: { look: [[0, [.8, .2]]], point: [[0, null], [uW19, null], [uW19 + .3, scr(SP19, CAM19a, 1.02)], [uS19, scr(satAt(1, uS19), CAM19a, 1.04)]] } },
  }, { type: 'out', at: scr([EX19, EY19 - ER19], CAM19a, 1), d: 1.2 });
  ev(a19 + uW19 + .15, 'lock'); ev(a19 + uS19 + .15, 'lock');

  // ════ 20) l69 — 링으로 → 담요를 두른 가족이 앉아 하늘을 올려다본다. 천천히 물러나기(다음 막 카드가 덮는다)
  const end20 = 7, z20 = [[0, 1], [end20, .76]];
  add(a20, {
    bg: 'night', cam: { at: [[0, [900, 640]], [end20, [1180, 470]]], zoom: z20 }, fov: fovZ(12, z20),
    draw(D, u, t) {
      const sm = u > 2.4;
      balcony(D, t, 1, (g, i, y) => {
        if (i === 1) neighbors(g, 'smile');
        if (i !== 2) return;
        G.person(g, 430, y, AH, 'sit', { ...DAD, lookUp: true, mood: sm ? 'smile' : 'calm' });
        BO.blanket(g, 430, y - 218, 170, 210, C.lilac, C.lilacD);
        G.person(g, 590, y, CH, 'sit', { ...KID, lookUp: true, mood: sm ? 'smile' : 'wow' });
        BO.blanket(g, 590, y - 114, 120, 110, C.sand, C.sandD);
        G.person(g, 760, y, MH, 'sit', { ...MOM, lookUp: true, mood: 'calm' });
        BO.blanket(g, 760, y - 208, 166, 200, C.lilac, C.lilacD);
      });
    },
  }, { type: 'ring', at: RING19, d: 1.2 });
  ev(a20 + .5, 'wind', { d: 5 });
}

// 지구 원판(x, y, r, view) 위에 극(pole)에서 각거리 d 인 둘레를 점선으로(보이는 쪽만)
function bandLine(g, x, y, r, view, pole, d, col, w, dash) {
  const pr = B.ortho(view.lon, view.lat); let run = [];
  const flush = () => { if (run.length > 1) line(g, run, col, w, dash); run = []; };
  for (let i = 0; i <= 200; i++) { const [lo, la] = ST.fromPole(pole, d, (i / 200) * Math.PI * 2); const [px, py, c] = pr(lo, la); if (c > .03) run.push([x + px * r, y + py * r]); else flush(); }
  flush();
}
