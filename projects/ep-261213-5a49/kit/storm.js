// 태양폭풍 편(IF-0002) 부품: 지구 위 오로라 띠, 천문대 돔과 전천 카메라, 전천 카메라 화면, 해의 흑점 무리, 번쩍임, 플라스마 알갱이.
// 모두 단색 면 + 그림자 한 단계, 빛은 단단한 두 겹 링(그라데이션·반투명 없음). 좌표는 지금 변환(층) 안의 좌표.
import { C, TAU, clamp, rng, circleP, ellipseP, rrectP, polyP, blobP, fillP, shade, ring, line, mixCol } from './flat.js';
import { ortho } from './bodies.js';
const D2R = Math.PI / 180;

// 극(pole = [경도, 위도])에서 각거리 d(도), 방위 b(라디안)인 점의 [경도, 위도]
export function fromPole(pole, d, b) {
  const p1 = pole[1] * D2R, l1 = pole[0] * D2R, dd = d * D2R;
  const p2 = Math.asin(Math.sin(p1) * Math.cos(dd) + Math.cos(p1) * Math.sin(dd) * Math.cos(b));
  const l2 = l1 + Math.atan2(Math.sin(b) * Math.sin(dd) * Math.cos(p1), Math.cos(dd) - Math.sin(p1) * Math.sin(p2));
  return [l2 / D2R, p2 / D2R];
}
// 지구 원판(x, y, r, view = {lon, lat}) 위의 오로라 띠: 자기 극에서 각거리 d0~d1 사이. 보이는 반구 쪽만 그린다.
// o = { pole: [-72, 80], d0, d1, col: 'red'|'green', t(일렁임) }
export function auroraBand(g, x, y, r, view, o = {}) {
  const pr = ortho(view.lon ?? 127, view.lat ?? 20), pole = o.pole || [-72, 80], n = o.n ?? 140, t = o.t || 0, d0 = o.d0 ?? 15, d1 = o.d1 ?? 30;
  if (d1 - d0 <= .2) return;
  const layers = o.col === 'green' ? [[C.mintD, 0], [C.mint, .45]] : [[C.coralD, 0], [C.coral, .45]];
  for (const [col, ins] of layers) {
    const w0 = (d1 - d0) * ins * .5, P = [];
    for (let i = 0; i <= n; i++) {
      const b = (i / n) * TAU, wv = (Math.sin(b * 5 + t * .6) * .6 + Math.sin(b * 11 - t * .4) * .4) * (d1 - d0) * .08;
      P.push([pr(...fromPole(pole, d1 - w0 + wv, b)), pr(...fromPole(pole, d0 + w0 + wv * .4, b))]);
    }
    let run = [];
    const flush = () => {
      if (run.length > 1) { const p = new Path2D(); run.forEach(([A], k) => (k ? p.lineTo(x + A[0] * r, y + A[1] * r) : p.moveTo(x + A[0] * r, y + A[1] * r))); for (let k = run.length - 1; k >= 0; k--) { const B = run[k][1]; p.lineTo(x + B[0] * r, y + B[1] * r); } p.closePath(); fillP(g, p, col); }
      run = [];
    };
    for (const q of P) { if (q[0][2] > .03 && q[1][2] > .03) run.push(q); else flush(); }
    flush();
  }
}
// 띠 바깥 가장자리에서 화면 오른쪽 끝에 가장 가까운(보이는) 점: 이름표 자리
export function bandEdge(x, y, r, view, pole, d, side = 1) {
  const pr = ortho(view.lon ?? 127, view.lat ?? 20); let best = null;
  for (let i = 0; i < 180; i++) { const [px, py, c] = pr(...fromPole(pole, d, (i / 180) * TAU)); if (c < .25) continue; const s = px * side - py * .3; if (!best || s > best[2]) best = [x + px * r, y + py * r, s]; }
  return best ? [best[0], best[1]] : [x, y - r];
}

