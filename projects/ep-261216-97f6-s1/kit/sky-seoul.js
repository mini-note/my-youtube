// #0005 「떠오르는 서울」 부품(모든 막이 같이 쓴다). 단색 면 + 그림자 한 단계, 그라데이션·외곽선 없음. 좌표는 지금 층의 세계 좌표.
//   하늘   skyAt(km) · skyBands(g, {y0, ppk}) · cloudSea(g, x0, x1, y, {t})
//   서울   slab(g, x, y, w, {night, lights}) 떠 있는 서울(x 가운데, y 윗면, w 폭) · field(g, {y}) 땅 · withHole(g, x, y, w, fn) 서울이 빠져나간 구멍
//   땅 끝  cliff(g, x0, x1, yTop, yBot) · road(g, x0, x1, y) · cityRow(g, x0, x1, y, {h0, h1, seed}) · apt(g, x, y, w, 층, 층높이, {lit})
//   높이   ruler(g, {x, y0, ppk, max}) · mountain(g, cx, y0, 높이px, 폭px, {kind: 'everest'|'halla'|'andes'}) · houses(g, x, y, s, n) · level(g, x0, x1, y) 점선
//   거실   room(g, {pal: 'cold'|'day'|'dusk'|'night', inside(g), pot, frost, t}) — 자리는 ROOM
//   물건   pot · potTop · bowlTop · chop · steam · burner · bag · cup · plane · heli · bus · frost · fern · crystal · photo · chair
// 물건은 (g, x, y, s, o): x 가운데, y 바닥(비행기·헬기는 몸통 가운데), s 폭(px).
import { C, W, H, TAU, clamp, lerp, rng, circleP, ellipseP, rrectP, polyP, blobP, fillP, shade, line, sparkle } from './flat.js';
import { FONT } from './ui.js';
export const ICE = '#CBE8FF', ICED = '#93C4F2', ICEL = '#E9F6FF';
const POT = '#F3E2AE', POTD = '#D9C084', ASPH = '#4B5086', ASPHD = '#3C4174';
const hash = (n) => { n = Math.sin(n * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); };
const unit = (g, x, y, k, fn, o = {}) => { g.save(); g.translate(x, y); if (o.rot) g.rotate(o.rot); g.scale(o.flip ? -k : k, k); fn(); g.restore(); };

// ── 높이마다 하늘색(단단한 띠)
export const SKY = [[0, C.day], [2.5, '#4B7CEA'], [5.5, '#3E5FC6'], [7.5, '#37499F'], [8.6, C.n3], [11, C.n2], [18, C.night]];
export const skyAt = (km) => { let c = SKY[0][1]; for (const [k, col] of SKY) if (km >= k) c = col; return c; };
export function skyBands(g, o = {}) { const y0 = o.y0 ?? 1000, ppk = o.ppk ?? 96, x0 = o.x0 ?? -4000, x1 = o.x1 ?? 6000; SKY.forEach(([k, col], i) => { const yb = i ? y0 - k * ppk : y0 + 4000, yt = i + 1 < SKY.length ? y0 - SKY[i + 1][0] * ppk : y0 - 400 * ppk; g.fillStyle = col; g.fillRect(x0, yt - 1, x1 - x0, yb - yt + 2); }); }
// 구름 바다: 동그란 봉우리 줄 셋. y 봉우리 높이, r 봉우리 크기, t 로 천천히 흐른다
export function cloudSea(g, x0, x1, y, o = {}) {
  const r0 = o.r ?? 60, t = o.t || 0, sd = o.seed ?? 4, h = o.h ?? 900;
  [['#B9C6EE', 0, 1.1, 6], [C.creamD, r0 * .55, 1, 11], [C.cream, r0 * 1.2, 1.15, 18]].forEach(([col, dy, k, v], j) => {
    const r = r0 * k, st = r * 1.35, off = t * v * (o.speed ?? 1), p = new Path2D(), i0 = Math.floor((x0 - off) / st) - 1, i1 = Math.ceil((x1 - off) / st) + 1;
    for (let i = i0; i <= i1; i++) { const a = hash(i * 1.7 + sd + j * 31), cx = i * st + off, rr = r * (.7 + a * .5); p.moveTo(cx + rr, y + dy + r); p.arc(cx, y + dy + r, rr, 0, TAU); }
    fillP(g, p, o.cols?.[j] || col); g.fillStyle = o.cols?.[j] || col; g.fillRect(x0, y + dy + r, x1 - x0, h);
  });
}
// 알약 구름 하나
export function puff(g, x, y, w, o = {}) { const h = w * .26; shade(g, rrectP(x - w / 2, y - h / 2, w, h, h / 2), o.col || C.cream, o.colD || C.creamD, 0, 7); shade(g, rrectP(x - w * .28, y - h * 1.05, w * .48, h, h / 2), o.col || C.cream, o.colD || C.creamD, 0, 0); }

