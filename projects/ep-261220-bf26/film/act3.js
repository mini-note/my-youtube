// 3막 「남은 절반은 15시간」 (l37–l52, 2일 뒤). 두 지구 29만 7천 km(1/4도 안 줄었다) → 밀물표 보고 출근 → 6시간마다 찍은 자리(갈수록 벌어진다)
// → 다가오는 속도 0.48→1.1 km/s → 서울–부산 경주(여객기의 4배쯤) → 루페가 남은 길을 잰다, 절반에 링 → 나머지 절반 15시간 → 이야기는 마지막 반나절에
// → 뜰 때마다 커지는 새 지구(루페 몸개그) → 새 지구가 보는 우리 지구(어느 나라든 마주한다) → 모든 바닷가에 밀물 → 서울, 도망칠 곳이 없다.
// 두 지구 숏은 fov 5e8(지구 반지름 24.5px, 38만 4,400 km = 1,476px). 거리는 FACTS B-1 의 낙하 식으로 계산한다.
import { C, TAU, clamp, lerp, rng, circleP, ellipseP, rrectP, polyP, fillP, shade, halo, sparkle, line, ring, mixCol } from '../kit/flat.js';
import * as B from '../kit/bodies.js';
import * as G from '../kit/ground.js';
import * as SC from '../kit/scale.js';
import { LAND } from '../kit/geo-world.js';
import { KOREA } from '../kit/geo-korea.js';

// ── 낙하 시간표(FACTS B-1): r = r0·cos²η, t = A(η + sinη·cosη). distAt(시간) → 중심 사이 km
const R0 = 384400, A_S = 188746, KPX = 1476 / R0, HIT_H = 295715 / 3600, HALF_H = A_S * (Math.PI / 4 + .5) / 3600;
function distAt(h) { const T = (h * 3600) / A_S; let lo = 0, hi = Math.PI / 2; for (let i = 0; i < 44; i++) { const m = (lo + hi) / 2; if (m + Math.sin(m) * Math.cos(m) < T) lo = m; else hi = m; } const e = (lo + hi) / 2; return R0 * Math.cos(e) ** 2; }
const FOV2 = 5e8, ER = 24.5, EY = 540, EO = { lon: 127, lat: 30, sun: [-1, -.15], phase: .45 };
const G48 = distAt(48) * KPX;                 // 2일 뒤 중심 거리 ≈ 1,141px
const OX1 = 960 - G48 / 2, NX1 = 960 + G48 / 2, GX0 = 960 - 738, GX1 = 960 + 738;

