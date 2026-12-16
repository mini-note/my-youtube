// 6막 부품(IF-0002 「몇 달의 복구」): 그을린 자리, 안전모, 큰 짐 트럭(저상 트레일러), 집(크기 비교), 잎이 돋는 나무,
// 방패 링(두 겹), 점선 유령 구름(그랬다면), 해의 자전 화살.
// 모두 단색 면 + 그림자 한 단계(그라데이션·반투명 없음). 좌표는 지금 층의 세계 좌표.
import { C, TAU, rng, circleP, rrectP, polyP, lumpP, fillP, shade, line, ring } from './flat.js';

// 그을린 자리(두 단계 얼룩 + 위로 번진 그을음 줄기): 가운데 (x, y), 폭 w, 높이 h
export function scorch(g, x, y, w, h, seed = 3) {
  const R = rng(seed);
  g.save(); g.translate(x, y); g.scale(w / h, 1);
  fillP(g, lumpP(0, 0, h / 2, seed, .22, 13), '#5A5478');
  fillP(g, lumpP(-h * .06, h * .05, h * .33, seed + 1, .28, 11), '#3E3A5C');
  for (let i = 0; i < 6; i++) { const a = R() * TAU, d = h * .36 * R(); fillP(g, circleP(Math.cos(a) * d, Math.sin(a) * d, h * (.03 + .04 * R())), '#2E2B48'); }
  g.restore();
}

// 안전모: person() 이 돌려준 head(머리 가운데), 키 h
export function helmet(g, head, h, col = C.cream, colD = C.creamD) {
  const s = h / 180, r = 21 * s * 1.12, [x, y0] = head, y = y0 - r * .3;
  const p = new Path2D(); p.moveTo(x - r, y); p.arc(x, y, r, Math.PI, 0); p.closePath();
  shade(g, p, col, colD, -r * .15, 0);
  fillP(g, rrectP(x - r * 1.25, y - r * .08, r * 2.5, r * .22, r * .1), colD);
}

// 큰 짐 트럭: x = 트레일러 뒤끝, y = 길, m = 1 m 의 px. 돌려주는 값 = 짐판 가운데(짐을 얹을 자리)
export function truck(g, x, y, m) {
  const wheel = (wx) => { fillP(g, circleP(wx, y - .5 * m, .5 * m), C.ink); fillP(g, circleP(wx, y - .5 * m, .22 * m), C.rockD); };
  const tl = 16 * m, deckY = y - 1.05 * m;
  fillP(g, rrectP(x, deckY - .45 * m, tl, .55 * m, 3), '#3A3F86');
  fillP(g, rrectP(x, deckY - .45 * m, tl, .18 * m, 3), '#4A4E8C');
  for (let i = 0; i < 6; i++) wheel(x + .9 * m + i * 1.1 * m);
  for (let i = 0; i < 3; i++) wheel(x + tl - 3.4 * m + i * 1.1 * m);
  // 목(트레일러 → 트랙터)
  fillP(g, rrectP(x + tl - .4 * m, deckY - 1.0 * m, 1.6 * m, .55 * m, 3), '#3A3F86');
  const cx = x + tl + .9 * m;
  fillP(g, rrectP(cx - .6 * m, y - 1.45 * m, 4.2 * m, .6 * m, .12 * m), '#3A3F86');
  shade(g, rrectP(cx + .9 * m, y - 3.7 * m, 2.6 * m, 2.5 * m, .3 * m), C.blue, C.blueD, -.25 * m, 0);
  fillP(g, rrectP(cx + 2.0 * m, y - 3.4 * m, 1.2 * m, 1.0 * m, .15 * m), C.day3);
  fillP(g, rrectP(cx + 3.25 * m, y - 1.6 * m, .35 * m, .5 * m, .08 * m), C.cream);
  wheel(cx + .4 * m); wheel(cx + 1.5 * m); wheel(cx + 3.0 * m);
  // 앞뒤 경고 깃발(크림·산호 두 단계)
  for (const fx of [x + .1 * m, cx + 3.3 * m]) { line(g, [[fx, deckY - .4 * m], [fx, deckY - 1.7 * m]], C.rockD, .08 * m); fillP(g, polyP([[fx, deckY - 1.7 * m], [fx + .7 * m, deckY - 1.45 * m], [fx, deckY - 1.2 * m]]), C.coral); }
  return [x + tl * .45, deckY - .45 * m];
}

