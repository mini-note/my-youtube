// 4막 부품(IF-0002 「불 꺼진 서울의 오로라」): 송전탑·전선·흐르는 전류, 땅속 전류, 흔들리는 자기장 선, 변압기·보호 장치, 철망,
// 아파트 동(창문 줄마다 불), 베란다(벽·난간), 담요, 지구 둘레 공기층, 위에서 내리는 X선·알갱이, 태양풍 알갱이.
// 모두 단색 면 + 그림자 한 단계(그라데이션·반투명 없음). 좌표는 지금 층의 세계 좌표.
import { C, clamp, lerp, rng, circleP, rrectP, polyP, blobP, fillP, shade, line, mixCol } from './flat.js';

// 송전탑: 발 (x, y), 높이 h. 돌려주는 값 = 전선이 걸리는 팔 끝 둘 [[x, y], [x, y]]
export function pylon(g, x, y, h, col = '#5B62A8', colD = '#454C92') {
  const w = h * .34, a1 = y - h * .72, a2 = y - h * .9;
  fillP(g, polyP([[x - w / 2, y], [x - w * .1, y - h], [x + w * .1, y - h], [x + w / 2, y], [x + w * .36, y], [x, y - h * .78], [x - w * .36, y]]), colD);
  fillP(g, polyP([[x - w / 2, y], [x - w * .1, y - h], [x, y - h], [x, y - h * .78], [x - w * .36, y]]), col);
  // 가로대 + 엇갈린 버팀
  for (let i = 1; i < 5; i++) { const yy = y - h * i * .17, hw = lerp(w / 2, w * .1, i * .17); line(g, [[x - hw, yy], [x + hw, yy]], colD, h * .018); }
  for (const [yy, ww] of [[a1, w * 1.25], [a2, w * .9]]) { fillP(g, rrectP(x - ww, yy - h * .025, ww * 2, h * .05, 2), col); fillP(g, rrectP(x - ww, yy, ww * 2, h * .025, 2), colD); }
  // 애자(작은 알약)
  const out = [];
  for (const [yy, ww] of [[a1, w * 1.25]]) for (const k of [-1, 1]) { const ex = x + k * ww * .92; fillP(g, rrectP(ex - h * .012, yy, h * .024, h * .07, 2), C.mist); out.push([ex, yy + h * .07]); }
  return out;
}
// 처진 전선(두 점 사이 늘어진 줄): sag = 처짐(px). 점들을 돌려준다
export function wire(g, A, B, sag, col = C.mist, w = 3) {
  const pts = []; for (let i = 0; i <= 24; i++) { const k = i / 24; pts.push([lerp(A[0], B[0], k), lerp(A[1], B[1], k) + sag * 4 * k * (1 - k)]); }
  line(g, pts, col, w); return pts;
}
// 줄(점 목록)을 따라 흐르는 전류: 산호 화살 꺾쇠가 t 로 흐른다. k 0..1 = 보이는 양, s = 크기
export function currentFlow(g, pts, t, k = 1, s = 14, o = {}) {
  if (k <= 0) return; const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = L[L.length - 1], gap = o.gap ?? s * 5, sp = o.speed ?? s * 9, n = Math.floor(tot / gap);
  for (let j = 0; j < n; j++) {
    if ((j * .618) % 1 > k) continue;
    const d = (j * gap + t * sp) % tot; let i = 1; while (i < L.length - 1 && L[i] < d) i++;
    const q = (d - L[i - 1]) / ((L[i] - L[i - 1]) || 1), x = lerp(pts[i - 1][0], pts[i][0], q), y = lerp(pts[i - 1][1], pts[i][1], q), a = Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]);
    g.save(); g.translate(x, y); g.rotate(a);
    fillP(g, polyP([[s * .9, 0], [-s * .5, -s * .75], [-s * .1, 0], [-s * .5, s * .75]]), o.colD || C.coralD);
    fillP(g, polyP([[s * .75, 0], [-s * .45, -s * .55], [-s * .1, 0]]), o.col || C.coral);
    g.restore();
  }
}
// 흔들리는 자기장 선(하늘에 걸친 큰 점선 호): 가운데 (x, y), 반지름들 rs, t 로 일렁인다, amp = 흔들림
export function fieldWaves(g, x, y, rs, t, amp = 1) {
  g.save(); g.lineCap = 'round';
  rs.forEach((r, i) => {
    g.strokeStyle = i % 2 ? C.lilac : C.mist; g.lineWidth = 4; g.setLineDash([4, 14]); g.lineDashOffset = -t * 40;
    g.beginPath();
    for (let j = 0; j <= 60; j++) { const a = Math.PI + (j / 60) * Math.PI, w = 1 + amp * .05 * Math.sin(a * 5 + t * 2.4 + i * 1.3); const px = x + Math.cos(a) * r * 1.5 * w, py = y + Math.sin(a) * r * .55 * w; j ? g.lineTo(px, py) : g.moveTo(px, py); }
    g.stroke();
  });
  g.restore();
}
// 땅 단면(흙 두 단계): 지면 y 에서 아래로 depth
export function soil(g, x0, x1, y, depth, col = '#2F2A5E', colD = '#262150') {
  fillP(g, rrectP(x0, y, x1 - x0, depth, 0), colD); fillP(g, rrectP(x0, y, x1 - x0, depth * .28, 0), col);
}
// 변압기: 발 가운데 (x, y), 몸통 폭 w, 높이 h. heat 0..1 = 달아오름(크림 → 모래 → 산호 두 단계). 돌려주는 값 = 위 부싱(전선 닿는 곳) 셋
export function transformer(g, x, y, w, h, heat = 0, o = {}) {
  const hk = clamp(heat), base = hk < .5 ? mixCol(C.rock, C.sand, hk * 2) : mixCol(C.sand, C.coral, (hk - .5) * 2), baseD = hk < .5 ? mixCol(C.rockD, C.sandD, hk * 2) : mixCol(C.sandD, C.coralD, (hk - .5) * 2);
  const x0 = x - w / 2, y0 = y - h;
  // 받침
  fillP(g, rrectP(x0 - w * .04, y - h * .06, w * 1.08, h * .06, 4), '#3A3F86');
  // 냉각 핀(양옆)
  const fin = (fx, fw) => { const n = Math.max(3, Math.round(fw / (w * .035))); for (let i = 0; i < n; i++) { const xx = fx + (i / n) * fw; fillP(g, rrectP(xx, y0 + h * .2, fw / n * .62, h * .66, 3), i % 2 ? baseD : base); } };
  fin(x0 - w * .2, w * .18); fin(x0 + w * 1.02, w * .18);
  // 몸통
  shade(g, rrectP(x0, y0 + h * .08, w, h * .86, 10), base, baseD, -w * .04, -h * .03);
  // 띠(가로 테 둘)
  for (const k of [.3, .66]) fillP(g, rrectP(x0, y0 + h * k, w, h * .035, 2), baseD);
  // 위 뚜껑
  fillP(g, rrectP(x0 - w * .02, y0 + h * .04, w * 1.04, h * .07, 6), baseD);
  // 부싱(애자 기둥) 셋
  const tops = [];
  for (const k of [.22, .5, .78]) {
    const bx = x0 + w * k, bh = h * .42;
    for (let i = 0; i < 6; i++) { const yy = y0 + h * .06 - (i + 1) * bh / 6; fillP(g, rrectP(bx - w * .028, yy, w * .056, bh / 6 * .7, 3), C.mist); fillP(g, rrectP(bx - w * .018, yy + bh / 6 * .7, w * .036, bh / 6 * .3, 1), C.rockD); }
    fillP(g, circleP(bx, y0 + h * .06 - bh - 4, w * .016), C.cream); tops.push([bx, y0 + h * .06 - bh - 4]);
  }
  // 이름판
  if (o.plate !== false) fillP(g, rrectP(x - w * .08, y0 + h * .44, w * .16, h * .12, 4), C.creamD);
  return tops;
}
// 열 아지랑이 대신: 몸통 위로 올라가는 짧은 물결 줄(산호). k 0..1
export function heatLines(g, x, y, w, t, k) {
  if (k <= 0) return;
  for (let i = 0; i < 5; i++) {
    const xx = x - w / 2 + (i + .5) * w / 5, ph = (t * .8 + i * .37) % 1, yy = y - ph * 140 * k, pts = [];
    for (let j = 0; j <= 8; j++) pts.push([xx + Math.sin(j * .9 + t * 4 + i) * 8, yy - j * 9]);
    line(g, pts, i % 2 ? C.coral : C.sunD, 5 * k * (1 - ph * .6));
  }
}
// 보호 장치(차단기 상자 + 손잡이): 발 (x, y), 크기 s. open 0..1 = 손잡이가 위(켜짐)에서 아래(끊김)로. 돌려주는 값 = 상자 가운데
export function breaker(g, x, y, s, open = 0) {
  fillP(g, rrectP(x - s * .07, y - s * 1.3, s * .14, s * 1.3, 3), '#3A3F86');
  const bx = x - s * .45, by = y - s * 2.05;
  shade(g, rrectP(bx, by, s * .9, s * .9, 10), C.rock, C.rockD, -6, -6);
  fillP(g, rrectP(bx + s * .12, by + s * .12, s * .66, s * .66, 8), '#4A4E8C');
  const k = clamp(open), a = lerp(-1.0, 1.0, k), cx = x, cy = by + s * .45;
  fillP(g, circleP(cx, cy, s * .1), C.ink);
  g.save(); g.translate(cx, cy); g.rotate(a); fillP(g, rrectP(-s * .045, -s * .34, s * .09, s * .34, 4), k > .5 ? C.coral : C.mint); fillP(g, circleP(0, -s * .34, s * .07), k > .5 ? C.coralD : C.mintD); g.restore();
  fillP(g, circleP(bx + s * .78, by + s * .2, s * .05), k > .5 ? C.coral : C.mint);
  return [cx, cy];
}
// 철망 울타리: x0~x1, 땅 y, 높이 h
export function fence(g, x0, x1, y, h, col = '#3A4290') {
  for (let x = x0; x <= x1; x += 120) fillP(g, rrectP(x - 4, y - h, 8, h, 2), col);
  line(g, [[x0, y - h], [x1, y - h]], col, 4); line(g, [[x0, y - h * .5], [x1, y - h * .5]], col, 2.5);
  g.save(); g.strokeStyle = '#2E357A'; g.lineWidth = 1.5; g.beginPath();
  for (let x = x0; x < x1; x += 22) { g.moveTo(x, y); g.lineTo(x + h * .5, y - h); g.moveTo(x + h * .5, y); g.lineTo(x, y - h); }
  g.stroke(); g.restore();
}

