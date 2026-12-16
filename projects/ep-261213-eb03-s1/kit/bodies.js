// 천체와 우주 물건: 지구(실제 대륙, Natural Earth 공개 도메인), 한반도 지도, 달, 해, 행성, 은하, 궤도, 소행성, 블랙홀, 혜성, 인공위성, 구름띠.
// 모두 (g, x, y, r, o) 꼴이고 지금 변환(카메라 층) 안의 좌표로 그린다. 빛은 o.sun = [x, y] 방향(기본 왼쪽 위)에서 온다.
import { C, TAU, clamp, lerp, rng, circleP, ellipseP, blobP, polar, lumpP, polyP, fillP, shade, twoTone, halo, sparkle, ring, oval, line, rrectP } from './flat.js';
import { LAND } from './geo-world.js';
import { KOREA } from './geo-korea.js';
const D2R = Math.PI / 180;
const LAND_N = LAND.filter((R) => { let m = 0; for (let i = 1; i < R.length; i += 2) m = Math.max(m, R[i]); return m > -62; });   // 남극 대륙은 얼음 모자로 그린다

// 빛 방향 → 명암 경계를 만드는 옮김 거리(구 반지름 r, 위상 ph: 0 보름 ~ 1 반달 ~ 1.8 그믐)
function litShift(r, o) { const s = o.sun || [-.62, -.5], l = Math.hypot(s[0], s[1]) || 1, ph = o.phase ?? .34; return [-(s[0] / l) * r * ph, -(s[1] / l) * r * ph]; }

// ── 정사영 투영: (경도, 위도) → 원판 위 [x, y, 보임]
export function ortho(lon0, lat0) {
  const l0 = lon0 * D2R, p0 = lat0 * D2R, sp0 = Math.sin(p0), cp0 = Math.cos(p0);
  return (lon, lat) => { const l = lon * D2R, p = lat * D2R, cp = Math.cos(p), sp = Math.sin(p), dl = l - l0; const cc = sp0 * sp + cp0 * cp * Math.cos(dl); return [cp * Math.sin(dl), -(cp0 * sp - sp0 * cp * Math.cos(dl)), cc]; };
}
// 지구 위의 한 점이 화면 어디에 있는지(가려졌으면 vis<0): earthAt(x, y, r, o, lon, lat) → [sx, sy, vis]
export function earthAt(x, y, r, o, lon, lat) { const pr = ortho(o.lon ?? 127, o.lat ?? 20); const [px, py, c] = pr(lon, lat); return [x + px * r, y + py * r, c]; }

