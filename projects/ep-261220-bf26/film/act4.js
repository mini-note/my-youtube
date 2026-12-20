// 4막 「거리 절반, 힘은 8배」 (l53–l67, 2일 19시간 뒤). 두 지구, 거리 딱 절반(돋보기: 하늘의 달 17px 옆 새 지구 125px) → 거리 1/2 이면 힘은 2×2×2 = 8(정육면체)
// → 달의 650배로 늘어난 바다 → 깊은 바다와 얕은 만(같은 힘, 다른 밀물) → 100m 넘는 밀물(실제 비율, 아파트보다 높다) → 한반도에서 여의도로 밀며 한강을 거스르는 바닷물
// → 남산째로 110m 솟는 서울(실제 비율) → 남산 꼭대기 전망대(구름이 내려갔다 올라온다) → 땅속 단층 → 달과 작은 지진(USGS 기록지) → 한반도에 잦아지는 지진 → 해 지는 서울, 남은 15시간.
// 두 지구 숏은 fov 5e8(지구 반지름 24.5px, 38만 4,400 km = 1,476px), 절반 19만 2,200 km = 738px.
import { C, TAU, clamp, lerp, rng, circleP, ellipseP, rrectP, polyP, blobP, fillP, shade, halo, sparkle, line, ring, mixCol } from '../kit/flat.js';
import * as B from '../kit/bodies.js';
import * as G from '../kit/ground.js';
import * as SC from '../kit/scale.js';
import { LAND } from '../kit/geo-world.js';
import { KOREA } from '../kit/geo-korea.js';

const R0 = 384400, KPX = 1476 / R0, FOV2 = 5e8, ER = 24.5, GH = 192200 * KPX;
const EO = { lon: 127, lat: 30, sun: [-1, -.15], phase: .45 };
const arrowHead = (g, x, y, d, s, col) => { if (s > .5) fillP(g, polyP([[x + d * s, y], [x - d * s * .3, y - s * .75], [x - d * s * .3, y + s * .75]]), col); };
const upHead = (g, x, y, d, s, col) => { if (s > .5) fillP(g, polyP([[x, y + d * s], [x - s * .75, y - d * s * .3], [x + s * .75, y - d * s * .3]]), col); };
const KX = Math.cos(37 * Math.PI / 180);
const mapP = (sc, ox, oy, lon0, lat0) => (lon, lat) => [ox + (lon - lon0) * KX * sc, oy - (lat - lat0) * sc];
const nearKorea = (R) => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let i = 0; i < R.length; i += 2) { a = Math.min(a, R[i]); b = Math.max(b, R[i]); c = Math.min(c, R[i + 1]); d = Math.max(d, R[i + 1]); } return b > 105 && a < 150 && d > 20 && c < 55; };
const LAND_NEAR = LAND.filter(nearKorea);
function drawRings(g, P, rings) { for (const R of rings) { const pts = []; for (let i = 0; i < R.length; i += 2) pts.push(P(R[i], R[i + 1])); shade(g, polyP(pts), C.mint, C.mintD, 0, -3); } }
function farSeoul(g, base, s, o = {}) { g.save(); g.translate(960, base); g.scale(s, s); g.translate(-960, -760); G.seoul(g, { night: true, x0: -2600, x1: 4600, ...o }); g.restore(); }
// 숏 끝 카메라로 세계 점 → 화면 점(링 넘김 at 계산용, 끝 열쇠에서는 엔진과 같다)
const endScreen = (cam, p) => { const c = cam.at[cam.at.length - 1][1], z = cam.zoom[cam.zoom.length - 1][1]; return [(p[0] - c[0]) * z + 960, (p[1] - c[1]) * z + 540]; };
// 정육면체 하나(아이소): (x, y) 가 뒤 아래 꼭짓점. 윗면 산호, 왼쪽 면 그림자 한 단계, 오른쪽 면 한 단계 더
function isoCube(g, x, y, s, gap = .05) {
  const a0 = gap, a1 = 1 - gap, P = (a, b, c) => [x + (a - b) * s * .866, y + (a + b) * s * .5 - c * s];
  fillP(g, polyP([P(a0, a1, a1), P(a1, a1, a1), P(a1, a1, a0), P(a0, a1, a0)]), C.coralD);
  fillP(g, polyP([P(a1, a0, a1), P(a1, a1, a1), P(a1, a1, a0), P(a1, a0, a0)]), mixCol(C.coralD, C.ink, .25));
  fillP(g, polyP([P(a0, a0, a1), P(a1, a0, a1), P(a1, a1, a1), P(a0, a1, a1)]), C.coral);
}
// 한강 물길(한강 하구 → 여의도 → 서울 동쪽), act2 와 같은 점
const HANLL = [[126.47, 37.765], [126.54, 37.74], [126.6, 37.725], [126.66, 37.7], [126.71, 37.67], [126.76, 37.64], [126.8, 37.615], [126.84, 37.595], [126.88, 37.57], [126.91, 37.548], [126.94, 37.532], [126.98, 37.52], [127.02, 37.518], [127.06, 37.525], [127.1, 37.538], [127.15, 37.55]];