// 아파트 동(앞에서 본 판상형): 왼쪽 아래 (x, y), 폭 w, 층 floors, 층 높이 fh, 칸 cols. lit(row, col) → 불 켜짐(row 0 = 꼭대기 층)
// 돌려주는 값 = { win(row, col) → 창 가운데 }
export function aptBlock(g, x, y, w, floors, fh, cols, lit, o = {}) {
  const h = floors * fh, top = y - h, col = o.col || '#2A3274', colD = o.colD || '#232A66';
  fillP(g, rrectP(x, top, w, h + 2, 3), colD); fillP(g, rrectP(x, top, w * .86, h + 2, 3), col);
  fillP(g, rrectP(x - 4, top - fh * .3, w + 8, fh * .3, 3), colD);   // 옥상 난간
  if (o.sign) fillP(g, rrectP(x + w * .3, top - fh * .95, w * .4, fh * .55, 3), colD);
  const cw = w / cols, pad = cw * .16, ww = cw - pad * 2, wh = fh * .52;
  for (let r = 0; r < floors; r++) {
    const yy = top + r * fh + fh * .22;
    for (let c = 0; c < cols; c++) { const xx = x + c * cw + pad, on = lit(r, c); fillP(g, rrectP(xx, yy, ww, wh, 2), on ? C.sun : '#1D2358'); if (on) fillP(g, rrectP(xx, yy + wh * .62, ww, wh * .38, 2), C.sunD); }
    if (o.balcony !== false) fillP(g, rrectP(x, top + (r + 1) * fh - fh * .14, w, fh * .07, 1), colD);
  }
  return { win: (r, c) => [x + c * cw + cw / 2, top + r * fh + fh * .22 + wh / 2], top };
}
// 베란다(밖에서 본 한 층): 왼쪽 x0~x1, 바닥 y, 층 높이 fh. 벽·어두운 유리문·바닥판. 난간은 따로(railing) 사람 위에 그린다
export function balconyBack(g, x0, x1, y, fh, o = {}) {
  const wall = o.wall || '#2A3274', wallD = o.wallD || '#232A66';
  fillP(g, rrectP(x0, y - fh, x1 - x0, fh, 0), wall);
  // 유리문(불 꺼짐: 짙은 남색, 틀은 한 단계 밝게)
  const dx0 = x0 + (x1 - x0) * .12, dw = (x1 - x0) * .76, dh = fh * .78;
  fillP(g, rrectP(dx0 - 10, y - dh - 10, dw + 20, dh + 10, 4), wallD);
  fillP(g, rrectP(dx0, y - dh, dw, dh, 2), o.glass || '#171C4A');
  for (let i = 1; i < 4; i++) fillP(g, rrectP(dx0 + dw * i / 4 - 5, y - dh, 10, dh, 0), wallD);
  if (o.lit) fillP(g, rrectP(dx0 + dw * .05, y - dh * .4, dw * .18, dh * .4, 2), C.sunD);
  // 위층 바닥판(천장)
  fillP(g, rrectP(x0 - 20, y - fh - fh * .09, x1 - x0 + 40, fh * .09, 2), '#3A4290');
}
export function railing(g, x0, x1, y, h, o = {}) {
  const col = o.col || '#3A4290', colD = o.colD || '#2E357A', top = y - h;
  fillP(g, rrectP(x0 - 20, y - 4, x1 - x0 + 40, h * .14, 2), colD);   // 바닥판 끝
  for (let x = x0 + 18; x < x1 - 8; x += 34) fillP(g, rrectP(x, top, 9, h, 2), colD);
  fillP(g, rrectP(x0 - 20, top - 14, x1 - x0 + 40, 22, 6), C.mist); fillP(g, rrectP(x0 - 20, top + 2, x1 - x0 + 40, 6, 3), C.rockD);
  fillP(g, rrectP(x0 - 20, top + h * .55, x1 - x0 + 40, 8, 3), col);
}
// 담요(어깨에 두른): 가운데 x, 어깨 높이 y, 폭 w, 높이 h, 색(두 단계) + 줄무늬
export function blanket(g, x, y, w, h, col = C.lilac, colD = C.lilacD) {
  // 어깨에서 흘러내리는 꼴: 위는 둥글고 좁게, 아래로 넓게 퍼진다
  const P = blobP([[x - w * .3, y], [x + w * .3, y], [x + w * .52, y + h * .5], [x + w * .6, y + h], [x, y + h * 1.04], [x - w * .6, y + h], [x - w * .52, y + h * .5]]);
  shade(g, P, col, colD, -w * .07, -h * .03);
  g.save(); g.clip(P); fillP(g, rrectP(x - w, y + h * .62, w * 2, h * .07, 0), C.cream); g.restore();
}

