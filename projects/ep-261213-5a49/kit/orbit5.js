// 5막 부품(IF-0002 「흔들리는 위성과 GPS」): 부푸는 높은 하늘 공기층, 위성 궤도 무리(앞·뒤 나눠 그리기),
// 밭(이랑 띠·싹), 자동 트랙터(+ 씨 뿌리는 기계, GPS 안테나), 내비게이션 화면, 비행기.
// 모두 단색 면 + 그림자 한 단계(그라데이션·반투명 없음). 좌표는 지금 층의 세계 좌표(내비 화면은 돋보기 안 (0,0) 가운데).
import { C, TAU, clamp, lerp, circleP, ellipseP, rrectP, polyP, fillP, shade, line, ring } from './flat.js';

// ── 높은 하늘 공기층(지구 둘레 띠): 지구 (x, y, r), 해 쪽(sunAng)에서 높이 hKm(km, 실제 비율), 밤쪽은 절반 남짓.
// o = { wob 0..1(일렁임), t }
function bandPath(x, y, r, hKm, sunAng, f, wob, t) {
  const n = 260, k = hKm / 6371, p = new Path2D();
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * TAU, day = Math.max(0, Math.cos(a - sunAng));
    const w = (.5 + .5 * day) * (1 + wob * (.07 * Math.sin(a * 9 + t * 2.3) + .05 * Math.sin(a * 17 - t * 3.1)));
    const ro = r * (1 + k * w * f), px = x + Math.cos(a) * ro, py = y + Math.sin(a) * ro;
    i ? p.lineTo(px, py) : p.moveTo(px, py);
  }
  p.closePath(); p.moveTo(x + r * .999, y); p.arc(x, y, r * .999, 0, TAU, true);
  return p;
}
export function airBand(g, x, y, r, hKm, sunAng = -Math.PI / 2, o = {}) {
  if (hKm <= 0) return;
  const wob = o.wob ?? 0, t = o.t ?? 0;
  g.fillStyle = o.colD || '#2E3C98'; g.fill(bandPath(x, y, r, hKm, sunAng, 1, wob, t), 'evenodd');
  g.fillStyle = o.col || '#3B54BC'; g.fill(bandPath(x, y, r, hKm, sunAng, .5, wob, t), 'evenodd');
}
// 공기층 바깥 끝(점선): 비교용 높이 표시
export function airEdge(g, x, y, r, hKm, sunAng, col = C.mist, w = 3, dash = [6, 10]) {
  const n = 200, k = hKm / 6371, pts = [];
  for (let i = 0; i <= n; i++) { const a = (i / n) * TAU, day = Math.max(0, Math.cos(a - sunAng)), ro = r * (1 + k * (.5 + .5 * day)); pts.push([x + Math.cos(a) * ro, y + Math.sin(a) * ro]); }
  line(g, pts, col, w, dash);
}
// 공기층 높이(해 쪽 방향 a 에서): 위성이 공기 속에 있는지 볼 때
export const airTop = (r, hKm, sunAng, a) => r * (1 + (hKm / 6371) * (.5 + .5 * Math.max(0, Math.cos(a - sunAng))));