// ── 떠 있는 서울(표시용: 폭을 줄인 그림). 단위 폭 1000, 윗면 타원 가운데가 (x, y)
const CITY = {};
function cityOf(seed) {
  if (CITY[seed]) return CITY[seed]; const R = rng(seed), rows = [];
  for (const [by, hw, h0, h1] of [[-26, 395, 46, 118], [0, 462, 30, 84]]) {
    const row = { a: new Path2D(), b: new Path2D(), win: [...Array(6)].map(() => new Path2D()) };
    for (let x = -hw; x < hw;) { const w = 17 + R() * 15, e = 1 - Math.pow(Math.abs(x) / hw, 3) * .6, h = (h0 + R() * (h1 - h0)) * e, gap = 2 + R() * 7, skip = Math.abs(x + w / 2 - 262) < 26 || (by === 0 && Math.abs(x + w / 2 + 96) < 74); const a = R() < .55;
      if (!skip) { (a ? row.a : row.b).roundRect(x, by - h, w, h + 8, 2); for (let wy = by - h + 7; wy < by - 5; wy += 9) for (let wx = x + 4; wx < x + w - 5; wx += 7) row.win[Math.floor(R() * 6)].rect(wx, wy, 3.4, 4.6); }
      x += w + gap; }
    rows.push(row);
  }
  const prof = []; for (let i = 0; i <= 16; i++) { const u = i / 8 - 1, d = 34 + 214 * (1 - Math.pow(Math.abs(u), 1.7)); prof.push([u * 498, 8 + (i === 0 || i === 16 ? 0 : d * (.78 + R() * .42))]); }
  return (CITY[seed] = { rows, rock: polyP([[-499, 0], ...prof, [499, 0]]), prof });
}
export function slab(g, x, y, w, o = {}) {
  const s = w / 1000, n = !!o.night, K = cityOf(o.seed ?? 11), lit = o.lights ?? 1;
  g.save(); g.translate(x, y); g.scale(s, s);
  // 아래 바위: 빛은 왼쪽 위, 깎인 면 몇 개
  shade(g, K.rock, n ? '#5C5F9C' : C.rock, n ? '#494C86' : C.rockD, 46, 12);
  g.save(); g.clip(K.rock); for (let i = 2; i < 15; i += 3) { const [px, py] = K.prof[i], [qx, qy] = K.prof[i + 1] || K.prof[i]; fillP(g, polyP([[px, py], [qx, qy], [lerp(px, qx, .3), py * .42]]), n ? '#3F427A' : '#7C77AE'); }
  fillP(g, ellipseP(0, 26, 502, 66), n ? '#4A4477' : C.sandD); fillP(g, ellipseP(0, 14, 502, 63), n ? '#575089' : C.sand); g.restore();
  fillP(g, ellipseP(0, 0, 500, 60), n ? '#2F3A7E' : C.mintD); fillP(g, ellipseP(-5, -3, 493, 56), n ? '#34418A' : C.mint);
  // 북한산 → 뒤 건물 → 남산과 탑 → 높은 탑 → 앞 건물
  const hill = polyP([[-430, -14], [-345, -92], [-298, -70], [-226, -148], [-170, -104], [-40, -186], [52, -116], [120, -142], [214, -92], [300, -118], [430, -14]]); shade(g, hill, n ? '#3A4590' : '#6F8FDD', n ? '#323C84' : '#5877C4', 26, 4);
  const rowD = (r) => { fillP(g, r.a, n ? '#2A3274' : C.cream); fillP(g, r.b, n ? '#3A4288' : C.creamD); r.win.forEach((p, i) => fillP(g, p, n ? (i < 4 && i / 4 < lit ? C.sun : '#232A66') : (i === 0 ? '#C9D8F5' : '#CDB795'))); };
  rowD(K.rows[0]);
  shade(g, blobP([[-206, 4], [-160, -44], [-96, -70], [-34, -46], [14, 4], [-96, 12]]), n ? '#34418A' : '#58DDB9', n ? '#2F3A7E' : C.mintD, 12, 4);
  fillP(g, rrectP(-100, -158, 8, 94, 3), C.creamD); fillP(g, rrectP(-111, -144, 30, 18, 7), C.cream); fillP(g, rrectP(-111, -134, 30, 4, 2), C.coral); fillP(g, rrectP(-97.5, -190, 3, 34, 1.5), C.creamD); if (lit > .3) fillP(g, circleP(-96, -191, 4), C.coral);
  fillP(g, polyP([[242, 0], [251, -176], [262, -226], [273, -176], [282, 0]]), n ? '#4A55A0' : '#C6D5F6'); fillP(g, polyP([[262, 0], [262, -226], [273, -176], [282, 0]]), n ? '#3E488F' : '#9FB4E6');
  rowD(K.rows[1]);
  // 한강(서쪽이 낮다)과 다리
  g.save(); g.clip(ellipseP(-5, -3, 493, 56)); const rv = (w2, col) => { g.strokeStyle = col; g.lineWidth = w2; g.beginPath(); g.moveTo(-520, 27); g.bezierCurveTo(-260, 8, -120, 40, 60, 25); g.bezierCurveTo(220, 12, 330, 24, 520, 8); g.stroke(); }; rv(21, n ? '#20275E' : C.blue);
  for (let i = 0; i < 13; i++) { const wx = -440 + i * 70 + hash(i) * 30; fillP(g, rrectP(wx, 20 + hash(i + 40) * 8, 18, 2.4, 1.2), n ? C.n3 : C.day3); }
  for (const bx of [-250, -20, 190]) fillP(g, polyP([[bx, 8], [bx + 7, 8], [bx + 1, 42], [bx - 6, 42]]), n ? '#8A8DC8' : C.cream); g.restore();
  for (let i = 0; i < 22; i++) { const u = -.8 + i * .076, tx = u * 470, ty = 47 * Math.sqrt(1 - u * u) - 1 - (i % 2) * 3; fillP(g, circleP(tx, ty - 4, 5 + hash(i + 9) * 3), n ? '#26306E' : (i % 3 ? C.mintD : '#1E9C78')); }
  g.restore();
  return { at: (ux, uy) => [x + ux * s, y + uy * s], bottom: y + 260 * s };
}
// 서울 둘레의 땅(경기도 들판): y = 서울 윗면이 있던 높이
const FIELD = (() => { const R = rng(23), a = []; for (let i = 0; i < 46; i++) a.push([R(), R(), R(), R()]); return a; })();
export function field(g, o = {}) {
  const y = o.y ?? 900, hz = y - 130, x0 = -2600, x1 = 4600;
  for (const [dy, col, sd] of [[-70, '#8CB2F4', 3], [-26, '#6F97E4', 8]]) { const pts = [[x0, hz + 60]]; for (let x = x0; x <= x1; x += 210) pts.push([x, hz + dy - hash(x * .01 + sd) * 70]); pts.push([x1, hz + 60]); fillP(g, blobP(pts), col); }
  g.fillStyle = '#4CCBA0'; g.fillRect(x0, hz, x1 - x0, 3000);
  for (const [a, b, c, d] of FIELD) { const yy = hz + 16 + b * b * 640, k = .35 + (yy - hz) / 420, px = x0 + a * (x1 - x0), w = (150 + c * 180) * k, h = 26 * k; fillP(g, polyP([[px, yy], [px + w, yy], [px + w - 30 * k, yy + h], [px - 30 * k, yy + h]]), d < .34 ? '#8BE3C4' : d < .62 ? C.sand : d < .8 ? '#35B48B' : '#F3D49A'); }
  for (let i = 0; i < 26; i++) { const px = x0 + hash(i * 3.1) * (x1 - x0), yy = hz + 14 + hash(i * 5.7) * 90, k = .5 + (yy - hz) / 200; if (Math.abs(px - 960) < 520) continue; fillP(g, rrectP(px, yy - 22 * k, 30 * k, 22 * k, 2), C.cream); fillP(g, polyP([[px - 5 * k, yy - 21 * k], [px + 15 * k, yy - 38 * k], [px + 35 * k, yy - 21 * k]]), i % 2 ? C.coral : C.lilacD); }
}
// 서울이 빠져나간 구멍: 안쪽(타원)과 그 위에서만 fn 이 보인다 → 서울이 땅속에서 솟는 것처럼
export function withHole(g, x, y, w, fn) {
  const s = w / 1000, e = ellipseP(x, y + 2, 506 * s, 64 * s); fillP(g, ellipseP(x, y + 5, 520 * s, 72 * s), C.sandD); fillP(g, e, '#3B3566');
  g.save(); g.clip(e); fillP(g, ellipseP(x, y + 34 * s, 480 * s, 52 * s), '#2C2854'); g.restore();
  const p = new Path2D(); p.rect(x - 4000, y - 9000, 8000, 9000 + 2); p.addPath(e); g.save(); g.clip(p); fn(); g.restore();
}