// 지구 둘레 공기층(옆에서 본 둥근 땅 위): 땅 중심 (cx, cy), 땅 반지름 R, 공기층 두께 th(px). 두 단계(아래 진함)
export function airLayer(g, cx, cy, R, th) {
  fillP(g, circleP(cx, cy, R + th), '#3550B4'); fillP(g, circleP(cx, cy, R + th * .45), '#4568D2');
}
// 위에서 내리는 X선(해 노랑 짧은 줄)과 알갱이(산호 점): x0~x1, 하늘 꼭대기 y0 에서 내려와 stopY(x) 에서 멈추고 크림 점으로 터진다
export function rainStop(g, x0, x1, y0, stopY, t, o = {}) {
  const S = rng(o.seed ?? 8), n = o.n ?? 30, sp = o.speed ?? 520, len = o.len ?? 70, k = o.k ?? 1;
  for (let i = 0; i < n; i++) {
    const x = lerp(x0, x1, S()), ph = S(), ray = S() < .55, v = sp * (.8 + .4 * S()), on = S() < k; if (!on) continue;
    const ys = stopY(x), span = ys - y0 + len, d = (t * v + ph * span * 3) % (span * 1.6);
    if (d > span) { const q = (d - span) / (span * .6); if (q < .25) { fillP(g, circleP(x, ys, 9 * (1 - q * 3)), C.cream); } continue; }
    const yb = y0 + d - len;
    if (ray) { const yy = Math.min(yb, ys - len); const l = Math.min(len, ys - yy); fillP(g, rrectP(x - 4, yy, 8, l, 4), C.sunD); fillP(g, rrectP(x - 2, yy, 4, l * .7, 2), C.sun); }
    else { const yy = Math.min(yb + len, ys - 7); fillP(g, circleP(x, yy, 8), C.coralD); fillP(g, circleP(x - 1.5, yy - 1.5, 5.5), C.coral); }
  }
}
// 태양풍 알갱이: 왼쪽에서 오른쪽으로 와서 자기장 앞면(가운데 (fx, cy), 반지름 fr)에 닿으면 위·아래로 비켜 간다
export function solarWind(g, xL, cy, fx, fr, t, o = {}) {
  const S = rng(o.seed ?? 12), n = o.n ?? 34, H = o.h ?? 900, r = o.r ?? 7;
  for (let i = 0; i < n; i++) {
    const y0 = cy + (S() * 2 - 1) * H / 2, sp = 300 + 160 * S(), ph = S(), span = (fx - xL) + 900, d = (t * sp + ph * span) % span;
    let x = xL + d, y = y0; const dy = y0 - cy, side = dy >= 0 ? 1 : -1;
    const fxAt = fx - fr + fr * (1 - Math.sqrt(Math.max(0, 1 - Math.min(1, (dy / fr) ** 2))));   // 앞면 곡선
    if (x > fxAt) { const ex = x - fxAt; x = fxAt + ex * .55; y = y0 + side * ex * .9; }
    fillP(g, circleP(x, y, r * 1.3), C.coralD); fillP(g, circleP(x - 1, y - 1, r), C.coral);
  }
}
