// 6막 · 1년 뒤 · 느려지는 지구, 멀어지는 달 (l74–l91)
// 우주의 지구(부푼 바다, 돋보기로 바닥에 쓸리는 물) → 위에서 본 지구: 부풂에 브레이크 패드, 도는 화살표가 짧아진다
// → 하루 24시간 막대 끝의 2밀리초 → 브레이크 막대 수십 배 → 시계판의 머리카락 한 올(2밀리초 미만)
// → 구름 → 서울 길의 나: 시계로는 못 느끼고 발밑을 본다 → 물러나기: 서울 전체가 하루 두 번 오르내린다
// → 링: 강가의 나, 땅이 3m 가까이 오른다 → 링: 땅속 단층이 어긋나며 작은 지진 → 물러나기: 흙빛 서해와 바닷가 안개
// → 물러나기: 우주(실제 비율), 달에 링 → 달 가까이: 부서질까?(오해) → 물러나기: 지구 둘레 부서지는 거리 18,000km
// → 물러나며 192,000km 줄자(열 칸) → 위에서 본 궤도: 앞서 가는 부푼 바다가 달을 끈다 → 나선으로 멀어지는 달 → 제자리까지 10억 년 넘게
import { C, TAU, rng, clamp, lerp, circleP, ellipseP, rrectP, polyP, fillP, shade, line, sparkle, ring as ringL } from '../kit/flat.js';
import * as B from '../kit/bodies.js';
import * as G from '../kit/ground.js';
import * as SC from '../kit/scale.js';
import { FONT } from '../kit/ui.js';