// 땅 고리를 보이는 반구에서 잘라 원판 위 경로로: 지평선을 넘는 곳은 가장자리 호(짧은 쪽)를 따라 잇는다
function landPaths(x, y, r, pr, rings) {
  const out = [];
  for (const R of rings) {
    const n = R.length / 2, V = []; for (let i = 0; i < n; i++) V.push(pr(R[2 * i], R[2 * i + 1]));
    let s0 = V.findIndex((v) => v[2] >= 0); if (s0 < 0) continue;
    const pts = []; let exitA = null;
    const lim = (a, b) => { const k = a[2] / (a[2] - b[2]); const px = a[0] + (b[0] - a[0]) * k, py = a[1] + (b[1] - a[1]) * k, l = Math.hypot(px, py) || 1; return Math.atan2(py / l, px / l); };
    for (let j = 0; j <= n; j++) {
      const a = V[(s0 + j - 1 + n) % n], b = V[(s0 + j) % n];
      if (j === 0) { pts.push([b[0], b[1]]); continue; }
      if (a[2] >= 0 && b[2] >= 0) pts.push([b[0], b[1]]);
      else if (a[2] >= 0 && b[2] < 0) { exitA = lim(a, b); pts.push([Math.cos(exitA), Math.sin(exitA)]); }
      else if (a[2] < 0 && b[2] >= 0) {
        const enA = lim(a, b); let d = enA - (exitA ?? enA); while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
        const st = Math.max(1, Math.ceil(Math.abs(d) / .08)); for (let k = 1; k <= st; k++) { const an = (exitA ?? enA) + (d * k) / st; pts.push([Math.cos(an), Math.sin(an)]); }
        pts.push([b[0], b[1]]); exitA = null;
      }
    }
    if (pts.length < 3) continue;
    const p = new Path2D(); pts.forEach(([px, py], i) => (i ? p.lineTo(x + px * r, y + py * r) : p.moveTo(x + px * r, y + py * r))); p.closePath(); out.push(p);
  }
  return out;
}
// 지구. o = { lon, lat(가운데 경위도), sun, phase, clouds: seed|false, ice: true, lights: 0..1(밤쪽 도시 불빛), mark: [{lon, lat, col, r}], ocean, land }
export function earth(g, x, y, r, o = {}) {
  const pr = ortho(o.lon ?? 127, o.lat ?? 20), P = circleP(x, y, r), [dx, dy] = litShift(r, o);
  const land = r > 3 ? landPaths(x, y, r, pr, LAND_N) : [];
  const caps = [];
  if (o.ice !== false && r > 6) for (const [s, la] of [[1, 74], [-1, -66]]) { const ringPts = []; for (let lon = -180; lon < 180; lon += 6) ringPts.push(lon, la + s * 2.2 * Math.sin(lon * D2R * 3)); caps.push(...landPaths(x, y, r, pr, [ringPts])); }
  twoTone(g, P, dx, dy, (sh) => {
    fillP(g, P, sh ? (o.oceanD || C.blueD) : (o.ocean || C.blue));
    for (const L of land) fillP(g, L, sh ? (o.landD || C.mintD) : (o.land || C.mint));
    for (const L of caps) fillP(g, L, sh ? C.creamD : C.cream);
    if (o.clouds !== false && r > 30) cloudsOn(g, x, y, r, pr, o.clouds ?? 3, sh, o.cloudT || 0);
  });
  if (o.lights && r > 40) cityLights(g, x, y, r, pr, dx, dy, o.lights);
  for (const m of o.mark || []) { const [px, py, c] = pr(m.lon, m.lat); if (c > 0) { const sx = x + px * r, sy = y + py * r; fillP(g, circleP(sx, sy, (m.r || 7) + 3), C.night); fillP(g, circleP(sx, sy, m.r || 7), m.col || C.sun); } }
  return { pr, at: (lon, lat) => { const [px, py, c] = pr(lon, lat); return [x + px * r, y + py * r, c]; } };
}
// 구름: 위도를 따라 흐르는 크림색 알약(지구 표면에 투영)
function cloudsOn(g, x, y, r, pr, seed, sh, ct) {
  const R = rng(seed * 97 + 13);
  for (let i = 0; i < 34; i++) {
    const lat = (R() * 2 - 1) * 62, lon0 = R() * 360 - 180 + ct * (8 + 6 * R()), len = 14 + R() * 26, th = 2.4 + R() * 2.6, p = new Path2D(); let vis = 0; const pts = [];
    for (let k = 0; k <= 10; k++) { const [px, py, c] = pr(lon0 + (k / 10) * len, lat); if (c > .08) vis++; pts.push([x + px * r, y + py * r, c]); }
    if (vis < 9) continue;
    const top = pts.map(([sx, sy, c], k) => { const [qx, qy] = pr(lon0 + (k / 10) * len, lat + th * Math.sin((k / 10) * Math.PI) ** .6); return [x + qx * r, y + qy * r]; });
    const bot = pts.map(([sx, sy], k) => { const [qx, qy] = pr(lon0 + (k / 10) * len, lat - th * .45 * Math.sin((k / 10) * Math.PI) ** .6); return [x + qx * r, y + qy * r]; }).reverse();
    [...top, ...bot].forEach(([sx, sy], k) => (k ? p.lineTo(sx, sy) : p.moveTo(sx, sy))); p.closePath(); fillP(g, p, sh ? C.creamD : C.cream);
  }
}
function cityLights(g, x, y, r, pr, dx, dy, k) {
  const R = rng(777);
  for (let i = 0; i < LAND.length; i++) { const L = LAND[i]; for (let j = 0; j < L.length; j += 2) { if (R() > .35) continue; const lo = L[j] + (R() - .5) * 3, la = L[j + 1] + (R() - .5) * 3; const [px, py, c] = pr(lo, la); if (c < .15) continue; const sx = x + px * r, sy = y + py * r; if (Math.hypot(sx - (x - dx), sy - (y - dy)) < r) continue; fillP(g, circleP(sx, sy, Math.max(1.2, r / 260) * (1 + R())), R() < .5 ? C.sun : C.cream); } }
}