// ── 땅 끝(사람 크기)
export function road(g, x0, x1, y, o = {}) { g.fillStyle = ASPHD; g.fillRect(x0, y, x1 - x0, 24); g.fillStyle = ASPH; g.fillRect(x0, y, x1 - x0, 15); for (let x = Math.ceil(x0 / 90) * 90; x < x1 - 40; x += 90) fillP(g, rrectP(x, y + 5, 44, 5, 2.5), C.cream); }
// 잘린 땅의 옆면: x0 이 절벽 얼굴(들쭉날쭉). 층 무늬는 yTop 에 붙어 함께 오른다. k: 무늬 크기
export function cliff(g, x0, x1, yTop, yBot, o = {}) {
  const k = o.k ?? 1, pts = [[x0, yTop]]; for (let i = 1, y = yTop + 26 * k; y < yBot + 60; i++, y += 34 * k) pts.push([x0 + (hash(i * 2.3 + 5) * 20 - 4) * k, y]); pts.push([x1, yBot + 60], [x1, yTop]);
  const P = polyP(pts); g.save(); g.beginPath(); g.rect(x0 - 60 * k, yTop - 10, x1 - x0 + 120 * k, yBot - yTop + 10); g.clip();
  fillP(g, P, C.rockD); g.save(); g.clip(P); g.translate(16 * k, 0); fillP(g, P, C.rock); g.translate(-16 * k, 0);
  g.fillStyle = C.sandD; g.fillRect(x0 - 40, yTop, x1 - x0 + 40, 92 * k); g.fillStyle = C.sand; g.fillRect(x0 - 40, yTop, x1 - x0 + 40, 70 * k);
  for (let i = 0; i < 60; i++) { const yy = yTop + (120 + i * 21) * k; if (yy > yBot) break; const xx = x0 + 30 * k + hash(i * 1.9) * (x1 - x0 - 100 * k), w = (50 + hash(i * 4.4) * 130) * k; fillP(g, rrectP(xx, yy, w, 9 * k, 4 * k), i % 2 ? C.rockD : '#C6C3E4'); }
  g.restore(); g.restore();
  if (o.road !== false) road(g, x0 - 2, x1, yTop);
}
// 건물 줄(멀리 있는 서울 거리). h0~h1 건물 높이
export function cityRow(g, x0, x1, y, o = {}) {
  const R = rng(o.seed ?? 6), h0 = o.h0 ?? 120, h1 = o.h1 ?? 320, k = o.k ?? 1;
  for (let x = x0; x < x1;) { const w = (62 + R() * 46) * k, h = h0 + R() * (h1 - h0), c = R(); if (x + w > x1) break; shade(g, rrectP(x, y - h, w, h + 4, 4), c < .4 ? C.cream : c < .75 ? C.creamD : '#C6D5F6', c < .4 ? C.creamD : c < .75 ? '#DCC49F' : '#A9BEEA', 8 * k, 0); for (let wy = y - h + 18 * k; wy < y - 22 * k; wy += 26 * k) for (let wx = x + 11 * k; wx < x + w - 20 * k; wx += 19 * k) fillP(g, rrectP(wx, wy, 10 * k, 13 * k, 2), R() < .3 ? '#8FB2EE' : '#B9A88F'); x += w + (8 + R() * 22) * k; }
}
// 아파트(앞에서 본 것): n 층, 층 높이 fh. lit: 아래에서 몇 층까지 불을 켜 센다(소수면 그 층이 켜지는 중)
export function apt(g, x, y, w, n, fh, o = {}) {
  const h = n * fh, cols = o.cols ?? 4, cw = (w - 34) / cols; shade(g, rrectP(x, y - h - 10, w, h + 10, 5), o.col || C.cream, o.colD || '#DCC49F', 20, 0); fillP(g, rrectP(x - 6, y - h - 20, w + 12, 14, 4), C.coral); fillP(g, rrectP(x + w * .62, y - h - 44, w * .2, 26, 4), C.creamD);
  for (let f = 0; f < n; f++) { const yb = y - f * fh, on = (o.lit ?? 0) >= f + 1; for (let c = 0; c < cols; c++) { const wx = x + 10 + c * cw + cw * .12, ww = cw * .76; fillP(g, rrectP(wx, yb - fh * .84, ww, fh * .62, 3), on ? C.sun : '#86A8E8'); if (!on) fillP(g, polyP([[wx + ww * .55, yb - fh * .84], [wx + ww * .8, yb - fh * .84], [wx + ww * .45, yb - fh * .22], [wx + ww * .2, yb - fh * .22]]), '#A7C2F3'); fillP(g, rrectP(wx + ww / 2 - 1.5, yb - fh * .84, 3, fh * .62, 1), on ? C.sunD : '#6C8CD0'); } fillP(g, rrectP(x + 4, yb - fh * .18, w - 24, fh * .1, 2), '#DCC49F'); }
}

