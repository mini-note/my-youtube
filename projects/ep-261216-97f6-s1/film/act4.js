// 4막 「라면이 익지 않는다」 (l49~l66). 5km 의 숨과 계단 → 마지막 라면 → 83도에서 끓는 물 → 사람이 사는 가장 높은 마을 → 헬기, 냄비를 두고 떠난다.
import { C, TAU, circleP, rrectP, ellipseP, polyP, blobP, fillP, shade, sparkle, line, ring } from '../kit/flat.js';
import * as B from '../kit/bodies.js';
import * as G from '../kit/ground.js';
import * as X from '../kit/sky-seoul.js';
import * as N from '../kit/ramen.js';
import { drawLupe } from '../kit/lupe.js';

const SKY5 = '#4B7CEA', HIGH = '#3E5FC6', WALL = '#F8E4C6', WALLD = '#EBCFA8', WOOD = '#E0A469', WOODD = '#C28756';
// 5km 창밖: 짙어진 낮 하늘과 발아래 구름 바다
const out5 = (g, [x, y, w, h], t, dx = 0) => { g.fillStyle = SKY5; g.fillRect(x, y, w, h); g.fillStyle = C.day; g.fillRect(x, y + h * .5, w, h); g.fillStyle = C.day2; g.fillRect(x, y + h * .7, w, h); g.save(); g.translate(dx, 0); X.cloudSea(g, x - 400, x + w + 400, y + h * .78, { r: 46, t, seed: 3 }); g.restore(); };
// 부엌 벽(가까운 숏의 바탕)
const kitchen = (g, yT) => { g.fillStyle = '#EDCDA2'; g.fillRect(-3000, -3000, 8000, 6000); for (let i = 0; i < 9; i++) { g.fillStyle = '#E2BD8E'; g.fillRect(-3000, -700 + i * 190, 8000, 5); for (let j = 0; j < 26; j++) g.fillRect(-2200 + j * 250 + (i % 2) * 125, -700 + i * 190, 5, 190); } if (yT != null) { g.fillStyle = WOOD; g.fillRect(-3000, yT, 8000, 2000); g.fillStyle = WOODD; g.fillRect(-3000, yT, 8000, 10); for (let i = 0; i < 12; i++) fillP(g, rrectP(-900 + i * 330 + (i % 3) * 60, yT + 60 + (i % 3) * 46, 190, 7, 3), WOODD); } };
// 양철 지붕 집(앞면)
const ROOF = ['#8FB2EE', C.coralD, C.mist, C.lilacD, '#6C8CD0', C.creamD], WAL = [C.cream, '#F3D49A', '#C6D5F6', C.creamD, '#FFB0A7', C.sand];
const tin = (g, x, y, s, i, o = {}) => { const h = s * (.6 + .18 * ((i * 7) % 3)), w = WAL[(i * 5) % 6], r = ROOF[(i * 3 + 1) % 6]; shade(g, rrectP(x - s / 2, y - h, s, h + s * .3, 2), w, '#CDB795', s * .12, 0); fillP(g, polyP([[x - s * .58, y - h + s * .05], [x - s * .5, y - h - s * .16], [x + s * .56, y - h - s * .1], [x + s * .6, y - h + s * .08]]), r); if (o.rib) for (let j = 0; j < 8; j++) fillP(g, rrectP(x - s * .48 + j * s * .135, y - h - s * .13, s * .025, s * .17, 1), '#5A61A0'); fillP(g, rrectP(x - s * .3, y - h * .62, s * .2, s * .2, 1), C.ink); if (s > 50) fillP(g, rrectP(x + s * .08, y - h * .66, s * .22, h * .66, 1), (i * 3) % 4 ? C.coralD : C.blueD); };
const puffBreath = (g, x, y, q, s, dir = 1) => { if (q <= 0 || q >= 1) return; const r = s * Math.sin(Math.PI * q); for (const [a, b, c] of [[0, 0, 1], [1.05, .25, .75], [-.8, .3, .65]]) fillP(g, circleP(x + dir * (q * s * 3) + a * r * dir, y - q * s * 1.2 + b * r, r * c), C.cream); };