// ── 한반도 지도(평면): box = [x, y, w, h] 에 경도 lo0~lo1, 위도 la0~la1 를 맞춘다. 돌려주는 at(lon, lat) 으로 도시를 찍는다.
export const CITY = { 서울: [126.98, 37.57], 인천: [126.63, 37.46], 부산: [129.07, 35.18], 대구: [128.6, 35.87], 광주: [126.85, 35.16], 대전: [127.38, 36.35], 제주: [126.53, 33.5], 강릉: [128.9, 37.75], 평양: [125.75, 39.03] };
export function koreaMap(g, box, o = {}) {
  const [bx, by, bw, bh] = box, lo0 = o.lon0 ?? 124, lo1 = o.lon1 ?? 131.2, la1 = o.lat1 ?? 43, kx = Math.cos(37 * D2R), sc = Math.min(bw / ((lo1 - lo0) * kx), bh / (la1 - (o.lat0 ?? 33)));
  const at = (lon, lat) => [bx + (lon - lo0) * kx * sc, by + (la1 - lat) * sc];
  g.save(); g.beginPath(); g.rect(bx, by, bw, bh); g.clip(); fillP(g, rrectP(bx, by, bw, bh, 0), o.sea || C.blue);
  for (const R of KOREA) { const pts = []; for (let i = 0; i < R.length; i += 2) pts.push(at(R[i], R[i + 1])); const p = polyP(pts); shade(g, p, o.land || C.mint, o.landD || C.mintD, 0, -Math.max(2, sc * .02)); }
  g.restore(); return { at, scale: sc };
}