// ── 위성 궤도 무리. list = [{ a: 반지름(지구 반지름 배), ry: 납작함(1 = 원), rot, n: 위성 수, w: 각속도(rad/s), ph, s: 위성 크기 }]
// 위성 자리: θ 가 (0, π) 이면 앞(지구 위에 그린다), 아니면 뒤(지구에 가려진다). wob 0..1 = 궤도가 흔들린다
export function satPos(o, j, t, x, y, r, wob = 0, idx = 0) {
  const th = o.ph + (j / o.n) * TAU + t * o.w, rot = o.rot + wob * .06 * Math.sin(t * 1.9 + idx * 2.1 + j);
  const rr = r * o.a * (1 + wob * .025 * Math.sin(t * 3.1 + j * 1.7 + idx));
  const lx = Math.cos(th) * rr, ly = Math.sin(th) * rr * o.ry;
  const sx = x + lx * Math.cos(rot) - ly * Math.sin(rot), sy = y + lx * Math.sin(rot) + ly * Math.cos(rot);
  const front = o.ry >= .999 || Math.sin(th) >= 0;
  return [sx, sy, front, Math.atan2(sy - y, sx - x) + Math.PI / 2];
}
function satDraw(g, o, p, s) {
  const [sx, sy, , ang] = p;
  if (s >= 5) { const sat = (gg) => { gg.save(); gg.translate(sx, sy); gg.rotate(ang); for (const k of [-1, 1]) { fillP(gg, rrectP(k > 0 ? s * .55 : -s * 1.75, -s * .32, s * 1.2, s * .64, 2), C.blueD); fillP(gg, rrectP(k > 0 ? s * .6 : -s * 1.7, -s * .27, s * 1.1, s * .54, 2), C.blue); } shade(gg, rrectP(-s * .45, -s * .45, s * .9, s * .9, s * .2), C.cream, C.creamD, -1.5, -1.5); gg.restore(); }; sat(g); }
  else { fillP(g, rrectP(sx - s * 1.6, sy - s * .3, s * 3.2, s * .6, 1), C.blue); fillP(g, circleP(sx, sy, s * .55), C.cream); }
}
// pass = 'back' (지구보다 먼저) | 'front' (지구 다음). 돌려주는 값 = 이번 pass 에 그린 위성 자리 [[x, y], …] (궤도마다)
export function orbits(g, x, y, r, list, t, pass, o = {}) {
  const wob = o.wob ?? 0, col = o.col || C.mist, out = [];
  list.forEach((ob, idx) => {
    const rot = ob.rot + wob * .06 * Math.sin(t * 1.9 + idx * 2.1), rr = r * ob.a;
    g.save(); g.strokeStyle = ob.col || col; g.lineWidth = o.lw ?? 2; g.lineCap = 'round'; g.setLineDash(o.dash || [2, 9]);
    g.beginPath();
    if (pass === 'back' && ob.ry < .999) g.ellipse(x, y, rr, rr * ob.ry, rot, Math.PI, TAU);
    else if (pass === 'front') g.ellipse(x, y, rr, rr * ob.ry, rot, ob.ry < .999 ? 0 : 0, ob.ry < .999 ? Math.PI : TAU);
    g.stroke(); g.restore();
    const pts = [];
    for (let j = 0; j < ob.n; j++) {
      const p = satPos(ob, j, t, x, y, r, wob, idx);
      if ((pass === 'front') === p[2]) { if (!(o.skip && o.skip(idx, j))) satDraw(g, ob, p, ob.s ?? 8); }
      pts.push(p);
    }
    out.push(pts);
  });
  return out;
}
// 위치를 다시 재는 표시(위성 둘레 민트 과녁, k 0..1 = 한 번 조여 든다)
export function fixMark(g, x, y, s, k) {
  if (k <= 0 || k >= 1) return; const rr = s * (2.6 - 1.4 * Math.sin(Math.PI * k * .5));
  ring(g, x, y, rr, C.mint, 3);
  for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + .785; line(g, [[x + Math.cos(a) * rr * 1.25, y + Math.sin(a) * rr * 1.25], [x + Math.cos(a) * rr * .8, y + Math.sin(a) * rr * .8]], C.mint, 3); }
}

// ── 밭: 땅 띠(y0 아래), 이랑 줄(아래로 갈수록 굵고 넓다 = 가까움). 돌려주는 값 = 이랑 가운데 y 목록
export function field(g, x0, x1, y0, y1, o = {}) {
  fillP(g, rrectP(x0, y0, x1 - x0, y1 - y0 + 400, 0), C.sand);
  const ys = []; let y = y0 + 16, h = 10;
  while (y < y1) { fillP(g, rrectP(x0, y, x1 - x0, h, h / 2), C.sandD); ys.push(y + h / 2); y += h * 3.1; h *= 1.16; }
  return ys;
}
// 싹(민트 작은 잎 두 장): (x, y) 크기 s
export function sprout(g, x, y, s) { fillP(g, ellipseP(x - s * .45, y - s * .5, s * .55, s * .28, -.5), C.mintD); fillP(g, ellipseP(x + s * .45, y - s * .6, s * .55, s * .28, .5), C.mint); }