// ── 높이 자(세로만 실제 비율). 숫자는 눈금이라 자 안에 작게
export const yOf = (km, o = {}) => (o.y0 ?? 1000) - km * (o.ppk ?? 96);
export function ruler(g, o = {}) {
  const x = o.x ?? 240, y0 = o.y0 ?? 1000, ppk = o.ppk ?? 96, max = o.max ?? 12, st = o.step ?? 1, w = o.w ?? 74, fs = o.fs ?? 26;
  shade(g, rrectP(x - w / 2, y0 - max * ppk - 30, w, max * ppk + 60, 8), C.cream, C.creamD, 8, 0); g.save(); g.font = `700 ${fs}px ${FONT.num}`; g.textAlign = 'left'; g.textBaseline = 'middle';
  for (let i = 0; i <= max / st * 2; i++) { const km = (i / 2) * st, y = y0 - km * ppk, M = i % 2 === 0; fillP(g, rrectP(x + w / 2 - 8 - (M ? 22 : 12), y - (M ? 2 : 1.5), M ? 22 : 12, M ? 4 : 3, 1.5), C.night); if (M && km > 0) { g.fillStyle = C.night; g.fillText(String(km), x - w / 2 + 9, y + 2); } }
  g.restore();
}
export function level(g, x0, x1, y, col = C.sun, w = 3) { line(g, [[x0, y], [x1, y]], col, w, [2, 13]); }
// 산 실루엣: everest(눈 덮인 뾰족한 산) · halla(넓고 순한 산) · andes(마른 비탈)
export function mountain(g, cx, y0, h, w, o = {}) {
  const kd = o.kind || 'everest', Y = (k) => y0 - h * k, X = (k) => cx + w * k;
  const shp = { everest: [[-.5, 0], [-.4, .2], [-.34, .25], [-.24, .5], [-.19, .52], [-.1, .8], [-.06, .82], [0, 1], [.05, .86], [.1, .8], [.16, .58], [.22, .55], [.3, .3], [.38, .24], [.5, 0]], halla: [[-.5, 0], [-.36, .2], [-.2, .58], [-.1, .9], [-.05, 1], [0, .95], [.05, .99], [.12, .84], [.24, .5], [.38, .18], [.5, 0]], andes: [[-.5, 0], [-.38, .3], [-.3, .34], [-.16, .76], [-.1, .78], [0, 1], [.12, .74], [.2, .7], [.34, .3], [.5, 0]] }[kd];
  const col = { everest: ['#9D98CC', '#7B76AF'], halla: ['#3FC79F', '#249C7B'], andes: [C.sand, C.sandD] }[kd], P = polyP(shp.map(([a, b]) => [X(a), Y(b)]));
  fillP(g, P, col[0]); g.save(); g.clip(P);
  const rg = kd === 'halla' ? [[.02, 1.1], [.06, .7], [-.02, .4], [.08, 0], [.7, 0], [.7, 1.1]] : [[0, 1.1], [0, 1], [.03, .84], [-.02, .66], [.05, .46], [-.01, .25], [.06, 0], [.7, 0], [.7, 1.1]]; const shP = polyP(rg.map(([a, b]) => [X(a), Y(b)])); fillP(g, shP, col[1]);
  if (kd !== 'halla') { const zig = kd === 'everest' ? [[-.5, .95], [-.23, .54], [-.21, .5], [-.17, .6], [-.12, .52], [-.08, .64], [-.035, .5], [.01, .62], [.05, .5], [.09, .63], [.13, .52], [.18, .6], [.5, .95]] : [[-.5, .9], [-.07, .8], [-.03, .88], [.01, .8], [.05, .88], [.5, .86]]; const sn = polyP([[X(-.6), Y(1.1)], ...zig.map(([a, b]) => [X(a), Y(b)]), [X(.6), Y(1.1)]]); fillP(g, sn, C.cream); g.save(); g.clip(shP); fillP(g, sn, '#CFCBEA'); g.restore(); }
  g.restore(); return [cx, y0 - h];
}
// 비탈 마을의 작은 집
export function houses(g, x, y, s, n = 5, o = {}) { for (let i = 0; i < n; i++) { const hx = x + i * s * 1.25 + hash(i + (o.seed ?? 1)) * s * .3, hy = y + (o.slope ?? 0) * i * s - hash(i * 3 + 2) * s * .2; shade(g, rrectP(hx, hy - s * .62, s, s * .62, 3), i % 3 ? C.cream : C.creamD, '#DCC49F', s * .12, 0); fillP(g, polyP([[hx - s * .1, hy - s * .6], [hx + s * .86, hy - s * .94], [hx + s * 1.1, hy - s * .6]]), i % 2 ? C.coralD : C.blueD); fillP(g, rrectP(hx + s * .2, hy - s * .42, s * .2, s * .2, 2), C.ink); } }

// ── 성에: 각진 얼음
export function crystal(g, x, y, L, ang, w = .16, col = ICE, colD = ICED) { g.save(); g.translate(x, y); g.rotate(ang); fillP(g, polyP([[0, -L * w], [L * .6, -L * w * .7], [L, 0], [L * .6, L * w * .7], [0, L * w]]), col); fillP(g, polyP([[0, 0], [L, 0], [L * .6, L * w * .7], [0, L * w]]), colD); g.restore(); }
// 잎맥처럼 뻗는 성에 한 줄기(k 0..1 로 자란다)
export function fern(g, x, y, L, ang, k = 1, o = {}) { if (k <= 0) return; g.save(); g.translate(x, y); g.rotate(ang); const LL = L * k, n = o.n ?? 9; for (let i = 1; i < n; i++) { const u = i / n, px = u * L; if (px > LL) break; const b = L * .34 * (1 - u * .75) * clamp((LL - px) / (L * .25)); for (const s of [-1, 1]) crystal(g, px, 0, b, s * (.95 + .1 * hash(i)), .11, i % 2 ? ICE : ICEL, ICED); } crystal(g, 0, 0, LL, 0, .035, ICEL, ICE); g.restore(); }
// 창유리 네 모서리의 성에(k 0..1)
export function frost(g, x, y, w, h, k = 1, seed = 2) { if (k <= 0) return; const L = Math.min(w, h) * .42 * k; [[x, y, .25 * Math.PI], [x + w, y, .75 * Math.PI], [x + w, y + h, -.75 * Math.PI], [x, y + h, -.25 * Math.PI]].forEach(([cx, cy, a], j) => { for (let i = -3; i <= 3; i++) crystal(g, cx, cy, L * (.55 + .5 * hash(i + j * 7 + seed)) * (i % 2 ? .7 : 1), a + i * .235, .13, i % 2 ? ICEL : ICE, ICED); }); }