export function build(add, K, F) {
  const { S, E, wd, ev, chapter, clock, big, fact, seg, env, eo, eio, spr, wob, track, hash, lerp } = K;
  const fz = (m, zoom) => zoom.map(([u, z]) => [u, m / z]);
  const at = (cam, p) => [(p[0] - cam[0]) * cam[2] + 960, (p[1] - cam[1]) * cam[2] + 540];
  const camAt = (A, Z, u) => { const a = track(A)(u); return [a[0], a[1], Math.exp(track(Z.map(([q, v]) => [q, Math.log(v)]))(u))]; };
  let z, c;

  // ── 막 카드
  const c0 = S('l49') - .5, c1 = c0 + 4.9;
  chapter(c0, c1, '4막', '5일 뒤', '라면이 익지 않는다');
  clock(S('l49') - .4, '5일 뒤');

  const a1 = S('l49') - .4, a2 = S('l50') + .45, a3 = S('l51') - .12, a4 = S('l52') - .15, a5 = S('l53') - .15, a6 = S('l54') - .15, a7 = S('l55') - .12, a8 = S('l56') - .12, a9 = S('l57') - .12, a10 = S('l58') - .15, a11 = S('l59') - .15, a12 = S('l60') - .1, a13 = S('l61') - .15, a14 = S('l62') - .1, a15 = S('l63') - .12, a16 = S('l64') - .15, a17 = S('l65') - .1, a18 = S('l66') - .1;

  // ── 1) 높이 자의 5km 에 닿은 서울 (세로만 실제 비율, 250px = 1km)
  const R1 = { y0: 1500, ppk: 250 }, d1 = a2 - a1, uo = c1 - a1 - .5, s1 = [1240, X.yOf(5, R1)], y1 = track([[0, X.yOf(4.5, R1)], [uo, X.yOf(4.78, R1)], [d1 - .7, s1[1]]]);
  const A1 = [[0, [960, 460]], [uo, [960, 390]], [d1 + 1, [1000, 290]]]; z = [[0, .95], [uo, 1], [d1 + 1, 1.14]]; c = camAt(A1, z, d1);
  add(a1, {
    bg: SKY5, light: true, cam: { at: A1, zoom: z }, fov: fz(7680, z),
    draw(D, u, t) {
      const g = D.g; D.layer(1, () => {
        X.skyBands(g, R1); for (const [x, y, w] of [[620, 470, 220], [1620, 560, 280], [1640, 60, 200]]) X.puff(g, x + u * 12, y, w); X.cloudSea(g, -900, 2900, 720, { r: 64, t, seed: 12 });
        X.ruler(g, { ...R1, x: 380, max: 6, w: 112, fs: 48 }); X.level(g, 442, lerp(442, 950, eo(seg(u, uo - .2, uo + .5))), s1[1], C.sun, 5);
        for (let i = 0; i < 6; i++) { const p = (u * .9 + i / 6) % 1; fillP(g, rrectP(s1[0] - 200 + i * 80, y1(u) + 180 + p * 130, 8, 46 * (1 - p), 4), '#CFE0FB'); }
        X.slab(g, s1[0], y1(u), 600);
      });
      D.label([s1[0] - 180, y1(u) - 46], 1, null, '서울 5 km', { t0: uo - .75, dx: -70, dy: -150 });
      if (u > d1 - .75) D.ring([s1[0] + 40, y1(u) - 20], 1, 56, { t0: d1 - .75 });
    },
  }, { type: 'cut' });
  ev(a1 + d1 - .72, 'lock');

  // ── 2) 숨 한 모금: 열다섯 알 가운데 일곱이 빠진다(53%)
  const d2 = a3 - a2, uX = wd('l50', '산소가') - a2, uH = wd('l50', '절반') - a2, OUT = [1, 3, 4, 7, 9, 12, 14];
  const DOT = [[-130, -110], [-40, -140], [58, -126], [140, -78], [-178, -22], [-84, -38], [12, -44], [102, -2], [178, 18], [-146, 70], [-50, 56], [44, 62], [128, 98], [-72, 142], [28, 152]];
  const A2 = [[0, [840, 540]], [d2 + 1, [960, 535]]]; z = [[0, 1.16], [d2 + 1, 1]];
  add(a2, {
    bg: SKY5, light: true, cam: { at: A2, zoom: z }, fov: fz(1.9, z),
    draw(D, u, t) {
      const g = D.g, br = Math.sin(u * 2.3 - .4); D.layer(.3, () => { g.fillStyle = SKY5; g.fillRect(-2000, -2000, 6000, 5000); X.cloudSea(g, -1200, 3200, 860, { r: 90, t, seed: 8 }); });
      D.layer(1, () => {
        N.fam(g, 'jiwoo', 330, 1500 + br * 8, 1300, 'stand', { mood: 'wow' });
        const bx = 880, by = 400, R = 246 * (.96 + .04 * br) * spr(u, .1, 12, 7); for (const [x, y, r] of [[500, 572, 13], [546, 556, 20], [604, 530, 30]]) { const k = spr(u, .05, 14, 8); fillP(g, circleP(x, y, r * k), C.day3); fillP(g, circleP(x - r * .16, y - r * .16, r * .78 * k), '#CFE0FB'); }
        shade(g, circleP(bx, by, R), '#CFE0FB', C.day3, 16, 16); fillP(g, ellipseP(bx - R * .55, by - R * .62, 40, 18, -.75), '#FFF9EF');
        DOT.forEach(([x, y], i) => { const j = OUT.indexOf(i), T = uX - .05 + j * .13, px = bx + x + 5 * Math.sin(t * 1.6 + i * 2), py = by + y + 5 * Math.cos(t * 1.4 + i), k0 = spr(u, .25 + i * .03, 15, 8); if (j >= 0 && u > T) { ring(g, px, py, 25, '#86A8E8', 4, [5, 9]); const q = seg(u, T, T + .55); if (q < 1) fillP(g, circleP(px + 60 * q, py - 300 * q * q - 40 * q, 27 * (1 - q)), C.coral); } else shade(g, circleP(px, py, 27 * k0), C.coral, C.coralD, 5, 5); });
      });
    },
    lupe: { at: [[0, [1500, 640]], [d2, [1490, 630]]], size: 200, keys: { look: [[0, [-.9, -.3]], [uX, [-.9, -.5]], [uH + .6, [-.6, -.9]]], zoom: [[.5, 0], [.9, 1]], wide: [[uH, 0], [uH + .3, .8]], armL: [[uX, .35], [uX + .4, 1.5]] } },
  }, { type: 'ring', at: at(c, [s1[0] + 40, s1[1] - 20]), d: .9 });
  big(uH + a2 - .9, a3 + .12, '53', '%', { x: 1480, y: 400, size: 220, tag: '땅과 비교한 산소', tagCol: C.night }); for (let i = 0; i < 7; i += 2) ev(a2 + uX + i * .16, 'pop');

  // ── 3) 계단 한 층: 난간을 잡고 숨을 고른다 (306px = 1m)
  const d3 = a4 - a3, ST = [260, 930, 96, 52, 12], LX = ST[0] + ST[2] * ST[4], LY = ST[1] - ST[3] * (ST[4] + 1), fy = (x) => { const k = (x - ST[0]) / ST[2], i = Math.floor(k); return Math.max(LY, ST[1] - ST[3] * (i + eio(Math.min(1, (k - i) / .55)))); }, ry = (x) => Math.max(LY, ST[1] - ST[3] * ((x - ST[0]) / ST[2] + .4)) - 244;
  const uR = wd('l51', '한참') - a3 - .15, dx3 = track([[0, 900], [uR - .25, 1500], [uR, 1520], [9, 1520]]), mx3 = track([[0, 610], [uR, 1180], [uR + .3, 1206], [9, 1206]]);
  const A3 = [[0, [860, 390]], [uR, [1330, 90]], [d3 + 1, [1375, 70]]]; z = [[0, .98], [uR, 1.04], [d3 + 1, 1.16]];
  add(a3, {
    bg: '#8B97D6', cam: { at: A3, zoom: z }, fov: fz(6.3, z),
    draw(D, u, t) {
      const g = D.g; D.layer(1, () => {
        g.fillStyle = '#8B97D6'; g.fillRect(-2000, -2500, 6000, 5000); for (let i = 0; i < 6; i++) { g.fillStyle = '#7F8BCC'; g.fillRect(-2000, -1400 + i * 420, 6000, 8); }
        G.windowFrame(g, 1640, -470, 330, 420, (h) => { out5(h, [1640, -470, 330, 420], t); X.frost(h, 1640, -470, 330, 420, .5, 4); }, { col: C.creamD });
        // 위층으로 이어지는 계단 밑면과 벽등(정전이라 꺼져 있다)
        fillP(g, rrectP(1240, -330, 70, 100, 14), '#6A76BA'); fillP(g, rrectP(1252, -318, 46, 76, 10), '#A9B4E6');
        const P = [[ST[0] - 900, 1700], [ST[0] - 900, ST[1]], [ST[0], ST[1]]]; for (let i = 0; i <= ST[4]; i++) { const x = ST[0] + i * ST[2], y = ST[1] - (i + 1) * ST[3]; P.push([x, y]); if (i < ST[4]) P.push([x + ST[2], y]); } P.push([3600, LY], [3600, 1700]); const Q = polyP(P); fillP(g, Q, '#C9BEDD'); g.save(); g.clip(Q); for (let i = -9; i <= ST[4]; i++) { const x = ST[0] + i * ST[2], y = i < 0 ? ST[1] : ST[1] - (i + 1) * ST[3]; g.fillStyle = C.cream; g.fillRect(x - 6, y, i === ST[4] ? 2400 : ST[2] + 6, 14); if (i >= 0) { g.fillStyle = '#A79BC4'; g.fillRect(x, y + 14, 12, ST[3]); } } fillP(g, polyP([[ST[0] + 130, 1700], [LX + 90, LY + 190], [3600, LY + 190], [3600, 1700]]), '#AFA3CC'); g.restore();
        // 난간 살 → 사람 → 손잡이
        for (let i = 0; i < 30; i++) { const x = ST[0] + 48 + i * ST[2]; fillP(g, rrectP(x - 4, ry(x), 8, 246, 3), '#5A61A0'); } const H = []; for (let x = ST[0] - 60; x < 3200; x += 40) H.push([x, ry(x)]); line(g, H, C.coralD, 20); line(g, H.map(([a, b]) => [a, b - 4]), C.coral, 10);
        const w1 = u < uR, w2 = u < uR + .25, hv = w1 ? 0 : Math.sin((u - uR) * 4.6), hv2 = w2 ? 0 : Math.sin((u - uR) * 4.6 + 1.3), X1 = dx3(u), X2 = mx3(u);
        N.fam(g, 'mom', X2, fy(X2), 500, w2 ? 'walk' : 'stand', { phase: u * 1.15, arms: [w2 ? -.3 : .5, [X2 + 118, ry(X2 + 118)]], lean: w2 ? .05 : .1 + .02 * hv2, mood: hv2 > 0 ? 'wow' : 'worry' });
        N.fam(g, 'dad', X1, fy(X1) - hv * 3, 525, w1 ? 'walk' : 'stand', { phase: u * 1.15 + .3, arms: [-.35, [X1 + 128, ry(X1 + 128) - 2]], lean: w1 ? .05 : .13 + .025 * hv, mood: hv >= 0 ? 'wow' : 'worry' });
        const bq = [X1 - 112 + (w1 ? 0 : 6), fy(X1) - 258]; N.bottle(g, bq[0], bq[1] + 150, 150, { level: .8 });
        if (!w1) { puffBreath(g, X1 + 150, LY - 402, ((u - uR) * .73 + .05) % 1, 24); puffBreath(g, X2 + 138, fy(X2) - 384, ((u - uR) * .73 + .55) % 1, 20); }
      });
    },
  }, { type: 'cut' });
  for (let i = 0; i < 3; i++) ev(a3 + .25 + i * .5, 'click'); for (let i = 0; i < 2; i++) ev(a3 + uR + .2 + i * 1, 'heartbeat');

  // ── 거실(따뜻한 낮빛). 사람 키: 어른 620, 아이 440
  const sitY = (h, l = 70) => 850 + (l * h) / 180;
  const burnPot = (g, t, o = {}) => { const y = X.burner(g, 860, 790, 190, { on: o.on ?? 0, t }); return X.pot(g, 860, y, 170, { state: o.state || 'water', t, steam: o.steam }); };
  const home = (g, t, o) => X.room(g, { pal: 'day', t, frost: .3, pot: null, ...o });

  // ── 4) 헬기를 기다리는 창가 → 마지막 라면을 꺼내 놓는 식탁
  const d4 = a5 - a4, uJ = wd('l52', '지우네는') - a4, A4 = [[0, [760, 400]], [uJ - .5, [790, 420]], [uJ + .9, [860, 610]], [d4 + 1, [865, 625]]]; z = [[0, 1.85], [uJ - .5, 1.7], [uJ + .9, 1.16], [d4 + 1, 1.24]]; c = camAt(A4, z, d4);
  add(a4, {
    bg: WALL, light: true, cam: { at: A4, zoom: z }, fov: fz(5, z),
    draw(D, u, t) {
      D.layer(1, () => home(D.g, t, {
        inside: (g, w) => out5(g, w, t, 20 - u * 6),
        people(g) {
          const bk = u < uJ - .25; N.fam(g, 'dad', 660, 900, 620, 'stand', { back: bk, arms: bk ? [-.16, .16] :[-.16, .2 + .1 * Math.sin(u * 2)], mood: u > uJ + .8 ? 'smile' : 'calm' });
          const up = eo(seg(u, uJ - .1, uJ + .5)), hx = 985, hy = lerp(720, 640, up) + 4 * Math.sin(t * 3); N.fam(g, 'jiwoo', 1090, 950, 440, 'stand', { flip: true, mood: u > uJ ? 'smile' : 'calm', arms: [[hx + 22, hy + 20], [hx - 8, hy + 22]], lookUp: u < uJ - .2 }); X.bag(g, hx, hy + 48, 78, { puff: .7, hi: '#FFB0A7' }); for (const [a, b] of [[hx + 34, hy + 22], [hx - 34, hy + 24]]) fillP(g, circleP(a, b, 13), C.skin);
          N.fam(g, 'mom', 405, sitY(600), 600, 'sit', { mood: u > uJ + .6 ? 'smile' : 'calm', arms: [.6, u > uJ ? [640, 770] : [560, 772]], lookUp: u < uJ - .3 });
        },
        onTable(g) { burnPot(g, t); N.bottle(g, 620, 790, 118, { level: .86 }); },
      }));
      if (u > d4 - .85) D.ring([860, 700], 1, 74, { t0: d4 - .85 });
    },
  }, { type: 'cut' });
  ev(a4 + uJ + .1, 'pop'); ev(a4 + d4 - .82, 'lock');

  // ── 5) 생수를 붓고 버너를 켠다 (아주 가까이)
  const d5 = a6 - a5, uB = wd('l53', '휴대용') - a5, uF = wd('l53', '켭니다') - a5 + .05, TY = 930, BY = TY - 64 * (760 / 220), RY = BY - 88 * 3.2, A5 = [[0, [860, 360]], [uB - .1, [900, 400]], [uF - .1, [1090, 700]], [d5 + 1, [1030, 680]]]; z = [[0, 1.42], [uB - .1, 1.36], [uF - .1, 1.5], [d5 + 1, 1.22]]; c5();
  function c5() {
    add(a5, {
      bg: WALL, light: true, cam: { at: A5, zoom: z }, fov: fz(.72, z),
      draw(D, u, t) {
        const g = D.g, on = u > uF ? .55 + .45 * spr(u, uF, 14, 6) : 0, pour = seg(u, .15, .4) * (1 - seg(u, uB + .05, uB + .25)), fill = seg(u, .3, uB + .1);
        D.layer(.6, () => kitchen(g)); D.layer(1, () => {
          g.fillStyle = WOOD; g.fillRect(-2000, TY, 6000, 1500); g.fillStyle = WOODD; g.fillRect(-2000, TY, 6000, 12); X.bag(g, 1640, TY, 190, { puff: .7, hi: '#FFB0A7' });
          X.burner(g, 960, TY, 760, { on: 0 }); if (on) N.flames(g, 960, BY + 48, 440, on * .42, t, 11); X.pot(g, 960, BY, 640, { state: 'water' });
          const e = [960, RY + 4]; fillP(g, ellipseP(e[0], e[1], 291, 51), '#E6D3A0'); fillP(g, ellipseP(e[0], e[1] + 14 * (1 - fill), 291 * Math.min(1, .3 + fill), 51 * Math.min(1, .25 + fill)), C.day2); fillP(g, ellipseP(e[0] - 60, e[1] + 4, 120 * fill, 10 * fill), '#CFE0FB');
          const lift = eio(seg(u, uB + .15, uB + .7)), bx = 560 - lift * 300, by = 150 - lift * 330, rot = lerp(1.95, 1.2, lift), mx = bx + Math.sin(rot) * 342, my = by - Math.cos(rot) * 342;
          if (pour > 0) { const wb = 15 * pour; fillP(g, new Path2D(`M${mx - 4} ${my - 10} Q${mx + 44} ${my + 20} ${mx + 46 + wb} ${RY} L${mx + 46 - wb} ${RY} Q${mx + 16} ${my + 60} ${mx - 10} ${my + 14} Z`), C.day2); for (let i = 0; i < 9; i++) { const q = (t * 2.2 + hash(i)) % 1; fillP(g, circleP(mx + 46 + (hash(i + 4) - .5) * 170 * q, RY - 70 * Math.sin(Math.PI * q) * hash(i + 8), 9 * (1 - q)), '#CFE0FB'); } }
          N.bottle(g, bx, by, 380, { rot, level: lerp(.9, .5, fill), cap: false });
          // 물을 붓는 손(엄마 소매)
          const hx = bx + Math.sin(rot) * 150, hy = by - Math.cos(rot) * 150; line(g, [[hx - 1180, hy + 898], [hx - 40, hy + 46]], C.coralD, 108); line(g, [[hx - 1190, hy + 880], [hx - 52, hy + 32]], C.coral, 84); line(g, [[hx - 48, hy + 52], [hx - 34, hy + 42]], C.cream, 112); shade(g, ellipseP(hx + 4, hy + 10, 58, 46, -.6), C.skin, C.skinD, 6, 8); for (let i = 0; i < 3; i++) line(g, [[hx - 10 + i * 24, hy - 22 + i * 8], [hx + 22 + i * 24, hy - 46 + i * 10]], C.skin, 24);
          // 손잡이를 돌리는 손(아빠 소매)
          const kx = 960 + 84 * 3.4545, ky = TY - 20 * 3.4545, inn = eo(seg(u, uB + .2, uF - .25)) * (1 - eio(seg(u, uF + .25, uF + .8))), tw = .9 * eo(seg(u, uF - .15, uF + .1)); g.save(); g.translate(kx, ky); g.rotate(tw); fillP(g, circleP(0, 0, 42), C.cream); fillP(g, rrectP(-7, -40, 14, 42, 6), C.coral); g.restore();
          if (inn > .01) { const ox = (1 - inn) * 520, oy = (1 - inn) * 60; line(g, [[kx + 560 + ox, ky - 190 + oy], [kx + 118 + ox, ky - 36 + oy]], '#7A61C9', 112); line(g, [[kx + 560 + ox, ky - 204 + oy], [kx + 118 + ox, ky - 50 + oy]], C.lilacD, 86); line(g, [[kx + 116 + ox, ky - 46 + oy], [kx + 102 + ox, ky - 40 + oy]], C.cream, 108); shade(g, ellipseP(kx + 52 + ox, ky - 24 + oy, 56, 42, -.2), C.skin, C.skinD, 6, 8); line(g, [[kx + 30 + ox, ky - 40 + oy], [kx - 4 + ox, ky - 46 + oy + tw * 10]], C.skin, 24); line(g, [[kx + 30 + ox, ky + oy], [kx + 2 + ox, ky + 22 + oy]], C.skin, 24); }
        });
        if (u > d5 - .7) D.ring([960, BY - 120], 1, 70, { t0: d5 - .7 });
      },
    }, { type: 'ring', at: at(c, [860, 700]), d: .85 });
  }
  ev(a5 + .3, 'splash'); ev(a5 + uF, 'click'); ev(a5 + uF + .05, 'whoosh', { d: .5 }); ev(a5 + d5 - .68, 'lock'); c = camAt(A5, z, d5);

  // ── 6) 냄비 속: 금세 끓어오르고, 면이 들어간다 (단면)
  const d6 = a7 - a6, uK = wd('l54', '보글보글') - a6, uN = wd('l54', '끓어오릅니다') - a6 + .1, b6 = (u) => lerp(.1, 1, eio(seg(u, .5, uK + .5))), P6 = [900, 850, 900];
  const A6 = [[0, [960, 560]], [uN, [930, 540]], [d6 + 1, [920, 520]]]; z = [[0, 1], [uN, 1.1], [d6 + 1, 1.24]];
  add(a6, {
    bg: WALL, light: true, cam: { at: A6, zoom: z }, fov: fz(.47, z),
    draw(D, u, t) {
      const g = D.g; D.layer(.6, () => kitchen(g)); D.layer(1, () => {
        const b = b6(u), p = u - uN, ny = p < 0 ? -400 : p < .28 ? lerp(40, 520, (p / .28) ** 2) : 520 + 26 * wob(u, uN + .28, 9, 3) + 10 * Math.sin(t * 5), nr = p < 0 ? -.2 : -.2 + .26 * eo(seg(p, .1, .8)) + .03 * Math.sin(t * 4);
        N.flames(g, P6[0], P6[1] + 52, 660, .34, t, 13); if (p > -.35 && p < .28) N.brick(g, 900, p < 0 ? lerp(-260, 40, seg(p, -.35, 0)) : ny, 500, nr);
        N.cutPot(g, P6[0], P6[1], P6[2], { boil: b, t, level: .76 + .05 * seg(p, .25, .5), inside: (h) => { if (p >= .28) N.brick(h, 0, (ny - P6[1]) / 4.5, 111, nr); } });
        if (p > .22 && p < .9) for (let i = 0; i < 14; i++) { const q = (p - .22) / .68, s = i % 2 ? 1 : -1; fillP(g, circleP(900 + s * (60 + hash(i) * 260 * q + 60 * q), 440 - 230 * Math.sin(Math.PI * q) * (.4 + hash(i + 5)), 15 * (1 - q * .7)), i % 3 ? C.day2 : '#CFE0FB'); }
        X.steam(g, 900, 250, 620, t, b * .9);
      });
    },
    lupe: { at: [[0, [1690, 560]], [d6, [1700, 540]]], size: 200, keys: { look: [[0, [-.9, .2]]], smile: [[uK, 0], [uK + .3, 1], [uN, 1], [uN + .2, 0]], wide: [[uN + .2, 0], [uN + .4, .6]], hop: [uK + .2] } },
  }, { type: 'ring', at: at(c, [960, BY - 120]), d: .85 });
  for (let i = 0; i < 7; i++) ev(a6 + uK - .3 + i * .14, 'tick'); ev(a6 + uN + .28, 'splash');

  // ── 7) 젓가락으로 들어 올린 면이 네모난 그대로다
  const d7 = a8 - a7, u7 = wd('l55', '좀처럼') - a7, A7 = [[0, [640, 480]], [u7 - .1, [760, 490]], [d7 + 1, [890, 510]]]; z = [[0, 1.75], [u7 - .1, 1.35], [d7 + 1, 1.06]];
  add(a7, {
    bg: WALL, light: true, cam: { at: A7, zoom: z }, fov: fz(1.5, z),
    draw(D, u, t) {
      const g = D.g; D.layer(.5, () => { kitchen(g); G.windowFrame(g, 560, -60, 620, 470, (h) => { out5(h, [560, -60, 620, 470], t); X.frost(h, 560, -60, 620, 470, .5, 4); }, { col: '#FFF9EF' }); });
      D.layer(1, () => {
        const lift = eo(seg(u, -.3, .7)), sh = 7 * wob(u, .6, 16, 3) + 5 * Math.sin(t * 7) * seg(u, u7, u7 + .2), bx = 560, by = lerp(640, 420, lift) + sh, hand = [bx + 330, by + 190];
        N.fam(g, 'jiwoo', 1230, 1620, 1480, 'stand', { flip: true, mood: 'worry', arms: [.1, hand], noHand: true });
        g.fillStyle = WOOD; g.fillRect(-2000, 960, 6000, 900); g.fillStyle = WOODD; g.fillRect(-2000, 960, 6000, 12);
        // 앞쪽 냄비 테(김이 오른다)
        X.steam(g, 420, 700, 480, t, 1); X.pot(g, 420, 1130, 620, { state: 'water' }); for (let i = 0; i < 8; i++) { const q = (t * 1.4 + hash(i)) % 1; fillP(g, ellipseP(220 + i * 56, 858 + (i % 3) * 9, 22 * Math.sin(Math.PI * q), 10 * Math.sin(Math.PI * q)), '#CFE0FB'); }
        X.chop(g, bx + 190, by + 72, 620, .52, C.mint, C.mintD); N.brick(g, bx - 40, by - 4, 430, -.05 + .01 * sh);
        for (let i = 0; i < 4; i++) { const q = (u * 1.3 + hash(i + 2)) % 1; fillP(g, ellipseP(bx - 190 + i * 100, by + 100 + q * q * 330, 7, 12), C.day2); }
        shade(g, ellipseP(hand[0] + 6, hand[1] + 10, 52, 42, .5), C.skin, C.skinD, 6, 8); for (let i = 0; i < 3; i++) line(g, [[hand[0] - 14 + i * 20, hand[1] + 14 + i * 10], [hand[0] - 34 + i * 20, hand[1] - 18 + i * 10]], C.skin, 22);
      });
    },
  }, { type: 'cut' });
  ev(a7 + .15, 'whoosh', { d: .5 }); ev(a7 + u7 + .1, 'servo');

  // ── 8) 온도계는 100 에 못 미치고 83 에서 멈춘다
  const d8 = a9 - a8, u83 = wd('l56', '팔십삼') - a8, P8 = [620, 1070, 1000], T8 = (u) => lerp(52, 83, eo(seg(u, .1, u83 + .1))) + (u > u83 ? .5 * Math.sin(u * 13) : 0);
  const A8 = [[0, [600, 780]], [u83 - .2, [900, 470]], [d8 + 1, [925, 500]]]; z = [[0, 1.75], [u83 - .2, 1.08], [d8 + 1, 1.02]]; c = camAt(A8, z, d8);
  add(a8, {
    bg: WALL, light: true, cam: { at: A8, zoom: z }, fov: fz(.42, z),
    draw(D, u, t) {
      const g = D.g; D.layer(.6, () => kitchen(g)); D.layer(1, () => {
        N.cutPot(g, ...P8, { boil: 1, t, level: .72, inside: (h) => { N.brick(h, -46, -26, 74, .06 + .04 * Math.sin(t * 3)); } }); X.steam(g, 380, 420, 400, t, .8); X.steam(g, 900, 420, 400, t + 1.7, .8);
        const Y = N.tempBoard(g, 640, 1030, 960, T8(u)); const k = eo(seg(u, .9, 1.4)); if (k > 0) { X.level(g, 730, lerp(730, 1010, k), Y(100), C.coralD, 7); X.level(g, 270, lerp(270, 548, k), Y(100), C.coralD, 7); }
        const q = spr(u, u83 + .05, 14, 7); if (q > 0) { const yy = Y(83); fillP(g, polyP([[734, yy], [734 + 46 * q, yy - 26 * q], [734 + 46 * q, yy + 26 * q]]), C.night); fillP(g, rrectP(770, yy - 8, 120 * q, 16, 6), C.night); }
      });
    },
    lupe: { at: [[u83 - .5, [2120, 600]], [u83 + .1, [1530, 620]], [d8, [1520, 615]]], size: 200, keys: { look: [[0, [-.9, -.3]]], armL: [[u83 + .1, .35], [u83 + .5, 1.75]], zoom: [[u83 + .2, 0], [u83 + .6, .9]] } },
  }, { type: 'cloud', d: .8 });
  big(wd('l56', '팔십삼') - .25, a9 + .05, '83', '도', { x: 1500, y: 400, size: 230, tag: '물이 끓는 온도', tagCol: C.night }); ev(wd('l56', '팔십삼') + .1, 'hit', { kind: 'glock' });

  // ── 9) 같은 83도의 물: 약하게 누르면 끓고, 세게 누르면 아직 잠잠하다 (5km 에서 물러나 땅과 나란히)
  const d9 = a10 - a9, uP = wd('l57', '물은') - a9 - .3, uG = uP + .75, PY = 880, XL = 460, XR = 1440, air = (g, x, n, w, t, col, cd, push) => { for (let i = 0; i < n; i++) { const ax = x + (i - (n - 1) / 2) * (w * 1.55), o = push * Math.sin(t * 4 + i * .4), yb = 560 + o; shade(g, polyP([[ax - w * .3, 230 + o], [ax + w * .3, 230 + o], [ax + w * .3, yb - w * .6], [ax + w * .66, yb - w * .6], [ax, yb], [ax - w * .66, yb - w * .6], [ax - w * .3, yb - w * .6]]), col, cd, w * .1, 0); } };
  const A9 = [[0, [1440, 590]], [uP - .2, [1430, 585]], [uP + .9, [960, 600]], [d9 + 1, [960, 612]]]; z = [[0, 1.66], [uP - .2, 1.56], [uP + .9, 1], [d9 + 1, 1.05]]; const c9 = camAt(A9, z, d9);
  add(a9, {
    bg: HIGH, light: true, cam: { at: A9, zoom: z }, fov: fz(1.05, z),
    draw(D, u, t) {
      const g = D.g; D.layer(1, () => {
        g.fillStyle = HIGH; g.fillRect(-2000, -2000, 6000, 5000); X.puff(g, 1780, 250, 150); X.puff(g, 1080, 330, 110); X.cloudSea(g, 900, 3400, 800, { r: 54, t, seed: 5 });
        g.save(); g.beginPath(); g.rect(-2000, -2000, 2956, 5000); g.clip(); g.fillStyle = C.day2; g.fillRect(-2000, -2000, 3000, 5000); G.hills(g, 790, '#58DDB9', C.mintD, 5); G.tree(g, 90, 850, 190); G.tree(g, 860, 860, 150); g.restore(); fillP(g, rrectP(950, -2000, 12, 5000, 0), C.cream);
        g.fillStyle = C.mint; g.fillRect(-2000, PY - 6, 2950, 900); g.fillStyle = C.lilac; g.fillRect(962, PY - 6, 2600, 900); g.fillStyle = C.mintD; g.fillRect(-2000, PY - 6, 2950, 9); g.fillStyle = C.lilacD; g.fillRect(962, PY - 6, 2600, 9);
        // 공기 알갱이: 땅은 빽빽, 5km 는 절반 남짓
        for (let i = 0; i < 60; i++) { const fx = hash(i * 1.9), py = 120 + hash(i * 4.1) * 430, w = 8 * Math.sin(t * 2 + i); fillP(g, circleP(XL - 330 + fx * 660 + w, py, 10), '#CFE0FB'); if (i < 32) fillP(g, circleP(XR - 330 + fx * 660 + w, py, 10), '#86A8E8'); }
        air(g, XL, 4, 92, t, C.coral, C.coralD, 12); air(g, XR, 4, 30, t, C.cream, C.creamD, 5);
        N.cutPot(g, XL, PY, 460, { boil: .14, t, level: .74 }); N.cutPot(g, XR, PY, 460, { boil: 1, t, level: .74 }); X.steam(g, XR - 120, 570, 220, t, .9); X.steam(g, XR + 130, 570, 220, t + 1.3, .9);
        for (const x of [XL, XR]) N.tempBoard(g, x, PY - 16, 330, 83);
      });
      D.label([XR + 225, 600], 1, null, '5 km', { t0: .05, t1: uG - .05, dx: 60, dy: -70 }); D.label([XL + 225, 600], 1, null, '땅', { t0: uG + .28, dx: 100, dy: -64 });
      if (u > d9 - .8) D.ring([XR, 800], 1, 62, { t0: d9 - .8 });
    },
  }, { type: 'out', at: at(camAt(A9, z, 0), [XR, 740]), d: .85 });
  ev(a9 + .5, 'tick'); ev(a9 + uG + .3, 'tick'); ev(a9 + d9 - .78, 'lock');

  // ── 10) 불을 키워도 온도는 그대로, 김만 늘어난다
  const d10 = a11 - a10, uU = wd('l58', '키워도') - a10, uS = wd('l58', '냄비') - a10, P10 = [800, 748, 600], k10 = (u) => lerp(.2, 1, eo(seg(u, uU - .1, uU + .6)));
  const A10 = [[0, [840, 820]], [uU, [860, 800]], [uS + .7, [960, 500]], [d10 + 1, [960, 480]]]; z = [[0, 1.75], [uU, 1.6], [uS + .7, 1], [d10 + 1, 1.06]];
  add(a10, {
    bg: WALL, light: true, cam: { at: A10, zoom: z }, fov: fz(.7, z),
    draw(D, u, t) {
      const g = D.g, f = k10(u); D.layer(.6, () => kitchen(g)); D.layer(1, () => {
        const ty = 960; g.fillStyle = WOOD; g.fillRect(-2000, ty, 6000, 1500); g.fillStyle = WOODD; g.fillRect(-2000, ty, 6000, 12); X.burner(g, 800, ty, 700, { on: 0 });
        g.save(); g.translate(1067, 896); g.rotate(1.9 * eo(seg(u, uU - .1, uU + .3))); fillP(g, circleP(0, 0, 38), C.cream); fillP(g, rrectP(-6, -36, 12, 38, 5), C.coral); g.restore();
        N.flames(g, 800, ty - 148, 520, f * .75, t, 11); N.cutPot(g, ...P10, { boil: 1, t: t * 1.25, level: .7, inside: (h) => N.brick(h, 42, -24, 74, -.05 + .05 * Math.sin(t * 4)) });
        for (let i = 0; i < 4; i++) { const k = seg(u, uU + i * .22, uU + .8 + i * .22); if (i < 1 || k > 0) X.steam(g, 560 + i * 160, 350, 420 + 120 * f, t + i * .9, i < 1 ? .8 : k); }
        const Y = N.tempBoard(g, 800, 724, 620, 83 + .5 * Math.sin(u * 14)), q = eo(seg(u, uS + .3, uS + .9)); X.level(g, 862, lerp(862, 1180, q), Y(83), C.coralD, 7);
      });
    },
    lupe: { at: [[uS - .2, [2150, 420]], [uS + .5, [1500, 430]], [d10, [1490, 420]]], size: 250, keys: { look: [[0, [-.9, .6]], [uS + .9, [-.9, .5]], [uS + 1.4, [-.9, 0]]], wide: [[uS + .4, 0], [uS + .8, 1]], armL: [[uS + .5, .35], [uS + .9, 2.3]], armR: [[uS + .5, .35], [uS + .9, 2.3]], tilt: [[uS + 1.7, 0], [uS + 2.1, -9]] } },
  }, { type: 'ring', at: at(c9, [XR, 800]), d: .9 });
  ev(a10 + uU, 'whoosh', { d: .9 }); ev(a10 + uS + .9, 'servo');

  // ── 11) 그래도 한 젓가락, 그리고 웃음 (식탁 맞은편에서 본 세 사람, 600px = 1m)
  const d11 = a12 - a11, uE = wd('l59', '먹고') - a11 - .25, uM = wd('l59', '웃습니다') - a11, tip = track([[0, [1118, 700]], [uE - 1.3, [1116, 690]], [uE - .15, [1034, 494]], [uE + .12, [1030, 492]], [uE + .7, [1130, 700]]]);
  const A11 = [[0, [1040, 560]], [uE + .1, [1010, 530]], [uM + .6, [960, 560]], [d11 + 1, [960, 570]]]; z = [[0, 1.9], [uE + .1, 1.75], [uM + .6, 1.08], [d11 + 1, 1.02]];
  add(a11, {
    bg: WALL, light: true, cam: { at: A11, zoom: z }, fov: fz(3.2, z),
    draw(D, u, t) {
      const g = D.g; D.layer(.7, () => { kitchen(g); G.windowFrame(g, 560, 20, 800, 470, (h) => { out5(h, [560, 20, 800, 470], t); X.frost(h, 560, 20, 400, 470, .4, 4); X.frost(h, 960, 20, 400, 470, .4, 7); }, { col: '#FFF9EF' }); });
      D.layer(1, () => {
        const [tx, ty] = tip(u), bite = u > uE, chew = bite && u < uM - .05 ? 4 * Math.sin(u * 17) : 0, gl = u > uM + .3, hp = gl ? 5 * Math.sin((u - uM) * 8) : 0;
        N.fam(g, 'mom', 420, 1290 + hp * .5, 1010, 'stand', { mood: gl ? 'smile' : 'worry', arms: [0, [560, 830]] }); N.fam(g, 'dad', 1530, 1270 - hp * .5, 1030, 'stand', { flip: true, mood: gl ? 'smile' : 'worry', arms: [0, [1400, 830]] });
        const hand = [tx + 168 * Math.cos(.72), ty + 168 * Math.sin(.72)]; N.fam(g, 'jiwoo', 960, 1135 + chew - hp, 900, 'stand', { mood: u > uM ? 'smile' : u > uE - .45 && u < uE + .05 ? 'wow' : 'calm', arms: [[900, 830], hand], noHand: true });
        if (u > uE + .08 && u < uM) fillP(g, ellipseP(986, 496 + chew, 25, 17), '#FF9A8F');
        g.fillStyle = WOOD; g.fillRect(-2000, 840, 6000, 900); g.fillStyle = WOODD; g.fillRect(-2000, 840, 6000, 12);
        X.pot(g, 700, 900, 300, { state: 'plain', t, steam: .8 });
        const by = 905, bx = 1130; fillP(g, ellipseP(bx, by - 92, 94, 20), '#E4734C'); for (let i = 0; i < 5; i++) line(g, [[bx - 60 + i * 26, by - 96 + (i % 2) * 8], [bx - 40 + i * 26, by - 90]], N.NOO, 9); shade(g, new Path2D(`M${bx - 98} ${by - 92} Q${bx - 84} ${by} ${bx - 30} ${by} L${bx + 30} ${by} Q${bx + 84} ${by} ${bx + 98} ${by - 92} A98 22 0 0 1 ${bx - 98} ${by - 92} Z`), C.lilac, C.lilacD, 12, 8); X.steam(g, bx + 10, by - 120, 170, t, u < uM ? .7 : .4);
        X.chop(g, tx + 135 * Math.cos(.72), ty + 135 * Math.sin(.72), 290, .72, C.mint, C.mintD); if (!bite && u > .1) { N.brick(g, tx - 4, ty + 26, 104 * (1 - .6 * seg(u, uE - .12, uE)), .06); } shade(g, ellipseP(hand[0] + 4, hand[1] + 6, 34, 28, .6), C.skin, C.skinD, 4, 5);
        for (let i = 0; i < 5; i++) if (gl) sparkle(g, 960 + Math.cos(-.5 - i * .52) * 250, 430 + Math.sin(-.5 - i * .52) * 230, 20 * Math.sin(Math.PI * seg(u, uM + .3 + i * .06, uM + 1.2 + i * .06)), C.sun);
      });
    },
  }, { type: 'cloud', d: .8 });
  ev(a11 + uE, 'pop'); ev(a11 + uM + .1, 'chime');

  // ── 12) 같은 높이에 사람이 사는 곳: 지구를 반 바퀴 돌아 안데스로 (실제 비율)
  const d12 = a13 - a12, ER = 430, EC = [1010, 540], RIN = [290.55, -14.63], SEO = [126.98, 37.57], u12 = wd('l60', '높이에서') - a12, lo = track([[0, 128], [.9, 131], [u12 + 1.5, 282], [d12 + 1, 286]]), la = track([[0, 24], [.9, 22], [u12 + 1.5, -6], [d12 + 1, -8]]), uL = d12 - 1.15;
  const A12 = [[0, [960, 540]], [d12 + 1, [990, 560]]]; z = [[0, .96], [d12 + 1, 1.12]]; const c12 = camAt(A12, z, d12), pR = B.earthAt(...EC, ER, { lon: lo(d12), lat: la(d12) }, ...RIN), p0 = B.earthAt(...EC, ER, { lon: 128, lat: 24 }, ...SEO);
  add(a12, {
    bg: 'night', cam: { at: A12, zoom: z }, fov: fz((1920 / ER) * 6.371e6, z),
    draw(D, u, t) {
      const g = D.g, o = { lon: lo(u), lat: la(u) }; D.stars(45, 170); D.layer(.9, () => { fillP(g, circleP(...EC, ER * 1.2), C.n2); fillP(g, circleP(...EC, ER * 1.08), C.n3); });
      D.layer(1, () => { B.earth(g, ...EC, ER, { ...o, clouds: false, phase: .25 }); const s = B.earthAt(...EC, ER, o, ...SEO); if (s[2] > .05) { fillP(g, circleP(s[0], s[1], 13), C.night); fillP(g, circleP(s[0], s[1], 8), C.mint); } const r = B.earthAt(...EC, ER, o, ...RIN); if (r[2] > .05) { fillP(g, circleP(r[0], r[1], 12), C.night); fillP(g, circleP(r[0], r[1], 7 + 1.5 * Math.sin(t * 6)), C.sun); } });
      const r = B.earthAt(...EC, ER, o, ...RIN), Q = D.at([r[0], r[1]]), L = D.lupeLens(); if (u > uL - .7) D.sight(L, [lerp(L[0], Q[0], .93), lerp(L[1], Q[1], .93)], uL - .7, { dur: .6 }); D.ring([r[0], r[1]], 1, 50, { t0: uL });
    },
    lupe: { at: [[0, [300, 400]], [d12 + 1, [310, 420]]], size: 240, keys: { look: [[0, [.9, 0]], [u12, [.9, .2]], [u12 + 1.2, [.9, .4]]], zoom: [[uL - .9, 0], [uL - .5, 1]], armR: [[uL - .3, .35], [uL, 1.5]], tilt: [[.8, 0], [1.2, 8], [u12 + 1, 0]] } },
  }, { type: 'out', at: at(camAt(A12, z, 0), p0), d: 1 });
  ev(a12 + u12 - .1, 'whoosh', { d: 1.4 }); ev(a12 + uL - .7, 'sight', { n: 12, dur: .6 }); ev(a12 + uL + .05, 'lock');

  // ── 13) 페루 라링코나다: 빙하 아래 비탈을 채운 양철 지붕 마을
  fact(S('l61') + .1, E('l62') + .05, '기네스 세계 기록'); fact(S('l63') + .05, E('l63') + .1, 'NASA');
  const d13 = a14 - a13, uV = wd('l61', '라링코나다') - a13, sl = (x) => 960 - 560 * Math.pow(Math.max(0, Math.min(1, (x + 100) / 1750)), 1.12);
  const HS = []; for (let i = 0; i < 150; i++) { const x = -80 + hash(i * 1.37) * 1700, q = hash(i * 2.71), y = sl(x) + 12 + q * (330 + 60 * hash(i)); HS.push([x, y, 46 + 34 * ((y - 300) / 900) + 10 * hash(i + 5), i]); } HS.sort((a, b) => a[1] - b[1]);
  const A13 = [[0, [520, 1000]], [uV - .2, [840, 620]], [d13 + 1, [930, 560]]]; z = [[0, 1.75], [uV - .2, 1.08], [d13 + 1, 1.02]];
  const ice = polyP([[500, 620], [760, 320], [860, 260], [1010, 60], [1110, 110], [1250, -60], [1400, 70], [1500, 40], [1720, 250], [1990, 200], [2300, 460], [2300, 900], [500, 900]]);
  add(a13, {
    bg: SKY5, light: true, cam: { at: A13, zoom: z }, fov: fz(330, z),
    draw(D, u, t) {
      const g = D.g; D.layer(.3, () => { g.fillStyle = SKY5; g.fillRect(-3000, -3000, 8000, 6000); g.fillStyle = C.day; g.fillRect(-3000, 520, 8000, 2500); G.skyClouds(g, 61, 4, { drift: t * 10, h: 190, y0: 150, w: 1100 }); });
      D.layer(.7, () => { fillP(g, ice, '#9D98CC'); g.save(); g.clip(ice); fillP(g, polyP([[400, 560], [700, 420], [840, 330], [930, 400], [1010, 250], [1120, 390], [1240, 210], [1370, 380], [1490, 230], [1640, 400], [1780, 320], [1960, 420], [2400, 520], [2400, -200], [400, -200]]), C.cream); fillP(g, polyP([[1250, -60], [1230, 120], [1330, 250], [1290, 420], [1400, 900], [1760, 900], [1700, 250], [1500, 40], [1400, 70]]), '#CFCBEA'); g.restore(); });
      D.layer(1, () => {
        const P = [[-1800, 2200], [-1800, sl(-1800)]]; for (let x = -100; x <= 1700; x += 60) P.push([x, sl(x)]); P.push([1980, 330], [2900, 300], [2900, 2200]); shade(g, polyP(P), '#C49A77', '#A67E66', 0, -10); for (let i = 0; i < 40; i++) { const x = -700 + hash(i + 2) * 3200; fillP(g, polyP([[x, 1330 + hash(i) * 260 - x * .18], [x + 60, 1316 + hash(i) * 260 - x * .18], [x + 110, 1334 + hash(i) * 260 - x * .18]]), '#A67E66'); }
        for (const [x, y, s, i] of HS) tin(g, x, y, s, i);
        // 광산 어귀: 마을 위 비탈의 굴과 수레
        const gx = 1770, gy = 372; fillP(g, blobP([[gx - 70, gy + 6], [gx - 58, gy - 66], [gx, gy - 96], [gx + 58, gy - 66], [gx + 70, gy + 6]]), '#8B6F8A'); fillP(g, new Path2D(`M${gx - 40} ${gy + 4} L${gx - 40} ${gy - 34} A40 40 0 0 1 ${gx + 40} ${gy - 34} L${gx + 40} ${gy + 4} Z`), C.ink);
        // 장대의 천 조각과 골목의 사람들
        for (let i = 0; i < 9; i++) { const x = 150 + i * 160, y = sl(x) + 235 + (i % 3) * 40; G.person(g, x + 10 * Math.sin(u * .5 + i), y, 27, 'walk', { top: [C.coral, C.lilacD, C.blue, C.mint][i % 4], phase: u * .7 + i * .3, flip: i % 2 === 1 }); }
        for (let i = 0; i < 3; i++) { const bx = [420, 820, 1230][i], by = sl(bx) + 60; X.steam(g, bx, by - 40, 90, t * .7 + i, .7, '#E7EEFB'); }
      });
      D.screen((h) => { for (let i = 0; i < 34; i++) { const x = ((hash(i) * 2300 + u * (170 + hash(i + 3) * 150)) % 2300) - 180, y = 60 + hash(i + 8) * 760 + 22 * Math.sin(u * 2 + i); fillP(h, rrectP(x, y, 12 + 14 * hash(i + 6), 4, 2), C.cream); } });
      D.label([1090, sl(1090) - 16], 1, null, '라링코나다 5,100 m', { t0: uV - .1, dx: -70, dy: -200 });
    },
  }, { type: 'ring', at: at(c12, pR), d: 1 });
  ev(a13 + .3, 'wind', { d: 2 }); ev(a13 + uV, 'lock');

  // ── 14) 높이 자: 사람이 모여 사는 마을들 가운데 맨 위 (세로만 실제 비율, 250px = 1km)
  const R14 = { y0: 1500, ppk: 250 }, VY = X.yOf(5.1, R14), d14 = a15 - a14, uT = wd('l62', '마을로는') - a14 - .2, VIL = [[5.1, 975, 34, 5], [4.1, 820, 38, 4], [3.2, 1130, 42, 4], [2.2, 690, 46, 5], [1.4, 1270, 48, 5]];
  const andes = (g, t, u, o = {}) => {
    X.skyBands(g, R14); for (const [x, y, w] of [[1560, 480, 260], [640, 120, 190], [1760, 860, 300], [560, 700, 180]]) X.puff(g, x + t * 3 % 60, y, w);
    X.mountain(g, 1000, 1520, 1420, 1760, { kind: 'andes' }); g.fillStyle = C.mintD; g.fillRect(-2600, 1500, 7000, 900);
    VIL.forEach(([km, x, s, n], i) => { const y = X.yOf(km, R14), w = n * s * 1.25 + s * .6, k = o.pop ? spr(u, o.pop + i * .16, 15, 8) : 1; fillP(g, polyP([[x - w / 2 - 14, y], [x + w / 2 + 14, y], [x + w / 2 - 8, y + 26], [x - w / 2 + 14, y + 22]]), '#A67E66'); if (k > 0) { g.save(); g.translate(x, y); g.scale(1, k); for (let j = 0; j < n; j++) tin(g, (j - (n - 1) / 2) * s * 1.25, 0, s, j + i * 4); g.restore(); } });
    X.ruler(g, { ...R14, x: 330, max: 6, w: 112, fs: 48 }); X.level(g, 392, lerp(392, o.x1 ?? 1560, o.lv ?? 1), VY, C.sun, 6);
  };
  const A14 = [[0, [985, 250]], [.85, [985, 254]], [uT + .35, [980, 450]], [uT + 1.2, [990, 402]], [d14 + 1, [1000, 380]]]; z = [[0, 1.8], [.85, 1.76], [uT + .35, .86], [uT + 1.2, .95], [d14 + 1, 1.02]]; const c14 = camAt(A14, z, d14);
  add(a14, {
    bg: SKY5, light: true, cam: { at: A14, zoom: z }, fov: fz(7680, z),
    draw(D, u, t) {
      D.layer(1, () => andes(D.g, t, u, { lv: eo(seg(u, uT - .6, uT + .1)) })); D.label([975 + 60, VY - 26], 1, null, '가장 높은 마을', { t0: uT, dx: 96, dy: -92 }); if (u > d14 - .75) D.ring([960, VY - 10], 1, 62, { t0: d14 - .75 });
    },
    lupe: { at: [[uT - .7, [2120, 420]], [uT, [1560, 560]], [d14, [1550, 550]]], size: 210, keys: { look: [[0, [-.9, -.3]]], hop: [uT + .2], armL: [[uT, .35], [uT + .3, 2.1]], smile: [[uT + .2, 0], [uT + .5, 1]] } },
  }, { type: 'out', at: at([985, 250, 1.8], [975, VY - 14]), d: .95 });
  ev(a14 + uT - .1, 'lock'); ev(a14 + uT + .2, 'pop'); ev(a14 + d14 - .73, 'lock');

  // ── 15) 골목의 주민들: 천천히 걷고, 멈추어 숨을 고른다 (190px = 1m)
  const d15 = a16 - a15, uQ = wd('l63', '절반뿐인') - a15, wx15 = track([[0, 620], [uQ + .2, 860], [uQ + .8, 890], [9, 890]]);
  const A15 = [[0, [700, 560]], [d15 + 1, [960, 520]]]; z = [[0, 1.3], [uQ, 1.22], [d15 + 1, 1.1]];
  add(a15, {
    bg: SKY5, light: true, cam: { at: A15, zoom: z }, fov: fz(10, z),
    draw(D, u, t) {
      const g = D.g; D.layer(.25, () => { g.fillStyle = SKY5; g.fillRect(-3000, -3000, 8000, 6000); g.fillStyle = C.day; g.fillRect(-3000, 560, 8000, 2500); }); D.layer(.4, () => { g.save(); g.translate(-420, 130); fillP(g, ice, '#9D98CC'); g.clip(ice); fillP(g, polyP([[400, 560], [840, 330], [930, 400], [1010, 250], [1120, 390], [1240, 210], [1370, 380], [1490, 230], [1640, 400], [2400, 520], [2400, -200], [400, -200]]), C.cream); g.restore(); });
      D.layer(.7, () => { for (let i = 0; i < 16; i++) tin(g, -160 + i * 150 + hash(i) * 40, 720 - hash(i + 4) * 70, 150, i + 3); });
      D.layer(1, () => {
        for (const [x, s, i] of [[40, 420, 2], [470, 380, 7], [1400, 440, 4], [1850, 400, 11], [2280, 430, 8]]) tin(g, x, 830, s, i, { rib: true }); g.fillStyle = '#C49A77'; g.fillRect(-2000, 826, 6000, 900); g.fillStyle = '#A67E66'; g.fillRect(-2000, 826, 6000, 10); for (let i = 0; i < 18; i++) fillP(g, rrectP(-300 + i * 160 + hash(i) * 70, 870 + hash(i + 2) * 120, 60 + 50 * hash(i + 5), 9, 4), '#A67E66');
        // 빨랫줄
        line(g, [[640, 430], [920, 462], [1200, 440]], C.cream, 4); for (let i = 0; i < 5; i++) { const x = 700 + i * 96, y = 440 + 18 * Math.sin((i + 1) * .55), w = 6 * Math.sin(t * 3 + i); fillP(g, polyP([[x, y], [x + 54, y + 3], [x + 54 + w, y + 78], [x + w, y + 74]]), [C.coral, C.lilac, C.mint, C.cream, C.blue][i]); }
        // 먼저 쉬고 있는 광부(벽에 손)
        const b1 = Math.sin(u * 3.2), mx = 1270, hat = (x, y, s) => { fillP(g, ellipseP(x, y - 13 * s, 24 * s, 15 * s), C.mint); fillP(g, rrectP(x - 26 * s, y - 13 * s, 54 * s, 7 * s, 3 * s), C.mintD); fillP(g, circleP(x + 18 * s, y - 17 * s, 5 * s), C.cream); };
        G.person(g, mx, 878, 330 + b1 * 3, 'stand', { top: C.blueD, low: '#3A428A', mood: b1 > 0 ? 'wow' : 'calm', arms: [.1, 1.35], lookUp: false }); hat(mx - 2, 878 - 169 * 1.833, 1.833);
        // 전통 모자와 넓은 치마의 주민, 아이
        const x = wx15(u), go = u < uQ + .7, ph = u * .75, kk = 330 / 180, yB = 900, b2 = Math.sin(u * 3); G.person(g, x - 150, yB + 4, 235, go ? 'walk' : 'stand', { body: 'child', top: C.sand, phase: ph + .3, mood: 'calm' }); fillP(g, ellipseP(x - 152, yB + 4 - 154 * 1.306, 30, 17), C.coral); fillP(g, circleP(x - 152, yB - 226, 8), C.cream);
        G.person(g, x, yB, 330, go ? 'walk' : 'stand', { top: C.lilacD, low: '#8A5A4A', hair: C.hair, long: true, phase: ph, mood: !go && b2 > 0 ? 'wow' : 'calm', arms: go ? null : [.1, .5] }); const sw = go ? 5 * Math.sin(ph * TAU) : 0; shade(g, blobP([[x - 40, yB - 152], [x + 40, yB - 152], [x + 82 + sw, yB - 40], [x + 60 + sw, yB - 26], [x - 60 + sw, yB - 26], [x - 82 + sw, yB - 40]]), C.coral, C.coralD, 12, 4); fillP(g, polyP([[x - 62 + sw * .6, yB - 84], [x + 62 + sw * .6, yB - 84], [x + 70 + sw, yB - 66], [x - 70 + sw, yB - 66]]), C.sun);
        const hy = yB - 169 * kk; fillP(g, ellipseP(x - 2, hy - 22, 56, 9), '#5C4864'); fillP(g, rrectP(x - 34, hy - 66, 64, 46, 20), '#6E5674'); fillP(g, rrectP(x - 34, hy - 36, 64, 9, 2), '#8B6F8A');
        puffBreath(g, x + 64, hy + 18, (u * .55) % 1, 13); puffBreath(g, mx + 66, 590, (u * .5 + .5) % 1, 13);
        // 같은 숨 한 모금: 열다섯 알 가운데 여덟만
        const kb = spr(u, uQ, 13, 8); if (kb > 0) { const bx = x + 60, by = hy - 250; for (const [a, b, r] of [[40, 20 + hy - by - 70, 9], [34, hy - by - 92, 15]]) fillP(g, circleP(bx + a - 20, by + b, r * kb), '#CFE0FB'); shade(g, circleP(bx, by, 122 * kb), '#CFE0FB', C.day3, 8, 8); DOT.forEach(([dx, dy], i) => { const px = bx + dx * .48 * kb, py = by + dy * .48 * kb; if (OUT.includes(i)) ring(g, px, py, 12 * kb, '#86A8E8', 3, [3, 6]); else shade(g, circleP(px, py, 13 * kb), C.coral, C.coralD, 3, 3); }); }
      });
    },
  }, { type: 'ring', at: at(c14, [960, VY - 10]), d: .95 });
  ev(a15 + uQ + .05, 'pop');

  // ── 16) 서울이 그 마을의 높이마저 지나간다
  const d16 = a17 - a16, uZ = wd('l64', '지나쳐') - a16, kmS = track([[0, 4.62], [uZ, 5.06], [d16 + 1, 5.78]]), ys = (u) => X.yOf(kmS(u), R14), SX = 1470;
  const A16 = [[0, [1060, 400]], [uZ, [1090, 250]], [d16 + 1, [1180, 60]]]; z = [[0, .96], [uZ, 1.04], [d16 + 1, 1.2]]; const c16 = camAt(A16, z, d16);
  add(a16, {
    bg: SKY5, light: true, cam: { at: A16, zoom: z }, fov: fz(7680, z),
    draw(D, u, t) {
      const g = D.g; D.layer(1, () => {
        andes(g, t, u, { x1: 2600 }); for (let i = 0; i < 9; i++) { const p = (u * .9 + i / 9) % 1; fillP(g, rrectP(SX - 230 + i * 56, ys(u) + 190 + p * 150, 8, 50 * (1 - p), 4), '#CFE0FB'); }
        X.slab(g, SX, ys(u), 640); const q = seg(u, uZ, uZ + .7); if (q > 0 && q < 1) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) fillP(g, circleP(SX + s * (330 + 90 * q * hash(i + 2)), VY + (i - 1.5) * 24 * q, 11 * (1 - q)), C.sun);
        drawLupe(g, SX - 70, ys(u) - 240, 150, u, { look: [[0, [0, -.6]], [uZ - .5, [0, -.6]], [uZ - .1, [-.8, .8]]], armL: [[uZ, .35], [uZ + .3, 1.7]], tilt: [[uZ - .4, 0], [uZ, -8]] }, t);
      });
      if (u > d16 - .8) D.ring([SX + 60, ys(u) - 40], 1, 58, { t0: d16 - .8 });
    },
  }, { type: 'cloud', d: .9 });
  ev(a16 + .4, 'rumble', { d: 1.5 }); ev(a16 + uZ, 'lock'); ev(a16 + d16 - .78, 'lock');

  // ── 17) 창밖의 헬기 소리
  const d17 = a18 - a17, uW = wd('l65', '창밖에서') - a17, uHe = wd('l65', '헬기') - a17 - .1, hx = track([[0, 1900], [uHe - .3, 1640], [uHe + .9, 960], [d17 + 1, 900]]), hyy = track([[uHe - .3, 210], [uHe + .9, 300], [d17 + 1, 318]]);
  const A17 = [[0, [870, 610]], [uW, [880, 590]], [uHe + .9, [920, 400]], [d17 + 1, [915, 385]]]; z = [[0, 1.2], [uW, 1.22], [uHe + .9, 1.75], [d17 + 1, 1.86]];
  add(a17, {
    bg: WALL, light: true, cam: { at: A17, zoom: z }, fov: fz(5, z),
    draw(D, u, t) {
      const near = seg(u, uHe - .2, uHe + .8); D.layer(1, () => home(D.g, t, {
        pot: 'plain', inside(g, w) { out5(g, w, t, 0); X.heli(g, hx(u), hyy(u) + 7 * Math.sin(u * 3), 430, { t, flip: true, rot: -.1 * (1 - seg(u, uHe + .3, uHe + 1.1)) }); for (let i = 0; i < 40; i++) { const q = (u * (1 + hash(i)) + hash(i + 5)) % 1; fillP(g, rrectP(w[0] + w[2] - q * 1100 + 60, w[1] + 40 + hash(i + 9) * 420 + 30 * Math.sin(q * 6 + i), (16 + 22 * hash(i)) * near, 5 * near, 2), C.cream); } },
        people(g) {
          const jx = track([[uW, 1080], [uHe + .1, 700]])(u), run = u > uW + .05 && u < uHe + .1, at0 = u >= uHe + .1;
          N.fam(g, 'jiwoo', jx, u < uW + .05 ? 950 : 905, 440, run ? 'walk' : 'stand', { flip: !at0, back: at0, phase: u * 2, mood: u > uW - .3 ? 'wow' : 'calm', arms: at0 ? [-.2, [jx + 122, 474 + 18* Math.sin(u * 9)]] : null });
          N.fam(g, 'mom', 405, sitY(600), 600, 'sit', { mood: u > uW ? 'wow' : 'smile', lookUp: u > uW, arms: [.5, [560, 772]] }); N.fam(g, 'dad', 1322, sitY(615), 615, 'sit', { flip: true, mood: u > uW ? 'wow' : 'smile', lookUp: u > uW, arms: [.5, u > uHe ? [1250, 560] : [1170, 772]] });
        },
        onTable(g) { X.steam(g, 860, 700, 150, t, .7); },
      }));
    },
  }, { type: 'ring', at: at(c16, [SX + 60, ys(d16) - 40]), d: .95 });
  ev(a17 + uW - .2, 'wind', { d: 2 }); ev(a17 + uHe, 'rumble', { d: 1.6 });

  // ── 18) 냄비를 식탁에 둔 채: 세 사람이 손을 잡고 나가고, 김이 멎는다
  const d18 = S('l67') - a18, px = track([[0, 900], [2.5, 2060], [9, 2700]]), A18 = [[0, [1180, 560]], [1.5, [1590, 580]], [2.2, [1560, 600]], [3.3, [885, 700]], [d18 + 1, [880, 705]]]; z = [[0, 1.12], [1.5, 1.08], [2.2, 1.1], [3.3, 2.25], [d18 + 1, 2.5]];
  add(a18, {
    bg: WALL, light: true, cam: { at: A18, zoom: z }, fov: fz(5, z),
    draw(D, u, t) {
      D.layer(1, () => home(D.g, t, {
        pot: 'plain', inside(g, w) { out5(g, w, t, 0); X.heli(g, 880 - u * 8, 318 + 7 * Math.sin(t * 3), 430, { t, flip: true }); },
        people(g) {
          const dx = 1950, dw = 250; fillP(g, rrectP(dx - 24, 210, dw + 48, 690, 6), '#FFF9EF'); g.fillStyle = '#A9C6F5'; g.fillRect(dx, 234, dw, 666); g.fillStyle = '#86A8E8'; g.fillRect(dx, 820, dw, 80); shade(g, polyP([[dx, 234], [dx - 130, 270], [dx - 130, 930], [dx, 900]]), C.coral, C.coralD, 10, 0); fillP(g, circleP(dx - 104, 600, 11), C.cream);
          const x = px(u), w = u * 1.55, y = 900, m = x - 190, j = x - 10, d = x + 180, h1 = [(m + j) / 2 + 6, 668], h2 = [(j + d) / 2 + 4, 664], mood = u < .9 ? 'calm' : 'smile';
          N.fam(g, 'dad', d, y, 620, 'walk', { phase: w, arms: [h2, Math.sin(w * TAU) * .4], mood }); N.fam(g, 'mom', m, y, 600, 'walk', { phase: w + .12, arms: [-Math.sin(w * TAU) * .4, h1], mood }); N.fam(g, 'jiwoo', j, y, 440, 'walk', { phase: w + .5, arms: [h1, h2], mood });
          g.fillStyle = WALL; g.fillRect(dx + dw + 24, -900, 1500, 1590); g.fillStyle = WALLD; g.fillRect(dx + dw + 24, 690, 1500, 126); g.fillStyle = '#FFF9EF'; g.fillRect(dx + dw, 210, 24, 690); g.fillStyle = '#D79E6C'; g.fillRect(dx + dw + 24, 816, 1500, 400);
        },
        onTable(g) { X.chop(g, 858, 712, 196, .05, C.lilacD, '#6F57BC'); X.chop(g, 872, 718, 196, -.06, C.coral, C.coralD); X.chop(g, 850, 722, 158, .1, C.mint, C.mintD); X.steam(g, 860, 700, 150, t, 1 - eio(seg(u, 2.6, d18 - .15))); },
      }));
    },
    lupe: { at: [[2.5, [2140, 420]], [3.3, [1490, 470]], [d18, [1480, 480]]], size: 220, keys: { look: [[0, [-.9, .3]], [3.3, [-.9, .4]]], tilt: [[3.3, 0], [3.8, -9]] } },
  }, { type: 'cut' });
  for (let i = 0; i < 4; i++) ev(a18 + .2 + i * .5, 'click'); ev(a18 + 2.55, 'click');
}