export function build(add, K, F) {
  const { S, E, wd, ev, chapter, clock, big, fact, seg, eo, eio, spr, track } = K;

  // ── 막 카드(2일 19시간 뒤). 첫 숏은 카드 뒤에서 시작한다
  chapter(S('l53') - .3, S('l53') + 5.3,'4막', '2일 19시간 뒤', '거리 절반, 힘은 8배');
  clock(S('l53') - .3, '2일 19시간 뒤');

  // ── 1) 두 지구(fov 5e8): 처음 자리(점선 유령) → 지금 738px, 자 위 산호 막대가 딱 절반 눈금에 닿는다. l54 에 우리 지구 하늘을 돋보기로: 달 17px 옆 새 지구 125px
  const a1 = S('l53') - .4, a2 = S('l55') - .3, d1 = a2 - a1, EY1 = 600, OX1 = 960 - GH / 2, NX1 = 960 + GH / 2, GX0 = 960 - 738, GX1 = 960 + 738;
  const kIn = S('l54') - a1 - .1, RY1 = EY1 + 105;
  const STAR1 = (() => { const R = rng(41), o = []; for (let i = 0; i < 26; i++) o.push([-170 + R() * 340, -170 + R() * 260, 1.4 + R() * 1.6]); return o; })();
  big(wd('l54', '일곱') - .5, a2 - .1, '7', '배', { x: 520, y: 250, tag: '달보다 크게' });
  ev(a1 + 5.3, 'wind', { d: 2 }); ev(a1 + 7.3, 'click'); ev(a1 + kIn + .1, 'servo');
  const z1 = [[0, 1], [5.2, 1], [d1, 1.05]];
  add(a1, {
    bg: 'deep', cam: { at: [[0, [960, 560]], [5.2, [960, 560]], [d1, [985, 535]]], zoom: z1 }, fov: z1.map(([u, z]) => [u, FOV2 / z]),
    draw(D, u, t) {
      D.stars(31, 170);
      D.layer(1, () => {
        const g = D.g;
        for (const [gx, nx, d] of [[GX0, OX1, 1], [GX1, NX1, -1]]) {
          ring(g, gx, EY1, ER, C.mist, 2.5, [5, 7]);
          const x0 = gx + d * (ER + 8), x1 = nx - d * (ER + 24); line(g, [[x0, EY1], [x1, EY1]], C.mist, 3, [3, 12]); arrowHead(g, x1 + d * 4, EY1, d, 12, C.mist);
        }
        B.earth(g, OX1, EY1, ER, { ...EO, clouds: 3, cloudT: t * .4 }); B.earth(g, NX1, EY1, ER, { ...EO, clouds: 4, cloudT: t * .4 });
        const kr = eo(seg(u, 5.5, 6.3)), kc = eio(seg(u, 6.2, 7.3));
        if (kr > 0) {
          const xe = lerp(GX0, GX1, kr);
          fillP(g, rrectP(GX0, RY1 - 5, xe - GX0, 10, 5), C.n3);
          for (let i = 0; i <= 4; i++) { const x = GX0 + i * 369, mid = i === 2; if (x <= xe + 1) fillP(g, rrectP(x - 3, RY1 - (mid ? 30 : 18), 6, mid ? 60 : 36, 3), mid ? C.sun : C.mist); }
          if (kc > 0) fillP(g, rrectP(GX0, RY1 - 6, 738 * kc, 12, 6), C.coral);
          if (kc >= 1) halo(g, 960, RY1, 9, 15, C.sun, C.sunD);
        }
      });
      D.screen((g) => {
        const src = D.at([OX1, EY1 - ER - 6]);
        SC.inset(g, src[0], src[1], 1180, 290, 175, seg(u, kIn, kIn + .8), (g2) => {
          fillP(g2, rrectP(-200, -200, 400, 400, 0), C.night);
          for (const [x, y, r] of STAR1) fillP(g2, circleP(x, y, r), r > 2.4 ? C.cream : C.mist);
          fillP(g2, blobP([[-220, 120], [-130, 96], [-40, 112], [60, 90], [150, 108], [220, 100], [220, 220], [-220, 220]]), C.n3);
          halo(g2, -105, 10, 8.5 * 1.6, 8.5 * 2.2, C.n3, C.n2); B.moon(g2, -105, 10, 8.5, { phase: 0, craters: false });
          halo(g2, 45, -25, 62.5 * 1.2, 62.5 * 1.42, C.n3, C.n2); B.earth(g2, 45, -25, 62.5, { lon: 127, lat: 30, phase: 0, clouds: 3, cloudT: t * .4 });
        });
      });
    },
  });

  // ── 2) 거리 1/2 이면 늘이는 힘 8배: 왼쪽 기둥은 두 지구 사이 거리(위 지구가 절반으로 내려온다), 가운데는 힘 정육면체가 1개 → 8개로 쌓인다
  //       l56 '세제곱': 여덟 개가 날아가 한 변 2칸짜리 정육면체(2×2×2)로 모인다. 루페가 팔을 번쩍
  const a3 = S('l57') - .3, d2 = a3 - a2, GY2 = 880, CS = 56, TX2 = 760, CX2 = 1250;
  const tHalf = wd('l55', '반이') - a2 - .2, t8 = wd('l55', '여덟') - a2 - .3, tCube = S('l56') - a2 + .15;
  const nAt = (u) => 1 + Math.floor(7 * seg(u, t8, t8 + .84) + 1e-6);
  for (let i = 1; i < 8; i++) ev(a2 + t8 + i * .12, i % 2 ? 'click' : 'tick');
  ev(a2 + tHalf, 'whoosh', { d: .8 }); ev(a2 + t8 + .95, 'hit', { kind: 'glock' }); ev(a2 + tCube, 'whoosh', { d: 1 }); ev(a2 + tCube + 1.5, 'lock');
  big(a2 + t8 + .9, a3 - .1, '8', '배', { x: 1440, y: 240, tag: '늘이는 힘' });
  add(a2, {
    bg: 'deep', cam: { at: [[0, [930, 560]], [d2, [1010, 548]]], zoom: [[0, 1], [d2, 1.045]] },
    draw(D, u, t) {
      D.stars(33, 150);
      D.layer(1, () => {
        const g = D.g;
        fillP(g, rrectP(-400, GY2, 2800, 14, 7), C.n3);
        // 거리 기둥: 아래 지구는 땅에, 위 지구가 480 → 240 으로
        const kd = eio(seg(u, tHalf, tHalf + 1.0)), top = GY2 - 34 - lerp(480, 240, kd), XA = 420;
        ring(g, XA, GY2 - 34 - 480, 30, C.mist, 2.5, [5, 7]);
        line(g, [[XA, GY2 - 70], [XA, top + 38]], C.mist, 4, [3, 12]); upHead(g, XA, top + 36, -1, 12, C.mist); upHead(g, XA, GY2 - 72, 1, 12, C.mist);
        if (kd > 0) { line(g, [[XA - 60, GY2 - 34 - 480], [XA - 60, top]], C.coral, 6); fillP(g, rrectP(XA - 72, top - 3, 24, 6, 3), C.coral); fillP(g, rrectP(XA - 72, GY2 - 34 - 483, 24, 6, 3), C.coral); }
        B.earth(g, XA, GY2 - 34, 30, { ...EO, clouds: false }); B.earth(g, XA, top, 30, { ...EO, clouds: false });
        // 힘 정육면체: 탑 → 2×2×2
        const n = nAt(u), items = [];
        for (let m = 0; m < n; m++) {
          const k = eio(seg(u, tCube + m * .08, tCube + m * .08 + 1.0)), i = m & 1, j = (m >> 1) & 1, kk = m >> 2;
          const pT = [TX2, GY2 - CS - m * CS], pC = [CX2 + (i - j) * CS * .866, GY2 - 2 * CS + (i + j) * CS * .5 - kk * CS];
          const drop = m === 0 ? 0 : (1 - spr(u, t8 + (m - 1) * .12, 14, 7)) * 70, lift = Math.sin(Math.PI * k) * 120;
          items.push({ key: k > .5 ? 100 + i + j + kk : m, x: lerp(pT[0], pC[0], k), y: lerp(pT[1], pC[1], k) - drop - lift });
        }
        items.sort((p, q) => p.key - q.key).forEach((c) => isoCube(g, c.x, c.y, CS));
      });
    },
    lupe: { at: [[0, [1700, 560]]], size: 200, keys: { look: [[0, [-.9, .2]], [t8, [-.8, -.1]], [tCube, [-.9, .1]], [tCube + 1.2, [-.7, .4]]], armR: [[0, .35], [t8 + .8, .35], [t8 + 1.15, 2.8], [t8 + 2.6, 2.8], [t8 + 3.0, .35]], wide: [[t8 + .7, 0], [t8 + 1.0, .9], [t8 + 2.4, .2]], smile: [[tCube + 1.3, 0], [tCube + 1.7, .7]] } },
  });

  // ── 3) 지구 단계: 우리 지구가 새 지구 쪽(오른쪽 밖)으로 늘어나고 바다가 크게 볼록. 650배. l58 '밀물도 꼭 650배는 아니다': 볼록이 고르지 않게 출렁, 루페가 갸웃
  const a4 = S('l59') - .3, d3 = a4 - a3, R3 = 290, E3 = [760, 590], F3 = 1920 / R3 * 6.371e6, t650 = wd('l57', '육백') - a3 - .15, tNo = S('l58') - a3;
  big(a3 + t650, S('l58') + 1.3, '650', '배', { x: 1450, y: 250, tag: '달이 주는 힘의' });
  ev(a3 + .5, 'rumble', { d: 1.5 }); ev(a3 + tNo + .8, 'wave'); ev(a3 + d3 - 1.0, 'lock');
  const z3 = [[0, .95], [d3, 1.05]], cam3 = { at: [[0, [900, 560]], [d3, [850, 585]]], zoom: z3 };
  const SEA3 = [E3[0] + R3 * .62, E3[1] + R3 * .42], ring3 = endScreen(cam3, SEA3);
  add(a3, {
    bg: 'deep', cam: cam3, fov: z3.map(([u, z]) => [u, F3 / z]),
    draw(D, u, t) {
      D.stars(35, 170);
      D.layer(1, () => {
        const g = D.g, k = eo(seg(u, .2, t650 + .6)), w = seg(u, tNo, tNo + 1.2);
        const bx = R3 * (1.06 + .2 * k + w * (.06 * Math.sin(t * 2.7) + .035 * Math.sin(t * 6.1 + 1))), by = R3 * (.96 - .02 * k);
        shade(g, ellipseP(E3[0], E3[1], bx, by, 0), C.day, C.blue, 0, -6);
        g.save(); g.translate(E3[0], E3[1]); g.scale(1 + .07 * k, 1 - .025 * k); B.earth(g, 0, 0, R3, { lon: 140, lat: 15, sun: [-1, -.2], phase: .4, clouds: 7, cloudT: t * .3 }); g.restore();
        for (const d of [1, -1]) { const x0 = E3[0] + d * (bx + 18), L = 60 + 50 * k; if (k > .05) { line(g, [[x0, E3[1]], [x0 + d * L, E3[1]]], C.cream, 6); arrowHead(g, x0 + d * (L + 6), E3[1], d, 20, C.cream); } }
        g.save(); g.lineDashOffset = -u * 30; line(g, [[E3[0] + R3 * 1.75, E3[1]], [2100, E3[1]]], C.mist, 4, [3, 16]); g.restore();
      });
      D.ring(SEA3, 1, 30, { t0: d3 - 1.0 });
    },
    lupe: { at: [[0, [300, 290]]], size: 190, keys: { look: [[0, [.9, .3]], [tNo, [.9, .4]]], wide: [[t650, 0], [t650 + .3, .9], [tNo, .3]], tilt: [[tNo + .3, 0], [tNo + .8, -14], [d3 - .4, -14]], blink: [tNo + 1.6] } },
  });

  // ── 4) 바다 단면(같은 힘, 다른 밀물): 왼쪽 깊은 바다는 조금, 섬 너머 얕은 만은 크게 오르내린다. 왼쪽 → 오른쪽 따라가기
  const a5 = S('l60') - .3, d4 = a5 - a4;
  const BED = polyP([[-600, 1500], [-600, 560], [40, 620], [160, 930], [780, 960], [900, 640], [960, 330], [1030, 330], [1090, 620], [1200, 700], [1550, 660], [1800, 600], [1900, 470], [2700, 440], [2700, 1500]]);
  ev(a4 + .8, 'wave'); ev(a4 + 3.3, 'wave');
  add(a4, {
    bg: 'deep', cam: { at: [[0, [640, 590]], [d4, [1320, 560]]], zoom: [[0, 1.22], [d4, 1.28]] },
    draw(D, u, t) {
      D.stars(37, 140, .2);
      D.layer(1, () => {
        const g = D.g, ph = Math.sin(t * 2.1), yL = 470 - 16 * ph, yR = 470 - 95 * ph;
        fillP(g, rrectP(-600, yL, 1600, 1100, 0), C.blue); fillP(g, rrectP(980, yR, 1000, 1100, 0), C.blue);
        for (let i = 0; i < 16; i++) { const x = -500 + ((i * 271 + t * 30) % 2400), y0 = x < 980 ? yL : yR; fillP(g, rrectP(x, y0 + 30 + (i * 47) % 260, 60, 5, 3), C.day); }
        fillP(g, rrectP(-600, yL - 3, 1600, 7, 3), C.cream); fillP(g, rrectP(980, yR - 3, 920, 7, 3), C.cream);
        shade(g, BED, C.sand, C.sandD, 0, -10);
        for (const [x, y0] of [[520, yL], [1420, yR]]) {
          const L = 70 + 14 * Math.sin(t * 2.1);
          line(g, [[x, 300], [x, 300 - L]], C.coral, 9); upHead(g, x, 300 - L - 10, -1, 22, C.coral);
        }
        for (const [x, lo, hi, y0] of [[680, 486, 454, yL], [1640, 565, 375, yR]]) {
          fillP(g, rrectP(x - 8, 330, 16, 330, 6), C.cream); for (let i = 0; i < 12; i++) fillP(g, rrectP(x - 8, 350 + i * 26, i % 2 ? 12 : 22, 4, 2), C.ink);
          fillP(g, rrectP(x - 22, hi - 4, 44, 8, 4), C.sun); fillP(g, rrectP(x - 22, lo - 4, 44, 8, 4), C.sun);
          fillP(g, rrectP(x - 30, y0 - 4, 60, 8, 4), C.coral);
        }
      });
    },
  }, { type: 'ring', at: ring3, d: 1.2, r0: 30 });

  // ── 5) 인천 바닷가, 오후 4시(실제 비율 fov 400m): 바닷물이 오늘 큰 밀물(9m, 노랑)을 지나 100m 넘게. 25층 아파트(75m)보다 높다. 사람 없음
  const a6 = S('l61') - .3, d5 = a6 - a5, PX5 = 1920 / 400, GY5 = 880, SEA0 = GY5 + 24, t100 = wd('l60', '백') - a5;
  const lvl5 = track([[0, 2], [Math.max(.4, t100 - .6), 9], [t100 + 1.5, 106], [d5, 108]]);
  const APT5 = [[1000, 75], [1170, 60], [1330, 84], [1500, 66], [1660, 72], [1830, 57]];
  big(a5 + t100 + .35, a6 - .1, '100', 'm+', { x: 1440, y: 200, tag: '밀물' });
  ev(a5 + .4, 'wave'); ev(a5 + t100 + .6, 'rumble', { d: 2 }); ev(a5 + t100 + 1.6, 'splash');
  const z5 = [[0, 1.08], [d5, 1]];
  add(a5, {
    bg: 'day', light: true, cam: { at: [[0, [960, 600]], [d5, [960, 520]]], zoom: z5 }, fov: z5.map(([u, z]) => [u, 400 / z]),
    draw(D, u, t) {
      const lv = lvl5(u), wy = SEA0 - lv * PX5;
      D.layer(.15, () => G.sky(D.g, 'day', { horizon: 860 }));
      D.layer(.2, () => G.skyClouds(D.g, 14, 5, { drift: t * 10, y0: 40, h: 260 }));
      D.layer(1, () => {
        const g = D.g;
        fillP(g, rrectP(820, GY5, 2000, 900, 0), '#5C7ED0'); fillP(g, rrectP(820, GY5, 2000, 12, 0), C.mintD);
        fillP(g, rrectP(-900, SEA0 + 70, 1760, 900, 0), C.sandD);
        const bld = (x, h, col, win) => { const y = GY5 - h * PX5; fillP(g, rrectP(x, y, 140, h * PX5 + 4, 4), col); if (win) for (let wy2 = y + 16; wy2 < GY5 - 14; wy2 += 14.4) for (let wx = x + 12; wx < x + 130; wx += 26) fillP(g, rrectP(wx, wy2, 14, 8, 2), win); };
        APT5.forEach(([x, h], i) => bld(x, h, i % 2 ? C.creamD : C.cream, C.day3));
        shade(g, rrectP(790, GY5 - 48, 50, 900, 6), C.rock, C.rockD, -6, 0);
        const wx1 = wy < GY5 - 48 ? 2800 : 790;
        fillP(g, rrectP(-900, wy, wx1 + 900, 1400, 0), C.blueD);
        if (wx1 > 790) { g.save(); g.beginPath(); g.rect(790, wy, 2100, 1400); g.clip(); APT5.forEach(([x, h]) => bld(x, h, mixCol(C.blueD, C.ink, .28), null)); fillP(g, rrectP(790, GY5 - 48, 50, 900, 6), mixCol(C.blueD, C.ink, .28)); g.restore(); }
        for (let i = 0; i < 18; i++) { const x = -800 + ((i * 233 + t * 50) % (wx1 + 800)); fillP(g, rrectP(x, wy + 20 + (i * 53) % 400, 70, 5, 3), C.blue); }
        fillP(g, rrectP(-900, wy - 4, wx1 + 900, 8, 4), C.cream);
        fillP(g, rrectP(548, SEA0 - 112 * PX5, 24, 112 * PX5 + 80, 4), C.cream);
        for (let m = 0; m <= 110; m += 10) fillP(g, rrectP(548, SEA0 - m * PX5 - 2, m % 50 ? 12 : 24, 4, 2), C.ink);
        fillP(g, rrectP(520, SEA0 - 9 * PX5 - 5, 80, 10, 5), C.sun);
      });
      D.screen((g) => { const k = seg(u, t100 - .4, t100 + 1.6); if (k > 0) SC.tape(g, D.at([620, SEA0]), D.at([620, SEA0 - 100 * PX5]), k, { ticks: 10 }); });
    },
  });

  // ── 6) 한반도 → 여의도(로그 줌으로 밀기): 서해 바닷물(밝은 띠)이 한강을 거슬러 오른다. 루페가 여의도로 시선을 쏘고 링이 잠긴다 → 링으로 뛰어든다
  const a7 = S('l62') - .3, d6 = a7 - a6, SC6 = 2200, P6 = mapP(SC6, 1200, 480, 126.98, 37.57), F6 = 1920 / SC6 * 1.11e5;
  const HAN = HANLL.map(([lo, la]) => P6(lo, la)), HL = [0]; for (let i = 1; i < HAN.length; i++) HL.push(HL[i - 1] + Math.hypot(HAN[i][0] - HAN[i - 1][0], HAN[i][1] - HAN[i - 1][1]));
  const hanPart = (f) => { const L = HL[HL.length - 1] * f, pts = [HAN[0]]; for (let i = 1; i < HAN.length; i++) { if (HL[i] <= L) pts.push(HAN[i]); else { const k = (L - HL[i - 1]) / (HL[i] - HL[i - 1]); pts.push([lerp(HAN[i - 1][0], HAN[i][0], k), lerp(HAN[i - 1][1], HAN[i][1], k)]); break; } } return pts; };
  const YEO = P6(126.925, 37.527), fYEO = (HL[9] + .5 * (HL[10] - HL[9])) / HL[HL.length - 1];
  const CITY6 = (() => { const R = rng(29), out = []; for (let i = 0; i < 170; i++) { const a = R() * TAU, r = 60 + R() * 340; out.push([1200 + Math.cos(a) * r * 1.2, 500 + Math.sin(a) * r * .8, 10 + R() * 16]); } return out; })();
  const dz = d6 - 1.35, tS = dz - .55, tR = dz + .05, tL = 2.3;
  const cam6 = { at: [[0, P6(127.35, 36.35)], [1.0, P6(127.25, 36.6)], [dz, YEO], [d6, YEO]], zoom: [[0, .075], [1.0, .085], [dz, .92], [d6, 1.0]] };
  ev(a6 + .8, 'wave'); ev(a6 + tS, 'sight', { n: 12, dur: .7 }); ev(a6 + tR, 'lock');
  add(a6, {
    bg: C.blue, cam: cam6, fov: cam6.zoom.map(([u, z]) => [u, F6 / z]),
    draw(D, u, t) {
      D.layer(1, () => {
        const g = D.g, z = D.size(1, 1), px = (v) => Math.max(v, v * .3 / z);
        fillP(g, rrectP(-30000, -30000, 70000, 70000, 0), C.blue);
        for (let i = 0; i < 40; i++) fillP(g, rrectP(-6000 + ((i * 3970) % 16000), -4000 + ((i * 2110) % 14000), px(50), px(5), px(3)), C.day);
        drawRings(g, P6, LAND_NEAR); drawRings(g, P6, KOREA);
        for (const [x, y, s] of CITY6) fillP(g, rrectP(x, y, s, s, 3), C.mintD);
        line(g, HAN, C.blueD, px(22));
        const f = .03 + (fYEO + .02) * eio(seg(u, .6, dz + .2)), P = hanPart(f), tip = P[P.length - 1];
        line(g, P, C.blue, px(30)); line(g, P, C.day, px(12)); fillP(g, circleP(tip[0], tip[1], px(13) + px(3) * Math.sin(t * 8)), C.cream);
      });
      D.label(YEO, 1, 'YEOUIDO', '여의도', { t0: tL, dx: 70, dy: -120 });
      if (u > tS - .05 && u < tR + .4) D.sight(D.lupeLens(), D.at(YEO), tS, { dur: .7 });
      D.ring(YEO, 1, 28, { t0: tR });
    },
    lupe: { at: [[0, [360, 300]]], size: 180, keys: { look: [[0, [.6, .6]], [tS - .6, [.9, .45]]], zoom: [[tS - .7, 0], [tS - .3, 1], [d6, 1]] } },
  }, { type: 'out', at: [(P6(126.63, 37.46)[0] - cam6.at[0][1][0]) * .075 + 960, (P6(126.63, 37.46)[1] - cam6.at[0][1][1]) * .075 + 540], d: 1.2 });

  // ── 7) 서울, 오후 4시(실제 비율 fov 1,500m): 남산(약 230m)과 탑(236m)이 통째로 110m 솟는다. 원래 땅 높이는 점선, 옆에 줄자. 남산 꼭대기에 링
  const a8 = S('l63') - .3, d7 = a8 - a7, PX7 = 1920 / 1500, GY7 = 860, RISE7 = 110 * PX7, HILL7 = 230 * PX7, TOW7 = 236 * PX7, NX7 = 980;
  const rk7 = (u) => eio(seg(u, .5, 3.0));
  const cam7 = { at: [[0, [960, 560]], [d7, [1000, 520]]], zoom: [[0, 1], [d7, 1.12]] };
  const SUM7 = [NX7 - 70, GY7 - HILL7 - RISE7 + 22], ring7 = endScreen(cam7, SUM7);
  const BLD7 = (() => { const R = rng(57), o = []; for (let x = -500; x < 2500; x += 46 + R() * 40) { if (Math.abs(x - NX7) < 260) continue; o.push([x, 30 + R() * 30, (40 + R() * 50) * PX7, R() < .5]); } return o; })();
  big(wd('l62', '백') - .1, S('l63') + .5, '100', 'm+', { x: 1490, y: 220, tag: '땅도 하루 2번' });
  ev(a7 + .6, 'rumble', { d: 3 }); ev(a7 + d7 - 1.0, 'lock');
  add(a7, {
    bg: 'day', light: true, cam: cam7, fov: cam7.zoom.map(([u, z]) => [u, 1500 / z]),
    draw(D, u, t) {
      const r = RISE7 * rk7(u), base = GY7 - r;
      D.layer(.15, () => G.sky(D.g, 'day', { horizon: 700 }));
      D.layer(.2, () => G.skyClouds(D.g, 22, 5, { drift: t * 8, y0: 30, h: 220 }));
      D.layer(1, () => {
        const g = D.g;
        fillP(g, blobP([[-700, base + 10], [-400, base - 150], [0, base - 190], [300, base - 120], [1500, base - 140], [1900, base - 200], [2600, base - 120], [2600, base + 20], [-700, base + 20]]), '#6B8FE0');
        fillP(g, blobP([[NX7 - 640, base + 20], [NX7 - 380, base - HILL7 * .55], [NX7 - 120, base - HILL7 * .97], [NX7 + 60, base - HILL7], [NX7 + 330, base - HILL7 * .7], [NX7 + 640, base + 20]]), C.mintD);
        fillP(g, blobP([[NX7 - 610, base + 20], [NX7 - 370, base - HILL7 * .5], [NX7 - 130, base - HILL7 * .92], [NX7 + 40, base - HILL7 * .96], [NX7 + 300, base - HILL7 * .64], [NX7 + 560, base + 20]]), C.mint);
        const tb = base - HILL7 + 6, tx = NX7 + 30;
        fillP(g, rrectP(tx - 8, tb - TOW7 * .72, 16, TOW7 * .72, 4), C.creamD); shade(g, rrectP(tx - 30, tb - TOW7 * .74, 60, 34, 12), C.cream, C.creamD, 0, -5); fillP(g, rrectP(tx - 2.5, tb - TOW7, 5, TOW7 * .28, 2), C.creamD);
        for (const [x, w, h, a] of BLD7) { fillP(g, rrectP(x, base - h, w, h + 6, 3), a ? C.cream : C.creamD); for (let wy = base - h + 10; wy < base - 8; wy += 12) fillP(g, rrectP(x + 6, wy, w - 12, 4, 2), C.day3); }
        fillP(g, rrectP(-700, base, 3300, 1200, 0), '#5C7ED0'); fillP(g, rrectP(-700, base + 46, 3300, 120, 0), C.blue);
        for (let i = 0; i < 14; i++) fillP(g, rrectP(-600 + ((i * 263 + t * 20) % 3000), base + 70 + (i * 31) % 80, 70, 5, 3), C.day3);
        line(g, [[-700, GY7], [2600, GY7]], C.night, 4, [10, 12]);
      });
      D.screen((g) => { const k = 1 - Math.cbrt(1 - rk7(u)); SC.tape(g, D.at([1300, GY7]), D.at([1300, GY7 - RISE7]), k, { ticks: 11 }); });
      D.ring(SUM7, 1, 34, { t0: d7 - 1.0 });
    },
  });

  // ── 8) 남산 꼭대기 전망대(사람 크기 fov 14m, 오후 4시): 산째로 들렸다 내려와도 발밑은 그대로. 먼 구름과 도시만 내려갔다 올라온다. 사람은 걷다 서서 올려다보고 웃는다. 루페는 난간 위에서 깡충
  const a9 = S('l64') - .3, d8 = a9 - a8, DY8 = 820;
  const bo8 = (u) => 130 * Math.sin(Math.PI * seg(u, .2, d8 - .1));
  const px8 = track([[0, 470], [1.5, 720]]), tUp = 2.0, tPt = 3.5;
  ev(a8 + 2.4, 'pop'); ev(a8 + .3, 'wind', { d: 3 });
  add(a8, {
    bg: 'day', light: true, cam: { at: [[0, [940, 560]], [d8, [990, 545]]], zoom: [[0, 1], [d8, 1.04]] }, fov: [[0, 14], [d8, 14 / 1.04]],
    draw(D, u, t) {
      const bo = bo8(u);
      D.layer(.05, () => G.sky(D.g, 'day', { horizon: 900 }));
      D.layer(.1, () => { const g = D.g; g.save(); g.translate(0, bo * 1.1); G.skyClouds(g, 31, 6, { drift: t * 6, y0: 60, h: 320 }); g.restore(); });
      D.layer(.25, () => { const g = D.g; g.save(); g.translate(0, bo * 1.4); fillP(g, blobP([[-900, 900], [-400, 760], [200, 800], [800, 740], [1500, 790], [2300, 750], [2900, 900], [2900, 1400], [-900, 1400]]), '#6B8FE0'); for (let i = 0; i < 40; i++) { const x = -800 + i * 92, h = 20 + (i * 37) % 60; fillP(g, rrectP(x, 840 - h, 54, h + 300, 3), i % 2 ? C.cream : C.creamD); } g.restore(); });
      D.layer(1, () => {
        const g = D.g;
        fillP(g, rrectP(-600, DY8, 3200, 700, 0), C.rock); fillP(g, rrectP(-600, DY8, 3200, 12, 0), C.moon); for (let x = -560; x < 2600; x += 150) fillP(g, rrectP(x, DY8 + 12, 5, 700, 0), C.rockD);
        fillP(g, rrectP(1010, DY8 - 170, 16, 170, 5), C.rockD); shade(g, rrectP(960, DY8 - 214, 110, 52, 18), C.mint, C.mintD, 0, -6); fillP(g, rrectP(1066, DY8 - 202, 26, 26, 8), C.ink);
        const x = px8(u), pose = u < 1.5 ? 'walk' : u < tUp ? 'stand' : u < tPt ? 'up' : 'point', mood = u < tUp ? 'calm' : u < tPt ? 'wow' : 'smile';
        G.person(g, x, DY8, 236, pose, { top: C.lilac, low: C.ink, hair: C.hair, phase: t * 1.6, mood });
        for (let px = -560; px < 2600; px += 140) fillP(g, rrectP(px, DY8 - 150, 10, 150, 4), C.creamD);
        fillP(g, rrectP(-600, DY8 - 158, 3200, 14, 7), C.cream); fillP(g, rrectP(-600, DY8 - 90, 3200, 8, 4), C.creamD);
      });
    },
    lupe: { at: [[0, [1330, 578]]], size: 190, keys: { look: [[0, [-.8, .2]], [1.4, [-.8, .3]], [tUp, [-.3, -.9]], [tPt + .4, [.4, -.8]], [d8, [-.6, .1]]], hop: [2.4], smile: [[2.2, 0], [2.6, .8]], wide: [[1.8, 0], [2.1, .7], [2.9, 0]] } },
  }, { type: 'ring', at: ring7, d: 1.2, r0: 34 });

  // ── 9) 땅속 단면(fov 30km): 굵은 단층선. 늘이는 힘이 땅을 오르내릴 때마다 단층 양쪽에 힘(산호 화살표)이 쌓이고, 탁 미끄러진다. 단층을 따라 내려간다
  const a10 = S('l65') - .3, d9 = a10 - a9;
  const FA = [[600, 300], [680, 470], [740, 520], [850, 730], [890, 770], [1010, 1010], [1090, 1400]];
  const SLIPS = [1.8, wd('l64', '건드리게') - a9];
  const LBLK = polyP([[-900, 300], ...FA, [-900, 1400]]), RBLK = polyP([[2900, 300], ...FA, [2900, 1400]]);
  const BANDS = [C.sand, C.sandD, C.rock, C.rockD, C.lilacD, C.n3, C.rockD, C.n3];
  SLIPS.forEach((s) => { ev(a9 + s, 'rumble', { d: 1.2 }); }); ev(a9 + SLIPS[1] + .1, 'thunder');
  const z9 = [[0, 1.1], [d9, 1.25]];
  add(a9, {
    bg: 'deep', cam: { at: [[0, [820, 560]], [d9, [960, 700]]], zoom: z9 }, fov: z9.map(([u, z]) => [u, 3e4 / z]),
    draw(D, u, t) {
      D.stars(43, 140, .2);
      D.layer(1, () => {
        const g = D.g, pulse = Math.sin(t * 2.4), nS = SLIPS.filter((s) => u >= s).length, last = nS ? SLIPS[nS - 1] : -2;
        const slip = 26 + 9 * SLIPS.reduce((a, s) => a + eo(seg(u, s, s + .25)), 0), shake = Math.exp(-6 * Math.max(0, u - last)) * Math.sin((u - last) * 50) * 4 * (u > last ? 1 : 0);
        const lift = 2.5 * pulse;
        const blk = (P, dy) => { g.save(); g.clip(P); g.translate(shake, dy - lift); BANDS.forEach((col, i) => fillP(g, rrectP(-900, 300 + i * 130, 3800, 132, 0), col)); fillP(g, rrectP(-900, 300, 3800, 12, 0), C.mintD); g.restore(); };
        blk(LBLK, 0); blk(RBLK, slip);
        for (let i = 0; i < 26; i++) { const x = -800 + i * 130, h = 14 + (i * 29) % 26; const xb = x + 30 + shake; if (Math.abs(xb - FA[0][0]) < 50) continue; fillP(g, rrectP(x + shake, 300 - lift - h + (xb > FA[0][0] ? slip : 0), 60, h + 2, 3), C.n3); }
        line(g, FA.map(([x, y]) => [x + shake, y]), C.ink, 11);
        const since = u - last, build = clamp(since / 1.6), L = 20 + 90 * build;
        for (const [x, y, d] of [[640, 640, -1], [1000, 700, 1]]) { line(g, [[x, y], [x + d * L * .45, y + d * L]], C.coral, 9); fillP(g, polyP([[x + d * L * .45 + d * 10, y + d * L + d * 22], [x + d * L * .45 - 16, y + d * L - d * 4], [x + d * L * .45 + 16, y + d * L + d * 6]]), C.coral); }
        for (const x of [300, 1500]) { const Lp = 30 + 22 * pulse; line(g, [[x, 250], [x, 250 - Lp]], C.cream, 6); upHead(g, x, 250 - Lp - 6, -1, 16, C.cream); }
        if (nS) { const p = clamp(since / .9); if (p < 1) { const [fx, fy] = FA[3]; ring(g, fx, fy, 20 + 140 * p, mixCol(C.sun, C.rockD, p), 7 * (1 - p) + 1); sparkle(g, fx, fy, 34 * (1 - p) + 8, C.sun); } }
      });
    },
  }, { type: 'cut' });

  // ── 10) 실제: 달의 작은 힘도 작은 지진을 건드린다(USGS). 기록지가 흐르고, 위 줄은 달의 밀물(파랑), 아래 줄은 지진계. 작은 떨림이 밀물 꼭대기마다 몰린다
  const a11 = S('l66') - .3, d10 = a11 - a10, PX0 = 160, PEN = 1450, PY0 = 250, PY1 = 800, VP = 95, TPER = 520, TY = 420, QY = 660;
  const Q10 = (() => { const R = rng(71), o = []; for (let p = -2600; p < 1400; p += 13) { const pr = .03 + .6 * Math.pow(Math.max(0, Math.cos(TAU * p / TPER)), 8); if (R() < pr) o.push([p, 16 + R() * 56]); } return o; })();
  Q10.forEach(([p, h]) => { const tc = p / VP; if (h > 52 && tc > .3 && tc < d10 - .3) ev(a10 + tc, 'tick'); });
  fact(S('l65') - .1, E('l65') + .3, 'USGS');
  ev(a10 + .4, 'servo');
  add(a10, {
    bg: 'deep', cam: { at: [[0, [930, 540]], [d10, [990, 530]]], zoom: [[0, 1], [d10, 1.05]] },
    draw(D, u, t) {
      D.stars(45, 120);
      D.layer(1, () => {
        const g = D.g, now = u * VP, xp = (p) => PEN - (now - p);
        shade(g, rrectP(PX0 - 20, PY0, PEN - PX0 + 120, PY1 - PY0, 18), C.cream, C.creamD, 0, -8);
        for (let x = PX0 + ((-now % 65) + 65) % 65; x < PEN; x += 65) fillP(g, rrectP(x, PY0 + 10, 2, PY1 - PY0 - 20, 1), C.creamD);
        for (let y = PY0 + 40; y < PY1; y += 60) fillP(g, rrectP(PX0, y, PEN - PX0, 2, 1), C.creamD);
        const tide = []; for (let x = PX0; x <= PEN; x += 8) { const p = now - (PEN - x); tide.push([x, TY - 80 * Math.cos(TAU * p / TPER)]); }
        for (let k = Math.ceil((now - (PEN - PX0)) / TPER); k * TPER <= now; k++) { const x = xp(k * TPER); line(g, [[x, TY - 70], [x, QY - 60]], C.mist, 3, [4, 10]); }
        line(g, tide, C.blue, 7);
        line(g, [[PX0, QY], [PEN, QY]], C.ink, 3);
        for (const [p, h] of Q10) { const x = xp(p); if (x < PX0 + 8 || x > PEN) continue; line(g, [[x - 7, QY], [x - 3, QY - h], [x + 1, QY + h * .7], [x + 4, QY - h * .4], [x + 8, QY]], C.coral, 3.5); }
        const tyNow = TY - 80 * Math.cos(TAU * now / TPER);
        for (const y of [tyNow, QY]) { fillP(g, rrectP(PEN, y - 4, 140, 8, 4), C.rockD); fillP(g, polyP([[PEN - 4, y], [PEN + 16, y - 10], [PEN + 16, y + 10]]), C.coral); }
        fillP(g, circleP(PX0 + 44, TY - 112, 30), C.night); B.moon(g, PX0 + 44, TY - 112, 22, { sun: [-1, -.2], phase: .4, craters: false });
      });
    },
    lupe: { at: [[0, [1735, 450]]], size: 190, keys: { look: [[0, [-.9, .1]], [2.5, [-.9, .4]]], zoom: [[.3, 0], [.8, 1], [d10, 1]], blink: [3.2] } },
  });

  // ── 11) 한반도(fov 약 1,800km): 수백 배의 힘이면 지진이 훨씬 잦아진다. 떨림 고리가 처음엔 드문드문, 갈수록 촘촘히(점은 남는다). 천천히 물러난다
  const a12 = S('l67') - .3, d11 = a12 - a11, SC11 = 120, P11 = mapP(SC11, 960, 540, 127.6, 37.0), F11 = 1920 / SC11 * 1.11e5;
  const QK = (() => { const R = rng(73), o = [], N = 48; for (let i = 0; i < N; i++) o.push([d11 * .92 * Math.pow((i + 1) / N, .6), P11(126.4 + R() * 3.0, 34.7 + R() * 3.6)]); return o; })();
  const SEO11 = P11(126.98, 37.57);
  ev(a11 + .3, 'rumble', { d: 2.5 }); ev(a11 + 3.4, 'rumble', { d: 2.5 }); ev(a11 + 4.6, 'thunder');
  const z11 = [[0, 1.16], [d11, 1.0]], cam11 = { at: [[0, P11(127.2, 36.8)], [d11, P11(127.5, 36.6)]], zoom: z11 }, ring11 = endScreen(cam11, SEO11);
  ev(a11 + d11 - 1.0, 'lock');
  add(a11, {
    bg: C.blue, cam: cam11, fov: z11.map(([u, z]) => [u, F11 / z]),
    draw(D, u, t) {
      D.layer(1, () => {
        const g = D.g;
        fillP(g, rrectP(-3000, -3000, 8000, 8000, 0), C.blue);
        for (let i = 0; i < 30; i++) fillP(g, rrectP(-400 + ((i * 397) % 2600), -200 + ((i * 211) % 1500), 40 + (i % 3) * 20, 4, 2), C.day);
        drawRings(g, P11, LAND_NEAR); drawRings(g, P11, KOREA);
        for (const [tq, [x, y]] of QK) { if (u < tq) continue; const p = (u - tq) / .9; fillP(g, circleP(x, y, 5), C.coralD); if (p < 1) ring(g, x, y, 8 + 46 * eo(p), C.coral, 6 * (1 - p) + 1.5); }
        fillP(g, circleP(SEO11[0], SEO11[1], 11), C.night); fillP(g, circleP(SEO11[0], SEO11[1], 7), C.cream);
      });
      D.ring(SEO11, 1, 26, { t0: d11 - 1.0 });
    },
  }, { type: 'out', at: [960, 540], d: 1.1 });

  // ── 12) 해 지는 서울(노을 → 밤, 창문 불빛이 하나둘): 새 지구는 밤 9시 무렵 동쪽(왼쪽)에서 뜬다. 아직 비어 있는 동쪽 지평선을 루페가 바라본다. 남은 15시간
  const a13 = S('l68') - .4, d12 = a13 - a12;
  big(S('l67') - .15, E('l67') - .55, '15', '시간', { x: 560, y: 230, tag: '남은 시간' });
  ev(E('l67') - .75, 'silence', { d: .8 });
  const z12 = [[0, 1.07], [d12, 1.0]];
  add(a12, {
    bg: 'night', cam: { at: [[0, [960, 520]], [d12, [940, 540]]], zoom: z12 }, fov: z12.map(([u, z]) => [u, 1.2e4 / z]),
    draw(D, u, t) {
      const kd = eio(seg(u, .3, d12 - .6)), band = 120 * (1 - kd);
      D.layer(.15, () => { const g = D.g; fillP(g, rrectP(-3000, -3000, 8000, 8000, 0), C.night); if (band > 2) [C.dusk1, C.dusk2, C.dusk3, C.dusk4].forEach((col, i) => fillP(g, rrectP(-3000, 760 - (4 - i) * band, 8000, 2000, 0), col)); });
      D.stars(47, Math.floor(200 * seg(u, 1.2, d12 - .4)), .15);
      D.layer(1, () => G.seoul(D.g, { night: true, y: 800, lights: seg(u, .8, d12 - .5) }));
    },
    lupe: { at: [[0, [1430, 300]]], size: 190, keys: { look: [[0, [-.9, .5]], [d12, [-.95, .55]]], blink: [1.6, 3.6], tilt: [[2.2, 0], [2.8, 8]] } },
  }, { type: 'ring', at: ring11, d: 1.2, r0: 26 });
}