// ── 라면 냄비(옆에서). state: 'frozen' | 'boil' | 'plain' | 'water'. 단위: 테 폭 200, 높이 92. 돌려주는 rim = 테 가운데
function noodles(g, rx, ry, cold, seed = 1) { for (let i = 0; i < 9; i++) { const a = hash(i * 1.3 + seed) * TAU, d = .62 * Math.sqrt(hash(i * 2.9 + seed)), cx = Math.cos(a) * d * rx, cy = Math.sin(a) * d * ry; g.save(); g.strokeStyle = i % 2 ? (cold ? '#EADFB6' : '#F8DE9C') : (cold ? '#D9CFA8' : '#EFC878'); g.lineWidth = rx * .055; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); for (let j = 0; j <= 40; j++) { const u = j / 40 - .5, px = cx + u * rx * .62, py = cy + Math.sin(j * .75 + i) * Math.min(ry * .13, rx * .035); j ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); g.restore(); } }
export function pot(g, x, y, s, o = {}) {
  const st = o.state || 'plain', cold = st === 'frozen', t = o.t || 0, k = s / 200;
  unit(g, x, y, k, () => {
    for (const d of [-1, 1]) { fillP(g, rrectP(d > 0 ? 88 : -132, -80, 44, 20, 10), POTD); fillP(g, rrectP(d > 0 ? 94 : -124, -75, 30, 8, 4), cold ? '#8F86B4' : '#A98E5A'); }
    const bd = new Path2D('M-100 -88 L100 -88 L86 -14 Q83 0 68 0 L-68 0 Q-83 0 -86 -14 Z'); shade(g, bd, cold ? '#E6E0C4' : POT, cold ? '#BDB9C4' : POTD, 20, 5);
    g.save(); g.clip(bd); g.fillStyle = cold ? '#BDB9C4' : POTD; g.fillRect(-110, -62, 220, 4); if (cold) { const z = [[-110, -96], [-110, -58]]; for (let i = 0; i <= 14; i++) z.push([-104 + i * 15, -62 + (i % 2 ? 26 * hash(i + 2) + 8 : -12)]); z.push([110, -96]); fillP(g, polyP(z), ICE); fillP(g, polyP([[-100, 4], [-84, -22], [-66, -8], [-48, -18], [-30, 0], [-8, -9], [12, 2], [34, -13], [52, -4], [70, -20], [100, 4]]), ICEL); } g.restore();
    fillP(g, ellipseP(0, -88, 102, 22), cold ? '#BDB9C4' : POTD); fillP(g, ellipseP(0, -89, 100, 20), cold ? ICEL : '#FFF0C6'); const inn = ellipseP(0, -87, 91, 16);
    fillP(g, inn, cold ? ICED : st === 'water' ? C.day2 : '#E4734C'); g.save(); g.clip(inn); g.translate(0, -87);
    if (st !== 'water') { noodles(g, 88, 15, cold); fillP(g, ellipseP(-34, 2, 22, 7), C.cream); fillP(g, ellipseP(-32, 2, 10, 4), cold ? '#E9C98B' : C.sunD); for (let i = 0; i < 7; i++) fillP(g, ellipseP(hash(i + 3) * 140 - 60, hash(i + 13) * 22 - 11, 5, 2.4), C.mintD); }
    if (cold) { for (const p of [[[-91, -4], [-40, -16], [-52, 3], [-80, 9]], [[8, -16], [60, -12], [44, 2], [14, -2]], [[20, 6], [74, 2], [60, 14], [26, 16]]]) fillP(g, polyP(p), ICE); }
    if (st === 'boil') for (let i = 0; i < 16; i++) { const p = (t * (1.1 + hash(i) * .9) + hash(i + 20)) % 1, r = 11 * Math.sin(p * Math.PI) * (.5 + hash(i + 8) * .7); fillP(g, ellipseP((hash(i * 2.1 + Math.floor(t * (1.1 + hash(i) * .9) + hash(i + 20))) - .5) * 160, (hash(i * 3.3) - .5) * 20, r, r * .7), i % 2 ? '#FFD9B8' : C.cream); }
    g.restore();
    if (cold) { // 얼음 위로 솟은 조각과 테에 매달린 고드름
      for (const [cx, cy, L, a] of [[-58, -84, 42, -1.9], [-36, -82, 56, -1.45], [38, -84, 48, -1.75], [64, -84, 34, -1.2], [8, -80, 30, -1.6]]) crystal(g, cx, cy, L, a, .24, ICE, ICED);
      for (let i = 0; i < 9; i++) { const u = -.86 + i * .215, ix = u * 100, iy = -88 + 20 * Math.sqrt(1 - u * u) - 2, L = 12 + hash(i + 4) * 24; fillP(g, polyP([[ix - 6, iy], [ix + 6, iy], [ix, iy + L]]), ICEL); fillP(g, polyP([[ix, iy], [ix + 6, iy], [ix, iy + L]]), ICED); }
    }
    if (o.chop) for (const [a, b] of [[-20, 0], [-6, 8]]) line(g, [[a - 92, -118 + b * .4], [a + 110, -100 + b]], C.coralD, 6);
  });
  if (st === 'boil' || o.steam) steam(g, x, y - 104 * k, s, t, o.steam ?? 1);
  return { rim: [x, y - 88 * k], top: y - 130 * k };
}
// 김: 알약이 올라가며 작아진다. k 0..1 양
export function steam(g, x, y, s, t, k = 1, col = C.cream) { if (k <= 0) return; for (let i = 0; i < 6; i++) { if (i / 6 >= k) break; const p = (t * .42 + i / 6) % 1, w = s * .075 * Math.sin(Math.PI * Math.min(1, p * 1.15 + .08)), h = s * .26 * (1 - p * .4); if (w < 1) continue; fillP(g, rrectP(x + (i % 3 - 1) * s * .24 + Math.sin(t * 1.8 + i * 2 + p * 4) * s * .05 - w / 2, y - p * s * .85 - h, w, h, w / 2), i % 2 ? col : C.creamD); } }
// 위에서 본 냄비·그릇·젓가락
export function potTop(g, x, y, r, o = {}) {
  const cold = o.state === 'frozen';
  for (const d of [-1, 1]) { shade(g, rrectP(d > 0 ? x + r * .92 : x - r * 1.36, y - r * .17, r * .44, r * .34, r * .1), POT, POTD, 6, 6); fillP(g, rrectP(d > 0 ? x + r * 1.08 : x - r * 1.28, y - r * .08, r * .2, r * .16, r * .06), '#A98E5A'); }
  shade(g, circleP(x, y, r), cold ? '#ECE6CC' : POT, cold ? '#BDB9C4' : POTD, r * .05, r * .05); const inn = circleP(x, y, r * .87); fillP(g, inn, cold ? ICED : '#E4734C'); g.save(); g.clip(inn); g.translate(x, y);
  noodles(g, r * .95, r * .95, cold, 1); noodles(g, r * .95, r * .95, cold, 7); fillP(g, circleP(-r * .38, r * .3, r * .2), C.cream); fillP(g, circleP(-r * .37, r * .31, r * .1), cold ? '#E9C98B' : C.sunD); for (let i = 0; i < 12; i++) fillP(g, circleP((hash(i + 3) - .5) * r * 1.4, (hash(i + 13) - .5) * r * 1.4, r * .03), C.mintD);
  if (cold) { for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + .2; crystal(g, Math.cos(a) * r * .9, Math.sin(a) * r * .9, r * (.42 + .26 * hash(i + 6)), a + Math.PI + (hash(i) - .5) * .7, .24, i % 2 ? ICE : ICEL, ICED); } fillP(g, polyP([[-r * .16, -r * .3], [r * .2, -r * .38], [r * .34, -r * .06], [r * .05, r * .08]]), ICE); fillP(g, polyP([[r * .2, -r * .38], [r * .34, -r * .06], [r * .05, r * .08]]), ICEL); }
  g.restore();
}
export function bowlTop(g, x, y, r, o = {}) { shade(g, circleP(x, y, r), o.col || C.cream, o.colD || C.creamD, r * .07, r * .07); fillP(g, circleP(x, y, r * .8), o.colD || C.creamD); g.save(); g.clip(circleP(x, y, r * .8)); fillP(g, circleP(x + r * .1, y + r * .1, r * .8), o.in || '#F8E8CF'); g.restore(); }
// 젓가락 한 벌: (x, y) 가운데, 길이 L, 각도
export function chop(g, x, y, L, ang, col = C.coralD, colD = '#A93B3C') { g.save(); g.translate(x, y); g.rotate(ang); for (const [d, a] of [[-1, -.02], [1, .025]]) { g.save(); g.translate(0, d * L * .022); g.rotate(a); fillP(g, polyP([[-L / 2, -L * .012], [L / 2, -L * .021], [L / 2, L * .021], [-L / 2, L * .012]]), col); fillP(g, polyP([[-L / 2, 0], [L / 2, 0], [L / 2, L * .021], [-L / 2, L * .012]]), colD); fillP(g, rrectP(L * .34, -L * .021, L * .03, L * .042, 1), C.cream); g.restore(); } g.restore(); }
// 휴대용 버너: 냄비는 돌려주는 y 위에. on 0..1 불꽃 세기
export function burner(g, x, y, s, o = {}) { const k = s / 220, on = o.on ?? 1, t = o.t || 0; unit(g, x, y, k, () => { shade(g, rrectP(-110, -40, 220, 40, 9), C.lilacD, '#7A61C9', 6, 8); fillP(g, rrectP(-66, -48, 132, 10, 4), C.ink); fillP(g, circleP(84, -20, 12), C.cream); fillP(g, rrectP(82, -31, 4, 12, 2), C.coral); for (const d of [-74, 66]) fillP(g, rrectP(d, -66, 8, 28, 3), C.ink); if (on > 0) for (let i = 0; i < 7; i++) { const fx = -48 + i * 16, h = (17 + 5 * Math.sin(t * 13 + i * 2)) * (.5 + on * .7), f = (w, hh, c) => fillP(g, blobP([[fx, -47 - hh], [fx + w, -47 - hh * .3], [fx, -46], [fx - w, -47 - hh * .3]]), c); f(7.5, h, C.blue); f(4, h * .55, C.day3); } }); return y - 64 * k; }
// 과자 봉지: puff 0 납작 ~ 1 터질 듯. 상표 없음
export function bag(g, x, y, s, o = {}) {
  const p = clamp(o.puff ?? 0), k = s / 130; unit(g, x, y, k, () => { const b = 4 + p * 30, T = -172, P = new Path2D(`M-60 ${T + 14} Q${-62 - b} ${T / 2} -60 -14 L60 -14 Q${62 + b} ${T / 2} 60 ${T + 14} Z`); const col = o.col || C.coral, cd = o.colD || C.coralD;
    for (const yy of [T, -16]) { const z = []; for (let i = 0; i <= 12; i++) z.push([-60 + i * 10, yy + (yy < -50 ? (i % 2 ? 0 : 5) : (i % 2 ? 16 : 11))]); z.push([60, yy + 8], [-60, yy + 8]); fillP(g, polyP(z), cd); fillP(g, rrectP(-60, yy + (yy < -50 ? 5 : 0), 120, 12, 1), cd); }
    shade(g, P, col, cd, 12 + p * 8, 4); fillP(g, ellipseP(0, T / 2 + 2, 36 + p * 10, 40 + p * 4), C.cream); g.save(); g.translate(0, T / 2 + 2); g.rotate(-.35); shade(g, ellipseP(0, 0, 25 + p * 5, 17 + p * 2), C.sand, C.sandD, 4, 4); for (const [a, b2] of [[-9, -4], [5, 3], [10, -6], [-4, 7]]) fillP(g, circleP(a, b2, 2), C.sandD); g.restore();
    if (p < .55) for (const [a, b2, c] of [[-52, -136, 20], [40, -46, 18], [-48, -40, 14]]) line(g, [[a, b2], [a + c * (1 - p), b2 + 12]], cd, 3); else fillP(g, rrectP(-52 - b * .2, T * .74, 9, 44, 4.5), o.hi || '#FF9A8F'); }); }