// ── 작은 부품(단색 면 + 그림자 한 단계)
const arrowHead = (g, x, y, d, s, col) => { if (s > .5) fillP(g, polyP([[x + d * s, y], [x - d * s * .3, y - s * .75], [x - d * s * .3, y + s * .75]]), col); };
function skyEarth(g, x, y, r, t) { halo(g, x, y, r * 1.5, r * 2.05, C.n3, C.n2); B.earth(g, x, y, r, { lon: 127, lat: 30, phase: 0, clouds: 3, cloudT: t * .4 }); }
function farSeoul(g, base, s, o = {}) { g.save(); g.translate(960, base); g.scale(s, s); g.translate(-960, -760); G.seoul(g, { night: true, x0: -2600, x1: 4600, ...o }); g.restore(); }
const KX = Math.cos(37 * Math.PI / 180);
const mapP = (sc, ox, oy, lon0, lat0) => (lon, lat) => [ox + (lon - lon0) * KX * sc, oy - (lat - lat0) * sc];
const nearKorea = (R) => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let i = 0; i < R.length; i += 2) { a = Math.min(a, R[i]); b = Math.max(b, R[i]); c = Math.min(c, R[i + 1]); d = Math.max(d, R[i + 1]); } return b > 105 && a < 150 && d > 20 && c < 55; };
const LAND_NEAR = LAND.filter(nearKorea);
function drawRings(g, P, rings) { for (const R of rings) { const pts = []; for (let i = 0; i < R.length; i += 2) pts.push(P(R[i], R[i + 1])); shade(g, polyP(pts), C.mint, C.mintD, 0, -3); } }
// 여객기(위에서 본 모양), 머리가 ang 쪽
function plane(g, x, y, s, ang) {
  g.save(); g.translate(x, y); g.rotate(ang);
  fillP(g, polyP([[s * .1, 0], [-s * .25, -s * .62], [-s * .42, -s * .62], [-s * .2, 0], [-s * .42, s * .62], [-s * .25, s * .62]]), C.creamD);
  fillP(g, polyP([[-s * .62, 0], [-s * .8, -s * .26], [-s * .9, -s * .26], [-s * .82, 0], [-s * .9, s * .26], [-s * .8, s * .26]]), C.creamD);
  shade(g, rrectP(-s * .9, -s * .1, s * 1.5, s * .2, s * .1), C.cream, C.creamD, 0, -s * .04);
  g.restore();
}
// 밀물표 판(글자 없음): 새 지구 그림 + 물결 두 줄, 물 높은 때에 노랑 점
function tideBoard(g, x, y, w, h, t) {
  fillP(g, rrectP(x + w / 2 - 7, y + h, 14, 330, 4), C.rockD);
  shade(g, rrectP(x, y, w, h, 18), C.cream, C.creamD, -6, -6);
  fillP(g, circleP(x + 40, y + 42, 19), C.blue); fillP(g, circleP(x + 36, y + 38, 8), C.mint);
  for (const [k, col] of [[0, C.blue], [1, C.coral]]) {
    const yy = y + 52 + k * 62, pts = []; for (let i = 0; i <= 30; i++) { const px = x + 78 + i * (w - 104) / 30; pts.push([px, yy + 16 * Math.sin(i / 30 * TAU * 2 + k * 1.2 + t * .6)]); }
    line(g, pts, col, 7);
    for (let i = 0; i < 2; i++) { const ph = (.25 - (k * 1.2 + t * .6) / TAU + i) % 1, px = x + 78 + ((ph + 1) % 1) * (w - 104) * .5; fillP(g, circleP(px, yy - 18, 7), C.sun); }
  }
}
// 지하철 입구(앞에서): 지붕·기둥·유리 벽·내려가는 계단
function subway(g, x, y) {
  fillP(g, rrectP(x + 20, y - 300, 400, 300, 0), C.day3);
  for (let i = 1; i < 4; i++) fillP(g, rrectP(x + 20 + i * 100, y - 300, 6, 300, 0), C.day2);
  fillP(g, rrectP(x + 70, y - 220, 300, 220, 0), C.n3);
  for (let i = 0; i < 7; i++) fillP(g, rrectP(x + 70 + i * 10, y - 200 + i * 30, 300 - i * 20, 8, 3), C.n2);
  shade(g, rrectP(x + 14, y - 300, 22, 300, 6), C.mint, C.mintD, -5, 0); shade(g, rrectP(x + 404, y - 300, 22, 300, 6), C.mint, C.mintD, -5, 0);
  shade(g, rrectP(x - 20, y - 348, 480, 56, 18), C.mint, C.mintD, 0, -8);
  shade(g, circleP(x + 220, y - 320, 34), C.cream, C.creamD, -4, -4); fillP(g, circleP(x + 220, y - 320, 20), C.coral); fillP(g, circleP(x + 220, y - 320, 9), C.cream);
  shade(g, rrectP(x - 10, y - 90, 70, 94, 8), C.mint, C.mintD, -5, 0); shade(g, rrectP(x + 380, y - 90, 70, 94, 8), C.mint, C.mintD, -5, 0);
}
// 이야기 딱지(네모 타일 + 그림 하나)
function tile(g, x, y, kind, t) {
  const col = { wave: C.blue, quake: C.coral, sky: C.n3, egg: C.lilac, hit: C.sunD, table: C.mint }[kind], s = 30;
  shade(g, rrectP(x - s, y - s, 2 * s, 2 * s, 14), col, mixCol(col, C.ink, .2), 0, -5);
  if (kind === 'wave' || kind === 'table') for (const k of [-1, 1]) { const pts = []; for (let i = 0; i <= 12; i++) pts.push([x - 18 + i * 3, y + k * 9 + 5 * Math.sin(i / 12 * TAU)]); line(g, pts, C.cream, 4); }
  if (kind === 'quake') line(g, [[x - 18, y + 2], [x - 9, y - 12], [x - 1, y + 12], [x + 8, y - 10], [x + 18, y + 4]], C.cream, 5);
  if (kind === 'sky') B.earth(g, x, y, 16, { lon: 127, lat: 30, phase: 0, clouds: false });
  if (kind === 'egg') { fillP(g, ellipseP(x - 9, y, 13, 10, 0), C.cream); fillP(g, ellipseP(x + 11, y, 13, 10, 0), C.creamD); }
  if (kind === 'hit') sparkle(g, x, y, 20, C.cream);
}
// 바닷가 도시(경도, 위도)
const COAST = [[126.6, 37.45], [121.5, 31.2], [139.7, 35.7], [106.8, -6.2], [100.5, 13.7], [72.8, 19.0], [67.0, 24.9], [55.3, 25.2], [29.0, 41.0], [18.4, -33.9], [3.4, 6.5], [-9.1, 38.7], [-43.2, -22.9], [-74.0, 40.7], [-77.0, -12.0], [-118.2, 34.0], [151.2, -33.9], [121.0, 14.6], [-0.1, 51.5], [31.2, 30.0]];
const wrap = (d) => ((d % 360) + 540) % 360 - 180;