// ── 달. o = { sun, phase, craters: true }
export function moon(g, x, y, r, o = {}) {
  const P = circleP(x, y, r), [dx, dy] = litShift(r, o), R = rng(o.seed ?? 5);
  const cr = [...Array(9)].map(() => [x + (R() * 1.5 - .75) * r, y + (R() * 1.5 - .75) * r, r * (.09 + R() * .17)]);
  twoTone(g, P, dx, dy, (sh) => {
    fillP(g, P, sh ? (o.colD || C.moonD) : (o.col || C.moon));
    if (o.craters !== false) for (const [cx, cy, cr_] of cr) { if (Math.hypot(cx - x, cy - y) + cr_ > r * .98) continue; const c = circleP(cx, cy, cr_); g.fillStyle = sh ? '#9C95CB' : (o.colD || C.moonD); g.fill(c); g.save(); g.clip(c); g.fillStyle = sh ? (o.colD || C.moonD) : (o.col || C.moon); g.fill(circleP(cx + cr_ * .22, cy + cr_ * .22, cr_)); g.restore(); }
  });
}
// ── 해: 두 겹 링 빛 + 원판 + 그림자 한 단계. o.glow: 링 크기 배수, o.col/colD
export function sun(g, x, y, r, o = {}) {
  if (o.glow !== 0) { const k = o.glow ?? 1; fillP(g, circleP(x, y, r * (1 + 1.05 * k)), o.g2 || '#2E336F'); fillP(g, circleP(x, y, r * (1 + .5 * k)), o.g1 || '#3D407D'); }
  shade(g, circleP(x, y, r), o.col || C.sun, o.colD || C.sunD, -r * .12, -r * .12);
}
// ── 행성: kind = 'mars' | 'jupiter' | 'saturn' | 'venus' | 'neptune' | 'mercury' | 'rock'
export function planet(g, x, y, r, kind = 'mars', o = {}) {
  const P = circleP(x, y, r), [dx, dy] = litShift(r, o);
  const pal = { mars: [C.coral, C.coralD], venus: [C.creamD, C.sand], neptune: [C.blue, C.blueD], mercury: [C.rock, C.rockD], rock: [C.rock, C.rockD], jupiter: [C.sand, C.sandD], saturn: ['#F3D49A', '#DDB36F'] }[kind] || [C.rock, C.rockD];
  if (kind === 'saturn') { g.save(); g.beginPath(); g.rect(x - r * 3, y - r * 3, r * 6, r * 3); g.clip(); oval(g, x, y, r * 2.1, r * .5, -.25, C.creamD, r * .22); g.restore(); }
  twoTone(g, P, dx, dy, (sh) => {
    fillP(g, P, sh ? pal[1] : pal[0]);
    if (kind === 'jupiter' || kind === 'saturn') for (let i = -3; i <= 3; i++) { if (i % 2) fillP(g, ellipseP(x, y + i * r * .26, r * 1.1, r * .07, 0), sh ? (kind === 'jupiter' ? '#B9773F' : '#C79B5C') : (kind === 'jupiter' ? C.sandD : '#E6BE7E')); }
    if (kind === 'jupiter') fillP(g, ellipseP(x + r * .3, y + r * .32, r * .2, r * .11, 0), sh ? C.coralD : C.coral);
    if (kind === 'mars') { const R = rng(3); for (let i = 0; i < 6; i++) fillP(g, lumpP(x + (R() - .5) * r * 1.3, y + (R() - .5) * r * 1.3, r * (.12 + R() * .15), i + 2), sh ? '#C23F3B' : C.coralD); fillP(g, ellipseP(x, y - r * .93, r * .35, r * .12, 0), sh ? C.creamD : C.cream); }
  });
  if (kind === 'saturn') { g.save(); g.beginPath(); g.rect(x - r * 3, y, r * 6, r * 3); g.clip(); oval(g, x, y, r * 2.1, r * .5, -.25, C.cream, r * .22); g.restore(); }
}
// ── 은하(나선 팔 두 개, 점 구름). o = { tilt(rad), sq(납작함), seed, arms }
export function galaxy(g, x, y, R, o = {}) {
  const rr = rng(o.seed ?? 7), b = .29, sq = o.sq ?? .5, tl = o.tilt ?? -.28, ct = Math.cos(tl), st = Math.sin(tl);
  const put = (px, py) => [x + px * ct - py * sq * st, y + px * st + py * sq * ct];
  halo(g, x, y, R * .3, R * .55, '#2A2F6E', C.n2);
  for (let i = 0; i < 1500; i++) {
    const arm = i % 2, tt = rr() * 6.4, r = R * .085 * Math.exp(b * tt), a = tt + arm * Math.PI + (rr() - .5) * .55, off = (rr() - .5) * R * .09 * (1 + tt * .2);
    if (r > R) continue; const [sx, sy] = put(Math.cos(a) * r + off, Math.sin(a) * r + off * .6), k = rr();
    fillP(g, circleP(sx, sy, (k < .8 ? 1.4 : 2.6) * (R / 500)), k < .45 ? C.mist : k < .8 ? C.cream : k < .93 ? C.lilac : C.sun);
  }
  fillP(g, ellipseP(x, y, R * .14, R * .14 * sq * 1.3, tl), C.creamD); fillP(g, ellipseP(x, y, R * .08, R * .08 * sq * 1.3, tl), C.cream);
}
// ── 궤도(점선 타원). from~to 로 일부만(0..1)
export function orbit(g, x, y, rx, ry = rx, rot = 0, col = C.mist, o = {}) { g.save(); g.strokeStyle = col; g.lineWidth = o.w ?? 2.5; g.lineCap = 'round'; g.setLineDash(o.dash || [2, 12]); g.beginPath(); g.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, (o.from ?? 0) * TAU, (o.to ?? 1) * TAU); g.stroke(); g.restore(); }
// ── 소행성/바위
export function asteroid(g, x, y, r, seed = 3, o = {}) { const P = lumpP(x, y, r, seed, .2, 13); shade(g, P, o.col || C.rock, o.colD || C.rockD, -r * .22, -r * .22); const R = rng(seed + 9); for (let i = 0; i < 4; i++) { const cx = x + (R() - .5) * r, cy = y + (R() - .5) * r; if (Math.hypot(cx - x, cy - y) < r * .55) fillP(g, circleP(cx, cy, r * (.08 + R() * .1)), o.colD || C.rockD); } }
// ── 블랙홀: 납작한 빛 고리(뒤쪽 반) → 검은 원 → 빛 고리(앞쪽 반). u: 고리 도는 위상
export function blackHole(g, x, y, r, u = 0, o = {}) {
  const tl = o.tilt ?? -.12, sq = .26;
  const disk = (front) => { g.save(); g.beginPath(); g.rect(x - r * 5, front ? y : y - r * 5, r * 10, r * 5); g.clip(); for (const [k, col, w] of [[2.4, C.coralD, .5], [2.0, C.sunD, .34], [1.65, C.sun, .2], [1.35, C.cream, .1]]) oval(g, x, y, r * k, r * k * sq, tl, col, r * w); g.restore(); };
  disk(false); fillP(g, circleP(x, y, r * 1.16), C.sun); fillP(g, circleP(x, y, r * 1.06), C.cream); fillP(g, circleP(x, y, r), '#0B0C24'); disk(true);
  for (let i = 0; i < 5; i++) { const a = u * 2 + i * 1.3, rx = r * (1.5 + .2 * i); sparkle(g, x + Math.cos(a) * rx, y + Math.sin(a) * rx * sq, r * .06, C.cream); }
}
// ── 혜성: 머리 + 반대쪽으로 뻗은 꼬리(빛 반대 방향)
export function comet(g, x, y, r, dir = [-1, .3]) { const l = Math.hypot(...dir), ux = dir[0] / l, uy = dir[1] / l, nx = -uy, ny = ux; for (const [k, col, w] of [[9, C.n3, 1.4], [6, C.mist, .9], [3.5, C.cream, .55]]) fillP(g, polyP([[x + nx * r * w, y + ny * r * w], [x + ux * r * k, y + uy * r * k], [x - nx * r * w, y - ny * r * w]]), col); shade(g, circleP(x, y, r), C.cream, C.creamD, -r * .2, -r * .2); }
// ── 인공위성(작은 몸통 + 판 둘)
export function satellite(g, x, y, s = 20, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); for (const k of [-1, 1]) { fillP(g, rrectP(k > 0 ? s * .55 : -s * 1.75, -s * .32, s * 1.2, s * .64, 2), C.blueD); fillP(g, rrectP(k > 0 ? s * .6 : -s * 1.7, -s * .27, s * 1.1, s * .54, 2), C.blue); } shade(g, rrectP(-s * .45, -s * .45, s * .9, s * .9, s * .2), C.cream, C.creamD, -2, -2); g.restore(); }
// ── 구름 띠(장면 넘김·하늘): k 0..1 로 아래에서 위로 덮는다. 맨 앞 띠가 화면 전체를 덮는 순간이 넘김 자리
export function cloudBank(g, k, o = {}) {
  const W = 1920, H = 1080, R = rng(o.seed ?? 21);
  for (let layer = 0; layer < 3; layer++) {
    const y = H * (1.25 - k * (2.2 + layer * .35)) + layer * 240, col = [C.creamD, C.cream, '#FFFFFF'][layer] === '#FFFFFF' ? C.cream : [C.creamD, C.cream, C.cream][layer];
    const p = new Path2D(); p.moveTo(-50, H + 2000);
    for (let x = -50; x <= W + 120; x += 150) { const h = 80 + R() * 120; p.lineTo(x, y + 40); p.arc(x + 75, y + 40, 75 + h * .3, Math.PI, 0); }
    p.lineTo(W + 200, H + 2000); p.closePath(); shade(g, p, col, C.creamD, 0, -10);
  }
}
// ── 다음 목적지 표시에 쓰는 작은 점 표지(너무 작아 안 보이는 것): 점 + 링
export function marker(g, x, y, r = 6, col = C.sun) { ring(g, x, y, r * 2.4, col, 2.5); fillP(g, circleP(x, y, r), col); }
// ── 태양 활동: 표면의 고리 불꽃(flare). u: 시각(초), k: 세기 0..1. ang: 해 가장자리 위 자리(라디안)
export function flare(g, x, y, r, u, k = 1, ang = -.6) {
  if (k <= 0) return; const cx = x + Math.cos(ang) * r, cy = y + Math.sin(ang) * r, h = r * (.35 + .25 * k) * (1 + .06 * Math.sin(u * 3));
  g.save(); g.translate(cx, cy); g.rotate(ang + Math.PI / 2); for (const [w, col] of [[r * .16, C.coralD], [r * .1, C.coral], [r * .05, C.sun]]) { g.strokeStyle = col; g.lineWidth = w * k; g.lineCap = 'round'; g.beginPath(); g.moveTo(-r * .22, 0); g.bezierCurveTo(-r * .3, -h * 1.3, r * .3, -h * 1.3, r * .22, 0); g.stroke(); } g.restore();
  for (const [kk, col] of [[1.9, C.n3], [1.3, '#4A4E8C']]) { fillP(g, circleP(cx, cy, r * .12 * kk * k), col); } fillP(g, circleP(cx, cy, r * .1 * k), C.cream);
}
// ── 코로나 질량 방출(CME): 해에서 나와 퍼지는 플라스마 구름(산호·해 노랑 덩어리 + 링). 중심(x, y), 크기 r, 방향 ang
export function cme(g, x, y, r, ang = 0, seed = 3) {
  const R = rng(seed); g.save(); g.translate(x, y); g.rotate(ang);
  for (const [k, col] of [[1.18, C.n3], [1.0, C.coralD], [.82, C.coral], [.55, C.sun]]) { const pts = []; for (let i = 0; i < 14; i++) { const a = -1.1 + (i / 13) * 2.2, rr = r * k * (1 + .12 * Math.sin(i * 2.3 + seed)); pts.push([Math.cos(a) * rr * .6, Math.sin(a) * rr]); } pts.push([-r * .5 * k, r * .35 * k], [-r * .5 * k, -r * .35 * k]); fillP(g, blobP(pts), col); }
  for (let i = 0; i < 9; i++) sparkle(g, (R() - .3) * r * .9, (R() - .5) * r * 1.4, 4 + R() * 6, C.cream);
  g.restore();
}
// ── 지구 자기장(자기권): 지구(x, y, r) 둘레 점선 고리들. sunDir = 해 쪽 방향(라디안), squeeze 0..1 해 쪽이 눌린다(폭풍)
export function magnetosphere(g, x, y, r, sunDir = Math.PI, squeeze = 0, o = {}) {
  g.save(); g.translate(x, y); g.rotate(sunDir); g.lineCap = 'round';
  for (let i = 1; i <= (o.n ?? 5); i++) {
    const L = r * (1.4 + i * .75), front = L * (1 - .35 * squeeze), back = L * (1.6 + .6 * squeeze);
    g.strokeStyle = i % 2 ? C.lilac : C.mist; g.lineWidth = o.w ?? 3; g.setLineDash([3, 11]); g.lineDashOffset = -(o.t || 0) * 30;
    for (const s of [1, -1]) { g.beginPath(); g.moveTo(r * .35, s * r * .1); g.bezierCurveTo(front * .9, s * L * .1, front, s * L * .75, 0, s * L * .7); g.bezierCurveTo(-back * .5, s * L * .68, -back, s * L * .5, -back * 1.1, s * L * .35); g.stroke(); }
  }
  g.restore();
}
// ── 오로라 커튼: 띠(x0~x1, 아랫단 y, 높이 h). t 로 천천히 일렁인다. col: 'green'|'red'|'mix'(강한 폭풍이면 낮은 위도에서 붉다). k: 세기 0..1
// 매끈한 커튼 겹 셋(뒤가 높고 옅다) + 위아래로 선 빛줄기. 아랫단도 물결친다.
export function aurora(g, x0, x1, y, h, t = 0, col = 'mix', k = 1) {
  if (k <= 0) return;
  const pal = col === 'red' ? ['#7A3B6E', C.coralD, C.coral] : col === 'green' ? ['#1F7F77', C.mintD, C.mint] : ['#6A3F8E', C.lilacD, C.mint];
  const ray = col === 'red' ? '#FFB3A6' : '#B9FFE9', step = 12, n = Math.ceil((x1 - x0) / step);
  const wave = (i, ph) => Math.sin(i * .045 + t * .35 + ph) * .55 + Math.sin(i * .13 - t * .22 + ph * 2) * .3 + Math.sin(i * .021 + t * .12) * .15;
  pal.forEach((c, j) => {
    const hk = [1, .78, .55][j], ph = j * 1.7, top = [], bot = [];
    for (let i = 0; i <= n; i++) { const x = x0 + i * step, w = wave(i, ph); top.push([x, y - h * k * hk * (.62 + .38 * w)]); bot.push([x, y - h * .08 * j + 14 * Math.sin(i * .09 + t * .3 + ph)]); }
    const p = new Path2D(); top.forEach(([x, yy], i) => (i ? p.lineTo(x, yy) : p.moveTo(x, yy))); bot.reverse().forEach(([x, yy]) => p.lineTo(x, yy)); p.closePath(); fillP(g, p, c);
  });
  for (let i = 0; i <= n; i += 2) { const x = x0 + i * step, w = wave(i, 0), on = Math.sin(i * 1.37 + Math.floor(t * 2) * .9) > .55; if (!on) continue; const yt = y - h * k * (.62 + .38 * w); fillP(g, rrectP(x, yt + 8, 3, (y - yt) * .55, 1.5), ray); }
}
export { C };