// ── 이 막의 작은 부품(단색 면 + 그림자 한 단계)
function arrow(g, x0, y0, x1, y1, w, col = C.cream, colD = C.creamD) {
  const L = Math.hypot(x1 - x0, y1 - y0); if (L < 3) return;
  const hl = Math.min(L * .55, w * 2.1);
  g.save(); g.translate(x0, y0); g.rotate(Math.atan2(y1 - y0, x1 - x0));
  shade(g, polyP([[0, -w / 2], [L - hl, -w / 2], [L - hl, -w * 1.2], [L, 0], [L - hl, w * 1.2], [L - hl, w / 2], [0, w / 2]]), col, colD, 0, -w * .28);
  g.restore();
}
// 호 화살표: 각 a0 → a1(머리), 반지름 r, 굵기 w
function arcArrow(g, cx, cy, r, a0, a1, w, col = C.cream, colD = C.creamD) {
  const L = Math.abs(a1 - a0) * r; if (L < 6) return;
  const dir = Math.sign(a1 - a0), hl = Math.min(L * .5, w * 2.2), ae = a1 - dir * hl / r, pts = [], n = 30;
  for (let i = 0; i <= n; i++) { const a = lerp(a0, ae, i / n); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  line(g, pts.map(([x, y]) => [x, y + w * .25]), colD, w); line(g, pts, col, w);
  const tip = [cx + Math.cos(a1) * r, cy + Math.sin(a1) * r], o = [Math.cos(ae), Math.sin(ae)];
  const b = [cx + o[0] * r, cy + o[1] * r];
  fillP(g, polyP([[b[0] + o[0] * w * 1.2, b[1] + o[1] * w * 1.2], tip, [b[0] - o[0] * w * 1.2, b[1] - o[1] * w * 1.2]]), col);
}
// 바다 껍질(지구 둘레 물): k 0 고름 → 1 부풂(실제보다 크게 그림), rot = 부풂의 축
function tideShell(g, x, y, r, k, rot = 0) { shade(g, ellipseP(x, y, r * (1.04 + .18 * k), r * (1.04 - .02 * k), rot), C.day3, C.day2, r * .03, r * .03); }
// 화면 오른쪽 끝 '달 쪽' 표시(작은 달 + 꺾쇠 둘, 달은 화면 밖)
function moonSide(g, x, y, k) {
  if (k <= 0) return; const xx = x + (1 - k) * 140;
  for (const j of [0, 1]) shade(g, polyP([[xx - 92 + j * 28, y - 20], [xx - 70 + j * 28, y], [xx - 92 + j * 28, y + 20]]), C.cream, C.creamD, 0, -4);
  B.moon(g, xx, y, 24, { phase: 0, craters: false });
}
// 바다 밑 단면(돋보기 안): 물살 줄이 흐르고, 바닥과 닿는 곳에 쓸린 자국
function seabed(q, u) {
  fillP(q, rrectP(-220, -220, 440, 440, 0), C.blue);
  for (let i = 0; i < 7; i++) { const y = -140 + i * 30, x = ((u * 170 + i * 97) % 520) - 260; fillP(q, rrectP(x, y, 70 + (i % 3) * 24, 7, 3), C.day3); }
  const fl = (x) => 70 + Math.sin(x * .045) * 14;
  const pts = [[-230, 240]]; for (let x = -230; x <= 230; x += 10) pts.push([x, fl(x)]); pts.push([230, 240]);
  shade(q, polyP(pts), C.sand, C.sandD, 0, -9);
  for (let i = 0; i < 7; i++) { const x = -230 + ((i * 70 + u * 170) % 470); fillP(q, rrectP(x, fl(x + 14) - 5, 30, 7, 3), C.coral); }
}
// 달 금(상상): 가운데에서 바깥으로 뻗는 꺾인 선
const CRACKS = (() => { const R = rng(6612), out = []; for (let i = 0; i < 6; i++) { let a = (i / 6) * TAU + R() * .5, x = 0, y = 0; const pts = [[0, 0]]; for (let j = 0; j < 7; j++) { a += (R() - .5) * .9; const l = 36 + R() * 22; x += Math.cos(a) * l; y += Math.sin(a) * l; pts.push([x, y]); } out.push(pts); } return out; })();
const MUD = '#B07A4C';

export function build(add, K, F) {
  const { S, E, wd, ev, chapter, clock, fact, myth, big, seg, eo, eio, spr, track, env } = K;
  // 카메라 도우미(5막과 같은 식). scrF 는 시차 층 f 의 세계 점 → 화면 점
  const cm = (atK, zK) => {
    const at = track(atK), lz = track(zK.map(([u, z]) => [u, Math.log(z)])); const z = (u) => Math.exp(lz(u));
    const scrF = (p, f, u) => { const c = at(u), zz = Math.pow(z(u), f), Cx = 960 + (c[0] - 960) * f, Cy = 540 + (c[1] - 540) * f; return [(p[0] - Cx) * zz + 960, (p[1] - Cy) * zz + 540]; };
    return { cam: { at: atK, zoom: zK }, at, z, scr: (p, u) => scrF(p, 1, u), scrF };
  };
  const fovK = (F0, zK) => zK.map(([u, z]) => [u, F0 / z]);
  const fovE = (r) => 1920 / r * 6.371e6;

  // ── 시각(숏 경계는 문장 시각에서)
  const a1 = S('l74') - .4, ch0 = S('l74') - .3, ch1 = ch0 + 5.75;
  const aB = S('l76') - .3, aC = S('l77') - .3, aD1 = S('l78') - .3, aD2 = S('l79') - .3, aE1 = S('l80') - .3, aE2 = S('l81') - .3, aE3 = S('l82') - .3;
  const aF = S('l83') - .3, aG = S('l84') - .3, aH1 = S('l85') - .3, aH2 = S('l86') - .3, aI1 = S('l87') - .3, aI2 = S('l88') - .3;
  const aJ = S('l89') - .3, aK1 = S('l90') - .3, aK2 = S('l91') - .3, aEnd = S('l92') - .4;

  chapter(ch0, ch1, '6막', '1년 뒤', '느려지는 지구, 멀어지는 달');
  clock(ch0, '1년 뒤');

  // '크게 그림' 꼬리표(위 가운데): 실제보다 키운 것이 보이는 숏마다
  const tagWins = [];
  K.overlay((g, t) => {
    for (const [ta, tb, txt] of tagWins) {
      const a = env(t, ta, tb, .35, .3); if (a <= 0) continue;
      g.save(); g.font = `700 26px ${FONT.ko}`; const w = g.measureText(txt).width + 44, x = 960 - w / 2, y = 44;
      g.beginPath(); g.rect(x - 4, y - 4, (w + 8) * eo(a * 1.3), 54); g.clip(); fillP(g, rrectP(x, y, w, 44, 22), C.n3);
      g.fillStyle = C.cream; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 960, y + 23); g.restore();
      K.note('bigtag', txt, [x, y, w, 44], a < 1);
    }
  });

  // ── 6-1 (l74–l75) 우주의 지구(r 360): 돌고 있는 지구 둘레로 부푼 바다 → 돋보기: 바닥에 쓸리는 바닷물
  const EX = 960, EY = 560, ER = 360, ROT_A = -.1, durA = aB - a1, uCard = ch1 - a1;
  const uIn = Math.min(durA - 2.0, wd('l75', '바닥에') - a1 - .3);
  const zA = [[0, 1.3], [uCard - .4, 1.2], [durA, 1.0]], camA = cm([[0, [1010, 560]], [durA, [960, 560]]], zA);
  const tipA = [EX + ER * 1.21 * Math.cos(ROT_A), EY + ER * 1.21 * Math.sin(ROT_A)];
  add(a1, {
    bg: 'night', cam: camA.cam, fov: fovK(fovE(ER), zA),
    draw(D, u, t) {
      const g = D.g;
      D.stars(61, 170);
      D.layer(1, () => { tideShell(g, EX, EY, ER, 1, ROT_A); B.earth(g, EX, EY, ER, { lon: 150 - 7 * u, lat: 22, sun: [-.5, -.45], phase: .3, cloudT: t }); });
      D.screen((gg) => {
        moonSide(gg, 1858, 600, eo(seg(u, uCard - .3, uCard + .4)));
        const s = D.at(tipA); SC.inset(gg, s[0] - 24, s[1] + 6, 1490, 300, 185, seg(u, uIn, uIn + .8), (q) => seabed(q, u));
      });
    },
    lupe: { at: [[0, [300, 270]]], size: 190, keys: { look: [[0, [.9, .2]], [uIn, [.9, -.1]]], wide: [[0, .2], [uIn + .3, .6]] } },
  });
  ev(a1 + uIn, 'appear'); ev(a1 + uIn + .5, 'rumble', { d: 1 });
  tagWins.push([ch1 + .1, aC - .05, '부풂은 크게 그림']);

  // ── 6-2 (l76) 위에서 본 지구(북극 쪽): 부푼 바다 = 브레이크 패드, 도는 화살표가 짧아진다
  const EBX = 860, EBY = 560, ERB = 230, LEAD = -.38, durB = aC - aB;
  const uPad = Math.min(durB - 3.6, Math.max(.8, wd('l76', '브레이크를') - aB - .9));
  const lonB = track([[0, 127], [uPad, 127 - 34 * uPad], [durB, 127 - 34 * uPad - 12 * (durB - uPad)]]);
  const arcB = track([[0, 2.6], [uPad + .2, 2.6], [uPad + 1.8, 1.15], [durB, 1.0]]);
  const rotB = track([[0, 2.5], [uPad, 2.5 - .9 * uPad], [durB, 2.5 - .9 * uPad - .3 * (durB - uPad)]]);
  const padAt = (a, k) => [EBX + Math.cos(a) * (ERB * 1.22 + 16 + 70 * (1 - k)), EBY + Math.sin(a) * (ERB * 1.22 + 16 + 70 * (1 - k))];
  const zB = [[0, 1.08], [durB, 1.0]], camB = cm([[0, [900, 560]], [durB, [940, 550]]], zB);
  add(aB, {
    bg: 'night', cam: camB.cam, fov: fovK(fovE(ERB), zB),
    draw(D, u, t) {
      const g = D.g, kp = spr(u, uPad);
      D.stars(63, 170);
      D.layer(1, () => {
        tideShell(g, EBX, EBY, ERB, 1, LEAD);
        B.earth(g, EBX, EBY, ERB, { lon: lonB(u), lat: 90, ice: false, sun: [-1, 0], phase: .3, clouds: 4, cloudT: t });
        const r0 = rotB(u); arcArrow(g, EBX, EBY, ERB * 1.45, r0, r0 - arcB(u), 22);
        if (kp > 0) for (const a of [LEAD, LEAD + Math.PI]) { const [px, py] = padAt(a, kp); g.save(); g.translate(px, py); g.rotate(a); shade(g, rrectP(-16, -62, 32, 124, 9), C.coral, C.coralD, -4, 0); g.restore(); }
      });
      D.screen((gg) => moonSide(gg, 1858, 560, 1));
      D.label(padAt(LEAD, 1), 1, null, '조석 브레이크', { t0: uPad + .1, dx: 80, dy: -110 });
    },
    lupe: { at: [[0, [300, 300]]], size: 190, keys: { look: [[0, [.9, .2]], [uPad, [.9, -.1]]], wide: [[0, .3], [uPad + .2, .7]], blink: [uPad + 1.4] } },
  });
  ev(aB + uPad, 'click'); ev(aB + uPad + .2, 'rumble', { d: 1 });

  // ── 6-3 (l77) 하루 24시간 막대: 작은 지구가 한 바퀴 도는 동안 막대가 찬다 → 끝에 2밀리초(해 노랑 한 올)
  const durC = aD1 - aC, BX0 = 400, BX1 = 1640, BYc = 580, uF0 = .3, uF1 = 2.2;
  const uMs = Math.min(durC - 4.0, Math.max(uF1 + .05, wd('l77', '백') - aC - .3));
  const zC = [[0, 1.0], [durC, 1.04]], camC = cm([[0, [960, 540]], [durC, [1010, 540]]], zC);
  add(aC, {
    bg: 'night', cam: camC.cam,
    draw(D, u, t) {
      const g = D.g, kf = seg(u, uF0, uF1), ks = spr(u, uMs);
      D.stars(65, 150);
      D.layer(1, () => {
        B.earth(g, 230, BYc, 92, { lon: 200 - 360 * kf - 8 * u, lat: 20, sun: [-.6, -.4], phase: .3, clouds: 6, cloudT: t });
        fillP(g, rrectP(BX0, BYc - 28, BX1 - BX0, 56, 28), C.n3);
        if (kf > 0) shade(g, rrectP(BX0, BYc - 28, Math.max(56, (BX1 - BX0) * kf), 56, 28), C.cream, C.creamD, 0, -8);
        for (let i = 0; i <= 24; i++) { const x = BX0 + 28 + (i / 24) * (BX1 - BX0 - 56); fillP(g, rrectP(x - 2, BYc + 40, 4, i % 6 ? 14 : 26, 2), C.mist); }
        if (ks > 0) { fillP(g, rrectP(BX1 - 6, BYc - 34 * ks, 5, 68 * ks, 2), C.sun); ringL(g, BX1 - 4, BYc, 56 * ks, C.sun, 4); ringL(g, BX1 - 4, BYc, 76 * ks, C.sun, 2.5, [6, 10], u * .6); }
      });
      D.label([BX1 - 4, BYc - 56], 1, null, '100년에 약 2밀리초', { t0: uMs + .1, dx: -60, dy: -120 });
    },
    lupe: { at: [[0, [930, 250]]], size: 170, keys: { look: [[0, [-.6, .6]], [uF0 + .6, [.2, .6]], [uMs, [.9, .5]]], zoom: [[0, 0], [uMs - .4, 0], [uMs, .8]] } },
  });
  fact(S('l77'), E('l77'), 'NASA');
  [0, 1, 2, 3].forEach((i) => ev(aC + lerp(uF0, uF1, (i + 1) / 4), 'tick')); ev(aC + uMs - .4, 'servo'); ev(aC + uMs, 'lock');

  // ── 6-4 (l78) 브레이크 막대: 지금 → 이 우주(수십 배). 칸 하나가 지금 브레이크 하나. 막대 끝을 따라간다
  const durD1 = aD2 - aD1, uG0 = Math.min(durD1 - 2.6, Math.max(1.2, wd('l78', '수십') - aD1 - .5)), uG1 = uG0 + 1.8;
  const BX = 300, BY1 = 430, BY2 = 640, BW = 1300, W1 = BW / 64;
  const wB2 = track([[uG0, W1], [uG1, BW]]);
  const zD1 = [[0, 1.15], [uG0, 1.12], [uG1, 1.0], [durD1, .98]], camD1 = cm([[0, [760, 545]], [uG0, [780, 545]], [uG1, [1000, 540]], [durD1, [1010, 540]]], zD1);
  add(aD1, {
    bg: 'night', cam: camD1.cam,
    draw(D, u, t) {
      const g = D.g, k1 = eo(seg(u, .3, .8)), k2 = eo(seg(u, .7, 1.2));
      D.stars(66, 140);
      D.layer(1, () => {
        if (k1 > 0) shade(g, rrectP(BX, BY1, W1 * k1 + 1, 60, 8), C.coral, C.coralD, 0, -10);
        if (k2 > 0) { const w = wB2(u) * k2; shade(g, rrectP(BX, BY2, w + 1, 60, 8), C.coral, C.coralD, 0, -10); for (let x = BX + W1; x < BX + w - 2; x += W1) fillP(g, rrectP(x - 1.5, BY2 + 6, 3, 48, 1), C.coralD); }
      });
      D.screen((gg) => {
        gg.save(); gg.font = `700 34px ${FONT.ko}`; gg.fillStyle = C.cream;
        for (const [y, s, k] of [[BY1, '지금', k1], [BY2, '이 우주', k2]]) { if (k <= 0) continue; const p = D.at([BX, y - 20]), w = gg.measureText(s).width; gg.fillText(s, p[0], p[1]); K.note('bar', s, [p[0], p[1] - 34, w, 40], k < 1); }
        gg.restore();
      });
    },
    lupe: { at: [[0, [1580, 260]]], size: 180, keys: { look: [[0, [-.8, .4]], [uG0, [-.6, .6]], [uG1, [-.1, .7]]], wide: [[0, .2], [uG0 + .4, 1], [uG1 + .6, .6]] } },
  });
  ev(aD1 + .35, 'tick'); ev(aD1 + uG0, 'whoosh', { d: 1.6 }); ev(aD1 + uG1, 'hit', { kind: 'timp' });

  // ── 6-5 (l79) 하루 시계판: 바늘이 한 바퀴 → 24시 자리에 머리카락 한 올(해 노랑). 큰 숫자 '2 밀리초 미만'
  const durD2 = aE1 - aD2, DC = [600, 560], DR = 290, uS0 = .3, uS1 = 2.9, uHair = 3.0;
  const zD2 = [[0, 1.0], [durD2, 1.04]], camD2 = cm([[0, [960, 540]], [durD2, [930, 540]]], zD2);
  add(aD2, {
    bg: 'night', cam: camD2.cam,
    draw(D, u, t) {
      const g = D.g, ks = eio(seg(u, uS0, uS1)), kh = spr(u, uHair);
      D.stars(67, 140);
      D.layer(1, () => {
        shade(g, circleP(DC[0], DC[1], DR + 22), C.n3, C.n2, -8, -8);
        fillP(g, circleP(DC[0], DC[1], DR), C.deep);
        for (let i = 0; i < 24; i++) { const a = -Math.PI / 2 + (i / 24) * TAU, r0 = DR - (i % 6 ? 30 : 52); line(g, [[DC[0] + Math.cos(a) * r0, DC[1] + Math.sin(a) * r0], [DC[0] + Math.cos(a) * (DR - 12), DC[1] + Math.sin(a) * (DR - 12)]], C.mist, i % 6 ? 4 : 8); }
        if (kh > 0) { line(g, [[DC[0] + 3, DC[1] - DR + 70], [DC[0] + 3, DC[1] - DR - 34 * kh]], C.sun, 3); ringL(g, DC[0] + 3, DC[1] - DR - 2, 40 * kh, C.sun, 4); }
        const a = -Math.PI / 2 + TAU * ks; arrow(g, DC[0], DC[1], DC[0] + Math.cos(a) * (DR - 64), DC[1] + Math.sin(a) * (DR - 64), 14);
        B.earth(g, DC[0], DC[1], 54, { lon: 160 - 360 * ks, lat: 20, sun: [-.6, -.4], phase: .3, clouds: false });
      });
    },
    lupe: { at: [[0, [1060, 220]]], size: 160, keys: { look: [[0, [-.7, .6]], [uHair, [-.8, .3]]], smile: [[0, 0], [uHair + .3, .3]], blink: [uHair + 1.2] } },
  });
  [1, 2, 3].forEach((i) => ev(aD2 + lerp(uS0, uS1, i / 4), 'tick')); ev(aD2 + uHair, 'click');
  big(wd('l79', '하루가') - .1, E('l79') + .08, '2', '밀리초 미만', { x: 1380, y: 470, tag: '1년에 길어지는 하루' });
  ev(wd('l79', '하루가'), 'hit', { kind: 'glock' });

  // ── 6-6 (l80) 구름 → 서울 길의 나(키 200 = 1.7m): 걷다가 손목을 보고(시계로는 못 느낌), 멈춰 발밑을 본다 → 땅속 화살표
  const durE1 = aE2 - aE1, GY = 880, uWk = 1.6, uStop = Math.max(uWk + 1.0, wd('l80', '대신') - aE1 - .1), uFeet = Math.min(durE1 - 1.6, Math.max(uStop + .5, wd('l80', '땅이') - aE1 - .3));
  const xE1 = track([[0, 640], [uWk, 840]]);
  const zE1 = [[0, 1.08], [uStop, 1.06], [durE1, 1.0]], camE1 = cm([[0, [760, 620]], [uStop, [900, 650]], [durE1, [920, 840]]], zE1);
  add(aE1, {
    bg: 'day', light: true, cam: camE1.cam, fov: fovK(1920 * 1.7 / 200, zE1),
    draw(D, u, t) {
      const g = D.g, x = xE1(u), kf = eo(seg(u, uFeet, uFeet + .5)), pose = u < uWk ? 'walk' : u < uStop ? 'hold' : 'stand';
      D.layer(.2, () => G.sky(g, 'day', { horizon: 760 }));
      D.layer(.25, () => G.skyClouds(g, 41, 6, { drift: t * 10, y0: 60, h: 260 }));
      D.layer(.5, () => G.seoul(g, { y: 820, seed: 17, bridge: false, tower: 700, spire: 1500 }));
      D.layer(1, () => {
        fillP(g, rrectP(-1500, GY + 40, 5000, 140, 0), C.sandD);
        for (let i = 0; i < 14; i++) fillP(g, ellipseP(-600 + i * 260 + (i % 3) * 40, GY + 100 + (i % 2) * 30, 50, 9, 0), C.sand);
        fillP(g, rrectP(-1500, GY + 180, 5000, 900, 0), C.rockD);
        for (let y = GY + 240; y < GY + 900; y += 120) fillP(g, rrectP(-1500, y, 5000, 26, 0), C.rock);
        shade(g, rrectP(-1500, GY, 5000, 44, 0), '#9C94D6', '#857DC2', 0, -8);
        G.tree(g, 300, GY, 260); G.tree(g, 1480, GY, 300);
        if (kf > 0) { const p = .5 + .5 * Math.sin((u - uFeet) * 5); arrow(g, x, GY + 250, x, GY + 250 - 110 * kf - 14 * p, 26); arrow(g, x, GY + 280, x, GY + 280 + 110 * kf + 14 * p, 26); }
        G.person(g, x, GY + 2, 200, pose, { top: '#9BD35A', low: C.ink, phase: t * 1.6, mood: u < uStop ? 'calm' : 'wow' });
      });
    },
    lupe: { at: [[0, [1640, 300]]], size: 170, keys: { look: [[0, [-.8, .4]], [uFeet, [-.6, .9]]], wide: [[0, .1], [uFeet + .2, .7]] } },
  }, { type: 'cloud', d: 1.1 });
  ev(aE1 + uWk + .1, 'click'); ev(aE1 + uFeet, 'rumble', { d: .8 });

  // ── 6-7 (l81) 물러나기: 서울 전체(땅속 바위 띠까지)가 하루 두 번 함께 오르내린다(크게 그림). 점선 = 평소 높이
  const durE2 = aE3 - aE2, SY = 640, PER = 2.2, AMP = 34;
  const uRock = Math.max(1.0, wd('l81', '바위도') - aE2 - .2), uUp = Math.min(durE2 - 4.0, Math.max(uRock + 1.0, wd('l81', '지금도') - aE2 - .2));
  const dyE2 = (u) => (u < uUp ? 0 : -AMP * (1 - Math.cos((TAU * (u - uUp)) / PER)) / 2);
  const RE2 = [1040, SY - 70], lockE2 = durE2 - 1.0;
  const zE2 = [[0, 1.6], [1.6, 1.12], [durE2, 1.05]], camE2 = cm([[0, [760, 630]], [1.6, [880, 600]], [durE2, [920, 590]]], zE2);
  add(aE2, {
    bg: 'day', light: true, cam: camE2.cam, fov: fovK(20000, zE2),
    draw(D, u, t) {
      const g = D.g, dy = dyE2(u), kr = eo(seg(u, uRock, uRock + .5));
      D.layer(.2, () => G.sky(g, 'day', { horizon: 700 }));
      D.layer(.25, () => G.skyClouds(g, 43, 5, { drift: t * 8, y0: 40, h: 220 }));
      D.layer(1, () => {
        g.save(); g.translate(0, dy);
        G.seoul(g, { y: SY, seed: 21, tower: 1180, spire: 1660 });
        fillP(g, rrectP(-1500, SY + 130, 5000, 60, 0), C.sandD);
        fillP(g, rrectP(-1500, SY + 190, 5000, 1200, 0), C.rockD);
        for (let y = SY + 250; y < SY + 1200; y += 110) fillP(g, rrectP(-1500, y, 5000, 24, 0), C.rock);
        if (kr > 0) for (const x of [420, 960, 1500]) arrow(g, x, SY + 470, x, SY + 470 - 170 * kr, 30);
        g.restore();
        if (u > uUp - .4) { line(g, [[-800, SY], [2800, SY]], C.cream, 4, [16, 12]); if (u > uUp + .2) arrow(g, 150, SY, 150, SY - AMP - 26, 12); }
      });
      D.label([150, SY - AMP], 1, 'EARTH TIDE', '하루 2번, 수십 cm', { t0: uUp + .4, dx: 60, dy: -130 });
      D.sight(D.lupeLens(), D.at([RE2[0], RE2[1] + dy]), lockE2 - .9, { dur: .7 });
      D.ring([RE2[0], RE2[1] + dy], 1, 34, { t0: lockE2 });
    },
    lupe: { at: [[0, [1640, 330]]], size: 180, keys: { look: [[0, [-.7, .5]], [lockE2 - 1.2, [-.7, .5]], [lockE2 - .9, [-.8, .7]]], hop: [uUp + .1, uUp + PER + .1], zoom: [[0, 0], [lockE2 - 1.2, 0], [lockE2 - .9, 1]] } },
  }, { type: 'out', at: camE2.scr([760, SY - 6], 0), d: 1.2 });
  fact(wd('l81', '지금도') - .1, E('l81'), 'IERS');
  ev(aE2 + uRock, 'tick'); ev(aE2 + uUp, 'rumble', { d: .6 }); ev(aE2 + uUp + PER, 'rumble', { d: .6 }); ev(aE2 + uUp + .1, 'pop');
  ev(aE2 + lockE2 - 1.2, 'servo'); ev(aE2 + lockE2 - .9, 'sight', { n: 12, dur: .7 }); ev(aE2 + lockE2, 'lock');
  tagWins.push([aE2 + uUp, aE3 - .05, '높이는 크게 그림']);
  const ringE2 = camE2.scr([RE2[0], RE2[1] + dyE2(durE2)], durE2);

  // ── 6-8 (l82) 링 → 강가의 나(키 130 = 1.7m, 실제 비율): 발밑 땅이 3m 가까이 오른다. 점선 = 평소 높이, 줄자
  const durE3 = aF - aE3, GY3 = 820, H3 = 130, PXM = H3 / 1.7, RISE = 2.9 * PXM;
  const uR0 = Math.max(.9, wd('l82', '높이가') - aE3 - .3), uR1 = Math.max(uR0 + 1.4, Math.min(durE3 - 2.7, wd('l82', '삼') - aE3 + .3));
  const dyE3 = (u) => -RISE * eio(seg(u, uR0, uR1)), lockE3 = durE3 - 1.0, RE3 = [1120, GY3 + 190];
  const xE3 = track([[0, 900], [uR1, 1030]]), uHop = wd('l82', '여덟') - aE3;
  const zE3 = [[0, 1.0], [durE3, 1.04]], camE3 = cm([[0, [960, 600]], [uR1, [940, 520]], [durE3, [980, 580]]], zE3);
  add(aE3, {
    bg: 'day', light: true, cam: camE3.cam, fov: fovK(1920 / PXM, zE3),
    draw(D, u, t) {
      const g = D.g, dy = dyE3(u), walking = u < uR1;
      D.layer(.2, () => G.sky(g, 'day', { horizon: 780 }));
      D.layer(.25, () => G.skyClouds(g, 47, 5, { drift: t * 10, y0: 60, h: 240 }));
      D.layer(.4, () => G.hills(g, 800, '#6B8FE0', '#5C7ED0', 5));
      D.layer(1, () => {
        g.save(); g.translate(0, dy);
        fillP(g, rrectP(-1500, GY3 + 30, 5000, 1200, 0), C.sandD);
        for (let y = GY3 + 130; y < GY3 + 1200; y += 120) fillP(g, rrectP(-1500, y, 5000, 22, 0), C.sand);
        shade(g, rrectP(-1500, GY3, 5000, 34, 0), C.mint, C.mintD, 0, -8);
        G.tree(g, 260, GY3, 420);
        shade(g, rrectP(1430, GY3 - 300, 14, 300, 4), '#5B5FA8', '#4A4E96', -3, 0); shade(g, rrectP(1400, GY3 - 316, 70, 22, 10), '#5B5FA8', '#4A4E96', 0, -4); fillP(g, rrectP(1416, GY3 - 296, 40, 10, 4), C.sun);
        G.person(g, xE3(u), GY3 + 2, H3, walking ? 'walk' : 'stand', { top: '#9BD35A', low: C.ink, phase: t * 1.4, mood: walking ? 'calm' : 'smile' });
        g.restore();
        if (u > uR0 - .3) line(g, [[-800, GY3], [2800, GY3]], C.night, 4, [16, 12]);
      });
      if (u > uR0) D.screen((gg) => { SC.tape(gg, D.at([700, GY3]), D.at([700, GY3 + dy]), 1, { ticks: 3 }); });
      D.label([700, GY3 - RISE], 1, 'EARTH TIDE ×8', '3m 가까이', { t0: uR1 - .3, dx: -70, dy: -100 });
      D.sight(D.lupeLens(), D.at([RE3[0], RE3[1] + dy]), lockE3 - .9, { dur: .7 });
      D.ring([RE3[0], RE3[1] + dy], 1, 40, { t0: lockE3 });
    },
    lupe: { at: [[0, [1620, 290]]], size: 170, keys: { look: [[0, [-.8, .3]], [uR0, [-.8, .6]], [lockE3 - .9, [-.6, .9]]], hop: [uHop], wide: [[0, .2], [uR0 + .4, .8], [uR1 + .6, .4]], zoom: [[0, 0], [lockE3 - 1.2, 0], [lockE3 - .9, 1]] } },
  }, { type: 'ring', at: ringE2, d: 1.2 });
  ev(aE3 + uR0, 'rumble', { d: 1.6 }); ev(aE3 + uHop, 'pop');
  ev(aE3 + lockE3 - 1.2, 'servo'); ev(aE3 + lockE3 - .9, 'sight', { n: 12, dur: .7 }); ev(aE3 + lockE3, 'lock');
  const ringE3 = camE3.scr([RE3[0], RE3[1] + dyE3(durE3)], durE3);

  // ── 6-9 (l83) 링 → 땅속 단면(폭 약 3km): 갈라진 틈을 사이에 둔 두 바위 판이 조금씩 어긋나고, 틈에서 작은 지진(별 떨림)
  const durF = aG - aF, uQ = Math.min(durF - 3.4, Math.max(1.6, wd('l83', '흔들어') - aF - .3));
  const QT = [uQ, uQ + 1.1, uQ + 2.0, uQ + 2.8];
  const FZ = [[960, 60], [1030, 300], [950, 540], [1020, 780], [940, 1020], [1000, 1500]];
  const slipF = track([[0, 0], [uQ - .1, 8], [uQ + .3, 18], [uQ + 1.4, 26], [durF, 36]]);
  const jit = (u) => QT.reduce((s, q) => s + (u > q && u < q + .45 ? Math.sin((u - q) * 70) * 5 * (1 - (u - q) / .45) : 0), 0);
  const zF = [[0, 1.0], [durF, 1.3]], camF = cm([[0, [880, 430]], [durF, [990, 520]]], zF);
  const plateL = polyP([[-1600, 60], ...FZ, [-1600, 1500]]);
  add(aF, {
    bg: C.day, light: true, cam: camF.cam, fov: fovK(3000, zF),
    draw(D, u, t) {
      const g = D.g, s = slipF(u) + jit(u);
      const FR = FZ.map(([x, y]) => [x, y + s]), plateR = polyP([...FR, [3600, 1500 + s], [3600, 60 + s]]);
      D.layer(.3, () => G.skyClouds(g, 52, 4, { drift: t * 6, y0: -200, h: 160 }));
      D.layer(1, () => {
        const plate = (P, base, band, off) => { g.save(); g.clip(P); fillP(g, rrectP(-1700, -100, 5500, 1800, 0), base); for (let y = 150; y < 1600; y += 150) fillP(g, rrectP(-1700, y + off, 5500, 42, 0), band); fillP(g, rrectP(-1700, 60 + off, 5500, 26, 0), C.mintD); g.restore(); };
        plate(plateL, C.rock, C.rockD, 0); plate(plateR, '#A39ED0', '#8A84BE', s);
        for (let i = 0; i < 26; i++) { const x = -500 + i * 110, yy = x < 960 ? 60 : 60 + s; shade(g, rrectP(x, yy - 22, 30, 22, 3), C.cream, C.creamD, 4, 0); }
        line(g, FZ, C.deep, 8);
        QT.forEach((q, i) => { const k = seg(u, q, q + .55); if (k > 0 && k < 1) { const p = FZ[1 + (i % 3)]; const r = 40 * Math.sin(k * Math.PI); sparkle(g, p[0] + 8, p[1] + s / 2, r, C.sun); sparkle(g, p[0] - 30, p[1] - 60 + s / 2, r * .55, C.cream); } });
      });
      D.label([FZ[2][0] + 10, FZ[2][1] + s / 2], 1, 'SMALL QUAKES', '작은 지진', { t0: uQ + .15, dx: 120, dy: -120 });
    },
    lupe: { at: [[0, [330, 330]]], size: 180, keys: { look: [[0, [.9, .3]], [uQ, [.9, .5]]], wide: [[0, .2], [uQ, .7], [uQ + 1.2, .4]], tilt: [[0, 0], [uQ + .5, -8]] } },
  }, { type: 'ring', at: ringE3, d: 1.2 });
  QT.forEach((q, i) => ev(aF + q, 'rumble', { d: .5 }));

  // ── 6-10 (l84) 물러나기 → 서해 지도(실제 비율): 바다가 바닷가부터 흙빛으로 번지고, 바닷가에 안개 띠
  const durG = aH1 - aG, KX = Math.cos((37 * Math.PI) / 180), MSC = Math.min(3000 / ((129.5 - 121.5) * KX), 1900 / (39.3 - 33.3));
  const MAPB = [-500, -400, 3000, 1900], MO = { lon0: 121.5, lon1: 129.5, lat0: 33.3, lat1: 39.3 };
  const mapAt = (lon, lat) => [-500 + (lon - 121.5) * KX * MSC, -400 + (39.3 - lat) * MSC];
  const uMud = .7, uFog = Math.min(durG - 2.6, Math.max(uMud + 2.4, wd('l84', '안개가') - aG - .5));
  const wipe = track([[uMud, 760], [uMud + 2.4, -500]]);
  const FOG = [[126.45, 37.75], [126.15, 37.2], [126.0, 36.75], [126.3, 36.2], [126.45, 35.7], [126.2, 35.2], [125.95, 34.85]].map(([lo, la]) => mapAt(lo, la));
  const zG = [[0, 1.25], [durG, 1.12]], camG = cm([[0, [820, 230]], [durG, [760, 690]]], zG);
  add(aG, {
    bg: 'night', cam: camG.cam, fov: fovK(1920 * 111200 / MSC, zG),
    draw(D, u, t) {
      const g = D.g, wx = wipe(u);
      D.layer(1, () => {
        B.koreaMap(g, MAPB, MO);
        if (u > uMud) {   // 흙빛 바다: 잘라내기 경계를 화면 픽셀에 맞춰 땅 위에 이음매가 남지 않게
          g.save(); const m = g.getTransform(), p0 = m.transformPoint(new DOMPoint(wx, -400)), p1 = m.transformPoint(new DOMPoint(1250, 1000));
          const x0 = Math.round(p0.x), y0 = Math.round(p0.y); g.setTransform(1, 0, 0, 1, 0, 0); g.beginPath(); g.rect(x0, y0, Math.round(p1.x) - x0, Math.round(p1.y) - y0); g.clip(); g.setTransform(m);
          B.koreaMap(g, MAPB, { ...MO, sea: MUD }); g.restore();
        }
        FOG.forEach(([x, y], i) => { const k = spr(u, uFog + i * .12); if (k <= 0) return; const dx = Math.sin(t * .5 + i) * 14, w = (130 + (i % 3) * 40) * k; shade(g, rrectP(x - 70 - w / 2 + dx, y - 16, w, 32, 16), C.cream, C.creamD, 0, -5); shade(g, rrectP(x - 50 - w * .2 + dx, y - 34, w * .45, 30, 15), C.cream, C.creamD, 0, -5); });
      });
      D.label(mapAt(124.6, 37.0), 1, 'YELLOW SEA', '흙빛 서해', { t0: uMud + 1.5, dx: -50, dy: -90 });
    },
    lupe: { at: [[0, [1660, 330]]], size: 170, keys: { look: [[0, [-.9, .1]], [uFog, [-.8, .3]]], tilt: [[0, 0], [uMud + 1, -6]] } },
  }, { type: 'out', at: camG.scr(mapAt(126.98, 37.57), 0), d: 1.2 });
  ev(aG + uMud + .2, 'wave'); ev(aG + uFog, 'wind', { d: 2 });

  // ── 우주(실제 비율, fov 4e8 에서 지구 r 30.6 · 달 r 8.3 · 192,000 km = 922 px · 384,400 km = 1,845 px · 부서지는 거리 18,000 km = 86 px)
  const EH = [520, 600], PXS = 1920 / 4e8, ER4 = 6.371e6 * PXS, RM4 = 1.737e6 * PXS, DN = 1.92e8 * PXS, DO = 3.844e8 * PXS, RL = 1.8e7 * PXS;
  const thM = (t) => -.12 - (t - aH1) * .006;
  const moonP = (t) => [EH[0] + DN * Math.cos(thM(t)), EH[1] + DN * Math.sin(thM(t))];
  // 우주 그리기(화면 좌표로: 확대해도 선 굵기는 그대로). o.roche 0..1
  function space(D, t, o = {}) {
    D.stars(o.seed ?? 71, 170);
    D.screen((gg) => {
      const c = D.at(EH), zz = D.size(1), m = D.at(moonP(t));
      B.orbit(gg, c[0], c[1], DN * zz, DN * zz, 0, C.mist, { dash: [], w: 2.5 });
      if (o.roche > 0) { fillP(gg, circleP(c[0], c[1], RL * zz * eo(o.roche)), C.n2); }
      B.earth(gg, c[0], c[1], ER4 * zz, { lon: 127, lat: 30, sun: [-1, -.2], phase: .4, cloudT: t, clouds: ER4 * zz > 40 ? 3 : false });
      if (o.roche > 0) ringL(gg, c[0], c[1], RL * zz * spr(o.roche * .9), C.coral, 4, [12, 10]);
      B.moon(gg, m[0], m[1], Math.max(4, RM4 * zz), { sun: [-1, 0], phase: .3, craters: RM4 * zz > 20 });
    });
  }

  // ── 6-11 (l85) 물러나기 → 우주: 지구와 절반 거리의 달. 루페가 달을 보고 링
  const durH1 = aH2 - aH1, lockH1 = durH1 - 1.0;
  const zH1 = [[0, 1.12], [durH1, 1.0]], camH1 = cm([[0, [860, 560]], [durH1, [900, 545]]], zH1);
  add(aH1, {
    bg: 'night', cam: camH1.cam, fov: fovK(4e8, zH1),
    draw(D, u, t) {
      space(D, t);
      D.sight(D.lupeLens(), D.at(moonP(t)), lockH1 - .9, { dur: .7 });
      D.ring(moonP(t), 1, 34, { t0: lockH1 });
    },
    lupe: { at: [[0, [330, 270]]], size: 190, keys: { look: [[0, [.9, .3]], [lockH1 - 1.4, [.9, .3]]], tilt: [[0, 0], [.8, -8], [2.2, 0]], zoom: [[0, 0], [lockH1 - 1.2, 0], [lockH1 - .9, 1]] } },
  }, { type: 'out', at: camH1.scr(EH, 0), d: 1.2 });
  ev(aH1 + lockH1 - 1.2, 'servo'); ev(aH1 + lockH1 - .9, 'sight', { n: 12, dur: .7 }); ev(aH1 + lockH1, 'lock');
  const ringH1 = camH1.scr(moonP(aH2), durH1);

  // ── 6-12 (l86) 링 → 달 가까이: '너무 가까우면 부서진다?' 상상의 금(점선)이 퍼진다. 오해 판은 l88 '바깥'에서 그어진다
  const durH2 = aI1 - aH2, MC = [1120, 580], MCR = 300, uCr = Math.max(.8, wd('l86', '부서진다는') - aH2 - .4);
  const zH2 = [[0, 1.0], [durH2, 1.06]], camH2 = cm([[0, [960, 560]], [durH2, [1000, 570]]], zH2);
  add(aH2, {
    bg: 'night', cam: camH2.cam, fov: fovK(1920 / MCR * 1.737e6, zH2),
    draw(D, u, t) {
      const g = D.g;
      D.stars(73, 150);
      D.layer(1, () => {
        B.moon(g, MC[0], MC[1], MCR, { sun: [-1, -.3], phase: .25, seed: 7 });
        g.save(); g.clip(circleP(MC[0], MC[1], MCR - 4));
        CRACKS.forEach((P, i) => { const k = seg(u, uCr + i * .1, uCr + i * .1 + .7); if (k <= 0) return; const n = Math.max(2, Math.ceil(k * (P.length - 1)) + 1); line(g, P.slice(0, n).map(([x, y]) => [MC[0] - 30 + x, MC[1] + 20 + y]), C.cream, 6, [16, 11]); });
        g.restore();
      });
    },
    lupe: { at: [[0, [420, 480]]], size: 210, keys: { look: [[0, [.9, 0]]], wide: [[0, .3], [uCr + .2, 1]], tilt: [[0, 0], [uCr + .8, -8]] } },
  }, { type: 'ring', at: ringH1, d: 1.2 });
  ev(aH2 + uCr, 'click'); ev(aH2 + uCr + .5, 'rumble', { d: .5 });
  myth(S('l86'), E('l88') + .3, '너무 가까우면 달이 부서진다?', wd('l88', '바깥'));

  // ── 6-13 (l87) 물러나기 → 우주, 지구 쪽으로 밀어 들어가 부서지는 거리(18,000 km, 점선 원)
  const durI1 = aI2 - aI1, uZ0 = .9, uZ1 = 2.6, ZI = 3.5, IC = [EH[0] + 70, EH[1] - 10];
  const uT = Math.min(durI1 - 3.3, Math.max(uZ1, wd('l87', '만') - aI1 - .3));
  const zI1 = [[0, 1.0], [uZ0, 1.0], [uZ1, ZI * .97], [durI1, ZI]], camI1 = cm([[0, [980, 540]], [uZ0, [980, 540]], [uZ1, IC], [durI1, IC]], zI1);
  const RANG = .55, rocheEdge = [EH[0] + RL * Math.cos(RANG), EH[1] + RL * Math.sin(RANG)], rocheLab = [EH[0] + RL * Math.cos(-.8), EH[1] + RL * Math.sin(-.8)];
  add(aI1, {
    bg: 'night', cam: camI1.cam, fov: fovK(4e8, zI1),
    draw(D, u, t) {
      space(D, t, { roche: seg(u, uZ0 - .2, uZ0 + .8) });
      D.screen((gg) => {
        const kt = seg(u, uT, uT + .6), e = D.at(rocheEdge); SC.tape(gg, D.at(EH), e, kt, { ticks: 6 });
        if (kt > .9) { gg.save(); gg.font = `700 36px ${FONT.ko}`; gg.fillStyle = C.cream; gg.textBaseline = 'middle'; const s = '18,000 km', w = gg.measureText(s).width; gg.fillText(s, e[0] + 28, e[1] + 34); gg.restore(); K.note('tape', s, [e[0] + 28, e[1] + 14, w, 40]); }
      });
      D.label(rocheLab, 1, null, '부서지는 거리', { t0: uZ1 - .5, dx: 90, dy: -80 });
    },
    lupe: { at: [[0, [1650, 330]]], size: 180, keys: { look: [[0, [-.9, .2]]], point: [[0, null], [uZ1, camI1.scr(rocheLab, uZ1 + .4)]], wide: [[0, .2], [uZ1, .5]] } },
  }, { type: 'out', at: camI1.scr(moonP(aI1), 0), d: 1.2 });
  fact(S('l87'), E('l87'), '메릴랜드대학교');
  ev(aI1 + uZ0, 'appear'); ev(aI1 + uZ1 - .2, 'click');

  // ── 6-14 (l88) 그대로 물러나며 지구 → 달 줄자 192,000 km(열 칸, 한 칸 ≈ 부서지는 거리). 오해에 줄
  const durI2 = aJ - aI2, uSt = wd('l88', '바깥') - aI2;
  const zI2 = [[0, ZI], [1.3, 1.0], [durI2, .96]], camI2 = cm([[0, IC], [1.3, [990, 530]], [durI2, [1000, 525]]], zI2);
  add(aI2, {
    bg: 'night', cam: camI2.cam, fov: fovK(4e8, zI2),
    draw(D, u, t) {
      space(D, t, { roche: 1 });
      D.screen((gg) => { const b = SC.tape(gg, D.at(EH), D.at(moonP(t)), seg(u, .6, 1.3), { text: '192,000 km', ticks: 10 }); if (b) K.note('tape', '192,000 km', b); });
    },
    lupe: { at: [[0, [1650, 330]]], size: 180, keys: { look: [[0, [-.9, .3]], [1.4, [-.6, .5]]], smile: [[0, 0], [uSt, 0], [uSt + .3, .6]], hop: [uSt + .1] } },
  });
  ev(aI2 + .6, 'whoosh', { d: .8 }); ev(aI2 + uSt + .1, 'pop');

  // ── 6-15 (l89) 위에서 본 궤도: 달이 돈다. 돋보기: 지구의 부푼 바다가 달보다 앞서 가며 달을 앞으로 끈다
  const durJ = aK1 - aJ, LEADJ = -.5, thJ = (u) => thM(aJ) - .045 * u, rJ = (u) => DN + 5 * u;
  const mJ = (u) => [EH[0] + rJ(u) * Math.cos(thJ(u)), EH[1] + rJ(u) * Math.sin(thJ(u))];
  const uLJ = Math.min(durJ - 3.8, Math.max(1.4, wd('l89', '부푼') - aJ - .2));
  const IJ = [640, 330], IJR = 190, bulgeTip = (th, s) => [IJ[0] + Math.cos(th + LEADJ) * 104 * s, IJ[1] + Math.sin(th + LEADJ) * 104 * s];
  const zJ = [[0, 1.05], [durJ, .95]], camJ = cm([[0, [980, 470]], [durJ, [960, 400]]], zJ);
  add(aJ, {
    bg: 'night', cam: camJ.cam, fov: fovK(4e8, zJ),
    draw(D, u, t) {
      const g = D.g, th = thJ(u), m = mJ(u);
      D.stars(75, 170);
      D.layer(1, () => {
        B.orbit(g, EH[0], EH[1], DO, DO, 0, C.mist, { dash: [2, 14] });
        const pts = []; for (let j = 0; j <= 50; j++) { const ph = th + j * .03, r = rJ(u) - j * 1.4; pts.push([EH[0] + r * Math.cos(ph), EH[1] + r * Math.sin(ph)]); }
        line(g, pts, C.cream, 5, [14, 10]);
        B.earth(g, EH[0], EH[1], ER4, { lon: 127, lat: 30, sun: [-1, 0], phase: .4, clouds: false });
        const ka = eo(seg(u, uLJ - .6, uLJ)); if (ka > 0) arrow(g, m[0], m[1], m[0] + Math.sin(th) * 150 * ka, m[1] - Math.cos(th) * 150 * ka, 16, C.coral, C.coralD);
        B.moon(g, m[0], m[1], 10, { sun: [-1, 0], phase: .3, craters: false });
      });
      D.screen((gg) => SC.inset(gg, ...D.at(EH), IJ[0], IJ[1], IJR, seg(u, .3, 1.0), (q, s) => {
        fillP(q, rrectP(-220, -220, 440, 440, 0), C.deep);
        const ma = th, R0 = 86 * s;
        line(q, [[0, 0], [Math.cos(ma) * 230, Math.sin(ma) * 230]], C.mist, 3, [6, 10]);
        tideShell(q, 0, 0, R0, 1, ma + LEADJ);
        B.earth(q, 0, 0, R0, { lon: 127 - 30 * u, lat: 90, ice: false, sun: [-1, 0], phase: .3, clouds: false });
        arcArrow(q, 0, 0, R0 * 1.55, ma + 4.0, ma + 2.6, 12);
        const kp = eo(seg(u, uLJ - .6, uLJ)); if (kp > 0) { const tp = [Math.cos(ma + LEADJ) * R0 * 1.25, Math.sin(ma + LEADJ) * R0 * 1.25]; line(q, [tp, [tp[0] + Math.cos(ma) * 120 * kp, tp[1] + Math.sin(ma) * 120 * kp]], C.sun, 4, [8, 8]); }
      }));
      D.label(bulgeTip(th, 1), 0, null, '앞으로 끄는 바다', { t0: uLJ, dx: 250, dy: 40 });
    },
    lupe: { at: [[0, [1690, 270]]], size: 160, keys: { look: [[0, [-.9, .3]], [uLJ, [-.6, .2]]], wide: [[0, .2], [.6, .6]], point: [[0, null], [uLJ + .3, camJ.scr(mJ(uLJ + .8), uLJ + .8)]] } },
  });
  ev(aJ + .4, 'whoosh', { d: 1 }); ev(aJ + uLJ, 'click');
  tagWins.push([aJ + .3, aK1 - .05, '부풂은 크게 그림']);

  // ── 6-16 (l90) 크게 물러나기: 달이 나선을 그리며 바깥(원래 궤도 점선) 쪽으로 — 큰 숫자 '1 m 넘게'(해마다)
  const durK1 = aK2 - aK1, th0K = thJ(durJ), rate = .28, grow = 22;
  const thK = (u) => th0K - rate * u, rK = (u) => rJ(durJ) + grow * u;
  const zK1 = [[0, .95], [durK1, .5]], camK1 = cm([[0, [820, 370]], [durK1, [900, 160]]], zK1);
  add(aK1, {
    bg: 'night', cam: camK1.cam, fov: fovK(4e8, zK1),
    draw(D, u, t) {
      D.stars(77, 170);
      D.screen((gg) => {
        const c = D.at(EH), zz = D.size(1), th = thK(u);
        B.orbit(gg, c[0], c[1], DO * zz, DO * zz, 0, C.mist, { dash: [3, 12], w: 3 });
        const pts = []; for (let j = 0; j <= 160; j++) { const ph = th + j * .04, r = rK(u) - grow * (j * .04) / rate; if (r < DN - 4) break; pts.push([c[0] + r * zz * Math.cos(ph), c[1] + r * zz * Math.sin(ph)]); }
        line(gg, pts, C.cream, 4, [12, 9]);
        B.earth(gg, c[0], c[1], Math.max(10, ER4 * zz), { lon: 127, lat: 30, sun: [-1, 0], phase: .4, clouds: false });
        const m = [c[0] + rK(u) * zz * Math.cos(th), c[1] + rK(u) * zz * Math.sin(th)];
        B.moon(gg, m[0], m[1], 8, { sun: [-1, 0], phase: .3, craters: false }); ringL(gg, m[0], m[1], 18, C.sun, 3);
      });
    },
    lupe: { at: [[0, [330, 690]]], size: 160, keys: { look: [[0, [.9, -.6]], [3, [.3, -.9]]], wide: [[0, .3], [1.5, .6]] } },
  });
  big(wd('l90', '해마다') - .15, aK2 - .05, '1', 'm 넘게', { x: 1480, y: 560, tag: '해마다 멀어지는 거리 (추론)' });
  ev(wd('l90', '해마다'), 'hit', { kind: 'harp' });
  tagWins.push([aK1 + .3, aK2 - .05, '멀어짐은 크게 그림']);

  // ── 6-17 (l91) 옆에서 본 한 줄(실제 비율, fov 6e8): 192,000 km 의 달이 원래 자리(384,400 km) 쪽으로 아주 천천히. 막 끝 4초 안에는 새 글자 없음
  const durK2 = Math.max(4, aEnd - aK2), PX6 = 1920 / 6e8, LX = 240, LY = 560, XN = LX + 1.92e8 * PX6, XO = LX + 3.844e8 * PX6;
  const mxK2 = track([[0, XN + 20], [durK2, XN + 300]]);
  const zK2 = [[0, 1.1], [durK2, 1.0]], camK2 = cm([[0, [880, 560]], [durK2, [960, 545]]], zK2);
  add(aK2, {
    bg: 'night', cam: camK2.cam, fov: fovK(6e8, zK2),
    draw(D, u, t) {
      const g = D.g, mx = mxK2(u);
      D.stars(79, 170);
      D.layer(1, () => {
        line(g, [[LX + 30, LY], [XO + 90, LY]], C.mist, 2.5, [2, 12]);
        fillP(g, rrectP(XN - 2, LY - 22, 4, 44, 2), C.creamD);
        ringL(g, XO, LY, 18, C.cream, 3, [6, 6]);
        line(g, [[XN, LY], [mx, LY]], C.sun, 5);
        B.earth(g, LX, LY, 6.371e6 * PX6, { lon: 127, lat: 30, sun: [-1, 0], phase: .4, clouds: false });
        B.moon(g, mx, LY, 6, { sun: [-1, 0], phase: .3, craters: false }); ringL(g, mx, LY, 16, C.sun, 3);
      });
      D.label([XO, LY - 18], 1, 'BACK HOME', '제자리까지 10억 년 넘게', { t0: .5, dx: -40, dy: -120 });
    },
    lupe: { at: [[0, [1680, 330]]], size: 160, keys: { look: [[0, [-.8, .4]]], smile: [[0, 0], [1.5, .3]], blink: [2.2] } },
  });
}
