// 7막 「오늘 밤의 조용한 밀물」 (l102–l113, 진짜 오늘 밤: 우리 우주로 돌아온다. 흐른 시간 감춤).
// (카드 뒤) 첫날 밤 서울 → 답 정리 막대 셋(바닷가·둔치 첫날 / 사람이 지낼 서울 3일 못 채움 / 땅 3일 10시간)
// → 충돌 별로 뛰어들어 서로를 향해 늘어나는 두 지구 → 구름 띠 → 진짜 서울 밤, 새 지구가 있던 빈 하늘과 달 하나
// → 지구와 달(fov 5e8, 1막 두 지구와 같은 자리) → 서울 땅 단면(20cm) → 북극 위에서 본 지구와 늘어난 모양(땅의 밀물)
// → 위성 측량(GNSS 궤도 고도 2만 km, 같은 비율) → 서울 밤 전체 + 끝 제목 → 다리 위 루페의 인사.
// 하늘의 달은 사람 크기 시야 60° = 1920px 기준 지름 17px(반지름 8.5).
import { C, TAU, clamp, lerp, rng, circleP, ellipseP, rrectP, polyP, fillP, shade, halo, sparkle, line, ring, mixCol } from '../kit/flat.js';
import * as B from '../kit/bodies.js';
import * as G from '../kit/ground.js';
import * as SC from '../kit/scale.js';
import { FONT } from '../kit/ui.js';

const D2R = Math.PI / 180;
const darker = (c, k = .22) => mixCol(c, C.ink, k);
// 옆에서 본 자동차(오른쪽을 본다, 1막과 같은 꼴)
function car(g, x, y, w, col) {
  const h = w * .3, cd = darker(col);
  shade(g, rrectP(x - w / 2, y - h * .98, w, h * .62, h * .2), col, cd, 0, -h * .08);
  shade(g, rrectP(x - w * .3, y - h * 1.38, w * .52, h * .5, h * .2), col, cd, 0, -h * .06);
  fillP(g, rrectP(x - w * .25, y - h * 1.3, w * .2, h * .36, h * .08), C.n2);
  fillP(g, rrectP(x - w * .01, y - h * 1.3, w * .19, h * .36, h * .08), C.n2);
  for (const k of [-.3, .3]) { fillP(g, circleP(x + k * w, y - h * .3, h * .3), C.ink); fillP(g, circleP(x + k * w, y - h * .3, h * .12), C.rock); }
  fillP(g, rrectP(x + w / 2 - w * .05, y - h * .86, w * .05, h * .16, 3), C.cream);
  fillP(g, rrectP(x - w / 2, y - h * .86, w * .045, h * .16, 3), C.coralD);
}
function farSeoul(g, base, s, o = {}) { g.save(); g.translate(960, base); g.scale(s, s); g.translate(-960, -760); G.seoul(g, { night: true, x0: -2600, x1: 4600, ...o }); g.restore(); }
function skyEarth(g, x, y, r, t) { halo(g, x, y, r * 1.5, r * 2.05, C.n3, C.n2); B.earth(g, x, y, r, { lon: 127, lat: 30, phase: 0, clouds: 3, cloudT: t * .4 }); }
function skyMoon(g, x, y) { halo(g, x, y, 8.5 * 1.7, 8.5 * 2.4, C.n3, C.n2); B.moon(g, x, y, 8.5, { phase: .25, sun: [1, -.2], craters: false }); }
// 다리 위 차 행렬(서울 단계: 단색 알약이 평소처럼 흐른다)
function traffic(g, t, y) { for (let i = 0; i < 26; i++) { const dir = i % 2 ? 1 : -1, sp = 26 + (i * 7) % 11, x = -600 + ((i * 131 + dir * t * sp) % 3100 + 3100) % 3100; fillP(g, rrectP(x, y, 20, 9, 4), [C.coral, C.mint, C.lilac, C.creamD, C.blue][i % 5]); fillP(g, circleP(x + (dir > 0 ? 20 : 0), y + 6, 2.2), dir > 0 ? C.cream : C.red); } }
// 카메라 열쇠 → 그 순간 화면 점
const camAt = (cam, u) => { const c = track(cam.at)(u), z = Math.exp(track(cam.zoom.map(([k, v]) => [k, Math.log(v)]))(u)); return [c, z]; };
const scr = (cam, u, p) => { const [c, z] = camAt(cam, u); return [(p[0] - c[0]) * z + 960, (p[1] - c[1]) * z + 540]; };
let track;   // build 에서 K.track 을 받는다