// 집(2층, 크기 비교용): x = 왼쪽, y = 땅, 폭 w, 벽 높이 h(지붕은 위로 h*.45). 돌려주는 값 = 지붕 꼭대기
export function house(g, x, y, w, h, o = {}) {
  const wall = o.wall || C.creamD, wallD = o.wallD || C.sand, roof = o.roof || C.lilacD, roofD = o.roofD || '#7A62C9';
  shade(g, rrectP(x, y - h, w, h, 4), wall, wallD, -w * .06, 0);
  fillP(g, polyP([[x - w * .08, y - h], [x + w / 2, y - h * 1.45], [x + w * 1.08, y - h]]), roofD);
  fillP(g, polyP([[x - w * .08, y - h], [x + w / 2, y - h * 1.45], [x + w / 2, y - h]]), roof);
  for (const [fx, fy] of [[.14, .16], [.58, .16], [.14, .58]]) { fillP(g, rrectP(x + w * fx, y - h + h * fy, w * .26, h * .2, 4), C.day3); fillP(g, rrectP(x + w * fx, y - h + h * fy + h * .15, w * .26, h * .05, 2), C.day2); }
  fillP(g, rrectP(x + w * .62, y - h * .4, w * .2, h * .4, 4), C.lilacD);
  return [x + w / 2, y - h * 1.45];
}

// 잎이 돋는 나무: 발 (x, y), 키 h, k 0..1 = 잎 덩이 크기(몇 달이 지나며 자란다)
export function budTree(g, x, y, h, k, seed = 1) {
  const bark = '#7A5A8C';
  fillP(g, rrectP(x - h * .045, y - h * .58, h * .09, h * .58, 3), bark);
  line(g, [[x, y - h * .45], [x - h * .2, y - h * .72]], bark, h * .035);
  line(g, [[x, y - h * .52], [x + h * .17, y - h * .78]], bark, h * .035);
  if (k > .02) { const r = h * .34 * k; shade(g, lumpP(x, y - h * .7, r, seed, .12, 11), C.mint, C.mintD, -r * .16, -r * .16); }
}

// 방패 링(지도 위 변전소 둘레): 두 겹 링이 k(스프링, 0..1.15) 로 열린다
export function shieldRing(g, x, y, r, k) {
  if (k <= 0) return; const rr = r * k;
  ring(g, x, y, rr, C.lilacD, r * .3); ring(g, x, y, rr, C.cream, r * .12);
}

// 점선 유령 구름(그랬다면의 구름): B.cme 와 같은 꼴의 테두리만. 중심 (x, y), 크기 r, 방향 ang, w = 선 굵기
export function ghostCloud(g, x, y, r, ang, t, col = C.cream, w = 3) {
  g.save(); g.translate(x, y); g.rotate(ang); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round';
  g.setLineDash([w * 2.2, w * 2.6]); g.lineDashOffset = -t * w * 6;
  g.beginPath();
  for (let i = 0; i < 14; i++) { const a = -1.1 + (i / 13) * 2.2, rr = r * (1 + .12 * Math.sin(i * 2.3 + 7)), px = Math.cos(a) * rr * .6, py = Math.sin(a) * rr; i ? g.lineTo(px, py) : g.moveTo(px, py); }
  g.lineTo(-r * .5, r * .35); g.lineTo(-r * .5, -r * .35); g.closePath(); g.stroke(); g.restore();
}

// 자전 화살: (x, y) 둘레 반지름 r 의 점선 호(a0 → a1) + 끝 화살촉. w = 굵기
export function spinArrow(g, x, y, r, a0, a1, col = C.mist, w = 3) {
  const ccw = a1 < a0;
  g.save(); g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.setLineDash([w * 1.6, w * 2.4]);
  g.beginPath(); g.arc(x, y, r, a0, a1, ccw); g.stroke(); g.restore();
  const d = ccw ? -1 : 1, tx = -Math.sin(a1) * d, ty = Math.cos(a1) * d, nx = Math.cos(a1), ny = Math.sin(a1), px = x + nx * r, py = y + ny * r, s = w * 3;
  fillP(g, polyP([[px + tx * s * 1.2, py + ty * s * 1.2], [px - tx * s * .5 + nx * s, py - ty * s * .5 + ny * s], [px - tx * s * .5 - nx * s, py - ty * s * .5 - ny * s]]), col);
}
