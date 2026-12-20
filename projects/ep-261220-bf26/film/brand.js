// 채널 「관측루페」 브랜딩 그림: ?brand=profile (800×800, 원으로 잘림) · ?brand=banner (2560×1440)
// 그리기는 논리 좌표로 한다: 배너 1920×1080(×4/3), 프로필 1080×1080(×800/1080).
// 배너 안전 영역(모든 기기에서 보이는 곳) 1546×423 → 논리 좌표 x 380~1540, y 381~699. 데스크톱은 y 381~699 의 가로 띠 전체가 보인다.
import { C, stars, halo, ring, fillP, circleP } from '../kit/flat.js';
import * as B from '../kit/bodies.js';
import { lupe } from '../kit/lupe.js';
import { FONT, spaced } from '../kit/ui.js';

const TITLE = ['관측', '루페'], TAG = '지구와 우주를, 실제 과학으로 관측합니다';

function logo(g, x, y, size, align = 'left') {
  g.save(); g.textBaseline = 'alphabetic'; g.font = `800 ${size}px ${FONT.ko}`;
  const wA = g.measureText(TITLE[0]).width, wB = g.measureText(TITLE[1]).width, gap = size * .1, tw = wA + gap + wB;
  const x0 = align === 'center' ? x - tw / 2 : x; g.textAlign = 'left';
  g.fillStyle = C.sun; g.fillText(TITLE[0], x0, y); g.fillStyle = C.cream; g.fillText(TITLE[1], x0 + wA + gap, y);
  g.restore(); return tw;
}

export function banner(g) {
  const S = g.canvas.width / 1920; g.save(); g.scale(S, S);
  g.fillStyle = C.night; g.fillRect(0, 0, 1920, 1080);
  stars(g, { C: [960, 540], z: 1 }, 11, 260, { t: 0 });
  // 바깥(TV·넓은 화면): 왼쪽 큰 지구와 북쪽 오로라 띠, 오른쪽 해의 가장자리
  halo(g, 2010, 540, 330, 400, C.n3, C.n2);
  B.sun(g, 2010, 540, 260, { glow: 1 });
  B.earth(g, -30, 560, 330, { lon: 127, lat: 30, sun: [1, -.2], phase: .45, lights: 1 });
  // 궤도 점선: 지구에서 해 쪽으로 화면을 가로지른다
  B.orbit(g, 960, 1250, 1300, 760, 0, C.mist, { from: .62, to: .88, dash: [3, 16], w: 3 });
  // 글자 뒤는 비운다: 별과 궤도 점선이 글자 틈으로 비치지 않게 바탕색으로 덮는다
  g.fillStyle = C.night; g.fillRect(715, 440, 660, 130); g.fillRect(715, 570, 725, 115);
  // 안전 영역 안: 루페가 렌즈를 내밀어 오른쪽(글자 쪽)을 본다
  lupe(g, 575, 560, 250, { zoom: 1, look: [.9, -.1], armR: 1.2, armL: .3, blush: .5 });
  logo(g, 764, 585, 150);
  g.save(); g.fillStyle = C.mist; g.font = `700 38px ${FONT.ko}`; spaced(g, TAG, 770, 660, 2, 'left'); g.restore();
  // 오른쪽 끝(안전 영역 안쪽 가장자리): 작은 고리 행성
  B.planet(g, 1425, 470, 46, 'saturn');
  g.restore();
}

export function profile(g) {
  const S = g.canvas.width / 1080; g.save(); g.scale(S, S);
  g.fillStyle = C.deep; g.fillRect(0, 0, 1080, 1080);
  halo(g, 540, 540, 430, 520, C.n2, C.night);
  stars(g, { C: [960, 540], z: 1 }, 5, 120, { t: 0 });
  ring(g, 540, 540, 470, C.n3, 8);
  // 눈이 그림 한가운데 오도록: 눈 높이 = 몸 가운데 − 0.13 × 몸 높이
  const s = 640; lupe(g, 540, 540 + .13 * s + 40, s, { wide: .5, look: [0, 0], blush: .6 });
  g.restore();
}

export function draw(kind, g) { (kind === 'profile' ? profile : banner)(g); }