// 물컵: level 0..1, boil 0..1, t
export function cup(g, x, y, s, o = {}) {
  const k = s / 120, lv = o.level ?? .7, t = o.t || 0; unit(g, x, y, k, () => { const P = new Path2D('M-60 -150 L60 -150 L48 -8 Q47 0 38 0 L-38 0 Q-47 0 -48 -8 Z'); fillP(g, P, '#A9C6F5'); g.save(); g.clip(P); const yw = -10 - lv * 128; g.fillStyle = C.blue; g.fillRect(-70, yw, 140, 200); g.fillStyle = C.blueD; g.fillRect(30, yw, 60, 200); fillP(g, ellipseP(0, yw, 62, 8), C.day2);
    if (o.boil) for (let i = 0; i < 22; i++) { const q = (t * (.8 + hash(i)) + hash(i + 30)) % 1, r = (3 + hash(i + 7) * 7) * (.4 + q) * o.boil; fillP(g, circleP((hash(i * 1.7) - .5) * 90, lerp(-8, yw, q), r), i % 3 ? C.day3 : C.cream); } g.restore(); fillP(g, polyP([[-46, -138], [-36, -138], [-30, -20], [-38, -20]]), '#CFE0FB'); }); if (o.boil) steam(g, x, y - 152 * k, s, t, o.boil * .6); }