export function build(add, K, F) {
  const { S, E, wd, ev, chapter, clock, big, seg, eo, eio, spr, track, roll } = K;

  // ── 막 카드(2일 뒤). 첫 숏은 카드 뒤에서 시작한다
  chapter(S('l37') - .3, S('l37') + 4.7, '3막', '2일 뒤', '남은 절반은 15시간');
  clock(S('l37') - .3, '2일 뒤');

  // ── 1) 두 지구(fov 5e8): 처음 자리(점선 유령) → 지금 자리 29만 7천 km. 처음 거리 위 1/4 자: 줄어든 두 토막을 모아도 1/4 눈금에 못 미친다
  const a1 = S('l37') - .4, a2 = S('l39') - .3, d1 = a2 - a1, q1 = S('l38') - a1;
  big(S('l37') + 4.55, S('l38') + 3.1, '29만 7천', 'km', { x: 960, y: 290, tag: '두 지구 사이' });
  ev(a1 + q1 + .4, 'tick'); ev(a1 + q1 + 2.6, 'click');
  add(a1, {
    bg: 'deep', cam: { at: [[0, [960, 540]], [4.6, [960, 546]], [d1, [960, 580]]], zoom: [[0, 1], [4.6, 1.01], [d1, 1.06]] }, fov: [[0, FOV2], [4.6, FOV2 / 1.01], [d1, FOV2 / 1.06]],
    draw(D, u, t) {
      D.stars(3, 170);
      D.layer(1, () => {
        const g = D.g, kg = eo(seg(u, 4.4, 5.6));
        for (const [gx, nx, d] of [[GX0, OX1, 1], [GX1, NX1, -1]]) {
          ring(g, gx, EY, ER, C.mist, 2.5, [5, 7]);
          if (kg > 0) { const x0 = gx + d * (ER + 8), x1 = lerp(x0, nx - d * (ER + 24), kg); line(g, [[x0, EY], [x1, EY]], C.mist, 3, [3, 12]); arrowHead(g, x1 + d * 4, EY, d, 12 * kg, C.mist); }
        }
        B.earth(g, OX1, EY, ER, EO); B.earth(g, NX1, EY, ER, EO);
        const kr = eo(seg(u, q1 + .3, q1 + 1.3)), km = eio(seg(u, q1 + 1.5, q1 + 2.6)), RY = 680, L = OX1 - GX0;
        if (kr > 0) {
          const xe = lerp(GX0, GX1, kr);
          fillP(g, rrectP(GX0, RY - 5, xe - GX0, 10, 5), C.n3);
          for (let i = 0; i <= 4; i++) { const x = GX0 + i * 369; if (x <= xe + 1) fillP(g, rrectP(x - 3, RY - (i === 1 ? 30 : 18), 6, i === 1 ? 60 : 36, 3), i === 1 ? C.sun : C.mist); }
          fillP(g, rrectP(GX0, RY - 6, L * kr, 12, 6), C.coral);
          if (kr >= 1) fillP(g, rrectP(lerp(GX1 - L, GX0 + L, km), RY - 6, L, 12, 6), C.coral);
        }
      });
    },
  });

  // ── 2) 아침 서울, 지하철역 입구: 밀물표 판(글자 없음) 앞에서 사람들이 줄지어 걷고, 한 사람이 판을 가리키다 웃는다. 서쪽 하늘 낮게 새 지구(지름 77px)
  const a3 = S('l40') - .3, d2 = a3 - a2, GY = 840;
  ev(a2 + 1.3, 'bell');
  add(a2, {
    bg: 'day', light: true, cam: { at: [[0, [820, 560]], [d2, [1080, 550]]], zoom: [[0, 1], [d2, 1.03]] }, fov: [[0, 30], [d2, 29]],
    draw(D, u, t) {
      D.layer(.12, () => G.sky(D.g, 'day', { horizon: 760 }));
      D.screen((g) => B.earth(g, 1640, 200, 38.5, { lon: 127, lat: 30, phase: 0, clouds: 3, cloudT: t * .4 }));
      D.layer(.12, () => G.skyClouds(D.g, 6, 4, { drift: t * 10, y0: 60, h: 200 }));
      D.layer(.35, () => farSeoul(D.g, 760, .45, { night: false }));
      D.layer(.6, () => { const g = D.g; for (let i = 0; i < 12; i++) { const x = -700 + i * 290, h = 240 + (i * 97) % 200; fillP(g, rrectP(x, GY - 40 - h, 250, h + 10, 4), i % 2 ? C.creamD : C.cream); for (let wy = GY - 20 - h; wy < GY - 70; wy += 44) for (let wx = x + 22; wx < x + 230; wx += 52) fillP(g, rrectP(wx, wy, 26, 24, 4), C.day3); } });
      D.layer(1, () => {
        const g = D.g;
        fillP(g, rrectP(-900, GY, 3800, 700, 0), C.creamD); for (let x = -900; x < 2900; x += 120) fillP(g, rrectP(x, GY, 4, 700, 0), C.cream); fillP(g, rrectP(-900, GY, 3800, 10, 0), C.cream);
        subway(g, 1300, GY);
        tideBoard(g, 880, GY - 500, 300, 170, t);
        const walkers = [{ x0: 620, top: C.coral }, { x0: 470, top: C.lilac, long: true }, { x0: 320, top: C.blue }];
        walkers.forEach((w, i) => G.person(g, w.x0 + 80 * u, GY + 4, 200, 'walk', { top: w.top, low: C.ink, long: w.long, phase: t * 1.6 + i * .37, mood: 'calm' }));
        const sm = u > 2.6; G.person(g, 1220, GY + 4, 206, 'point', { flip: true, top: C.mintD, low: C.ink, mood: sm ? 'smile' : 'calm', arms: [.2, sm ? 2.5 : 2.8] });
      });
    },
  }, { type: 'cloud', d: 1.0 });

  // ── 3) 두 지구: 6시간마다 찍은 새 지구 자리. 지나온 점(크림)은 촘촘하고, 남은 점(산호)은 갈수록 벌어진다(떨어지는 것은 빨라진다)
  const a4 = S('l42') - .3, d3 = a4 - a3, s3 = wd('l41', '떨어지는') - a3 - .2, e3 = E('l41') - a3 - .2;
  const HOURS = []; for (let h = 0; h <= 78; h += 6) HOURS.push(h); HOURS.push(HIT_H);
  const XS = HOURS.map((h) => Math.max(ER, distAt(h) * KPX / 2));
  ev(a3 + s3, 'whoosh', { d: 1.6 });
  const z3 = [[0, 1.55], [s3 - .2, 1.6], [e3, 1.0], [d3, .98]];
  add(a3, {
    bg: 'deep', cam: { at: [[0, [1300, 556]], [s3 - .2, [1270, 556]], [e3, [960, 560]], [d3, [960, 558]]], zoom: z3 }, fov: z3.map(([u, z]) => [u, FOV2 / z]),
    draw(D, u, t) {
      D.stars(9, 170);
      D.layer(1, () => {
        const g = D.g, RY = EY + 72, n = seg(u, s3, e3) * XS.length;
        line(g, [[GX0, RY], [GX1, RY]], C.n3, 3);
        XS.forEach((x, i) => {
          const k = eo(clamp(n - i)); if (k <= 0) return;
          const past = HOURS[i] <= 48, last = i === XS.length - 1, r = (last ? 10 : 7) * k, col = past ? C.cream : C.coral;
          for (const d of [-1, 1]) fillP(g, circleP(960 + d * x, RY, r), col);
        });
        for (const x of [OX1, NX1]) line(g, [[x, EY + ER + 8], [x, RY - 12]], C.mist, 3, [3, 8]);
        B.earth(g, OX1, EY, ER, EO); B.earth(g, NX1, EY, ER, EO);
      });
    },
    lupe: { at: [[0, [1660, 250]]], size: 190, keys: { look: [[0, [-.8, .4]], [1.0, [.1, .6]], [2.0, [-.8, .4]], [s3, [-.6, .5]], [e3, [-.2, .7]]], smile: [[0, .7], [s3 - .2, .7], [s3 + .2, 0]], wide: [[s3 + .6, 0], [s3 + 1.1, .9], [d3, .5]] } },
  });

  // ── 4) 새 지구 가까이(따라가기): 다가오는 속도 화살표가 하루 전(점선) 보다 두 배 넘게 길어진다
  const a5 = S('l43') - .3, d4 = a5 - a4, v1 = wd('l42', '두') - a4;
  big(a4 + v1 + .3, E('l43') + .25, '1.1', 'km/s', { x: 1420, y: 280, tag: '다가오는 속도' });
  const z4 = [[0, 3.0], [d4, 3.3]];
  add(a4, {
    bg: 'deep', cam: { at: [[0, [NX1 + 24, 540]], [d4, [NX1 - 30, 540]]], zoom: z4 }, fov: z4.map(([u, z]) => [u, FOV2 / z]),
    draw(D, u, t) {
      D.stars(6, 180, .3);
      D.screen((g) => {
        const [x, y] = D.at([NX1, EY]), r = D.size(ER), v = roll(u, .6, v1 + .4, .48, 1.1), x0 = x - r - 22, L = 330 * v / 1.1;
        const kg = eo(seg(u, .2, .7)); if (kg > 0) { line(g, [[x0, y + r * .9], [x0 - 144 * kg, y + r * .9]], C.mist, 5, [4, 12]); arrowHead(g, x0 - 144 * kg - 6, y + r * .9, -1, 16 * kg, C.mist); }
        line(g, [[x0, y], [x0 - L, y]], C.cream, 9); arrowHead(g, x0 - L - 10, y, -1, 30, C.cream);
        B.earth(g, x, y, r, { lon: 127, lat: 30, sun: [-1, -.15], phase: .45, clouds: 3, cloudT: t * .4 });
      });
    },
  });

  // ── 5) 서울→부산(325 km) 경주: 초속 1.1 km 점(작은 지구)과 여객기(초속 250 m). 지구 점이 부산에 닿을 때 여객기는 1/4 쯤
  const a6 = S('l44') - .3, d5 = a6 - a5, SC5 = 180, P5 = mapP(SC5, 560, 330, 126.98, 37.57), F5 = 1920 / SC5 * 1.11e5;
  const SEO = P5(126.98, 37.57), BUS = P5(129.07, 35.18), DV = [BUS[0] - SEO[0], BUS[1] - SEO[1]], DL = Math.hypot(DV[0], DV[1]), NV = [-DV[1] / DL * 24, DV[0] / DL * 24], ANG = Math.atan2(DV[1], DV[0]);
  const r0 = .9, rd = 2.2;
  ev(a5 + r0, 'whoosh', { d: 1.0 }); ev(a5 + r0 + rd, 'click');
  const z5 = [[0, 1], [d5, 1.06]];
  add(a5, {
    bg: C.blue, cam: { at: [[0, [900, 540]], [d5, [800, 548]]], zoom: z5 }, fov: z5.map(([u, z]) => [u, F5 / z]),
    draw(D, u, t) {
      D.layer(1, () => {
        const g = D.g;
        fillP(g, rrectP(-2000, -2000, 6000, 6000, 0), C.blue);
        for (let i = 0; i < 30; i++) fillP(g, rrectP(-300 + ((i * 397) % 2400), -100 + ((i * 211) % 1300), 40 + (i % 3) * 20, 4, 2), C.day);
        drawRings(g, P5, LAND_NEAR); drawRings(g, P5, KOREA);
        const ke = seg(u, r0, r0 + rd), kp = clamp((u - r0) / (rd * 4.4));
        const A1 = [SEO[0] - NV[0], SEO[1] - NV[1]], A2 = [SEO[0] + NV[0], SEO[1] + NV[1]];
        line(g, [A1, [A1[0] + DV[0], A1[1] + DV[1]]], C.mintD, 4, [4, 12]); line(g, [A2, [A2[0] + DV[0], A2[1] + DV[1]]], C.mintD, 4, [4, 12]);
        const pe = [A1[0] + DV[0] * ke, A1[1] + DV[1] * ke], pp = [A2[0] + DV[0] * kp, A2[1] + DV[1] * kp];
        if (ke > 0) line(g, [A1, pe], C.sun, 7);
        if (kp > 0) line(g, [A2, pp], C.cream, 5);
        for (const p of [SEO, BUS]) { fillP(g, circleP(p[0], p[1], 13), C.night); fillP(g, circleP(p[0], p[1], 9), C.cream); }
        plane(g, pp[0], pp[1], 40, ANG);
        halo(g, pe[0], pe[1], 22, 28, C.sun, C.night); B.earth(g, pe[0], pe[1], 17, { lon: 127, lat: 30, phase: 0, clouds: false });
      });
    },
  });

  // ── 6) 루페가 남은 길을 잰다(우리 지구를 기준에 두고): 줄자가 새 지구에서 우리 지구까지 풀리고, 처음 거리의 절반에 링이 잠긴다. 앞 절반 = 2일 19시간
  const a7 = S('l46') - .3, d6 = a7 - a6, OXr = 222, NOW6 = OXr + G48, MID = OXr + 738, GXr = OXr + 1476, HIT6 = OXr + 2 * ER;
  const tSight = .7, tTape = 1.2, tTapeE = 3.2, tRing = S('l45') - a6 + .2, tLab = wd('l45', '절반') - a6 - .45;
  ev(a6 + tSight, 'sight', { n: 12, dur: .7 }); ev(a6 + tRing, 'lock');
  const TA = [NOW6 - ER - 10, 612], TB = [HIT6 - ER + 10, 612];
  const tapeEnd = (u) => { const k = eio(seg(u, tTape, tTapeE)); return [lerp(TA[0], TB[0], k), TA[1]]; };
  const cam6 = { at: [[0, [960, 540]], [d6, [1010, 530]]], zoom: [[0, 1], [d6, 1.05]] }, cA = track(cam6.at), cZ = track(cam6.zoom);
  const scr6 = (u, p) => { const c = cA(u), z = cZ(u); return [(p[0] - c[0]) * z + 960, (p[1] - c[1]) * z + 540]; };
  const pt6 = [[0, null], [tTape - .2, null]]; for (let u = tTape; u <= tTapeE + .3; u += .4) pt6.push([u, scr6(u, tapeEnd(u))]); pt6.push([tTapeE + .9, null]);
  add(a6, {
    bg: 'deep', cam: cam6, fov: [[0, FOV2], [d6, FOV2 / 1.05]],
    draw(D, u, t) {
      D.stars(11, 170);
      D.layer(1, () => {
        const g = D.g, kb = eo(seg(u, tLab - .3, tLab + .6));
        ring(g, GXr, EY, ER, C.mist, 2.5, [5, 7]);
        line(g, [[HIT6 + 6, EY], [GXr - ER - 6, EY]], C.n3, 3, [3, 10]);
        if (kb > 0) { const x0 = GXr, x1 = lerp(GXr, MID, kb); fillP(g, rrectP(x1, EY - 78, x0 - x1, 12, 6), C.lilac); }
        B.earth(g, OXr, EY, ER, EO); B.earth(g, NOW6, EY, ER, EO);
      });
      D.screen((g) => { const k = eio(seg(u, tTape, tTapeE)); if (k > 0) SC.tape(g, D.at(TA), D.at(TB), k, { ticks: 20 }); });
      if (u > tSight - .05 && u < tTape + .2) D.sight(D.lupeLens(), D.at([NOW6, EY - ER - 6]), tSight, { dur: .7 });
      D.ring([MID, EY], 1, 30, { t0: tRing });
      D.label([(MID + GXr) / 2, EY - 78], 1, 'FIRST HALF', '2일 19시간', { t0: tLab, dx: 30, dy: -100 });
    },
    lupe: { at: [[0, [470, 260]]], size: 200, keys: { look: [[0, [.6, .5]], [tSight, [.9, .5]], [tTape, [.8, .7]], [tTapeE, [-.2, .9]], [tRing, [.5, .8]], [tLab + .4, [.9, .3]]], zoom: [[.2, 0], [.6, 1], [d6 - .3, 1]], point: pt6 } },
  });

  // ── 7) 나머지 절반(우리 지구 쪽으로 민다): 1시간마다 찍은 자리 15개, 칸이 갈수록 넓어진다. 고작 15시간. 그 뒤 잠깐 무음
  const a8 = S('l47') - .3, d7 = a8 - a7, f15 = wd('l46', '열다섯') - a7;
  const H15 = []; for (let h = Math.ceil(HALF_H); h <= Math.floor(HIT_H); h++) H15.push(h);
  const TX = H15.map((h) => OXr + Math.max(2 * ER, distAt(h) * KPX));
  big(a7 + f15 - .1, S('l47') - .2, '15', '시간', { x: 700, y: 250, tag: '나머지 절반' });
  ev(a7 + .5, 'tick'); ev(a7 + 1.6, 'tick'); ev(a7 + 2.6, 'tick'); ev(E('l46') + .05, 'silence', { d: 1.2 });
  const z7 = [[0, 1.7], [d7, 1.85]];
  add(a7, {
    bg: 'deep', cam: { at: [[0, [660, 560]], [d7, [600, 556]]], zoom: z7 }, fov: z7.map(([u, z]) => [u, FOV2 / z]),
    draw(D, u, t) {
      D.stars(11, 170);
      D.layer(1, () => {
        const g = D.g, n = seg(u, .4, 3.4) * TX.length, kb = eo(seg(u, .2, 1.0));
        fillP(g, rrectP(MID, EY - 78, 1400, 12, 6), C.lilac);
        if (kb > 0) { const x1 = lerp(MID, HIT6, kb); fillP(g, rrectP(x1, EY - 78, MID - x1, 12, 6), C.coral); }
        line(g, [[HIT6 + 6, EY], [MID + 900, EY]], C.n3, 3, [3, 10]);
        TX.forEach((x, i) => { const k = eo(clamp(n - i)); if (k > 0) fillP(g, rrectP(x - 2.5, EY - 14 * k, 5, 28 * k, 2.5), C.cream); });
        const j = Math.min(TX.length - 1, Math.floor(n)); if (n > 0) ring(g, TX[j], EY, ER, C.coral, 2.5, [4, 6]);
        halo(g, MID, EY, 9, 14, C.sun, C.deep); ring(g, MID, EY, 30, C.sun, 4);
        B.earth(g, OXr, EY, ER, EO);
      });
    },
    lupe: { at: [[0, [1650, 175]]], size: 180, keys: { look: [[0, [-.4, .7]], [2.6, [-.9, .5]]], zoom: [[0, 1], [f15 - .3, 1], [f15, 0]], wide: [[f15 - .2, 0], [f15 + .2, 1], [d7, .7]] } },
  });

  // ── 8) 사흘 남짓의 시간 띠: 앞 2일 19시간은 길고 조용하고, 이야기 딱지는 마지막 반나절(산호 토막)에 우르르 쌓인다
  const a9 = S('l48') - .3, d8 = a9 - a8, TL0 = 230, TL1 = 1690, TYL = 640, hx = (h) => TL0 + (TL1 - TL0) * h / HIT_H;
  const TILES = [[.2, 24, 0, 'wave'], [.55, 48, 0, 'table'], [1.2, 70.5, 0, 'wave'], [1.45, 70.5, 1, 'quake'], [1.7, 78.6, 0, 'sky'], [1.95, 78.6, 1, 'quake'], [2.2, 78.6, 2, 'egg'], [2.45, 78.6, 3, 'hit']];
  TILES.forEach(([s], i) => { if (i > 1) ev(a8 + s + .15, 'click'); });
  add(a8, {
    bg: 'deep', cam: { at: [[0, [960, 520]], [d8, [1200, 480]]], zoom: [[0, 1], [d8, 1.16]] },
    draw(D, u, t) {
      D.stars(13, 160);
      D.layer(1, () => {
        const g = D.g;
        fillP(g, rrectP(hx(0), TYL - 10, hx(HALF_H) - hx(0), 20, 10), C.n3);
        fillP(g, rrectP(hx(HALF_H), TYL - 10, hx(HIT_H) - hx(HALF_H), 20, 10), C.coral);
        for (const h of [24, 72]) fillP(g, rrectP(hx(h) - 3, TYL - 22, 6, 44, 3), C.mist);
        halo(g, hx(48), TYL, 15, 22, C.sun, C.deep);
        TILES.forEach(([s, h, row, kind]) => { const k = spr(u, s, 14, 7); if (k <= 0) return; const y = lerp(-120, TYL - 48 - row * 66, k); tile(g, hx(h), y, kind, t); });
      });
    },
    lupe: { at: [[0, [420, 320]]], size: 190, keys: { look: [[0, [.8, .5]], [1.4, [.9, .2]], [2.6, [.9, -.1]]], tilt: [[2.6, 0], [3.0, -12]], blink: [3.4] } },
  });

  // ── 9) 서울 옥상의 밤(빠르게 돌린 사흘): 새 지구가 뜰 때마다 커진다(지름 61 → 77 → 157px). 루페가 렌즈에 담으려다 두 번 뒷걸음(몸개그)
  const a10 = S('l49') - .3, d9 = a10 - a9, PD = 1.45, PASS = [[.15, 30.5], [1.75, 38.5], [3.35, 78.5]];
  const arc9 = (p) => [150 + 1620 * p, 860 - 640 * Math.sin(Math.PI * p)];
  const pass9 = (u) => { for (const [s, r] of PASS) { const p = (u - s) / PD; if (p >= 0 && p <= 1) return { p, r }; } return null; };
  const L9 = [[0, [880, 690]], [1.95, [880, 690]], [2.35, [1030, 692]], [3.55, [1030, 692]], [3.95, [1190, 694]]], LT9 = track(L9);
  const look9 = []; for (let u = 0; u <= d9 + .01; u += .2) { const e = pass9(u), l = LT9(u); if (!e) { look9.push([u, [-.8, -.1]]); continue; } const [x, y] = arc9(e.p), dx = x - l[0], dy = y - l[1] + 60, m = Math.hypot(dx, dy) || 1; look9.push([u, [dx / m, dy / m * .8]]); }
  ev(a9 + 1.95, 'pop'); ev(a9 + 3.55, 'pop'); ev(a9 + .5, 'servo'); ev(a9 + 2.5, 'servo'); ev(a9 + 4.0, 'servo');
  add(a9, {
    bg: 'night', cam: { at: [[0, [960, 540]], [d9, [990, 530]]], zoom: [[0, 1], [d9, 1.025]] }, fov: [[0, 40], [d9, 39]],
    draw(D, u, t) {
      D.stars(19, 200, .1);
      D.screen((g) => { const e = pass9(u); if (e) { const [x, y] = arc9(e.p); skyEarth(g, x, y, e.r, t); } });
      D.layer(.3, () => farSeoul(D.g, 830, .42));
      D.layer(1, () => {
        const g = D.g;
        fillP(g, rrectP(-700, 830, 3400, 600, 0), '#262D6C'); fillP(g, rrectP(-700, 812, 3400, 22, 4), C.n3);
        for (let x = -700; x < 2700; x += 70) fillP(g, rrectP(x, 760, 6, 54, 3), C.n3); fillP(g, rrectP(-700, 756, 3400, 8, 4), C.mist);
        shade(g, rrectP(250, 610, 150, 210, 20), C.rock, C.rockD, -8, 0); fillP(g, rrectP(240, 596, 170, 26, 10), C.rockD); fillP(g, rrectP(270, 820, 12, 14, 3), C.rockD); fillP(g, rrectP(370, 820, 12, 14, 3), C.rockD);
      });
    },
    lupe: { at: L9, size: 200, keys: { look: look9, zoom: [[0, 0], [.5, 1], [1.7, 1], [1.95, .1], [2.5, 1], [3.3, 1], [3.55, .1], [4.0, 1]], hop: [1.95, 3.55], wide: [[3.7, 0], [4.1, 1]], blink: [1.4] } },
  }, { type: 'cloud', d: 1.0 });

  // ── 10) 물러나 새 지구가 보는 우리 지구(밤쪽, 도시 불빛): 한반도에서 시작해 지구가 돌기 시작한다
  const a11 = wd('l50', '어느') - .2, d10 = a11 - a10, R10 = 330, F10 = 1920 / R10 * 6.371e6;
  const lon10 = (u) => 127 - 7 * Math.max(0, u - .9);
  const NIGHT = { lat: 0, sun: [-1, -.1], phase: 1.72, clouds: 5, lights: .9 };
  const SEO10 = B.earthAt(960, 540, R10, { lon: 127, lat: 0 }, 126.98, 37.57);
  const z10 = [[0, 2.4], [d10, 1.55]];
  add(a10, {
    bg: 'deep', cam: { at: [[0, [SEO10[0], SEO10[1]]], [d10, [960, 430]]], zoom: z10 }, fov: z10.map(([u, z]) => [u, F10 / z]),
    draw(D, u, t) {
      D.stars(21, 170);
      D.layer(1, () => { const g = D.g; halo(g, 960, 540, R10 * 1.04, R10 * 1.08, C.n2, C.deep); B.earth(g, 960, 540, R10, { ...NIGHT, lights: u > 1.2 ? .9 : 0, lon: lon10(u), cloudT: t * .3, mark: [{ lon: 126.98, lat: 37.57, col: C.sun, r: 6 }] }); });
    },
  }, { type: 'out', at: [960, 540], d: 1.2 });

  // ── 11) 지구 전체(새 지구에서 본 모습)가 빠르게 돈다. 새 지구를 마주하는 줄(가운데 점선)을 지나는 바닷가 도시마다 노랑이 켜진다
  const a12 = S('l51') - .3, d11 = a12 - a11, R11 = 320, F11 = 1920 / R11 * 6.371e6, LS = lon10(d10), VR = 36;
  const lon11 = (u) => LS - VR * u;
  COAST.forEach(([lo]) => { const uc = wrap(LS - lo) / VR; if (uc > .2 && uc < d11 - .2 && Math.abs(lo) > 2) ev(a11 + uc, 'tick'); });
  const z11 = [[0, 1], [d11, 1.04]];
  add(a11, {
    bg: 'deep', cam: { at: [[0, [960, 560]], [d11, [950, 548]]], zoom: z11 }, fov: z11.map(([u, z]) => [u, F11 / z]),
    draw(D, u, t) {
      D.stars(21, 170);
      D.layer(1, () => {
        const g = D.g, lc = lon11(u), E1 = [960, 560];
        halo(g, E1[0], E1[1], R11 * 1.04, R11 * 1.08, C.n2, C.deep);
        const e = B.earth(g, E1[0], E1[1], R11, { ...NIGHT, lon: lc, cloudT: t * .3 });
        line(g, [[E1[0], E1[1] - R11 - 30], [E1[0], E1[1] + R11 + 30]], C.sun, 3, [6, 12]);
        for (const [lo, la] of COAST) {
          const [x, y, c] = e.at(lo, la); if (c <= 0) continue;
          const k = clamp(1 - Math.abs(wrap(lo - lc)) / 9);
          if (k > 0) halo(g, x, y, 8 + 10 * k, 12 + 16 * k, C.sun, C.sunD);
          fillP(g, circleP(x, y, 5 + 2 * k), k > 0 ? C.cream : C.creamD);
        }
      });
    },
  });

  // ── 12) 옆에서 본 지구: 바다가 새 지구 쪽과 반대쪽으로 볼록, 지구가 돌며 볼록을 지나는 바닷가 도시마다 밀물(하루 2번)
  const a13 = wd('l51', '덮칩니다') - .25, d12 = a13 - a12, R12 = 250, E12 = [820, 580], F12 = 1920 / R12 * 6.371e6;
  const lon12 = (u) => 175 - 40 * u;
  ev(a12 + 1.2, 'wave'); ev(a12 + 3.4, 'wave');
  const z12 = [[0, 1.07], [d12, 1]];
  add(a12, {
    bg: 'deep', cam: { at: [[0, [900, 570]], [d12, [880, 560]]], zoom: z12 }, fov: z12.map(([u, z]) => [u, F12 / z]),
    draw(D, u, t) {
      D.stars(23, 170);
      D.layer(1, () => {
        const g = D.g, bk = 1 + .015 * Math.sin(t * 2.4), lc = lon12(u);
        shade(g, ellipseP(E12[0], E12[1], R12 * 1.2 * bk, R12 * .96, 0), C.day, C.blue, 0, -6);
        const e = B.earth(g, E12[0], E12[1], R12, { lon: lc, lat: 15, sun: [-1, -.2], phase: .4, clouds: 7, cloudT: t * .3 });
        for (const [lo, la] of COAST) {
          const [x, y, c] = e.at(lo, la); if (c <= 0) continue;
          const px = (x - E12[0]) / R12, k = clamp((Math.abs(px) - .55) / .3);
          if (k > 0) halo(g, x, y, 7 + 8 * k, 10 + 13 * k, C.sun, C.sunD);
          fillP(g, circleP(x, y, 5), k > 0 ? C.cream : C.creamD);
        }
        g.save(); g.lineDashOffset = -u * 30; line(g, [[E12[0] + R12 * 1.3, E12[1]], [1820, E12[1]]], C.cream, 5, [3, 16]); g.restore(); arrowHead(g, 1842, E12[1], 1, 24, C.cream);
      });
      D.label([E12[0] + R12 * .62, E12[1] - R12 * .74], 1, 'COASTS', '바닷가마다 하루 2번', { t0: .1, t1: d12 - .3, dx: 90, dy: -90 });
    },
  });

  // ── 13) 같은 지구, 한반도로 민다: 서해 바닷가에 밀물 고리, 서울 마커. 도망칠 곳이 없다. 루페가 깜박인다
  const R13 = 720, E13 = [960, 620], F13 = 1920 / R13 * 6.371e6, S13 = B.earthAt(E13[0], E13[1], R13, { lon: 127, lat: 28 }, 126.98, 37.57), I13 = B.earthAt(E13[0], E13[1], R13, { lon: 127, lat: 28 }, 126.6, 37.45);
  const d13 = S('l53') - .4 - a13, bl = S('l52') - a13 + .5;
  ev(a13 + .4, 'wave'); ev(a13 + 1.3, 'rumble', { d: 1.5 });
  const z13 = [[0, 1], [d13, 1.45]];
  add(a13, {
    bg: 'deep', cam: { at: [[0, [960, 520]], [d13, [S13[0] + 10, S13[1] + 10]]], zoom: z13 }, fov: z13.map(([u, z]) => [u, F13 / z]),
    draw(D, u, t) {
      D.stars(25, 170);
      D.layer(1, () => {
        const g = D.g;
        B.earth(g, E13[0], E13[1], R13, { lon: 127, lat: 28, sun: [-1, -.25], phase: .35, clouds: 6, cloudT: t * .3, mark: [{ lon: 126.98, lat: 37.57, col: C.sun, r: 7 }] });
        const p = (u * .8) % 1; ring(g, I13[0], I13[1], 10 + 30 * p, mixCol(C.sun, C.blue, p), 4 * (1 - p) + 1);
      });
    },
    lupe: { at: [[0, [340, 280]]], size: 190, keys: { look: [[0, [.8, .4]], [1.5, [.9, .5]]], blink: [bl, bl + .5], wide: [[0, .3]] } },
  });
}
