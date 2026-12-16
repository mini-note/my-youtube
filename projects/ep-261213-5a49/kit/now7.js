// 7막 부품(IF-0002 「진짜 우리 하늘」): 전파 안테나(해를 따라 도는 접시), 연구소 건물, 1859년 전신주(애자·전신줄),
// 해의 활동 주기 곡선, 이웃 별의 밝아짐.
// 모두 단색 면 + 그림자 한 단계(그라데이션·반투명 없음). 좌표는 지금 층의 세계 좌표(주기 곡선은 화면 좌표).
import { C, TAU, circleP, ellipseP, rrectP, polyP, fillP, shade, line, ring, sparkle } from './flat.js';

// 전파 안테나: 받침 가운데 발 (x, y), 크기 s(접시 반지름 쯤), ang = 접시가 보는 방향(0 오른쪽, -PI/2 위). 돌려주는 값 = 접시 가운데
export function dish(g, x, y, s, ang) {
  shade(g, rrectP(x - s * .3, y - s * .5, s * .6, s * .5, s * .06), C.rock, C.rockD, -s * .07, 0);
  fillP(g, rrectP(x - s * .09, y - s * .95, s * .18, s * .5, s * .04), C.rockD);
  const px = x, py = y - s * .95;
  g.save(); g.translate(px, py); g.rotate(ang);
  fillP(g, rrectP(-s * .26, -s * .07, s * .22, s * .14, s * .04), C.rockD);          // 뒤쪽 축
  fillP(g, ellipseP(-s * .02, 0, s * .2, s * .64, 0), C.creamD);                       // 그릇 뒷면
  fillP(g, ellipseP(s * .07, 0, s * .1, s * .6, 0), C.cream);                          // 앞면(오목한 쪽)
  line(g, [[s * .07, -s * .52], [s * .66, 0], [s * .07, s * .52]], C.rockD, s * .035);
  fillP(g, circleP(s * .66, 0, s * .065), C.coral);
  g.restore();
  return [px, py];
}

// 연구소 건물(낮고 넓은 상자 + 창 줄): 왼쪽 x, 땅 y, 폭 w, 높이 h. 돌려주는 값 = 지붕 위 [왼쪽, 오른쪽, 높이]
export function lab(g, x, y, w, h) {
  shade(g, rrectP(x, y - h, w, h, 6), C.creamD, C.sand, -w * .04, 0);
  fillP(g, rrectP(x - 12, y - h - 18, w + 24, 22, 5), C.sand);
  const rows = 2, cols = Math.max(3, Math.round(w / 120));
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const cw = w / cols, wx = x + c * cw + cw * .18, wy = y - h + h * (.16 + r * .42);
    fillP(g, rrectP(wx, wy, cw * .64, h * .24, 5), C.day3); fillP(g, rrectP(wx, wy + h * .17, cw * .64, h * .07, 3), C.day2);
  }
  fillP(g, rrectP(x + w * .44, y - h * .36, w * .12, h * .36, 4), C.lilacD);
  return [x, x + w, y - h - 18];
}

// 1859년 전신주: 발 (x, y), 키 h. 돌려주는 값 = 애자 두 개 자리 [[x, y], [x, y]]
export function telePole(g, x, y, h) {
  const w = h * .045, arm = h * .26, top = y - h;
  shade(g, rrectP(x - w, top, w * 2, h, w * .6), '#7A5A8C', '#644878', -w * .5, 0);
  fillP(g, rrectP(x - arm, top + h * .07, arm * 2, h * .035, 3), '#644878');
  const ins = [[x - arm * .82, top + h * .045], [x + arm * .82, top + h * .045]];
  for (const [ix, iy] of ins) { fillP(g, rrectP(ix - h * .016, iy, h * .032, h * .03, 3), C.mintD); fillP(g, rrectP(ix - h * .012, iy, h * .018, h * .03, 3), C.mint); }
  return ins;
}

// 해의 활동 주기 곡선(화면 좌표): 왼쪽 아래 (x, y), 폭 w, 높이 h, 주기 n 번, k 0..1 만큼 그린다(왼쪽부터).
// 돌려주는 값 = s(0..1) 자리의 점
export function cycle(g, x, y, w, h, n, k, o = {}) {
  const at = (s) => [x + s * w, y - h * (.5 - .5 * Math.cos(TAU * n * s - Math.PI * .1))];
  line(g, [[x, y + 10], [x + w, y + 10]], C.n3, 4);
  for (let i = 0; i <= n; i++) fillP(g, rrectP(x + (i / n) * w - 2, y + 2, 4, 16, 2), C.n3);
  if (k > 0) { const pts = []; for (let i = 0; i <= 100; i++) pts.push(at((i / 100) * Math.min(1, k))); line(g, pts, o.col || C.mist, o.w ?? 6); }
  return at;
}

// 이웃 별의 밝아짐: (x, y), k 0..1(밝아짐), t 로 빛 테가 숨 쉰다. 두 겹 링 + 별 원판 + 십자 반짝
export function novaStar(g, x, y, k, t) {
  const r = 3 + 15 * k, b = 1 + .05 * Math.sin(t * 3);
  if (k > .05) { fillP(g, circleP(x, y, r * 4.2 * b), C.n2); fillP(g, circleP(x, y, r * 2.6 * b), C.n3); }
  if (k > .4) ring(g, x, y, r * 5.6 * b, C.lilacD, 3, [4, 10], t * .2);
  shade(g, circleP(x, y, r), C.cream, C.creamD, -r * .15, -r * .15);
  if (k > .2) sparkle(g, x, y, r * 3.2 * Math.min(1, k * 1.2), C.cream);
}