// ── 탈것
// 여객기(오른쪽을 본다). 단위 길이 400. win: 창마다 작은 얼굴
export function plane(g, x, y, s, o = {}) {
  unit(g, x, y, s / 400, () => {
    fillP(g, polyP([[20, -14], [58, -14], [4, -62], [-18, -62]]), '#A9B4E6');   // 먼 날개
    fillP(g, polyP([[-128, -20], [-176, -20], [-222, -96], [-188, -96]]), C.coralD); fillP(g, polyP([[-134, -20], [-176, -20], [-222, -96], [-196, -96]]), C.coral);
    const B = new Path2D('M-206 -14 Q-176 -32 -120 -33 L128 -33 Q176 -32 198 -8 Q206 2 192 12 Q170 27 120 27 L-96 27 Q-150 24 -206 -14 Z'); shade(g, B, C.cream, '#D9CDE0', 0, 13);
    g.save(); g.clip(B); g.fillStyle = C.mint; g.fillRect(-220, 4, 430, 5); fillP(g, polyP([[154, -26], [172, -24], [192, -8], [160, -8]]), C.ink); g.restore();
    for (let i = 0; i < 15; i++) { const wx = -118 + i * 18; fillP(g, rrectP(wx - 5, -20, 10, 14, 4.5), C.ink); if (o.win !== false && hash(i + 3) < .62) { g.save(); g.clip(rrectP(wx - 5, -20, 10, 14, 4.5)); fillP(g, circleP(wx, -10, 4.4), C.skin); fillP(g, ellipseP(wx, -14, 4.8, 3), i % 2 ? C.hair : '#7A5A8C'); g.restore(); } }
    fillP(g, polyP([[-150, -8], [-182, -8], [-226, 14], [-204, 14]]), '#8F9BD8');
    shade(g, rrectP(-6, 34, 58, 24, 11), C.coral, C.coralD, 4, 7); fillP(g, ellipseP(50, 46, 5, 11), C.ink);
    shade(g, polyP([[52, 8], [-18, 8], [-104, 84], [-74, 84]]), '#C3CBF0', '#8F9BD8', 5, 9);
  }, { rot: o.rot, flip: o.flip });
}
// 헬기(오른쪽을 본다). 단위 길이 260
export function heli(g, x, y, s, o = {}) {
  const t = o.t || 0; unit(g, x, y, s / 260, () => { fillP(g, polyP([[-20, -22], [-146, -20], [-146, -8], [-20, 14]]), C.lilacD); fillP(g, polyP([[-134, -14], [-156, -52], [-142, -52], [-120, -14]]), '#7A61C9'); fillP(g, ellipseP(-146, -18, 4 + 15 * Math.abs(Math.cos(t * 23)), 20), C.mist);
    const B = blobP([[-52, -14], [-24, -42], [24, -44], [64, -20], [74, 8], [46, 30], [-18, 32], [-48, 14]]); shade(g, B, C.lilac, C.lilacD, 6, 12); g.save(); g.clip(B); fillP(g, polyP([[24, -50], [90, -50], [90, 6], [30, 6]]), C.ink); fillP(g, circleP(46, -8, 9), C.skin); fillP(g, ellipseP(45, -15, 10, 6), C.cream); g.restore(); fillP(g, rrectP(-26, -26, 34, 28, 6), C.ink);
    for (const d of [-20, 32]) line(g, [[d, 28], [d - 4, 46]], C.ink, 5); line(g, [[-44, 47], [54, 47]], C.ink, 6); fillP(g, rrectP(-3, -60, 8, 20, 2), C.ink); const rw = 130 * (.45 + .55 * Math.abs(Math.cos(t * 17))); fillP(g, ellipseP(1, -61, rw, 5), C.mist); }, { rot: o.rot, flip: o.flip }); }
// 버스(오른쪽을 본다). 단위 길이 260. roll: 바퀴 각, lean: 앞으로 쏠림(라디안)
export function bus(g, x, y, s, o = {}) {
  unit(g, x, y, s / 260, () => { g.save(); g.translate(0, -18); g.rotate(o.lean || 0); g.translate(0, 18);
    shade(g, rrectP(-130, -98, 260, 82, 15), C.blue, C.blueD, 6, 12); fillP(g, rrectP(-130, -42, 260, 7, 0), C.cream);
    for (let i = 0; i < 6; i++) { const wx = -118 + i * 33, P = rrectP(wx, -86, 28, 34, 5); fillP(g, P, i === 5 ? C.day3 : C.day3); g.save(); g.clip(P); if (o.faces !== false && i !== 2) { const hx = wx + 14 + (o.sway || 0) * 4; fillP(g, rrectP(hx - 10, -62, 20, 20, 7), [C.coral, C.lilacD, C.mint, C.sand, C.lilac, C.coral][i]); fillP(g, circleP(hx, -67, 8.5), C.skin); fillP(g, ellipseP(hx - 1, -72, 9, 5.5), i % 2 ? C.hair : '#7A5A8C'); } g.restore(); }
    fillP(g, rrectP(82, -86, 22, 66, 4), '#86A8E8'); fillP(g, rrectP(92.3, -86, 1.6, 66, 0), C.blueD); fillP(g, polyP([[110, -86], [124, -86], [130, -78], [130, -48], [110, -48]]), C.day3); fillP(g, rrectP(122, -34, 8, 10, 3), C.sun); if (o.brake) fillP(g, rrectP(-130, -36, 7, 12, 2), C.red); g.restore();
    for (const wx of [-78, 62]) { fillP(g, circleP(wx, -16, 20), C.blueD); fillP(g, circleP(wx, -15, 16), C.ink); fillP(g, circleP(wx, -15, 8), C.creamD); const a = o.roll || 0; line(g, [[wx - Math.cos(a) * 7, -15 - Math.sin(a) * 7], [wx + Math.cos(a) * 7, -15 + Math.sin(a) * 7]], C.ink, 3); } }); }