// 천문대: 받침 건물 + 둥근 돔(관측 틈) + 옆 기둥 위 전천 카메라(작은 유리 반구). (x, y) = 땅 가운데, s = 돔 반지름. 돌려주는 값 = 전천 카메라 자리
export function observatory(g, x, y, s, o = {}) {
  const open = clamp(o.open ?? 0);
  shade(g, rrectP(x - s * 1.15, y - s * .95, s * 2.3, s * .95 + 6, 6), C.rockD, '#6F6AA6', 0, -8);
  fillP(g, rrectP(x - s * .22, y - s * .55, s * .44, s * .55, 4), '#5B5797');
  const dome = new Path2D(); dome.moveTo(x - s, y - s * .95); dome.arc(x, y - s * .95, s, Math.PI, 0); dome.closePath();
  shade(g, dome, C.rock, C.rockD, -s * .12, 0);
  g.save(); g.clip(dome); fillP(g, rrectP(x - s * .13 + s * .05 * open, y - s * 2, s * .26, s * 1.1, 0), C.n3); g.restore();
  fillP(g, rrectP(x - s * 1.22, y - s * 1.0, s * 2.44, s * .1, 3), C.mist);
  const cx = x + s * 1.75, cy = y - s * .9;
  line(g, [[cx, y], [cx, cy]], C.rockD, s * .09);
  fillP(g, rrectP(cx - s * .2, cy - s * .04, s * .4, s * .14, 3), C.rockD);
  const glass = new Path2D(); glass.moveTo(cx - s * .17, cy); glass.arc(cx, cy, s * .17, Math.PI, 0); glass.closePath(); shade(g, glass, C.cream, C.creamD, -s * .03, 0);
  return [cx, cy - s * .1];
}
// 전천 카메라 화면(물고기 눈): 가운데 (0,0), 반지름 R. 위쪽이 북쪽. k = 붉은 띠 세기 0..1
export function allSky(g, R, t, k = 1, seed = 4) {
  fillP(g, circleP(0, 0, R * .97), C.night);
  const S = rng(seed); for (let i = 0; i < 70; i++) { const a = S() * TAU, d = Math.sqrt(S()) * R * .85; fillP(g, circleP(Math.cos(a) * d, Math.sin(a) * d, (S() < .85 ? 1.4 : 2.6) * R / 220), S() < .7 ? C.mist : C.cream); }
  if (k > 0) {
    for (const [col, k0, k1] of [[C.coralD, .58, .93], [C.coral, .7, .9]]) {
      const top = [], bot = [];
      for (let i = 0; i <= 40; i++) { const a = -Math.PI * .86 + (i / 40) * Math.PI * .72, w = Math.sin(i * .5 + t * .7) * .03 + Math.sin(i * .21 - t * .3) * .02, e = Math.sin((i / 40) * Math.PI); const ri = R * (1 - (1 - k0 + w) * k * e * .9); top.push([Math.cos(a) * ri, Math.sin(a) * ri]); bot.push([Math.cos(a) * R * k1, Math.sin(a) * R * k1]); }
      const p = new Path2D(); top.forEach(([px, py], i) => (i ? p.lineTo(px, py) : p.moveTo(px, py))); bot.reverse().forEach(([px, py]) => p.lineTo(px, py)); p.closePath(); fillP(g, p, col);
    }
  }
  // 지평선 둘레(산 그림자)
  const p = new Path2D(); p.arc(0, 0, R * 1.02, 0, TAU, false); const H = rng(seed + 3); for (let i = 0; i <= 60; i++) { const a = -(i / 60) * TAU, rr = R * (.9 - .04 * H() - (i % 7 === 0 ? .04 : 0)); i ? p.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : p.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); } p.closePath(); g.fillStyle = '#121539'; g.fill(p, 'evenodd');
  fillP(g, polyP([[0, -R * .99], [-R * .035, -R * .91], [R * .035, -R * .91]]), C.sun);   // 북쪽 표시
}
// 흑점 무리: (x, y, r) 해 위에서 ang 방향, 가장자리에서 안쪽 at(0..1) 자리에 n 개
export function sunSpots(g, x, y, r, ang, at = .8, n = 5, seed = 2) {
  const R = rng(seed), cx = x + Math.cos(ang) * r * at, cy = y + Math.sin(ang) * r * at, rs = Math.min(r, 420);
  for (let i = 0; i < n; i++) { const sx = cx + (R() - .5) * rs * .3, sy = cy + (R() - .5) * rs * .2, s = rs * (.014 + R() * .022); fillP(g, ellipseP(sx, sy, s * 1.6, s * 1.3, R()), C.sunD); fillP(g, circleP(sx, sy, s * .75), C.coralD); }
}
// 번쩍임: k 0..1 (켜졌다가 사그라진다). 크림 원 + 바깥 두 겹 링
export function flash(g, x, y, s, k) {
  if (k <= 0 || k >= 1) return; const a = Math.sin(Math.PI * Math.sqrt(k));
  fillP(g, circleP(x, y, s * 1.9 * a), C.creamD); fillP(g, circleP(x, y, s * 1.3 * a), C.cream);
  ring(g, x, y, s * (1.6 + 1.6 * k), C.cream, s * .12 * (1 - k));
}
// 해 (x, y, R) 가장자리의 ang 자리
export function limbPoint(x, y, R, ang) { return [x + Math.cos(ang) * R, y + Math.sin(ang) * R]; }
// 플레어(가장자리 고리 불꽃 + 가장자리에 걸친 하얀 빛 자리): 해 (x, y, R) 의 ang 자리, 크기 s, 세기 k 0..1
export function flareLoop(g, x, y, R, ang, s, u, k = 1) {
  if (k <= 0) return; const [lx, ly] = limbPoint(x, y, R, ang);
  g.save(); g.translate(lx, ly); g.rotate(ang + Math.PI / 2); g.lineCap = 'round';
  const arch = (x0, x1, h, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(x0, s * .05); g.bezierCurveTo(x0 - s * .1, -h, x1 + s * .1, -h, x1, s * .05); g.stroke(); };
  const b = 1 + .05 * Math.sin(u * 2.6);
  for (const [x0, x1, hk, wk] of [[-s * .55, s * .45, 1.25, 1], [-s * .3, s * .7, .85, .75], [-s * .75, s * .05, .7, .6]]) {
    const h = s * hk * (.45 + .55 * k) * b; arch(x0, x1, h, s * .2 * wk, C.coralD); arch(x0, x1, h, s * .12 * wk, C.coral); arch(x0, x1, h, s * .05 * wk, C.sun);
  }
  fillP(g, ellipseP(0, s * .03, s * (.28 + .14 * k), s * (.11 + .05 * k), 0), C.creamD); fillP(g, ellipseP(-s * .03, s * .01, s * (.18 + .1 * k), s * (.07 + .03 * k), 0), C.cream);
  g.restore();
}
// 플라스마 알갱이(돋보기 안): +(산호) −(파랑) 알갱이가 떨며 흐른다. 가운데 (0,0), 반지름 R
export function plasma(g, R, t, seed = 9) {
  const S = rng(seed);
  fillP(g, circleP(0, 0, R), '#3A2350');
  fillP(g, circleP(-R * .1, -R * .1, R * .78), '#4A2A5E');
  for (let i = 0; i < 34; i++) {
    const bx = (S() * 2 - 1) * R, by = (S() * 2 - 1) * R, sp = .6 + S(), ph = S() * TAU, pos = i % 2 === 0;
    const x = ((bx + t * 40 * sp + R * 3) % (R * 2)) - R, y = by + Math.sin(t * 3 * sp + ph) * R * .06;
    if (Math.hypot(x, y) > R * .92) continue;
    const s = R * .055;
    fillP(g, circleP(x, y, s * 1.25), pos ? C.coralD : C.blueD); fillP(g, circleP(x - s * .15, y - s * .15, s * 1.05), pos ? C.coral : C.blue);
    fillP(g, rrectP(x - s * .6, y - s * .14, s * 1.2, s * .28, s * .1), C.cream);
    if (pos) fillP(g, rrectP(x - s * .14, y - s * .6, s * .28, s * 1.2, s * .1), C.cream);
  }
}
// ── 2막 부품(빛·X선·전리층·단파 무선·1859 관측 종이)
// 빛 앞면: 해 (x, y) 에서 반지름 R 만큼 퍼진 빛의 앞. 해 노랑 두꺼운 호 + 크림 얇은 호(두 줄). 호 반쪽 길이는 half px 까지
export function lightFront(g, x, y, R, ang = 0, s = 1, half = 110) {
  if (R <= 3) return; const a = Math.min(.9, half * s / R);
  g.save(); g.lineCap = 'round';
  for (const [rr, w, col] of [[R, 11 * s, C.sunD], [R - 2 * s, 6 * s, C.sun], [R - 16 * s, 4.5 * s, C.cream]]) { if (rr <= 0) continue; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); g.arc(x, y, rr, ang - a, ang + a); g.stroke(); }
  g.restore();
}
// 전리층 띠: 지구(x, y, r) 둘레 고도 h0~h1(지구 반지름 배수, 실제 60~400 km). 해 쪽(sunAng 라디안)이 두껍고, wob 0..1 이면 해 쪽 바깥이 떨린다
export function ionosphere(g, x, y, r, sunAng = 0, o = {}) {
  const h0 = o.h0 ?? 60 / 6371, h1 = o.h1 ?? 400 / 6371, wob = o.wob || 0, t = o.t || 0, n = 220;
  const band = (k) => { const p = new Path2D(); for (let i = 0; i <= n; i++) { const a = (i / n) * TAU, day = Math.max(0, Math.cos(a - sunAng)); const w = .4 + .6 * day + wob * day * (Math.sin(a * 23 + t * 9) * .3 + Math.sin(a * 9 - t * 6) * .22); const ro = r * (1 + h0 + (h1 * w - h0) * k(day)); i ? p.lineTo(x + Math.cos(a) * ro, y + Math.sin(a) * ro) : p.moveTo(x + Math.cos(a) * ro, y + Math.sin(a) * ro); } p.closePath(); p.arc(x, y, r * (1 + h0), 0, TAU, true); return p; };
  g.fillStyle = o.colD || C.lilacD; g.fill(band(() => 1), 'evenodd');
  g.fillStyle = o.col || C.lilac; g.fill(band((d) => .55 * d), 'evenodd');
}
// X선 줄기: 오른쪽(+x)에서 왼쪽으로 날아와 지구(x, y) 둘레 반지름 rStop 에서 멈춘다(높은 하늘에서 흡수). 세계 좌표, n 줄, 길이 len
export function xrays(g, x, y, rStop, t, o = {}) {
  const S = rng(o.seed ?? 21), n = o.n ?? 26, span = o.span ?? rStop * .92, far = o.far ?? rStop * 3.2, len = o.len ?? 46, th = o.th ?? 6, sp = o.speed ?? 900;
  for (let i = 0; i < n; i++) {
    const dy = (S() * 2 - 1) * span, ph = S(), v = sp * (.8 + .4 * S()); if (o.k != null && S() > o.k) continue;
    const xs = x + Math.sqrt(Math.max(0, rStop * rStop - dy * dy)), L = far, px = xs + L - ((t * v + ph * L) % L);
    if (px - xs < 4) { fillP(g, circleP(xs + 2, y + dy, th * .9), C.cream); continue; }
    const l = Math.min(len, px - xs); fillP(g, rrectP(px, y + dy - th / 2, l, th, th / 2), C.sunD); fillP(g, rrectP(px, y + dy - th / 2, l * .7, th * .6, th / 3), C.sun);
  }
}
// 단파 무선 물결: (x, y) 에서 ang 쪽으로 퍼지는 점선 호 셋(민트). k 1 = 그대로 ~ 0 = 끊김(바깥 호부터 사라지고 점선이 성겨진다)
export function radioArcs(g, x, y, s, ang, t, k = 1, col = C.mint) {
  if (k <= 0) return; g.save(); g.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    if (k < (i + 1) / 3.2) continue; const r = s * (.4 + i * .32), d = 12 * Math.min(1, k * 1.2);
    g.strokeStyle = col; g.lineWidth = s * .07; g.setLineDash([d, 26 - d]); g.lineDashOffset = -t * 40; g.beginPath(); g.arc(x, y, r, ang - .6, ang + .6); g.stroke();
  }
  g.restore();
}
// 1859 관측 종이: 종이(가운데 x, y, 폭 w, 높이 h) 위에 망원경이 비춘 해 원(cx, cy, R) + 십자 연필선. 돌려주는 값 없음
export function paperSun(g, x, y, w, h, cx, cy, R) {
  shade(g, rrectP(x - w / 2, y - h / 2, w, h, 8), C.cream, C.creamD, -14, -14);
  shade(g, circleP(cx, cy, R), C.sand, C.sandD, -R * .06, -R * .06);
  line(g, [[cx - R * 1.12, cy], [cx + R * 1.12, cy]], C.creamD, 3); line(g, [[cx, cy - R * 1.12], [cx, cy + R * 1.12]], C.creamD, 3);
}
// 흑점 무리(같은 자리를 종이 위·실제 해 위에 그리려고): spots = [[x, y, s], …], ink = true 면 잉크(종이 그림), 아니면 해의 흑점 색. k 0..1 = 보이는 개수 비율
export function spotGroup(g, spots, ink = true, k = 1) {
  const n = Math.ceil(spots.length * clamp(k));
  for (let i = 0; i < n; i++) { const [x, y, s] = spots[i]; if (ink) fillP(g, ellipseP(x, y, s * 1.3, s, .4), C.ink); else { fillP(g, ellipseP(x, y, s * 1.8, s * 1.4, .4), C.sunD); fillP(g, circleP(x, y, s * .8), C.coralD); } }
}
// 하얀 빛 덩이(캐링턴의 흰 빛 플레어): (x, y) 크기 r, k 0..1.15(스프링)
export function whiteBlob(g, x, y, r, k) { if (k <= 0) return; fillP(g, ellipseP(x, y, r * 1.5 * k, r * k, -.3), C.creamD); fillP(g, ellipseP(x - r * .1, y - r * .08, r * 1.1 * k, r * .7 * k, -.3), C.cream); }
// 연필(관측 그림 그리는 손 대신): 끝 (x, y), 각 ang, 길이 L
export function pencil(g, x, y, L, ang) {
  g.save(); g.translate(x, y); g.rotate(ang); const w = L * .085;
  fillP(g, polyP([[0, 0], [L * .12, -w / 2], [L * .12, w / 2]]), C.creamD); fillP(g, polyP([[0, 0], [L * .12, -w / 2], [L * .12, 0]]), C.cream); fillP(g, polyP([[0, 0], [L * .045, -w * .19], [L * .045, w * .19]]), C.ink);
  shade(g, rrectP(L * .12, -w / 2, L * .8, w, 2), C.blue, C.blueD, 0, -w * .3); fillP(g, rrectP(L * .92, -w / 2, L * .08, w, w * .3), C.coral);
  g.restore();
}