// ── 자동 트랙터(옆모습, 오른쪽으로 간다): 땅 (x, y) = 뒷바퀴와 앞바퀴 사이, m = 1 m 의 px. 뒤에 씨 뿌리는 기계.
// 돌려주는 값 = { gps: 안테나 꼭대기, seed: 씨가 떨어지는 자리 }
export function tractor(g, x, y, m, o = {}) {
  const col = o.col || C.mint, colD = o.colD || C.mintD, roll = o.roll ?? 0;
  // 씨 뿌리는 기계(뒤)
  line(g, [[x - 1.9 * m, y - .9 * m], [x - 2.7 * m, y - .9 * m]], C.rockD, .14 * m);
  shade(g, rrectP(x - 5.2 * m, y - 1.5 * m, 2.6 * m, .8 * m, .15 * m), C.rock, C.rockD, 0, -.12 * m);
  for (let i = 0; i < 4; i++) { const cx = x - 4.85 * m + i * .66 * m; fillP(g, circleP(cx, y - .32 * m, .3 * m), C.ink); fillP(g, circleP(cx, y - .32 * m, .12 * m), C.rockD); }
  for (let i = 0; i < 3; i++) fillP(g, rrectP(x - 4.9 * m + i * .85 * m, y - 2.05 * m, .55 * m, .6 * m, .08 * m), C.creamD);
  // 몸통(엔진 덮개) + 운전석
  shade(g, rrectP(x - 1.2 * m, y - 2.05 * m, 3.1 * m, 1.05 * m, .22 * m), col, colD, 0, -.16 * m);
  fillP(g, rrectP(x + 1.55 * m, y - 1.85 * m, .3 * m, .55 * m, .08 * m), C.creamD);   // 앞 그릴
  line(g, [[x + .7 * m, y - 2.05 * m], [x + .7 * m, y - 2.55 * m]], C.ink, .12 * m);   // 배기관
  shade(g, rrectP(x - 1.95 * m, y - 3.25 * m, 1.55 * m, 2.3 * m, .2 * m), col, colD, -.14 * m, 0);
  fillP(g, rrectP(x - 1.8 * m, y - 3.08 * m, 1.22 * m, 1.0 * m, .12 * m), C.day3);
  fillP(g, rrectP(x - 2.05 * m, y - 3.4 * m, 1.75 * m, .22 * m, .1 * m), colD);
  // GPS 안테나(지붕 위 크림 반구)
  const gx = x - 1.15 * m, gy = y - 3.4 * m, dome = new Path2D(); dome.moveTo(gx - .28 * m, gy); dome.arc(gx, gy, .28 * m, Math.PI, 0); dome.closePath(); shade(g, dome, C.cream, C.creamD, -.06 * m, 0);
  // 바퀴(뒤 큰 바퀴, 앞 작은 바퀴) + 돌아가는 바퀴살
  for (const [wx, wr] of [[x - 1.15 * m, .95 * m], [x + 1.35 * m, .58 * m]]) {
    const wy = y - wr; fillP(g, circleP(wx, wy, wr), C.ink); fillP(g, circleP(wx, wy, wr * .55), C.rockD); fillP(g, circleP(wx, wy, wr * .2), C.rock);
    for (let i = 0; i < 3; i++) { const a = roll / wr * m + i * TAU / 3; line(g, [[wx, wy], [wx + Math.cos(a) * wr * .52, wy + Math.sin(a) * wr * .52]], C.rock, wr * .1); }
  }
  return { gps: [gx, gy - .28 * m], seed: [x - 3.9 * m, y] };
}

// ── 내비게이션 화면(돋보기 안, (0,0) 가운데): 지도(블록·길), 갈 길(파랑), 내 차 화살표.
// jump 0..1 = 화살표가 옆 골목으로 튄다(위성 신호 오차)
export function navScreen(g, R, t, jump, o = {}) {
  const w = R * 1.12, h = R * 1.6;
  shade(g, rrectP(-w / 2 - 14, -h / 2 - 14, w + 28, h + 28, 34), C.ink, '#272A5E', -6, -6);
  g.save(); g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 22); g.clip();
  fillP(g, rrectP(-w / 2, -h / 2, w, h, 0), C.day3);
  // 블록
  for (let i = -3; i <= 3; i++) for (let j = -4; j <= 4; j++) fillP(g, rrectP(i * 70 - 28 + (j % 2) * 8, j * 74 - 28, 54, 54, 8), C.day2);
  // 길(크림): 큰 길 세로, 골목 가로
  fillP(g, rrectP(-22, -h, 44, h * 2, 0), C.cream);
  for (const yy of [-150, -76, -2, 72, 146]) fillP(g, rrectP(-w, yy - 9, w * 2, 18, 0), C.creamD);
  fillP(g, rrectP(70 - 9, -h, 18, h * 2, 0), C.creamD);
  // 갈 길(파랑)
  fillP(g, rrectP(-11, -h, 22, h, 11), C.blue);
  // 내 차 화살표: 큰 길 위 → 옆 골목(튀었다 돌아왔다 흔들림)
  const ax = lerp(0, 70, jump) + Math.sin(t * 17) * 6 * jump, ay = 70 + lerp(0, -60, jump) + Math.cos(t * 13) * 5 * jump;
  g.save(); g.translate(ax, ay); g.rotate(jump * .5 * Math.sin(t * 5));
  fillP(g, polyP([[0, -30], [24, 24], [0, 12], [-24, 24]]), C.sunD); fillP(g, polyP([[0, -30], [0, 12], [-24, 24]]), C.sun);
  g.restore();
  g.restore();
  // 위 상태 띠
  fillP(g, rrectP(-w * .18, -h / 2 + 8, w * .36, 10, 5), C.n3);
}

// ── 비행기(위에서 본 실루엣): (x, y), 크기 s, 머리 방향 rot
export function plane(g, x, y, s, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot);
  fillP(g, polyP([[s * .15, 0], [-s * .35, -s * .95], [-s * .55, -s * .95], [-s * .25, 0]]), C.creamD);
  fillP(g, polyP([[s * .15, 0], [-s * .35, s * .95], [-s * .55, s * .95], [-s * .25, 0]]), C.creamD);
  fillP(g, polyP([[-s * .75, 0], [-s * .95, -s * .38], [-s * 1.05, -s * .38], [-s * .95, 0], [-s * 1.05, s * .38], [-s * .95, s * .38]]), C.creamD);
  fillP(g, rrectP(-s * 1.05, -s * .16, s * 2.0, s * .32, s * .16), C.cream);
  g.restore();
}
