// 4막 · 사흘 뒤 · 한강이 거꾸로 흐른다 (l46–l61) — 반전
// 노을 강변의 사람들(바다가 서울을 덮는 상상) → 한강 하구 단면: 밀물 높이가 상류로 갈수록 낮아진다 → 언덕 동네 → 서울 낮: 물높이가 강둑 아래에서 멈춘다(오해 줄 긋기)
// → 쉼 → 루페 "바로 한강" → 하구 지도의 신곡수중보 → 수중보 단면: 커진 밀물이 넘는다 → 한강의 물결이 거꾸로 → 강변 도로가 잠긴다
// → 땅속 하수관 → 빗물 출구가 막히고 골목에 물 → 루페 렌즈 속 아침 집: 준호 씨와 물때표 → 강을 거슬러 오르는 물의 벽 → 숨 쉬는 한강
import { C, TAU, rng, clamp, lerp, circleP, ellipseP, rrectP, polyP, blobP, fillP, shade, line, ring as ringL } from '../kit/flat.js';
import * as B from '../kit/bodies.js';
import * as G from '../kit/ground.js';
import { lupeLens, lupePose } from '../kit/lupe.js';

// ── 이 막의 작은 부품(단색 면 + 그림자 한 단계)
const KX = Math.cos(37 * Math.PI / 180);
function mapDef(lon0, lon1, lat0, lat1, sc) {
  return { box: [0, 0, (lon1 - lon0) * KX * sc, (lat1 - lat0) * sc], o: { lon0, lon1, lat0, lat1 }, at: (lon, lat) => [(lon - lon0) * KX * sc, (lat1 - lat) * sc], mpp: 111320 / sc };
}
// 화살표: (x0,y0) → (x1,y1), 굵기 w
function arrow(g, x0, y0, x1, y1, w, col = C.cream, colD = C.creamD) {
  const L = Math.hypot(x1 - x0, y1 - y0); if (L < 3) return;
  const hl = Math.min(L * .55, w * 2.1);
  g.save(); g.translate(x0, y0); g.rotate(Math.atan2(y1 - y0, x1 - x0));
  shade(g, polyP([[0, -w / 2], [L - hl, -w / 2], [L - hl, -w * 1.2], [L, 0], [L - hl, w * 1.2], [L - hl, w / 2], [0, w / 2]]), col, colD, 0, -w * .28);
  g.restore();
}
// 집(작게): 단색 벽 + 지붕 + 문
function house(g, x, y, w, h, col, roof, colD = '#C9B79A') {
  shade(g, rrectP(x, y - h, w, h, 3), col, colD, -6, 0);
  fillP(g, polyP([[x - 10, y - h + 2], [x + w / 2, y - h - h * .55], [x + w + 10, y - h + 2]]), roof);
  fillP(g, rrectP(x + w * .35, y - h * .55, w * .3, h * .55, 3), '#7A5A8C');
}
// 차(옆): 몸통 + 지붕 + 바퀴, 앞이 왼쪽
function car(g, x, y, L, col, colD) {
  const h = L * .3;
  shade(g, rrectP(x - L / 2, y - h, L, h * .62, h * .2), col, colD, 0, -h * .14);
  shade(g, rrectP(x - L * .3, y - h * 1.45, L * .55, h * .55, h * .2), col, colD, 0, -h * .1);
  fillP(g, rrectP(x - L * .25, y - h * 1.33, L * .2, h * .38, 4), '#4A579E'); fillP(g, rrectP(x + L * .0, y - h * 1.33, L * .2, h * .38, 4), '#4A579E');
  for (const k of [-.3, .3]) { fillP(g, circleP(x + k * L, y - h * .36, h * .36), C.ink); fillP(g, circleP(x + k * L, y - h * .36, h * .14), C.mist); }
  fillP(g, rrectP(x - L / 2 - 2, y - h * .78, 12, 8, 3), C.sun);
}
// 물결 줄(단색 짧은 띠): 물 면 아래로
const RIPS = (() => { const R = rng(4404), a = []; for (let i = 0; i < 60; i++) a.push([R() * 5200 - 1600, R(), 60 + R() * 110]); return a; })();
function ripples(g, x0, x1, top, depth, t, col = C.day3, sp = 24) {
  for (const [x, r, w] of RIPS) { const xx = x + ((t * sp * (.6 + r)) % 400); if (xx < x0 || xx > x1) continue; const yy = top + 22 + r * depth; fillP(g, rrectP(xx, yy, w, 6, 3), col); }
}
// 비(짧은 크림 빗금): 화면 좌표 사각형 안
const RAIN = (() => { const R = rng(5150), a = []; for (let i = 0; i < 90; i++) a.push([R(), R(), .7 + R() * .6]); return a; })();
// 넥타이(사람 가슴): G.person 과 같은 비율 계산
function tie(g, x, y, h, flip, col = C.cream, colD = C.creamD) {
  const s = h / 180, f = flip ? -1 : 1, shY = -70 - 72, tx = x + f * 2 * s, y0 = y + (shY + 3) * s;
  fillP(g, polyP([[tx - 5 * s, y0], [tx + 5 * s, y0], [tx + 3 * s, y0 + 8 * s], [tx - 3 * s, y0 + 8 * s]]), colD);
  fillP(g, polyP([[tx - 3 * s, y0 + 8 * s], [tx + 3 * s, y0 + 8 * s], [tx + 6 * s, y0 + 44 * s], [tx, y0 + 52 * s], [tx - 6 * s, y0 + 44 * s]]), col);
}