// ── 답 정리 막대(세계 좌표): 시간 축 0 → 3일 10시간(82시간)
const ROWS = [330, 520, 710], ICX = 420, X0 = 560, X1 = 1720, AY = 830, HX = (h) => X0 + (h / 82) * (X1 - X0);
const NAMES = [['바닷가·한강 둔치', '첫날부터'], ['사람이 지낼 서울', '3일 못 채움'], ['땅', '3일 10시간']];
function rowName(g, x, y, name, ans, k) {
  if (k <= 0) return null;
  const ease = 1 - Math.pow(1 - clamp(k), 3);
  g.save(); g.font = `700 36px ${FONT.ko}`; g.textBaseline = 'alphabetic'; const w1 = g.measureText(name).width, w2 = g.measureText(ans).width, w = w1 + 22 + w2;
  g.beginPath(); g.rect(x - 6, y - 46, (w + 16) * ease, 62); g.clip();
  g.fillStyle = C.cream; g.fillText(name, x, y); g.fillStyle = C.sun; g.fillText(ans, x + w1 + 22, y);
  g.restore(); return [x, y - 36, w, 46];
}

export function build(add, K, F) {
  const { S, E, wd, ev, chapter, clock, fact, big, title, seg, eo, eio, spr } = K;
  track = K.track;
  const W0 = S('l102');

  // ── 막 카드(진짜 오늘 밤). 흐른 시간은 감춘다(우리 우주로 돌아옴)
  chapter(W0 - .3, W0 + 5.65, '7막', '진짜 오늘 밤', '오늘 밤의 조용한 밀물');
  clock(W0 - .3, null);

  // ── 1) (카드 뒤) 첫날 밤의 서울: 하늘에 새 지구(지름 61px), 처음 질문으로
  const a1 = W0 - .4, a2 = S('l103') - .3, d1 = a2 - a1;
  add(a1, {
    bg: 'night', cam: { at: [[0, [900, 520]], [d1, [940, 530]]], zoom: [[0, 1.05], [d1, 1.1]] }, fov: [[0, 1.2e4 / 1.05], [d1, 1.2e4 / 1.1]],
    draw(D, u, t) {
      D.stars(117, 200);
      D.layer(1, () => { skyEarth(D.g, 560, 250, 30.5, t); G.seoul(D.g, { night: true, y: 760 }); traffic(D.g, t, 806); });
    },
  });

  // 막대 시각(전체 초)
  const N1 = S('l103') + .55, T1 = wd('l103', '첫날') - .2;
  const N2 = S('l104') + .15, T2 = S('l104') + .5, C2 = wd('l104', '어렵') - .1;
  const N3 = S('l105') + .15, T3 = S('l105') + .5, R3 = wd('l105', '마지막') - .1;
  const ST = E('l105') - 2.2;
  ev(N1 + .1, 'tick'); ev(N2 + .1, 'tick'); ev(N3 + .1, 'tick'); ev(C2 + .1, 'click'); ev(R3 + .2, 'rumble', { d: 1.5 }); ev(ST + .1, 'sparkle');
  const WAVES = [...Array(7)].map((_, i) => 6 + i * 12.4);
  const CRK = (() => { const R = rng(73), o = []; let x = HX(76.5); while (x < HX(82) - 6) { o.push([x, (R() - .5) * 26]); x += 9 + R() * 7; } o.push([HX(82) - 4, 0]); return o; })();
  function chart(D, t) {
    D.layer(.3, () => farSeoul(D.g, 1120, .42, { lights: .7 }));
    D.layer(1, () => {
      const g = D.g;
      // 시간 축: 날마다 눈금, 끝(3일 10시간)에 충돌 별
      line(g, [[X0, AY], [X1, AY]], C.n3, 6);
      for (const h of [0, 24, 48, 72]) fillP(g, rrectP(HX(h) - 3, AY - 16, 6, 32, 3), C.mist);
      const ks = eo(seg(t, ST, ST + .6));
      if (ks > 0) { line(g, [[HX(82), ROWS[0] - 60], [HX(82), AY]], C.sunD, 3, [4, 12]); sparkle(g, HX(82), AY, 30 * (.4 + .6 * spr(t, ST)), C.sun); }
      ROWS.forEach((y, i) => {
        const kn = seg(t, [N1, N2, N3][i], [N1, N2, N3][i] + .5); if (kn <= 0) return;
        // 그림 딱지(원 안의 작은 장면)
        const r = 62 * eo(kn * 1.4); shade(g, circleP(ICX, y, r + 6), C.n3, '#283070', 0, 0);
        g.save(); g.clip(circleP(ICX, y, r)); fillP(g, rrectP(ICX - 70, y - 70, 140, 140, 0), C.n2);
        if (i === 0) {   // 둔치 벤치와 하루 두 번 차오르는 물
          fillP(g, rrectP(ICX - 70, y + 14, 140, 60, 0), C.sandD); fillP(g, rrectP(ICX - 30, y - 8, 60, 10, 4), C.creamD); fillP(g, rrectP(ICX - 24, y, 6, 18, 2), C.creamD); fillP(g, rrectP(ICX + 18, y, 6, 18, 2), C.creamD);
          const lv = y + 30 - 34 * (.5 + .5 * Math.sin(t * 2.2)) * eo(seg(t, T1, T1 + 1));
          fillP(g, rrectP(ICX - 70, lv, 140, 80, 0), C.blue); fillP(g, rrectP(ICX - 70, lv, 140, 5, 0), C.day3);
        } else if (i === 1) {   // 아파트: 버티기 어려워지면 불이 꺼진다
          const lit = 1 - eo(seg(t, C2, C2 + .8)) * .8;
          shade(g, rrectP(ICX - 34, y - 44, 68, 120, 4), '#313A80', '#2A3274', 6, 0);
          for (let wy = y - 34; wy < y + 50; wy += 16) for (let wx = ICX - 26; wx < ICX + 26; wx += 14) fillP(g, rrectP(wx, wy, 8, 10, 2), K.hash(wx * 3 + wy) < .6 * lit ? C.sun : '#232A66');
        } else {   // 땅의 켜: 마지막 몇 시간에 금이 간다
          fillP(g, rrectP(ICX - 70, y - 30, 140, 30, 0), mixCol(C.sandD, C.n3, .3)); fillP(g, rrectP(ICX - 70, y, 140, 28, 0), mixCol(C.rockD, C.n3, .45)); fillP(g, rrectP(ICX - 70, y + 28, 140, 50, 0), '#2A3274');
          fillP(g, rrectP(ICX - 70, y - 36, 140, 8, 0), C.mint);
          const kc = eo(seg(t, R3, R3 + .7)); if (kc > 0) line(g, [[ICX - 8, y - 36], [ICX + 6, y - 10], [ICX - 10, y + 14], [ICX + 8, y + 40], [ICX - 4, y + 70]].slice(0, 2 + Math.round(3 * kc)), C.coral, 6);
        }
        g.restore();
        // 막대 홈과 채움
        fillP(g, rrectP(X0, y - 20, X1 - X0, 40, 20), '#283070');
        if (i === 0) {
          const k = eo(seg(t, T1, T1 + 2.4)), xe = HX(82 * k); if (k > 0) fillP(g, rrectP(X0, y - 20, xe - X0, 40, 20), C.blue);
          WAVES.forEach((h, j) => { const x = HX(h); if (x > xe - 10) return; const p = (t * .8 + j * .37) % 1, a = 4 + 3 * Math.sin(p * TAU); line(g, [[x - 18, y], [x - 9, y - a], [x, y], [x + 9, y - a], [x + 18, y]], C.day3, 4); });
        } else if (i === 1) {
          const k = eo(seg(t, T2, C2)), he = 67 * k;
          if (k > 0) { fillP(g, rrectP(X0, y - 20, HX(Math.min(he, 58)) - X0, 40, 20), C.mint); if (he > 58) fillP(g, rrectP(HX(58) - 20, y - 20, HX(Math.min(he, 62)) - HX(58) + 20, 40, 6), C.mintD); if (he > 62) fillP(g, rrectP(HX(62) - 6, y - 20, HX(he) - HX(62) + 6, 40, 6), C.coral); }
          const kc = spr(t, C2); if (kc > 0) { const x = HX(67) + 26, s = 13 * kc; fillP(g, circleP(x, y, 22 * kc), C.coralD); line(g, [[x - s * .7, y - s * .7], [x + s * .7, y + s * .7]], C.cream, 5); line(g, [[x - s * .7, y + s * .7], [x + s * .7, y - s * .7]], C.cream, 5); }
        } else {
          const k = eo(seg(t, T3, ST)), xe = HX(82 * k);
          if (k > 0) fillP(g, rrectP(X0, y - 20, xe - X0, 40, 20), C.sand);
          const kc = eo(seg(t, R3, R3 + .8));
          if (kc > 0 && xe > HX(76.5)) { fillP(g, rrectP(HX(76.5), y - 20, Math.min(xe, HX(82)) - HX(76.5), 40, 8), C.coral); const n = Math.max(2, Math.round(CRK.length * kc)); line(g, CRK.slice(0, n).map(([x, dy]) => [x, y + dy * .6]), C.cream, 4); }
        }
      });
    });
    D.screen((g) => {
      ROWS.forEach((y, i) => { const tn = [N1, N2, N3][i], k = seg(t, tn, tn + .7); if (k <= 0) return; const p = D.at([X0, y - 40], 1); const b = rowName(g, p[0], p[1], NAMES[i][0], NAMES[i][1], k); K.note('row' + (i + 1), NAMES[i].join(' '), b, k < 1); });
    });
  }

  // ── 2) 첫째 막대: 바닷가·한강 둔치는 첫날부터 하루 두 번. 왼쪽 위로 가까이 밀기
  const a3 = S('l104') - .3, d2 = a3 - a2;
  const cam2 = { at: [[0, [880, 420]], [d2, [920, 410]]], zoom: [[0, 1.3], [d2, 1.38]] };
  add(a2, {
    bg: 'deep', cam: cam2, fov: cam2.zoom.map(([u, z]) => [u, 1.2e4 / z]),
    draw(D, u, t) { D.stars(119, 150); chart(D, t); },
    lupe: { at: [[0, [1640, 220]]], size: 190, keys: { look: [[0, [-.5, .4]], [T1 - a2, [-.8, .7]]], point: [[0, null], [T1 - a2 + .2, null], [T1 - a2 + .6, scr(cam2, T1 - a2 + 1, [1150, 330])], [d2 - .3, scr(cam2, d2 - .3, [1150, 330])]], blink: [1.2] } },
  }, { type: 'cut' });

  // ── 3) 둘째 막대: 사람이 지낼 서울은 3일을 못 채운다. 막대 끝(67시간) 쪽으로
  const a4 = S('l105') - .3, d3 = a4 - a3;
  const cam3 = { at: [[0, [1180, 600]], [d3, [1130, 580]]], zoom: [[0, 1.22], [d3, 1.28]] };
  add(a3, {
    bg: 'deep', cam: cam3, fov: cam3.zoom.map(([u, z]) => [u, 1.2e4 / z]),
    draw(D, u, t) { D.stars(121, 150); chart(D, t); },
    lupe: { at: [[0, [300, 700]]], size: 190, keys: { look: [[0, [.6, -.3]], [C2 - a3, [.9, -.6]]], point: [[0, null], [.8, null], [1.2, scr(cam3, 1.5, [HX(40), 520])], [C2 - a3 - .3, scr(cam3, C2 - a3, [HX(66), 520])], [d3, scr(cam3, d3, [HX(66), 520])]], wide: [[C2 - a3 - .1, 0], [C2 - a3 + .3, .8], [d3, .5]] } },
  }, { type: 'cut' });

  // ── 4) 셋째 막대: 땅은 3일 10시간, 마지막 몇 시간은 이미 부서진다. 막대 셋 전체로 물러나 충돌 별에 링이 잠긴다
  const a5 = S('l106') - .3, d4 = a5 - a4, tH = d4 - 1.15;
  const cam4 = { at: [[0, [1080, 570]], [tH, [1120, 545]]], zoom: [[0, 1.08], [tH, .97]] };
  const ring4 = scr(cam4, d4, [HX(82), AY]);
  ev(a4 + tH - .1, 'lock');
  add(a4, {
    bg: 'deep', cam: cam4, fov: cam4.zoom.map(([u, z]) => [u, 1.2e4 / z]),
    draw(D, u, t) { D.stars(123, 150); chart(D, t); D.ring([HX(82), AY], 1, 46, { t0: tH - .1 }); },
    lupe: { at: [[0, [165, 150]]], size: 160, keys: { look: [[0, [.6, .6]], [R3 - a4, [.9, .8]], [ST - a4, [1, .9]]], point: [[0, null], [.6, null], [1.0, scr(cam4, 1.4, [HX(50), 710])], [R3 - a4 + .4, scr(cam4, R3 - a4 + .6, [HX(79), 710])], [ST - a4 + .2, null]], wide: [[R3 - a4, 0], [R3 - a4 + .4, .9], [d4, .4]] } },
  }, { type: 'cut' });

  // ── 5) 충돌 별 속으로 → 서로를 향해 늘어나는 두 지구(fov 4,900만 m, 반지름 250px). '쾅'은 작게 사그라지고 늘어남이 남는다
  const a6 = S('l107') - .3, d5 = a6 - a5, R5 = 250, O5 = [650, 560], N5 = [1270, 560], FOV5 = 1920 / R5 * 6.371e6;
  const EO = { lon: 127, lat: 30, sun: [-1, -.15], phase: .45 };
  const st5 = (u) => 1 + .14 * eio(seg(u, 1.3, d5 - .6));
  const bulgeP = (cx, cy, R, dd, b) => { const a0 = dd > 0 ? 0 : Math.PI, pts = []; for (let i = 0; i <= 64; i++) { const a = a0 + (i / 64 - .5) * Math.PI, r = R + b * Math.pow(Math.max(0, Math.cos(a - a0)), 3); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return polyP(pts); };
  ev(a5 + 1.4, 'hit', { kind: 'harp' }); ev(a5 + 2.6, 'rumble', { d: 2 });
  add(a5, {
    bg: 'deep', cam: { at: [[0, [960, 565]], [d5, [960, 548]]], zoom: [[0, 1], [d5, 1.07]] }, fov: [[0, FOV5], [d5, FOV5 / 1.07]],
    draw(D, u, t) {
      D.stars(125, 170);
      D.layer(1, () => {
        const g = D.g, s = st5(u), kb = eo(seg(u, 1.3, d5));
        for (const [c, dd, sd] of [[O5, 1, 3], [N5, -1, 4]]) {
          g.save(); g.translate(c[0], c[1]); g.scale(s, 2 - s);
          fillP(g, bulgeP(0, 0, R5, dd, R5 * .12 * kb), dd > 0 ? C.blueD : C.blue);
          B.earth(g, 0, 0, R5, { ...EO, clouds: sd, cloudT: t * .4 }); g.restore();
          // 바깥쪽으로 당기는 점선 화살표
          const ka = eo(seg(u, 1.6, 2.6)); if (ka > 0) { const x0 = c[0] - dd * (R5 * s + 24), x1 = x0 - dd * 120 * ka; line(g, [[x0, c[1]], [x1, c[1]]], C.cream, 5, [3, 14]); fillP(g, polyP([[x1 - dd * 22, c[1]], [x1 + dd * 2, c[1] - 14], [x1 + dd * 2, c[1] + 14]]), C.cream); }
        }
        // 영화 속 '쾅'(작은 해 노랑 별)은 금세 사그라진다
        const kk = Math.min(eo(seg(u, .15, .6)), 1 - eo(seg(u, 1.4, 2.2))); if (kk > 0) sparkle(g, 960, 560, 34 * kk, C.sun);
      });
      D.label([O5[0] - 60, O5[1] - R5 * .9], 1, 'TIDAL FORCE', '늘이는 힘', { t0: 1.7, dx: 70, dy: -80 });
    },
  }, { type: 'ring', at: ring4, d: 1.2, r0: 45 });

  // ── 6) 구름 띠 → 진짜 서울 밤: 1막에서 새 지구가 떠 있던 하늘(빈 별밭)에서 물러나면 달 하나. 다리 위 차들은 평소처럼 흐른다
  const a7 = S('l108') + .3, d6 = a7 - a6, MO6 = [1360, 205];
  const z6 = [[0, 3], [.9, 2.7], [d6, 1.08]];
  ev(a6 + 1.6, 'appear'); ev(a6 + 2.6, 'pop');
  add(a6, {
    bg: 'night', cam: { at: [[0, [560, 250]], [.9, [560, 250]], [d6, [960, 540]]], zoom: z6 }, fov: z6.map(([u, z]) => [u, 1.2e4 / z]),
    draw(D, u, t) {
      D.stars(11, 200);
      D.layer(1, () => { skyMoon(D.g, MO6[0], MO6[1]); G.seoul(D.g, { night: true, y: 760 }); traffic(D.g, t, 806); });
    },
    lupe: { at: [[0, [400, 1300]], [2.6, [400, 1300]], [3.0, [400, 610]]], size: 170, keys: { hop: [3.0], look: [[0, [.5, -.6]], [3.2, [.9, -.8]]], smile: [[3.3, 0], [3.8, 1]] } },
  }, { type: 'cloud', d: 1.1 });

  // ── 7) 지구와 달(fov 5e8, 1막 두 지구와 같은 자리에 이번엔 달): 끄는 점선 → 지구로 밀며 늘어난 모양(과장) → 서울에 링
  const a8 = S('l109') - .3, d7 = a8 - a7, FOV7 = 5e8, ER = 24.5, OX = 222, MX = 1698, EY = 540;
  const tH7 = d7 - .8, cam7 = { at: [[0, [960, 540]], [1.0, [960, 540]], [tH7, [420, 540]]], zoom: [[0, 1], [1.0, 1], [tH7, 2.2]] };
  const SE7 = (() => { const [x, y] = B.earthAt(OX, EY, ER, EO, 126.98, 37.57); return [x, y]; })();
  const ring7 = scr(cam7, d7, SE7);
  ev(a7 + .4, 'sight', { n: 12, dur: .7 }); ev(a7 + tH7 - .4, 'lock');
  add(a7, {
    bg: 'deep', cam: cam7, fov: cam7.zoom.map(([u, z]) => [u, FOV7 / z]),
    draw(D, u, t) {
      D.stars(3, 170);
      D.layer(1, () => {
        const g = D.g, kl = eo(seg(u, .3, 1.3)), kb = eo(seg(u, 1.2, 2.4));
        if (kl > 0) { g.save(); g.lineDashOffset = u * 20; line(g, [[MX - 20, EY], [lerp(MX - 20, OX + 40, kl), EY]], C.mist, 3, [4, 14]); g.restore(); }
        if (kb > 0) { fillP(g, ellipseP(OX, EY, ER * (1 + .3 * kb), ER * (1 - .08 * kb), 0), '#2F3A7E'); }
        B.earth(g, OX, EY, ER, EO);
        halo(g, MX, EY, ER * .273 * 2, ER * .273 * 3, C.n3, C.n2);
        B.moon(g, MX, EY, ER * .273, { sun: [-1, -.15], phase: .45, craters: false });
      });
      D.ring(SE7, 1, 10, { t0: tH7 - .4 });
    },
  }, { type: 'out', at: scr(cam7, 0, [OX, EY]), d: 1.2, r0: ER });

  // ── 8) 서울 땅 단면(서울 단계): 도시와 땅의 켜가 아주 조금 오르내린다. 돋보기 속 세로 눈금 ±10cm. 「실제 과학」
  const a9 = S('l110') - .3, d8 = a9 - a8, GY = 700;
  const tB8 = wd('l109', '이십') - .15;
  fact(S('l109'), E('l111') + .2, 'ESA');
  big(tB8, a9 - .05, '20', 'cm', { x: 760, y: 330, tag: '하루 2번, 오늘 밤에도' });
  ev(a8 + 1.3, 'servo'); ev(tB8 + .4, 'tick');
  const cam8 = { at: [[0, [960, 560]], [d8, [990, 545]]], zoom: [[0, 1], [d8, 1.05]] };
  const bob = (t) => Math.sin(t * 1.3);
  const STRATA = (() => { const R = rng(81), o = []; for (const [y0, col] of [[GY + 6, mixCol(C.sandD, C.n3, .35)], [GY + 120, mixCol(C.rockD, C.n3, .45)], [GY + 250, '#2F3878'], [GY + 380, '#283070']]) { const pts = [[-700, 1800]]; for (let x = -700; x <= 2700; x += 160) pts.push([x, y0 + (R() - .5) * 26]); pts.push([2700, 1800]); o.push([polyP(pts), col]); } return o; })();
  add(a8, {
    bg: 'night', cam: cam8, fov: cam8.zoom.map(([u, z]) => [u, 1.2e4 / z]),
    draw(D, u, t) {
      D.stars(127, 160, .15);
      D.layer(.3, () => skyMoon(D.g, 1380, 170));
      D.layer(1, () => {
        const g = D.g, dy = 3 * bob(t);
        g.save(); g.translate(0, dy);
        G.seoul(g, { night: true, y: GY, x0: -700, x1: 2700, bridge: false, lights: .8 });
        for (const [P, col] of STRATA) fillP(g, P, col);
        fillP(g, rrectP(-700, GY, 3400, 8, 0), C.mint);
        g.restore();
        // 고정된 기준선(점선): 땅이 그 위아래로
        line(g, [[1180, GY], [1330, GY]], C.sunD, 3, [4, 10]);
      });
      D.screen((g) => {
        const p = D.at([1260, GY + 3 * bob(t)], 1), k = seg(u, .6, 1.3);
        SC.inset(g, p[0], p[1], 1460, 400, 190, k, (g2) => {
          fillP(g2, rrectP(-200, -200, 400, 400, 0), C.n2);
          const PX = 6, lv = 10 * bob(t) * PX;   // ±10cm → 1cm = 6px
          // 땅(아래)과 건물 밑동이 함께 오르내린다
          fillP(g2, rrectP(-200, -lv, 400, 260, 0), mixCol(C.sandD, C.n3, .35)); fillP(g2, rrectP(-200, -lv, 400, 8, 0), C.mint);
          shade(g2, rrectP(-150, -lv - 170, 120, 172, 4), '#313A80', '#2A3274', 8, 0);
          for (let wy = -lv - 156; wy < -lv - 20; wy += 26) for (let wx = -136; wx < -40; wx += 24) fillP(g2, rrectP(wx, wy, 12, 14, 2), C.sun);
          // 세로 눈금 ±20cm, 범위 ±10cm 점선
          fillP(g2, rrectP(60, -130, 26, 260, 6), C.cream);
          for (let c = -20; c <= 20; c += 5) fillP(g2, rrectP(60, c * PX - 2, c % 10 ? 14 : 26, 4, 2), C.n3);
          line(g2, [[-200, -60], [56, -60]], C.sun, 3, [5, 9]); line(g2, [[-200, 60], [56, 60]], C.sun, 3, [5, 9]);
          fillP(g2, polyP([[96, -lv], [124, -lv - 14], [124, -lv + 14]]), C.coral);
        });
      });
    },
    lupe: { at: [[0, [330, 520]]], size: 200, keys: { look: [[0, [.5, .2]], [1.0, [.9, -.2]]], zoom: [[1.2, 0], [1.7, 1], [d8 - .6, 1], [d8, .3]], blink: [3.4] } },
  }, { type: 'ring', at: ring7, d: 1.2, r0: 22 });

  // ── 9) 북극 위에서 본 지구(fov 3,800만 m, 반지름 320px): 달 쪽으로 살짝 늘어난 모양(과장). 서울이 돌며 하루 두 번 부푼 곳을 지난다
  const a10 = S('l111') - .3, d9 = a10 - a9, R9 = 320, E9 = [760, 560], FOV9 = 1920 / R9 * 6.371e6;
  const dl9 = (u) => 30 + 270 * u / d9;
  const cpS = Math.cos(37.57 * D2R);
  const seoul9 = (u) => { const d = dl9(u) * D2R, x = Math.sin(d), y = Math.cos(d), f = 1 + .07 * Math.cos(2 * Math.atan2(y, x)); return [E9[0] + R9 * cpS * x * f, E9[1] + R9 * cpS * y * f]; };
  const uP1 = (90 - 30) / 270 * d9, uP2 = (270 - 30) / 270 * d9;
  ev(a9 + uP1, 'hit', { kind: 'glock' }); ev(a9 + uP2, 'chime');
  const cam9 = { at: [[0, [900, 560]], [d9, [960, 545]]], zoom: [[0, 1.1], [d9, 1.0]] };
  add(a9, {
    bg: 'deep', cam: cam9, fov: cam9.zoom.map(([u, z]) => [u, FOV9 / z]),
    draw(D, u, t) {
      D.stars(129, 170);
      D.layer(1, () => {
        const g = D.g;
        fillP(g, ellipseP(E9[0], E9[1], R9 * 1.09, R9 * .975, 0), '#2F3A7E');
        B.earth(g, E9[0], E9[1], R9, { lon: 127 - dl9(u), lat: 90, sun: [-1, -.15], phase: .3, clouds: 4, cloudT: t * .4 });
        g.save(); g.lineDashOffset = -u * 18; g.strokeStyle = C.mist; g.lineWidth = 4; g.setLineDash([6, 12]); g.beginPath(); g.ellipse(E9[0], E9[1], R9 * 1.09, R9 * .975, 0, 0, TAU); g.stroke(); g.restore();
        // 달 쪽 화살표
        const ka = eo(seg(u, .3, 1.1)); if (ka > 0) { const x0 = E9[0] + R9 * 1.15, x1 = lerp(x0, 1720, ka); line(g, [[x0, E9[1]], [x1, E9[1]]], C.cream, 4, [3, 14]); fillP(g, polyP([[x1 + 22, E9[1]], [x1 - 2, E9[1] - 14], [x1 - 2, E9[1] + 14]]), C.cream); }
        const [sx, sy] = seoul9(u);
        for (const up of [uP1, uP2]) { const p = seg(u, up - .1, up + 1.0); if (p > 0 && p < 1) ring(g, sx, sy, 14 + 50 * eo(p), C.sun, 5 * (1 - p) + 1); }
        B.marker(g, sx, sy, 10, C.sun);
      });
      D.label([1720, E9[1]], 1, null, '달 쪽', { t0: .8, t1: 3.35, dx: -40, dy: -70, dot: false });
      D.label([E9[0] + R9 * .78, E9[1] - R9 * .62], 1, 'SOLID EARTH TIDE', '땅의 밀물', { t0: 3.5, dx: 90, dy: -90 });
    },
  }, { type: 'out', at: scr(cam9, 0, seoul9(0)), d: 1.2, r0: 10 });

  // ── 10) 위성 측량(fov 1억 m, 지구 반지름 120px, GNSS 궤도 반지름 = 지구의 4.2배 = 500px): 위성 셋이 서울로 신호를 보낸다.
  //        돋보기 속 그래프: 출렁이는 높이(산호) → 조석을 빼면 평평한 선(민트)
  const a11 = S('l112') - .3, d10 = a11 - a10, R10 = 120, E10 = [760, 560], OR10 = 500, FOV10 = 1920 / R10 * 6.371e6;
  const cam10 = { at: [[0, [880, 560]], [d10, [860, 555]]], zoom: [[0, .95], [d10, .88]] };
  const SATS = [-2.25, -1.55, -.85];
  const satAt = (i, u) => { const a = SATS[i] + .035 * u; return [E10[0] + OR10 * Math.cos(a), E10[1] + OR10 * Math.sin(a)]; };
  const SE10 = (() => { const [x, y] = B.earthAt(E10[0], E10[1], R10, { lon: 127, lat: 30 }, 126.98, 37.57); return [x, y]; })();
  const tG = wd('l111', '위성') - a10;
  ev(a10 + .6, 'sight', { n: 12, dur: .7 }); ev(a10 + tG + .2, 'click'); ev(a10 + 3.6, 'sparkle');
  add(a10, {
    bg: 'deep', cam: cam10, fov: cam10.zoom.map(([u, z]) => [u, FOV10 / z]),
    draw(D, u, t) {
      D.stars(131, 170);
      D.layer(1, () => {
        const g = D.g;
        g.save(); g.lineDashOffset = -u * 10; ring(g, E10[0], E10[1], OR10, C.n3, 3, [6, 14]); g.restore();
        halo(g, E10[0], E10[1], R10 * 1.05, R10 * 1.1, C.n3, C.n2);
        B.earth(g, E10[0], E10[1], R10, { lon: 127, lat: 30, sun: [-1, -.15], phase: .4, clouds: 3, cloudT: t * .4 });
        SATS.forEach((_, i) => { const [x, y] = satAt(i, u); B.satellite(g, x, y, 34, .3 + i * .4); });
      });
      D.screen((g) => {
        const S0 = D.at(SE10, 1);
        SATS.forEach((_, i) => D.sight(D.at(satAt(i, u), 1), S0, .5 + i * .35, { dur: .7 }));
        B.marker(g, S0[0], S0[1], 8, C.sun);
        SC.inset(g, S0[0], S0[1], 1500, 380, 180, seg(u, 1.4, 2.1), (g2) => {
          fillP(g2, rrectP(-200, -200, 400, 400, 0), C.n2);
          line(g2, [[-150, 0], [150, 0]], C.n3, 3);
          const kd = eio(seg(u, 3.4, 4.6)), A = 52 * (1 - kd), kw = eo(seg(u, 1.9, 3.2)), pts = [];
          for (let x = -150; x <= -150 + 300 * kw; x += 6) pts.push([x, -A * Math.sin(x * .042 + 1)]);
          if (pts.length > 1) line(g2, pts, kd > .95 ? C.mint : C.coral, 7);
          // 빼기 표시(산호 원 + 크림 막대)
          const km = Math.min(spr(u, 3.0), 1 - eo(seg(u, 4.4, 4.9))); if (km > 0) { fillP(g2, circleP(0, -105, 30 * km), C.coralD); fillP(g2, rrectP(-16 * km, -109, 32 * km, 8, 4), C.cream); }
        });
      });
      D.label(satAt(1, u), 1, 'GNSS', '위성 측량', { t0: tG, dx: 80, dy: 70 });
    },
  }, { type: 'out', at: scr(cam10, 0, E10), d: 1.2, r0: R10 * .95 });

  // ── 11) 구름 띠 → 서울 밤 전체, 달 하나. 끝 제목. 다리 위 루페가 한 번 깡충, 웃는다. 아주 천천히 물러나기
  const a12 = S('l113') - .3, d11 = a12 - a11, MO11 = [1430, 175];
  title(S('l112') + .5, K.T.DUR, '서울 하늘에 지구가 하나 더', '관측루페 #0006');
  // 도시는 화면 아래 1/3(0.6배로 줄인 서울, 1.2e4/0.6 m), 제목은 빈 밤하늘에
  const z11 = [[0, 1.12], [d11, 1.0]];
  ev(a11 + 1.9, 'pop'); ev(a11 + 2.6, 'chime');
  add(a11, {
    bg: 'night', cam: { at: [[0, [960, 600]], [d11, [960, 540]]], zoom: z11 }, fov: z11.map(([u, z]) => [u, 2e4 / z]),
    draw(D, u, t) {
      D.stars(133, 220);
      D.layer(1, () => { skyMoon(D.g, MO11[0], MO11[1]); farSeoul(D.g, 990, .6, { seed: 13 }); });
    },
    lupe: { at: [[0, [1640, 760]]], size: 150, keys: { hop: [1.9], look: [[0, [-.4, -.8]], [2.6, [-.3, -.9]]], smile: [[2.2, 0], [2.7, 1]], blink: [3.9] } },
  }, { type: 'cloud', d: 1.1 });

  // ── 12) 다리 위 가까이(사람 크기 fov 22m): 퇴근길 사람이 걷다 멈춰 달을 올려다보고 웃는다. 난간 위 루페가 화면을 보며 손을 흔든다
  const dEnd = 6.5, tw = S('l113') - a12 + .05;
  const wave = [[0, .35], [tw - .1, .35]]; for (let i = 0; i < 6; i++) wave.push([tw + .15 + i * .3, i % 2 ? 2.2 : 2.75]);
  ev(a12 + tw + .1, 'pop'); ev(a12 + tw + .6, 'chime');
  add(a12, {
    bg: 'night', cam: { at: [[0, [960, 410]], [dEnd, [960, 420]]], zoom: [[0, 1.06], [dEnd, 1.0]] }, fov: [[0, 22 / 1.06], [dEnd, 22]],
    draw(D, u, t) {
      D.stars(6, 170, .08);
      D.screen((g) => skyMoon(g, 1320, 150));
      // 먼 서울은 난간 바로 위에 낮게(제목 아래로)
      D.layer(.3, () => farSeoul(D.g, 800, .3, { seed: 13, tower: 300, spire: 3300, lights: .5 }));
      D.layer(.5, () => fillP(D.g, rrectP(-1600, 680, 5000, 900, 0), '#20275E'));
      D.layer(1, () => {
        const g = D.g;
        fillP(g, rrectP(-900, 556, 3800, 8, 3), C.mist); for (let x = -900; x < 2900; x += 60) fillP(g, rrectP(x, 562, 7, 60, 2), C.n3);
        fillP(g, rrectP(-900, 620, 3800, 190, 0), '#2A3274'); for (let x = -900; x < 2900; x += 160) fillP(g, rrectP(x, 712, 80, 6, 3), C.creamD);
        for (let i = 0; i < 5; i++) { const x = ((i * 640 + t * 160) % 3200 + 3200) % 3200 - 900; car(g, x, 770, 380, [C.coral, C.mint, C.creamD, C.lilac, C.blue][i]); }
        fillP(g, rrectP(-900, 808, 3800, 400, 0), C.n3); fillP(g, rrectP(-900, 808, 3800, 8, 0), C.creamD);
        const stopU = 2.4, walking = u < stopU, x = lerp(720, 1180, eo(clamp(u / stopU)) * .3 + clamp(u / stopU) * .7);
        G.person(g, x, 900, 190, walking ? 'walk' : 'stand', { top: '#34488F', topD: '#2A3A78', low: C.ink, phase: t * 1.6, mood: u < stopU + .6 ? 'calm' : 'smile', lookUp: u > stopU + .1 });
      });
    },
    lupe: { at: [[0, [1745, 598]]], size: 180, keys: { look: [[0, [-.8, -.6]], [tw - .5, [-.8, -.6]], [tw - .1, [0, .05]]], smile: [[.4, .3], [tw - .3, .4], [tw, 1]], armR: wave, hop: [.9], blink: [2.2] } },
  }, { type: 'cut' });
}