// ── 지우네 거실(1·5·7막이 같은 구도로 쓴다). 화면 1920×1080 을 바탕 크기로, 카메라 zoom 1 에서 다 보인다
export const ROOM = { win: [380, 120, 1020, 480], table: [480, 1240, 790], pot: [860, 790], potS: 170, chairs: [[392, 1000], [1070, 1000], [1330, 1000]], photo: [158, 300] };
const PAL = { cold: { wall: '#6F79C2', low: '#5F69B2', floor: '#454D98', floorD: '#3A428A', cur: C.lilac, curD: C.lilacD, fr: C.creamD, tb: '#E0B48B', tbD: '#BC8E72', ch: '#A9A4D6', chD: '#8681B8' }, day: { wall: '#F8E4C6', low: '#EBCFA8', floor: '#D79E6C', floorD: '#C28756', cur: C.coral, curD: C.coralD, fr: '#FFF9EF', tb: C.sand, tbD: C.sandD, ch: C.mint, chD: C.mintD }, dusk: { wall: '#F2C9A2', low: '#E2AE88', floor: '#B9745C', floorD: '#A3614E', cur: C.coral, curD: C.coralD, fr: C.cream, tb: C.sand, tbD: C.sandD, ch: C.mint, chD: C.mintD }, night: { wall: '#363E86', low: '#2E3576', floor: '#272D66', floorD: '#20265A', cur: '#5E549E', curD: '#4C4388', fr: '#8A8DC8', tb: '#8B6F8A', tbD: '#6E5674', ch: '#5A5F9E', chD: '#484C87' } };
export function chair(g, x, y, o = {}) { const c = o.col || C.mint, d = o.colD || C.mintD, k = o.k ?? 1; unit(g, x, y, k, () => { if (o.front) { for (const a of [-44, 36]) fillP(g, rrectP(a, -210, 9, 210, 3), d); shade(g, rrectP(-54, -330, 108, 118, 16), c, d, 8, 8); fillP(g, rrectP(-34, -300, 68, 10, 5), d); } else { for (const a of [-46, 44]) fillP(g, rrectP(a, -130, 9, 130, 3), d); shade(g, rrectP(-52, -330, 18, 210, 8), c, d, 5, 0); shade(g, rrectP(-52, -142, 110, 22, 9), c, d, 0, 7); } }, { flip: o.flip }); }
// 가족사진(단순한 실루엣 셋)
export function photo(g, x, y, s, o = {}) { unit(g, x, y, s / 150, () => { fillP(g, rrectP(-75, -58, 150, 116, 6), o.fr || C.creamD); const P = rrectP(-63, -46, 126, 92, 3); fillP(g, P, C.day3); g.save(); g.clip(P); g.fillStyle = C.mint; g.fillRect(-70, 24, 140, 40); for (const [px, h, c, hr] of [[-34, 58, C.lilacD, C.hair], [34, 54, C.coral, '#7A5A8C'], [0, 36, C.mintD, C.hair]]) { fillP(g, rrectP(px - 14, 40 - h, 28, 60, 12), c); fillP(g, circleP(px, 34 - h, 12), C.skin); fillP(g, ellipseP(px - 1, 28 - h, 13, 8), hr); } if (o.frost) frost(g, -63, -46, 126, 92, o.frost, 3); g.restore(); }); }
export function room(g, o = {}) {
  const p = PAL[o.pal || 'cold'], [wx, wy, ww, wh] = ROOM.win, [t0, t1, ty] = ROOM.table, t = o.t || 0;
  g.fillStyle = p.wall; g.fillRect(-900, -900, 3800, 1700); g.fillStyle = p.low; g.fillRect(-900, 690, 3800, 130); fillP(g, rrectP(-900, 682, 3800, 12, 0), p.fr); g.fillStyle = p.floor; g.fillRect(-900, 816, 3800, 1200); for (let i = 0; i < 6; i++) { g.fillStyle = p.floorD; g.fillRect(-900, 850 + i * i * 16, 3800, 4); }
  // 창(큰 유리 세 칸)
  g.save(); g.beginPath(); g.rect(wx, wy, ww, wh); g.clip(); (o.inside || ((h) => { h.fillStyle = C.n3; h.fillRect(wx, wy, ww, wh); }))(g, ROOM.win); if (o.frost) for (let i = 0; i < 3; i++) frost(g, wx + (i * ww) / 3, wy, ww / 3, wh, o.frost, i * 5 + 2); g.restore();
  const F = p.fr; for (const [a, b, c, d] of [[wx - 20, wy - 20, ww + 40, 20], [wx - 20, wy, 20, wh], [wx + ww, wy, 20, wh], [wx + ww / 3 - 7, wy, 14, wh], [wx + (ww * 2) / 3 - 7, wy, 14, wh]]) { g.fillStyle = F; g.fillRect(a, b, c, d); } shade(g, rrectP(wx - 46, wy + wh, ww + 92, 24, 5), F, p.low, 0, 8);
  // 커튼
  for (const d of [-1, 1]) { const cx = d < 0 ? wx - 96 : wx + ww + 12; shade(g, rrectP(cx, wy - 40, 84, wh + 120, 10), p.cur, p.curD, 10, 0); for (const a of [24, 50]) fillP(g, rrectP(cx + a, wy - 34, 5, wh + 104, 2), p.curD); } fillP(g, rrectP(wx - 130, wy - 52, ww + 260, 14, 7), p.fr);
  photo(g, ROOM.photo[0], ROOM.photo[1], 170, { fr: p.fr, frost: o.photoFrost ?? (o.frost ? o.frost * .6 : 0) });
  // 벽시계(멈춤은 clockT 를 고정) · 화분
  const ck = [1640, 250]; shade(g, circleP(...ck, 62), p.fr, p.low, 6, 6); fillP(g, circleP(...ck, 50), C.cream); const ct = o.clockT ?? 7.4; for (const [a, L, w] of [[(ct / 12) * TAU, 26, 8], [(ct % 1) * TAU, 38, 5]]) line(g, [ck, [ck[0] + Math.sin(a) * L, ck[1] - Math.cos(a) * L]], C.ink, w);
  const px = 1640, py = 830, alive = o.pal && o.pal !== 'cold'; for (let i = 0; i < 7; i++) { const a = -1.15 + i * .38, L = 150 + hash(i) * 50, dr = alive ? 0 : 70, ex = px + Math.sin(a) * L, ey = py - 90 - Math.cos(a) * L + dr * Math.abs(a) + dr * .4; g.save(); g.strokeStyle = alive ? (i % 2 ? C.mint : C.mintD) : (i % 2 ? '#8E9BC9' : '#7A86BA'); g.lineWidth = 20; g.lineCap = 'round'; g.beginPath(); g.moveTo(px, py - 70); g.quadraticCurveTo(px + Math.sin(a) * L * .5, py - 100 - Math.cos(a) * L, ex, ey); g.stroke(); g.restore(); } shade(g, polyP([[px - 56, py - 96], [px + 56, py - 96], [px + 40, py], [px - 40, py]]), C.coral, C.coralD, 12, 0);
  // 의자 → (사람) → 식탁 → 냄비
  if (o.chairs !== false) { chair(g, ...ROOM.chairs[1], { col: p.ch, colD: p.chD, front: true, k: .86 }); chair(g, ...ROOM.chairs[0], { col: p.ch, colD: p.chD }); chair(g, ...ROOM.chairs[2], { col: p.ch, colD: p.chD, flip: true }); }
  o.people?.(g);
  for (const a of [t0 + 46, t1 - 66]) shade(g, rrectP(a, ty + 10, 20, 230, 4), p.tb, p.tbD, 7, 0); shade(g, rrectP(t0, ty, t1 - t0, 30, 8), p.tb, p.tbD, 0, 12);
  if (o.pot !== null) pot(g, ...ROOM.pot, ROOM.potS, { state: o.pot || 'frozen', t });
  o.onTable?.(g);
  if (o.frost) for (let i = 0; i < 4; i++) sparkle(g, [520, 700, 1010, 1190][i], ty - 6 - i % 2 * 10, 7 * Math.max(0, Math.sin(t * 1.6 + i * 1.9)), ICEL);
}
// 9km 창밖(낮인데 짙은 하늘, 발아래 구름 바다). win = [x, y, w, h], dx: 시차로 옮길 거리
export function out9(g, win, t = 0, dx = 0) { const [x, y, w, h] = win; g.fillStyle = C.n3; g.fillRect(x, y, w, h); [[.4, '#3C4897'], [.58, '#5466BC'], [.72, '#7F95DE']].forEach(([k, c]) => { g.fillStyle = c; g.fillRect(x, y + h * k, w, h); }); g.save(); g.translate(dx, 0); cloudSea(g, x - 300, x + w + 300, y + h * .74, { r: 46, t, seed: 3 }); g.restore(); }