export function build(add, K, F) {
  const { S, E, wd, ev, chapter, clock, myth, fact, seg, eo, track } = K;
  // 카메라 도우미(act3 와 같은 식). scrF 는 시차 층 f 의 세계 점 → 화면 점
  const cm = (atK, zK) => {
    const at = track(atK), lz = track(zK.map(([u, z]) => [u, Math.log(z)])); const z = (u) => Math.exp(lz(u));
    const scrF = (p, f, u) => { const c = at(u), zz = Math.pow(z(u), f), Cx = 960 + (c[0] - 960) * f, Cy = 540 + (c[1] - 540) * f; return [(p[0] - Cx) * zz + 960, (p[1] - Cy) * zz + 540]; };
    return { cam: { at: atK, zoom: zK }, at, z, scr: (p, u) => scrF(p, 1, u), scrF };
  };
  const fovK = (F0, zK) => zK.map(([u, z]) => [u, F0 / z]);

  // ── 시각(숏 경계는 문장·낱말 시각에서)
  const a1 = S('l46') - .4, ch0 = S('l46') - .3, ch1 = ch0 + 5.3;
  const aB = S('l48') - .3, aC1 = S('l49') - .3, aC2 = S('l50') - .3, aD = S('l51') - .5, aE = S('l52') - .3, aF = S('l53') - .3;
  const aG = S('l54') - .3, aH = S('l55') - .3, aI1 = S('l56') - .3, aI2 = S('l57') - .3, aJ1 = S('l58') - .3, aJ2 = S('l59') - .3, aK = S('l60') - .3, aL = S('l61') - .3;

  chapter(ch0, ch1, '4막', '사흘 뒤', '한강이 거꾸로 흐른다');
  clock(ch0, '사흘 뒤');
  myth(S('l47'), E('l50'), '바다가 서울을 통째로 덮는다?', S('l50') + 1.2);

  // ── 4-1 (l46–l47) 노을 강변: 사람들이 서쪽(바다 쪽)을 본다 → '바다가 서울을 덮는' 상상의 물(빗금 + 점선)이 도시 위로 오른다
  const durA = aB - a1, uSea = wd('l47', '바다가') - a1, uIn = ch1 - a1 - 1.2;
  const seaA = track([[0, 0], [uSea, 0], [uSea + 2.6, 1]]);
  const zA = [[0, 1.0], [durA, 1.07]], camA = cm([[0, [960, 540]], [durA, [900, 520]]], zA);
  const walkA = track([[0, 300], [uIn + 1.8, 560]]);
  add(a1, {
    bg: 'dusk', light: true, cam: camA.cam, fov: fovK(17, zA),
    draw(D, u, t) {
      const g = D.g, k = eo(seaA(u)), lv = lerp(650, 300, k);
      D.layer(.2, () => G.sky(g, 'dusk', { horizon: 640 }));
      D.layer(.4, () => {
        G.seoul(g, { y: 650, seed: 41 });
        if (k > 0) {   // 상상의 바다: 빗금 띠 + 점선 물 면(반투명 없이)
          for (let y = lv + 18; y < 650; y += 30) fillP(g, rrectP(-700, y, 3400, 10, 5), C.blue);
          line(g, [[-700, lv], [2700, lv]], C.cream, 6, [22, 16]);
        }
      });
      D.layer(1, () => {
        fillP(g, rrectP(-400, 862, 2800, 600, 0), C.rock); fillP(g, rrectP(-400, 862, 2800, 14, 0), C.rockD);
        for (let x = -300; x < 2400; x += 150) fillP(g, rrectP(x, 790, 10, 76, 4), C.ink);
        fillP(g, rrectP(-400, 786, 2800, 10, 5), C.ink);
        const wow = u > uSea + 1.2, x0 = walkA(u), walking = u < uIn + 1.8;
        G.person(g, x0, 880, 196, walking ? 'walk' : (wow ? 'point' : 'stand'), { top: '#9BD35A', low: C.ink, flip: true, phase: t * 1.6, mood: wow ? 'wow' : 'worry' });
        G.person(g, 820, 880, 184, wow ? 'up' : 'stand', { top: C.coral, low: C.lilacD, long: true, hair: '#3A2E5E', flip: true, mood: 'worry' });
        G.person(g, 960, 880, 120, wow ? 'up' : 'stand', { body: 'child', top: C.mint, low: C.ink, flip: true, mood: wow ? 'wow' : 'worry' });
      });
    },
    lupe: { at: [[0, [1560, 470]]], size: 200, keys: { look: [[0, [-.8, .2]], [uSea, [-.6, -.4]]], wide: [[0, .1], [uSea + 1, .8]], tilt: [[0, 0], [uIn, -8]] } },
  });
  ev(a1 + uSea + .2, 'whoosh', { d: 2.2 });

  // ── 한강 하구 단면 세계(4-2): 세계 1px = 25m. 왼쪽 인천 바다 → 김포 → 오른쪽 서울
  const surfB = (x) => 640 - Math.max(0, x - 250) * .012;
  const bedB = (x) => x < 250 ? 920 : 920 - (x - 250) * .065;
  const hiB = (x) => surfB(x) - 230 * Math.exp(-Math.max(0, x - 150) / 780);
  const bankB = (x) => surfB(x) - 50 - (x / 2400) * 150 - 30 * Math.max(0, Math.sin(x / 140)) * (x > 1700 ? 2.2 : .6);
  const SEOUL_B = [2280, bankB(2280) - 20];
  // 4-2 (l48) 밀물이 한강을 거슬러 오르며(앞머리가 오른쪽으로) 높이가 낮아진다
  const durB = aC1 - aB, frontB = track([[.4, 60], [durB - 1.6, 2480]]);
  const LB = [1300, hiB(1300)], uLbl = Math.min(durB - 2.9, .4 + (1300 - 60) / 2420 * (durB - 2.0) + .2), lockB = durB - 1.0;
  const zB = [[0, .8], [1.3, 1.02], [durB, 1.12]], camB = cm([[0, [1200, 520]], [1.3, [760, 520]], [durB, [1780, 540]]], zB);
  add(aB, {
    bg: 'day', light: true, cam: camB.cam, fov: fovK(1920 * 25, zB),
    draw(D, u, t) {
      const g = D.g, xf = frontB(u);
      D.layer(.2, () => G.sky(g, 'day', { horizon: 520 }));
      D.layer(.35, () => G.skyClouds(g, 14, 9, { drift: t * 10, x0: -600, w: 3400, y0: -60, h: 260 }));
      D.layer(1, () => {
        // 먼 강둑(뒤): 인천 쪽은 낮고 서울 쪽은 높다(산과 언덕)
        const bk = [[-400, 1400]]; for (let x = -400; x <= 2700; x += 30) bk.push([x, Math.min(bankB(Math.max(260, x)), x < 260 ? 2000 : 9e9)]); bk.push([2700, 1400]);
        shade(g, polyP(bk.map(([x, y]) => [x, x < 260 && y > 1300 ? 1400 : y])), C.mint, C.mintD, 0, -10);
        // 인천 아파트(작게)·서울 남산 탑·아파트
        for (const [x, h] of [[330, 60], [380, 84], [430, 70]]) fillP(g, rrectP(x, bankB(x) - h, 34, h + 6, 3), C.cream);
        for (const [x, h] of [[1980, 70], [2040, 100], [2100, 80], [2380, 90], [2440, 66]]) fillP(g, rrectP(x, bankB(x) - h, 40, h + 8, 3), C.creamD);
        const tx = 2250, ty = bankB(2250); fillP(g, rrectP(tx - 4, ty - 120, 8, 120, 3), C.creamD); fillP(g, rrectP(tx - 13, ty - 112, 26, 20, 6), C.cream);
        // 물: 평소 강물(짙은 파랑) + 들어오는 밀물(파랑) + 물 면 줄
        const base = [[-400, 1400], [-400, surfB(-400)]]; for (let x = -400; x <= 2700; x += 30) base.push([x, surfB(x)]); base.push([2700, 1400]);
        fillP(g, polyP(base), C.blueD);
        if (xf > -300) {
          const tp = [[-400, surfB(-400) + 2], [-400, hiB(-400)]]; for (let x = -400; x <= xf; x += 20) tp.push([x, hiB(x)]);
          tp.push([xf + 70, surfB(xf + 70)]); fillP(g, polyP(tp), C.blue);
          const ln = []; for (let x = -400; x <= xf; x += 20) ln.push([x, hiB(x)]); ln.push([xf + 70, surfB(xf + 70)]); line(g, ln, C.cream, 6);
          // 앞머리 화살표(점점 가늘게)
          const w = lerp(34, 10, clamp(xf / 2400)); arrow(g, xf - 150, (hiB(xf) + surfB(xf)) / 2 + 30, xf + 40, (hiB(xf) + surfB(xf)) / 2 + 30, w);
        }
        // 강바닥
        const bed = [[-400, 1400]]; for (let x = -400; x <= 2700; x += 30) bed.push([x, bedB(x) + 8 * Math.sin(x / 90)]); bed.push([2700, 1400]);
        shade(g, polyP(bed), C.sand, C.sandD, 0, -12);
        // 바다의 배(왼쪽)
        g.save(); g.translate(60, surfB(60) - 3 + 4 * Math.sin(t * 2)); shade(g, polyP([[-50, -16], [56, -16], [44, 0], [-42, 0]]), C.coral, C.coralD, 0, -4); fillP(g, rrectP(-22, -34, 30, 18, 3), C.cream); g.restore();
      });
      D.label(LB, 1, 'HIGH TIDE', '밀물 높이', { t0: uLbl, dx: 60, dy: -150 });
      D.ring(SEOUL_B, 1, 36, { t0: lockB });
    },
    lupe: { at: [[0, [280, 470]]], size: 170, keys: { look: [[0, [.8, .2]]], point: [[0, null], [uLbl + .2, camB.scr(LB, uLbl + .6)], [lockB - .9, null]] } },
  }, { type: 'out', at: camB.scr(SEOUL_B, 0), d: 1.1 });
  ev(aB + .6, 'whoosh', { d: 3 }); ev(aB + uLbl, 'click'); ev(aB + lockB, 'lock');
  const ringB = camB.scr(SEOUL_B, durB);

  // ── 4-3 (l49) 서울은 산과 언덕의 도시: 언덕 동네 계단길을 오르는 사람 → 물러나며 뒤의 산이 드러난다
  const gyC = (x) => x < 200 ? 990 : 990 - (x - 200) * .42;
  const durC1 = aC2 - aC1, climbX = track([[0, 300], [durC1 - 1.3, 720]]);
  const zC1 = [[0, 1.55], [durC1, 1.0]], camC1 = cm([[0, [520, 820]], [durC1, [900, 560]]], zC1);
  const HOUSE_C = [[-200, 150, 110, C.cream, C.coral], [20, 130, 100, C.creamD, C.lilacD], [330, 140, 104, C.cream, C.coralD], [560, 120, 96, C.creamD, C.lilac], [820, 140, 100, C.cream, C.coral], [1060, 130, 96, C.creamD, C.coralD], [1300, 140, 104, C.cream, C.lilacD], [1540, 120, 92, C.creamD, C.coral]];
  add(aC1, {
    bg: 'day', light: true, cam: camC1.cam, fov: fovK(36, zC1),
    draw(D, u, t) {
      const g = D.g;
      D.layer(.2, () => G.sky(g, 'day', { horizon: 700 }));
      D.layer(.3, () => G.skyClouds(g, 23, 6, { drift: t * 10, y0: -40, h: 200 }));
      D.layer(.4, () => { fillP(g, blobP([[-800, 760], [-300, 260], [100, 380], [520, 120], [900, 320], [1300, 180], [1800, 420], [2400, 300], [2800, 760]]), '#7C62CF'); fillP(g, blobP([[-800, 800], [-200, 470], [400, 560], [1000, 420], [1600, 560], [2200, 450], [2800, 800]]), '#957AE8'); });
      D.layer(1, () => {
        shade(g, polyP([[-1000, gyC(-1000)], [200, gyC(200)], [2600, gyC(2600)], [2600, 2600], [-1000, 2600]]), '#6BC79E', '#55B28A', 0, -12);
        // 집은 언덕을 따라 계단처럼(받침 돌벽)
        for (const [x, w, h, c, r] of HOUSE_C) { const yb = gyC(x + w) + 4; if (gyC(x) - yb > 4) shade(g, rrectP(x, yb, w, gyC(x) - yb + 6, 2), C.rock, C.rockD, 0, -6); house(g, x, yb, w, h, c, r); }
        // 계단길
        for (let x = 210; x < 1700; x += 26) fillP(g, rrectP(x, gyC(x) - 2, 26, 6, 2), C.creamD);
        G.tree(g, 700, gyC(700), 160); G.tree(g, 1180, gyC(1180), 190);
        const x = climbX(u), walking = u < durC1 - 1.3;
        G.person(g, x, gyC(x) + 2, 92, walking ? 'walk' : 'stand', { top: C.coral, low: C.ink, phase: t * 1.4, mood: walking ? 'calm' : 'smile' });
      });
    },
    lupe: { at: [[0, [1620, 430]]], size: 190, keys: { look: [[0, [-.9, .5]], [2.4, [-.6, -.3]]], smile: [[0, .1], [durC1 - 1, .4]] } },
  }, { type: 'ring', at: ringB, d: 1.2 });

  // ── 4-4 (l50) 서울 낮 전경: 밀물에 강물이 오르지만 강둑 아래에서 멈춘다 → 오해에 줄
  const durC2 = aD - aC2, uR0 = .8, uR1 = Math.min(durC2 - 2.5, S('l50') + 1.0 - aC2);
  const lvC2 = track([[0, 880], [uR0, 880], [uR1, 790], [durC2, 786]]);
  const zC2 = [[0, 1.3], [durC2, .96]], camC2 = cm([[0, [1020, 800]], [durC2, [960, 540]]], zC2);
  add(aC2, {
    bg: 'day', light: true, cam: camC2.cam, fov: fovK(16000, zC2),
    draw(D, u, t) {
      const g = D.g, lv = lvC2(u) + (u > uR1 ? 3 * Math.sin((u - uR1) * 9) * Math.exp(-(u - uR1) * 2) : 0);
      D.layer(.2, () => G.sky(g, 'day', { horizon: 760 }));
      D.layer(.35, () => G.skyClouds(g, 33, 7, { drift: t * 10, y0: -20, h: 220 }));
      D.layer(1, () => {
        G.seoul(g, { y: 700, bridge: false, seed: 17, x0: -900, x1: 2900 });
        shade(g, rrectP(-900, 700, 3800, 100, 0), C.rock, C.rockD, 0, 0); fillP(g, rrectP(-900, 700, 3800, 12, 0), C.rockD);
        for (let x = -880; x < 2900; x += 120) fillP(g, rrectP(x, 730, 60, 8, 3), C.rockD);
        fillP(g, rrectP(-900, lv, 3800, 900, 0), C.blue); ripples(g, -900, 2900, lv, 220, t);
        fillP(g, rrectP(-900, lv - 4, 3800, 8, 4), C.sun);
      });
    },
    lupe: { at: [[0, [330, 400]]], size: 200, keys: { look: [[0, [.7, .7]], [uR1, [.5, .2]]], smile: [[0, 0], [uR1 + .3, .35]], blink: [uR1 + .5] } },
  }, { type: 'out', at: camC2.scr([380, 380], 0), d: 1.1 });
  ev(aC2 + uR0, 'wave'); ev(aC2 + uR1, 'tick');
  ev(E('l50') + .15, 'silence', { d: 1.2 });

  // ── 4-5 (l51) 루페 크게: "예상 못 한 곳" 놀람 → "바로 한강" 시선 점선 → 한강 다리에 링
  const durD = aE - aD, uW = wd('l51', '무너집니다') - aD, uBa = wd('l51', '바로') - aD, lockD = Math.min(durD - .9, wd('l51', '한강입니다') - aD + .2);
  const zD = [[0, 1.0], [durD, 1.1]], camD = cm([[0, [960, 540]], [durD, [1080, 600]]], zD);
  const BRD = [1320, 790];
  add(aD, {
    bg: 'dusk', light: true, cam: camD.cam, fov: fovK(20000, zD),
    draw(D, u, t) {
      const g = D.g;
      D.layer(.2, () => G.sky(g, 'dusk', { horizon: 690 }));
      D.layer(.5, () => G.seoul(g, { y: 720, seed: 29 }));
      D.sight(D.lupeLens(), D.at(BRD, .5), uBa + .2, { dur: .7 });
      D.ring(BRD, .5, 40, { t0: lockD });
    },
    lupe: { at: [[0, [560, 450]]], size: 280, keys: { look: [[0, [.2, .1]], [uW, [0, 0]], [uBa, [.9, .6]]], wide: [[0, 0], [uW - .25, .1], [uW, 1], [uBa + .6, .7]], zoom: [[0, 0], [uBa, 0], [uBa + .4, 1]], hop: [uW], blink: [1.0] } },
  });
  ev(aD + uW, 'pop'); ev(aD + uBa, 'hit', { kind: 'timp' }); ev(aD + uBa, 'servo'); ev(aD + uBa + .2, 'sight', { n: 12, dur: .7 }); ev(aD + lockD, 'lock');
  const ringD = camD.scrF(BRD, .5, durD);

  // ── 4-6 (l52) 한강 하구 지도: 밀물이 하구로 들어와 신곡수중보까지(화살표가 수중보에서 멈춘다)
  const ME = mapDef(126.35, 127.15, 37.35, 37.85, 3443);
  const HAN = [[126.585, 37.758], [126.62, 37.762], [126.68, 37.73], [126.72, 37.68], [126.772, 37.628], [126.81, 37.60], [126.86, 37.575], [126.90, 37.548], [126.93, 37.53], [126.97, 37.515], [127.01, 37.52], [127.05, 37.527], [127.09, 37.52], [127.13, 37.535], [127.2, 37.55]].map(([a, b]) => ME.at(a, b));
  const WEIR_I = 4, WEIR = HAN[WEIR_I];
  const cum = [0]; for (let i = 1; i < HAN.length; i++) cum.push(cum[i - 1] + Math.hypot(HAN[i][0] - HAN[i - 1][0], HAN[i][1] - HAN[i - 1][1]));
  const along = (s) => { let i = 1; while (i < HAN.length - 1 && cum[i] < s) i++; const k = clamp((s - cum[i - 1]) / (cum[i] - cum[i - 1])), A = HAN[i - 1], Bq = HAN[i]; return [lerp(A[0], Bq[0], k), lerp(A[1], Bq[1], k), Math.atan2(Bq[1] - A[1], Bq[0] - A[0])]; };
  const durE = aF - aE, uSg = Math.max(.8, wd('l52', '신곡수중보까지') - aE - .6), lockE = durE - 1.1;
  const zE = [[0, 1.0], [durE, 1.32]], camE = cm([[0, [880, 560]], [durE, [WEIR[0] + 10, WEIR[1] - 20]]], zE);
  add(aE, {
    bg: C.n3, cam: camE.cam, fov: fovK(ME.mpp * 1920, zE),
    draw(D, u, t) {
      const g = D.g;
      D.layer(1, () => {
        B.koreaMap(g, ME.box, { ...ME.o, sea: C.n3, land: C.mint, landD: C.mintD });
        line(g, HAN.slice(0, WEIR_I + 1), C.blue, 40); line(g, HAN.slice(WEIR_I), C.blue, 28);
        // 밀물 화살표: 하구에서 수중보까지 흐르다 거기서 멈춘다
        const sp = 150, sW = cum[WEIR_I];
        for (let k = 0; k < 7; k++) { const s = ((u * 170 + k * sp) % (sW + 60)) - 40; if (s < 0 || s > sW - 20) continue; const [x, y, a] = along(s); const L = 46; arrow(g, x - Math.cos(a) * L / 2, y - Math.sin(a) * L / 2, x + Math.cos(a) * L / 2, y + Math.sin(a) * L / 2, 14); }
        // 수중보(강을 가로지르는 짧은 막대)
        const a = Math.atan2(HAN[WEIR_I + 1][1] - HAN[WEIR_I - 1][1], HAN[WEIR_I + 1][0] - HAN[WEIR_I - 1][0]) + Math.PI / 2;
        line(g, [[WEIR[0] - Math.cos(a) * 30, WEIR[1] - Math.sin(a) * 30], [WEIR[0] + Math.cos(a) * 30, WEIR[1] + Math.sin(a) * 30]], C.cream, 9);
        B.marker(g, WEIR[0], WEIR[1], 7, C.sun);
      });
      D.label(WEIR, 1, 'WEIR', '신곡수중보', { t0: uSg, dx: 90, dy: -140, dot: false, light: true });
      D.ring(WEIR, 1, 38, { t0: lockE });
    },
    lupe: { at: [[0, [1650, 300]]], size: 180, keys: { look: [[0, [-.9, .3]], [uSg, [-.9, .5]]], zoom: [[0, .4]] } },
  }, { type: 'ring', at: ringD, d: 1.2 });
  fact(S('l52'), E('l52'), '한국수자원학회');
  ev(aE + uSg, 'tick'); ev(aE + lockE, 'lock');
  const ringE = camE.scr(WEIR, durE);

  // ── 4-7 (l53) 수중보 단면: 강바닥의 낮은 둑. 바다 쪽(왼쪽) 물이 차올라 둑을 넘는다. 세계 1px ≈ 3cm
  const BEDF = 900, WT = 772;
  const durF = aG - aF, uLow = Math.max(.6, wd('l53', '낮은') - aF - .2), uOv = Math.min(durF - 2.2, wd('l53', '쉽게') - aF);
  const lvLF = track([[0, 832], [1.0, 830], [uOv, WT - 6], [durF, 690]]);
  const zF = [[0, 1.0], [durF, 1.05]], camF = cm([[0, [960, 640]], [durF, [1010, 620]]], zF);
  add(aF, {
    bg: 'day', light: true, cam: camF.cam, fov: fovK(60, zF),
    draw(D, u, t) {
      const g = D.g, lvL = lvLF(u), lvR = Math.min(796, lvL + 10), over = lvL < WT;
      D.layer(.2, () => G.sky(g, 'day', { horizon: 600 }));
      D.layer(.35, () => G.skyClouds(g, 53, 6, { drift: t * 10, y0: 0, h: 220 }));
      D.layer(.55, () => { fillP(g, rrectP(-2000, 560, 6000, 200, 0), '#6BC79E'); for (const x of [-200, 300, 900, 1500, 2100]) G.tree(g, x, 570, 120); });
      D.layer(1, () => {
        // 물(왼쪽 바다 쪽 / 오른쪽 서울 쪽)
        fillP(g, rrectP(-1200, lvL, 2160, 900, 0), C.blue); fillP(g, rrectP(960, lvR, 2400, 900, 0), C.blue);
        if (over) { const pts = [[880, lvL], [1000, lvL + 2], [1150, lvR], [1150, 1100], [880, 1100]]; fillP(g, polyP(pts), C.blue); }
        ripples(g, -1200, 3400, Math.min(lvL, lvR), 120, t, C.day3);
        line(g, [[-1200, lvL], [over ? 1000 : 920, lvL]], C.cream, 6); line(g, [[over ? 1000 : 1080, lvR], [3400, lvR]], C.cream, 6);
        // 강바닥 + 둑(사다리꼴, 블록 줄)
        shade(g, rrectP(-1200, BEDF, 4600, 600, 0), C.sand, C.sandD, 0, -12);
        shade(g, polyP([[820, BEDF + 4], [905, WT], [1095, WT], [1180, BEDF + 4]]), C.rock, C.rockD, -10, 0);
        for (const y of [WT + 42, WT + 84]) line(g, [[905 - (y - WT) * .66, y], [1095 + (y - WT) * .66, y]], C.rockD, 4);
        // 물살 화살표(밀물 방향: 오른쪽)
        const ka = eo(seg(u, 1.0, 1.8));
        if (ka > 0) for (const [x, y] of [[200, 0], [520, 30], [-120, 50]]) { const yy = Math.max(lvL + 40, 800) + y; if (yy < BEDF - 20) arrow(g, x + (t * 60) % 120, yy, x + (t * 60) % 120 + 130 * ka, yy, 18); }
        if (over) { const k = eo(seg(u, uOv, uOv + .6)); arrow(g, 930, lvL + 26, 930 + 210 * k, lvL + 26 + 6 * k, 20); }
        // 부표(물 면을 따라 뜬다)
        const by = lvL - 14 + 4 * Math.sin(t * 2.4); shade(g, circleP(420, by, 22), C.coral, C.coralD, -4, -4); fillP(g, rrectP(417, by - 54, 6, 36, 3), C.ink);
      });
      D.label([1000, WT], 1, 'WEIR', '물속 낮은 둑', { t0: uLow, dx: 90, dy: -190 });
    },
    lupe: { at: [[0, [330, 300]]], size: 180, keys: { look: [[0, [.8, .7]], [uOv, [.9, .5]]], wide: [[0, .1], [uOv, .8]] } },
  }, { type: 'ring', at: ringE, d: 1.2 });
  ev(aF + 1.0, 'wave'); ev(aF + uLow, 'click'); ev(aF + uOv, 'splash');

  // ── 4-8 (l54) 서울 한강: 바다로 가던 물결 화살표가 뒤집혀 서울 쪽(오른쪽, 상류)으로 흐른다. 강 따라 동쪽으로
  const durG = aH - aG, uFl = Math.max(1.6, wd('l54', '거꾸로') - aG - .45), lockG = durG - 1.0;
  const dirG = track([[uFl - .45, -1], [uFl + .45, 1]]);
  const posG = (u) => (u < uFl ? -u : -uFl + (u - uFl) * 1.3) * 90;
  const zG = [[0, 1.0], [durG, 1.08]], camG = cm([[0, [780, 600]], [durG, [1300, 620]]], zG);
  const LG = [1330, 790], RDG = [1420, 932];
  add(aG, {
    bg: 'day', light: true, cam: camG.cam, fov: fovK(5000, zG),
    draw(D, u, t) {
      const g = D.g, dk = dirG(u), p = posG(u);
      D.layer(.2, () => G.sky(g, 'day', { horizon: 600 }));
      D.layer(.35, () => G.skyClouds(g, 61, 8, { drift: t * 10, x0: -600, w: 3400, y0: -60, h: 220 }));
      D.layer(.6, () => G.seoul(g, { y: 640, bridge: false, seed: 53, x0: -900, x1: 3000 }));
      D.layer(1, () => {
        fillP(g, rrectP(-1200, 650, 4400, 290, 0), C.blue); fillP(g, rrectP(-1200, 650, 4400, 10, 0), C.blueD);
        ripples(g, -1200, 3200, 650, 230, -p / 30, C.day3, 0);
        for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) {
          const cx = -900 + i * 460 + r * 150 + (((p + r * 40) % 460) + 460) % 460, cy = 710 + r * 74;
          arrow(g, cx - 70 * dk, cy, cx + 70 * dk, cy, 18, dk > 0 ? C.sun : C.cream, dk > 0 ? C.sunD : C.creamD);
        }
        // 가까운 강둑(산책로)
        shade(g, rrectP(-1200, 940, 4400, 400, 0), C.rock, C.rockD, 0, -10); fillP(g, rrectP(-1200, 930, 4400, 14, 6), C.creamD);
        for (let x = -1100; x < 3200; x += 240) G.tree(g, x, 945, 70);
      });
      D.label(LG, 1, null, '거꾸로 흐르는 한강', { t0: uFl - .3, dx: -60, dy: -230 });
      D.ring(RDG, 1, 34, { t0: lockG });
    },
    lupe: { at: [[0, [330, 300]]], size: 190, keys: { look: [[0, [.8, .8]], [uFl, [.9, .6]]], point: [[0, null], [uFl + .3, camG.scr(LG, uFl + .8)], [lockG - .5, null]], wide: [[0, .1], [uFl + .2, .8], [uFl + 1.4, .4]] } },
  }, { type: 'out', at: camG.scr([-200, 760], 0), d: 1.1 });
  ev(aG + uFl, 'whoosh', { d: 1.2 }); ev(aG + lockG, 'lock');
  const ringG = camG.scr(RDG, durG);

  // ── 4-9 (l55) 강변 도로(강에서 본 강둑 정면): 물높이가 몇 m 씩 오르내리다 도로 위로 넘친다. 세계 1px = 2cm, 눈금 1m
  const RD = 720;
  const durH = aI1 - aH, uRd = Math.max(1.4, wd('l55', '강변') - aH - .1);
  const lvH = track([[0, 1010], [1.1, 880], [2.0, 960], [uRd - .1, 860], [uRd + 1.3, 694], [durH, 690]]);
  const walkH = track([[uRd, 1250], [durH, 1500]]);
  const zH = [[0, 1.12], [durH, 1.0]], camH = cm([[0, [760, 760]], [durH, [1180, 640]]], zH);
  add(aH, {
    bg: 'day', light: true, cam: camH.cam, fov: fovK(38, zH),
    draw(D, u, t) {
      const g = D.g, lv = lvH(u) + 4 * Math.sin(t * 2.2);
      D.layer(.2, () => G.sky(g, 'day', { horizon: 520 }));
      D.layer(.3, () => G.seoul(g, { y: 560, bridge: false, seed: 71 }));
      D.layer(1, () => {
        // 도로(위에서 살짝 본 띠 + 차선 점선) + 가로등
        fillP(g, rrectP(-1200, 630, 4400, 92, 0), '#4A4F8E'); line(g, [[-1200, 676], [3200, 676]], C.cream, 5, [40, 34]);
        for (let x = -900; x < 3200; x += 560) { fillP(g, rrectP(x, 380, 10, 252, 4), C.ink); fillP(g, rrectP(x - 30, 372, 50, 14, 6), C.ink); fillP(g, rrectP(x - 26, 384, 26, 8, 4), C.sun); }
        car(g, 900, 716, 230, C.coral, C.coralD); car(g, 1500, 716, 210, C.mint, C.mintD); car(g, 300, 716, 220, C.lilac, C.lilacD);
        const wk = u > uRd; G.person(g, wk ? walkH(u) : 1250, 712, 86, wk ? 'walk' : 'stand', { top: '#2B3A8C', low: C.ink, phase: t * 1.8, mood: wk ? 'worry' : 'calm' });
        // 강둑 정면(돌 블록) + 난간
        shade(g, rrectP(-1200, RD, 4400, 800, 0), C.rock, C.rockD, 0, 0);
        for (let y = RD + 50; y < 1400; y += 50) line(g, [[-1200, y], [3200, y]], C.rockD, 3);
        for (let x = -1200; x < 3200; x += 30) fillP(g, rrectP(x, RD - 26, 8, 26, 3), C.creamD); fillP(g, rrectP(-1200, RD - 30, 4400, 8, 4), C.creamD);
        // 수위 눈금(1m = 50px)
        fillP(g, rrectP(560, RD + 6, 34, 500, 4), C.cream); for (let i = 1; i <= 9; i++) fillP(g, rrectP(560, RD + i * 50 - 3, i % 2 ? 18 : 34, 6, 2), C.coralD);
        // 강물(앞면, 차오르면 도로·차 아래쪽도 덮는다)
        fillP(g, rrectP(-1200, lv, 4400, 1400, 0), C.blue); ripples(g, -1200, 3200, lv, 260, t);
        fillP(g, rrectP(-1200, lv - 4, 4400, 8, 4), C.cream);
      });
      D.label([1150, 660], 1, 'ROAD', '강변 도로', { t0: .9, dx: 70, dy: -190 });
    },
    lupe: { at: [[0, [330, 270]]], size: 170, keys: { look: [[0, [.6, .9]], [uRd, [.8, .4]]], wide: [[0, .2], [uRd + .9, .8]] } },
  }, { type: 'ring', at: ringG, d: 1.2 });
  ev(aH + .9, 'wave'); ev(aH + uRd + .4, 'wave'); ev(aH + uRd + .9, 'splash');

  // ── 땅속 단면 세계(4-10·4-11): 세계 1px = 5cm. 왼쪽 낮은 골목 → 하수관 → 오른쪽 한강 출구
  const gyI = (x) => x < 700 ? 520 + (x > 180 && x < 460 ? 26 * Math.sin((x - 180) / 280 * Math.PI) : 0) : x < 900 ? lerp(520, 470, (x - 700) / 200) : x < 1560 ? 470 : lerp(470, 1000, (x - 1560) / 300);
  const PIPE = [[560, 546], [560, 760], [1700, 760]], OUT = [1712, 760], DRAIN = [560, 520];
  const alongP = (s) => s < 214 ? [560, 546 + s] : [560 + (s - 214), 760];
  const RIVX = 1560;
  function underground(D, u, t, o) {
    const g = D.g;
    D.layer(.2, () => G.sky(g, 'night', { horizon: 600 }));
    D.layer(.4, () => { fillP(g, blobP([[-900, 620], [-300, 330], [300, 400], [900, 300], [1600, 420], [2400, 340], [3000, 620]]), C.n2); });
    D.screen((gg) => { for (const [rx, ry, sp] of RAIN) { const x = rx * 2100 - 90, y = ((ry * 1200 + t * 900 * sp) % 1200) - 80; line(gg, [[x, y], [x - 8, y + 30]], C.mist, 3); } });
    D.layer(1, () => {
      // 한강(오른쪽)
      fillP(g, rrectP(RIVX, o.lv, 1600, 1200, 0), C.blue); fillP(g, rrectP(RIVX, o.lv - 4, 1600, 8, 4), C.cream); ripples(g, RIVX, 3200, o.lv, 260, t, C.day3);
      // 땅(흙 단면) + 지층 줄
      const pts = [[-1000, 2000], [-1000, gyI(-1000)]]; for (let x = -1000; x <= 1860; x += 20) pts.push([x, gyI(x)]); pts.push([1860, 1000], [1860, 2000]);
      shade(g, polyP(pts), '#3A3F8F', '#30377A', 0, -14);
      fillP(g, polyP([[-1000, 2000], [-1000, 900], [1860, 900], [1860, 2000]]), '#30377A');
      for (const y of [640, 820, 980]) line(g, [[-1000, y], [Math.min(1860, 1560 + (y - 470) / 530 * 300) - 10, y]], '#2A3274', 6);
      // 골목 물웅덩이
      if (o.pud > 0) { const lvP = lerp(546, 512, o.pud); g.save(); g.clip(polyP([[180, 520], ...Array.from({ length: 15 }, (_, i) => [180 + i * 20, gyI(180 + i * 20) + 1]), [460, 520]])); fillP(g, rrectP(160, lvP, 320, 60, 0), C.blue); g.restore(); fillP(g, rrectP(180 + (546 - lvP) * 2, lvP - 3, Math.max(0, 280 - (546 - lvP) * 4), 6, 3), C.cream); }
      // 집·가로등
      for (const [x, w, h, c, r] of [[-560, 150, 120, C.cream, C.coral], [-330, 130, 110, C.creamD, C.lilacD], [-120, 140, 116, C.cream, C.coralD], [640, 130, 104, C.creamD, C.lilac], [1000, 150, 120, C.cream, C.coral], [1250, 130, 110, C.creamD, C.coralD]]) house(g, x, gyI(x + w / 2) + 4, w, h, c, r);
      // 빗물받이(골목) + 하수관
      fillP(g, rrectP(DRAIN[0] - 34, DRAIN[1] - 6, 68, 12, 3), C.ink);
      line(g, PIPE, '#9AA0DA', 50); line(g, PIPE, '#252B66', 30);
      // 관 속 빗물 방울: 출구가 막히면 멈추고 거꾸로 차오른다
      for (let k = 0; k < 14; k++) { const s = o.flow ? ((t * 220 + k * 97) % 1354) : 1354 - k * 26 * o.back; const [x, y] = alongP(s); fillP(g, circleP(x, y, 9), C.blue); }
      // 출구(원 단면 + 덮개 판)
      ringL(g, OUT[0], OUT[1], 32, C.mist, 10);
      const ang = lerp(-1.1, 0, o.flap);
      g.save(); g.translate(OUT[0] + 8, OUT[1] - 36); g.rotate(-ang); shade(g, rrectP(-6, 0, 14, 74, 4), C.sun, C.sunD, -3, 0); g.restore();
      if (o.flow && o.lv > OUT[1] + 30) for (let k = 0; k < 6; k++) { const q = ((t * 1.4 + k / 6) % 1); fillP(g, circleP(OUT[0] + 20 + q * 60, OUT[1] + q * q * 70, 8), C.blue); }
    });
  }
  // 4-10 (l56) 빗물은 하수관을 따라 한강으로 빠져나간다(관 따라 오른쪽으로)
  const durI1 = aI2 - aI1, uPipe = Math.max(.6, wd('l56', '하수관을') - aI1 - .1);
  const zI1 = [[0, 1.0], [durI1, 1.08]], camI1 = cm([[0, [620, 600]], [durI1, [1120, 640]]], zI1);
  add(aI1, {
    bg: 'night', cam: camI1.cam, fov: fovK(96, zI1),
    draw(D, u, t) { underground(D, u, t, { lv: 830, flow: true, flap: 0, pud: 0, back: 0 }); D.label([900, 760], 1, 'SEWER', '하수관', { t0: uPipe, dx: 60, dy: 170 }); },
    lupe: { at: [[0, [1620, 260]]], size: 170, keys: { look: [[0, [-.8, .6]], [2.5, [.2, .9]]] } },
  });
  ev(aI1 + uPipe, 'click');

  // 4-11 (l57) 한강이 높아지면 출구가 막힌다 → 낮은 골목에 물이 고인다(출구에서 골목으로 물러나기)
  const durI2 = aJ1 - aI2, uHi = .5, uShut = Math.max(1.8, wd('l57', '막혀') - aI2 - .1), uLow2 = Math.min(durI2 - 2.2, wd('l57', '낮은') - aI2 - .2);
  const lvI2 = track([[0, 830], [uHi, 830], [uShut, 700], [durI2, 690]]), flapI2 = track([[uShut - .3, 0], [uShut + .2, 1]]);
  const pudI2 = track([[uLow2 - .4, 0], [durI2 - .6, 1]]), backI2 = track([[uShut, 0], [durI2, 1]]);
  const zI2 = [[0, 1.6], [uShut + .6, 1.5], [durI2, 1.0]], camI2 = cm([[0, [1560, 700]], [uShut + .6, [1520, 690]], [durI2, [620, 560]]], zI2);
  const keysI2 = { look: [[0, [.8, .6]], [uLow2, [-.9, .6]]], wide: [[0, .1], [uShut, .7]], zoom: [[0, 0], [durI2 - 1.1, 0], [durI2 - .6, 1]] };
  add(aI2, {
    bg: 'night', cam: camI2.cam, fov: fovK(96, zI2),
    draw(D, u, t) {
      underground(D, u, t, { lv: lvI2(u), flow: u < uShut, flap: flapI2(u), pud: pudI2(u), back: backI2(u) });
      D.label(OUT, 1, 'OUTLET', '빗물 출구', { t0: .5, dx: -120, dy: -200 });
    },
    lupe: { at: [[0, [1640, 260]]], size: 180, keys: keysI2 },
  });
  ev(aI2 + uHi + .3, 'wave'); ev(aI2 + uShut, 'click'); ev(aI2 + uLow2 + .3, 'splash'); ev(aI2 + durI2 - 1.1, 'servo');
  const PI2 = lupePose(durI2, keysI2, aJ1), lensI2 = lupeLens(1640, 260 + PI2.dy * 180, 180, PI2);

  // ── 4-12 (l58) 아침 집 안: 준호 씨가 현관 쪽으로 걸어가 휴대폰(물때표)을 꺼내 본다. 창밖은 불어난 한강. 세계 1px ≈ 3mm
  const FL = 980, HJ = 560;
  const durJ1 = aJ2 - aJ1, uJn = Math.max(.6, wd('l58', '준호') - aJ1 - .1), uStop = Math.min(durJ1 - 2.6, 2.8), lockJ = durJ1 - 1.0;
  const xJ = track([[0, 820], [uStop, 1180]]);
  const zJ1 = [[0, 1.0], [durJ1, 1.22]], camJ1 = cm([[0, [960, 560]], [durJ1, [1160, 520]]], zJ1);
  const phoneJ = (u) => { const x = xJ(u); return [x + 104, FL - HJ * .66]; };
  add(aJ1, {
    bg: '#F3E3C8', light: true, cam: camJ1.cam, fov: fovK(6, zJ1),
    draw(D, u, t) {
      const g = D.g, x = xJ(u), walking = u < uStop;
      D.layer(1, () => {
        fillP(g, rrectP(-800, -400, 3600, 1800, 0), '#F3E3C8'); fillP(g, rrectP(-800, 760, 3600, 220, 0), C.creamD);
        fillP(g, rrectP(-800, FL, 3600, 600, 0), '#C9A47E'); for (let xx = -800; xx < 2800; xx += 180) fillP(g, rrectP(xx, FL, 6, 600, 0), '#B58F69');
        // 창밖: 낮의 한강(물이 높다)
        G.windowFrame(g, 140, 170, 640, 430, (gg) => {
          G.sky(gg, 'day', { horizon: 470, x0: 100, x1: 800, y0: 100 });
          gg.save(); gg.translate(140, 330); gg.scale(.34, .34); G.seoul(gg, { y: 300, bridge: false, seed: 88, x0: 0, x1: 1920 }); gg.restore();
          fillP(gg, rrectP(140, 433 - 8 * Math.sin(t * 1.2), 660, 200, 0), C.blue); fillP(gg, rrectP(140, 430 - 8 * Math.sin(t * 1.2), 660, 6, 3), C.cream);
          for (let i = 0; i < 6; i++) fillP(gg, rrectP(160 + i * 110 + ((t * 20) % 110), 470 + (i % 2) * 30, 60, 5, 3), C.day3);
        });
        // 현관 문 + 신발장
        shade(g, rrectP(1560, 300, 300, 680, 8), C.coral, C.coralD, -14, 0); fillP(g, circleP(1600, 650, 14), C.sun);
        shade(g, rrectP(1330, 820, 200, 160, 6), C.lilac, C.lilacD, 0, -8);
        // 준호 씨(남색 상의 + 크림 넥타이)
        const r = G.person(g, x, FL, HJ, walking ? 'walk' : 'hold', { top: '#2B3A8C', low: C.ink, phase: t * 1.3, mood: walking ? 'calm' : (u > uStop + 1.2 ? 'worry' : 'calm'), arms: walking ? undefined : [.3, 2.0] });
        tie(g, x, FL, HJ, false);
        if (!walking) { const [px, py] = r.hand; g.save(); g.translate(px + 6, py - 30); g.rotate(-.15); shade(g, rrectP(-26, -46, 52, 92, 10), C.ink, '#2A2C55', 0, 0); fillP(g, rrectP(-20, -38, 40, 74, 6), C.mint); for (let i = 0; i < 5; i++) fillP(g, rrectP(-16 + i * 7, 20 - (10 + 12 * Math.abs(Math.sin(i * .9))), 5, 10 + 12 * Math.abs(Math.sin(i * .9)), 2), C.n3); g.restore(); }
      });
      D.label([x, FL - HJ - 10], 1, 'JUNHO', '준호 씨', { t0: uJn, dx: -150, dy: -40 });
      if (u > uStop + .3) D.ring(phoneJ(u), 1, 46, { t0: lockJ });
    },
    lupe: { at: [[0, [1720, 230]]], size: 170, keys: { look: [[0, [-.9, .5]]], blink: [1.4] } },
  }, { type: 'lens', at: lensI2, d: 1.2 });
  ev(aJ1 + .4, 'tick'); ev(aJ1 + uStop + .2, 'click'); ev(aJ1 + lockJ, 'lock');
  const ringJ = camJ1.scr(phoneJ(durJ1), durJ1);

  // ── 4-13 (l59) 휴대폰 가까이: 물때표(밀물·썰물 막대) → "달이 정한다": 달 아이콘이 튀고 출근 칸(썰물)이 해 노랑으로
  const durJ2 = aK - aJ2, uTb = .5, uGo = Math.max(1.8, wd('l59', '출근') - aJ2 - .1), uMoon = Math.max(uGo + .6, wd('l59', '달이') - aJ2);
  const zJ2 = [[0, 1.0], [durJ2, 1.06]];
  const PH = [960, 560], BARS = Array.from({ length: 16 }, (_, i) => .5 + .45 * Math.cos(TAU * (i / 16) * (24 / 13.33) + .6));
  const GO = [11, 14];   // 물이 가장 낮은 칸(썰물) = 출근할 때
  add(aJ2, {
    bg: '#F3E3C8', light: true, cam: { at: [[0, [960, 560]], [durJ2, [985, 545]]], zoom: zJ2 }, fov: fovK(.6, zJ2),
    draw(D, u, t) {
      const g = D.g;
      D.layer(.5, () => { fillP(g, rrectP(-800, -400, 3600, 1800, 0), '#F3E3C8'); G.windowFrame(g, -300, 80, 560, 600, (gg) => { fillP(gg, rrectP(-300, 80, 560, 600, 0), C.day2); fillP(gg, rrectP(-300, 470 - 10 * Math.sin(t * 1.2), 560, 300, 0), C.blue); }); });
      D.layer(1, () => {
        // 소매 + 손
        shade(g, rrectP(770, 920, 420, 300, 60), '#2B3A8C', '#232F72', 0, -10);
        shade(g, rrectP(800, 760, 330, 230, 90), C.skin, C.skinD, 0, -14);
        // 휴대폰
        shade(g, rrectP(PH[0] - 230, PH[1] - 400, 460, 800, 52), C.ink, '#2A2C55', 0, 0);
        fillP(g, rrectP(PH[0] - 200, PH[1] - 360, 400, 720, 30), C.night);
        // 화면: 달 아이콘(위), 막대(물높이), 지금 선, 출근 칸
        const mp = 1 + (u > uMoon ? .25 * Math.exp(-(u - uMoon) * 4) * Math.sin((u - uMoon) * 16) : 0);
        B.moon(g, PH[0] - 120, PH[1] - 270, 40 * mp, { sun: [1, -.3], phase: 0 });
        fillP(g, rrectP(PH[0] - 50, PH[1] - 290, 200, 14, 7), C.mist); fillP(g, rrectP(PH[0] - 50, PH[1] - 262, 140, 14, 7), C.n3);
        const bw = 18, gap = 5, x0 = PH[0] - 184, yb = PH[1] + 230;
        BARS.forEach((v, i) => { const k = eo(seg(u, uTb + i * .06, uTb + i * .06 + .35)), h = 300 * v * k; const go = i >= GO[0] && i <= GO[1] && u > uGo; fillP(g, rrectP(x0 + i * (bw + gap), yb - h, bw, h, 5), go ? C.sun : C.blue); });
        if (u > uGo) { const k = eo(seg(u, uGo, uGo + .4)); fillP(g, rrectP(x0 + GO[0] * (bw + gap) - 6, yb + 18, ((GO[1] - GO[0] + 1) * (bw + gap) - gap) * k + 12, 12, 6), C.sun); }
        const nx = x0 + 2 * (bw + gap) + (u / durJ2) * 3 * (bw + gap); fillP(g, rrectP(nx, yb - 330, 5, 340, 2), C.cream);
        fillP(g, rrectP(x0, yb + 4, 400 - 20, 5, 2), C.mist);
        // 엄지
        shade(g, rrectP(1172, 800, 64, 150, 32), C.skin, C.skinD, -8, 0);
      });
      D.label([PH[0] + 200, PH[1] - 160], 1, 'TIDE TABLE', '물때표', { t0: uTb + .2, dx: 110, dy: -110 });
    },
    lupe: { at: [[0, [1640, 600]]], size: 190, keys: { look: [[0, [-.9, .2]], [uMoon, [-.9, -.4]]], smile: [[0, 0], [uMoon, .4]], hop: [uMoon + .1] } },
  }, { type: 'ring', at: ringJ, d: 1.2 });
  ev(aJ2 + uTb, 'tick'); ev(aJ2 + uGo, 'click'); ev(aJ2 + uMoon, 'chime'); ev(aJ2 + uMoon + .1, 'pop');

  // ── 4-14 (l60) 물의 벽: 계단 모양의 물 면이 강을 거슬러(왼→오) 오른다. 따라가며 물러나기. 세계 1px ≈ 4cm
  const BEDK = 960, LOK = 830, HIK = 700;
  const durK = aL - aK, uWall = Math.max(1.0, wd('l60', '거슬러') - aK - .1);
  const xwK = track([[0, 260], [durK, 2350]]);
  const zK = [[0, 1.15], [durK, .85]], camK = cm([[0, [560, 640]], [durK, [2000, 600]]], zK);
  const levK = (x, xw) => x < xw - 30 ? HIK : x > xw + 30 ? LOK : lerp(HIK, LOK, (x - xw + 30) / 60);
  add(aK, {
    bg: 'day', light: true, cam: camK.cam, fov: fovK(80, zK),
    draw(D, u, t) {
      const g = D.g, xw = xwK(u);
      D.layer(.2, () => G.sky(g, 'day', { horizon: 560 }));
      D.layer(.35, () => G.skyClouds(g, 77, 8, { drift: t * 10, x0: -800, w: 3800, y0: -40, h: 220 }));
      D.layer(.55, () => { fillP(g, rrectP(-2400, 580, 7000, 300, 0), '#6BC79E'); for (let x = -2000; x < 4400; x += 260) fillP(g, rrectP(x, 470 + (x % 3) * 20, 70, 130 - (x % 3) * 20, 3), C.cream); for (let x = -2100; x < 4400; x += 380) G.tree(g, x, 590, 90); });
      D.layer(1, () => {
        // 다리 기둥(먼저: 물이 앞을 지난다)
        shade(g, rrectP(1460, 380, 90, BEDK - 380, 6), C.rock, C.rockD, -12, 0); shade(g, rrectP(-400, 360, 3600, 36, 6), C.creamD, '#D9C6A6', 0, -8);
        const top = [[-1200, 1400]]; for (let x = -1200; x <= 3600; x += 15) top.push([x, levK(x, xw) + 3 * Math.sin(x / 40 - t * 4)]); top.push([3600, 1400]);
        fillP(g, polyP(top), C.blue); ripples(g, -1200, 3600, LOK, 100, t);
        // 벽 앞면(짙은 띠) + 거품
        fillP(g, polyP([[xw - 34, HIK + 4], [xw + 30, LOK], [xw + 30, LOK + 40], [xw - 34, HIK + 46]]), C.blueD);
        for (let i = 0; i < 6; i++) { const q = (t * 1.6 + i / 6) % 1; shade(g, rrectP(xw - 120 + i * 22 - q * 10, HIK - 14 - 8 * Math.sin(i + t * 5), 46, 26, 13), C.cream, C.creamD, 0, -5); }
        line(g, [[-1200, HIK], [xw - 34, HIK]], C.cream, 6); line(g, [[xw + 30, LOK], [3600, LOK]], C.cream, 6);
        // 작은 배: 벽이 지나가면 들린다
        const bx = 1900, by = levK(bx, xw) - 6 + 4 * Math.sin(t * 2), tilt = Math.abs(bx - xw) < 60 ? -.25 * (1 - Math.abs(bx - xw) / 60) : 0;
        g.save(); g.translate(bx, by); g.rotate(tilt); shade(g, polyP([[-70, -26], [76, -26], [60, 0], [-58, 0]]), C.coral, C.coralD, 0, -6); fillP(g, rrectP(-34, -56, 46, 30, 4), C.cream); g.restore();
        shade(g, rrectP(-1200, BEDK, 4800, 600, 0), C.sand, C.sandD, 0, -12);
      });
      D.label([xw - 40, HIK - 20], 1, 'TIDAL BORE', '물의 벽', { t0: uWall, dx: 70, dy: -170 });
    },
    lupe: { at: [[0, [1660, 250]]], size: 180, keys: { look: [[0, [-.7, .6]], [uWall, [-.5, .5]]], wide: [[0, .2], [uWall, .7]] } },
  }, { type: 'out', at: camK.scr([1900, LOK - 30], 0), d: 1.1 });
  ev(aK + .3, 'rumble', { d: 2 }); ev(aK + uWall + .3, 'wave');

  // ── 4-15 (l61) 노을 서울 전경: 한강이 바다처럼 두 번 숨 쉰다(물높이가 오르내림). 아주 천천히 물러나기 — 새 글자 없음(막 끝)
  const durL = Math.max(4, S('l62') - .4 - aL);
  // 강 위 높은 곳에서 본 서울(도시를 아래로 낮추고 하늘에 큰 달), 물높이 줄과 강둑 눈금이 숨 쉬듯
  const zL = [[0, 1.0], [durL, .9]], camL = cm([[0, [960, 520]], [durL, [940, 470]]], zL);
  add(aL, {
    bg: 'dusk', light: true, cam: camL.cam, fov: fovK(16000, zL),
    draw(D, u, t) {
      const g = D.g, br = .5 - .5 * Math.cos(TAU * u / 2.8), lv = lerp(840, 752, br);
      D.layer(.2, () => G.sky(g, 'dusk', { horizon: 700 }));
      D.layer(.25, () => B.moon(g, 1420, 200, 120, { sun: [1, -.2], phase: .15 }));
      D.layer(.35, () => G.skyClouds(g, 91, 5, { drift: t * 8, y0: 20, h: 160, col: C.dusk4, colD: '#F09A5A' }));
      D.layer(1, () => {
        G.seoul(g, { y: 690, bridge: false, seed: 23, x0: -800, x1: 2800 });
        shade(g, rrectP(-800, 690, 3600, 200, 0), C.rock, C.rockD, 0, 0); fillP(g, rrectP(-800, 690, 3600, 10, 0), C.rockD);
        // 썰물 때 드러나는 강둑 계단(물이 내려가면 보인다)
        for (let i = 0; i < 5; i++) fillP(g, rrectP(-800, 728 + i * 24, 3600, 6, 3), C.rockD);
        fillP(g, rrectP(-800, lv, 3600, 900, 0), C.blue); ripples(g, -800, 2800, lv, 200, t, C.dusk4);
        fillP(g, rrectP(-800, lv - 4, 3600, 8, 4), C.cream);
      });
    },
    lupe: { at: [[0, [330, 380]]], size: 200, keys: { look: [[0, [.7, .7]], [2.4, [.8, -.5]]], smile: [[0, .1], [2, .25]], blink: [3.6] } },
  }, { type: 'out', at: camL.scr([1000, 840], 0), d: 1.1 });
  ev(aL + .6, 'wave'); ev(aL + 3.4, 'wave');
}