// ── 3막 부품(속도 꼬리·새어 드는 알갱이·높이별 오로라 커튼·둥근 땅·높이 자)
// 속도 꼬리: 구름(가운데 x, y, 크기 r, 나아가는 방향 ang) 뒤로 뻗는 알약 줄(밤색 긴 줄 + 안개색 짧은 줄). len = 꼬리 길이, t 로 흐른다
export function speedTrail(g, x, y, r, ang, len, t, k = 1) {
  if (k <= 0) return; const S = rng(31); g.save(); g.translate(x, y); g.rotate(ang);
  for (let i = 0; i < 9; i++) {
    const yy = (S() * 2 - 1) * r * .85, L = len * (.45 + .55 * S()) * k, ph = (t * 2.2 + S()) % 1, x0 = -r * .35 - ph * r * .5, th = r * (.05 + .04 * S());
    fillP(g, rrectP(x0 - L, yy - th / 2, L, th, th / 2), C.n3); fillP(g, rrectP(x0 - L * .55, yy - th * .3, L * .55, th * .6, th * .3), C.mist);
  }
  g.restore();
}
// 새어 드는 알갱이: 지구(x, y, r) 자기장 고리를 따라 해 쪽 코와 밤쪽 꼬리에서 두 극(극 고깔)으로 흘러 든다. sunDir = 해 쪽 방향, k 0..1 = 보이는 양
export function leak(g, x, y, r, sunDir, t, k = 1, o = {}) {
  if (k <= 0) return; const S = rng(o.seed ?? 17), n = o.n ?? 46, F = o.front ?? r * 4, Bk = o.back ?? r * 7;
  g.save(); g.translate(x, y); g.rotate(sunDir);
  for (let i = 0; i < n; i++) {
    if (S() > k) { S(); S(); S(); continue; }
    const s = i % 2 ? 1 : -1, day = S() < .6, ph = (t * (.32 + .2 * S()) + S()) % 1, sp = (S() - .5) * r * .5;
    const P0 = day ? [F, s * (r * .4 + sp)] : [-Bk, s * (r * .9 + sp)], P1 = day ? [F * .55, s * F * .85] : [-Bk * .4, s * r * 2.4], P2 = [day ? r * .12 : -r * .12, s * r * .97];
    const q = ph, a = (1 - q) * (1 - q), b = 2 * (1 - q) * q, c = q * q, px = a * P0[0] + b * P1[0] + c * P2[0], py = a * P0[1] + b * P1[1] + c * P2[1], rr = r * .055 * (o.size ?? 1);
    fillP(g, circleP(px, py, rr * 1.35), C.coralD); fillP(g, circleP(px - rr * .2, py - rr * .2, rr), C.coral);
  }
  g.restore();
}
// 높이별 오로라 커튼(옆에서 본 단면): 땅 위 (bx, by) 를 가운데로 폭 w, 그 자리 위쪽 방향 ang(0 = 화면 위). pk = 1 km 의 px.
// 붉은 빛은 200 km 위(꼭대기 약 330~420 km), 초록은 100~200 km. o = { kr, kg(초록 강조 0..1), w }
export function curtain(g, bx, by, ang, pk, t, o = {}) {
  const w = o.w ?? 900, kr = o.kr ?? 1, kg = o.kg ?? 0, step = 10, n = Math.ceil(w / step);
  g.save(); g.translate(bx, by); g.rotate(ang);
  const wave = (i, ph) => Math.sin(i * .05 + t * .35 + ph) * .55 + Math.sin(i * .15 - t * .22 + ph * 2) * .3 + Math.sin(i * .02 + t * .12) * .15;
  const edge = (i) => Math.sin(Math.PI * clamp(i / n)) ** .35;   // 양 끝은 낮게
  const band = (lo, hi, ph, amp, col, sw = 0) => {
    const top = [], bot = [];
    for (let i = 0; i <= n; i++) { const x = -w / 2 + i * step, e = edge(i), sx = x + Math.sin(i * .04 + t * .2 + ph) * 18; top.push([sx, -pk * (lo + (hi - lo) * e * (1 + amp * wave(i, ph)))]); bot.push([sx, -pk * (lo + sw * Math.sin(i * .09 + t * .3 + ph))]); }
    const p = new Path2D(); top.forEach(([px, py], i) => (i ? p.lineTo(px, py) : p.moveTo(px, py))); bot.reverse().forEach(([px, py]) => p.lineTo(px, py)); p.closePath(); fillP(g, p, col);
  };
  if (kr > 0) { band(186, 200 + 190 * kr, 0, .22, '#7A3B6E', 6); band(192, 205 + 150 * kr, 1.7, .25, C.coralD, 6); band(206, 215 + 105 * kr, 3.1, .25, C.coral, 6); }
  band(100, 212, .8, .05, C.mintD, 5); band(108, 196, 2.2, .06, kg > 0 ? mixCol(C.mint, '#7FF0CB', kg) : C.mint, 5);
  for (let i = 0; i <= n; i += 2) {
    const x = -w / 2 + i * step + Math.sin(i * .04 + t * .2) * 18, on = Math.sin(i * 1.37 + Math.floor(t * 2) * .9) > .5 - .4 * kg; if (!on || edge(i) < .5) continue;
    fillP(g, rrectP(x, -pk * 182, 3, pk * 70, 1.5), '#B9FFE9');
    if (kr > 0 && i % 4 === 0) fillP(g, rrectP(x, -pk * (215 + 80 * kr), 3, pk * 70 * kr, 1.5), '#FFB3A6');
  }
  g.restore();
}
// 둥근 땅(옆에서 본 지구 단면): 가운데 (cx, cy), 반지름 R. 얇은 땅 테 + 짙은 안쪽(두 단계)
export function globeSide(g, cx, cy, R, rim = 16) { fillP(g, circleP(cx, cy, R), '#2A3274'); fillP(g, circleP(cx, cy, R - rim), '#20265E'); }
// 높이 자(세로): 땅 (x, y) 에서 위로 0~top km, 100 km 마다 눈금과 숫자. k 0..1 로 자란다. 돌려주는 값 = 글자 상자
export function altRuler(g, x, y, pk, k = 1, o = {}) {
  if (k <= 0) return null; const top = o.top ?? 400, L = pk * top * eo3(k), hi = o.hi;
  fillP(g, rrectP(x - 6, y - L, 12, L, 4), C.sun);
  g.save(); g.font = `700 24px "Jost"`; g.textAlign = 'right'; g.textBaseline = 'middle';
  for (let h = 0; h <= top; h += 100) { if (pk * h > L + 1) break; const yy = y - pk * h, on = hi === h; fillP(g, rrectP(x - 22, yy - 3, 28, 6, 2), on ? C.cream : C.sunD); g.fillStyle = on ? C.sun : C.cream; g.fillText(h ? String(h) : '0', x - 32, yy); }
  if (k > .95) { g.fillStyle = C.mist; g.font = `700 22px "Jost"`; g.fillText('km', x - 32, y - L - 34); }
  g.restore(); return [x - 90, y - L - 50, 96, L + 64];
}
const eo3 = (k) => 1 - Math.pow(1 - clamp(k), 3);

// 산(삼각 봉우리, 그림자 한 단계): 지도 위
export function peak(g, x, y, s, col = C.mintD, colD = '#1C9474') { fillP(g, polyP([[x - s, y], [x, y - s * .9], [x + s, y]]), colD); fillP(g, polyP([[x - s, y], [x, y - s * .9], [x - s * .05, y]]), col); }
