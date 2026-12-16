// 화면 글자(화면 좌표 1920×1080): 자막, 이름표, 큰 숫자, 막(시각) 카드, 관측루페 인트로, 「실제 과학」 딱지, 오해 깨기, 계기판(시야 폭·흐른 시간), 끝 제목.
// 글자는 흐려지지 않는다: 들어올 때 제 글줄 아래에서 솟아오르거나(rise) 왼쪽에서 오른쪽으로 닦인다(wipe). k 는 0..1 진행.
// 돌려주는 값은 글자 상자 [x, y, w, h] (읽기 확인 window.TEXTS 용).
import { C, W, H, TAU, clamp, lerp, circleP, rrectP, fillP, shade, ring, line } from './flat.js';
import { lupe } from './lupe.js';
export { W, H, C };
export const FONT = { ko: '"Pretendard"', num: '"Jost", "Pretendard"' /* 빼기표(−)처럼 Jost 에 없는 글자는 Pretendard 로 */, thumb: '"Black Han Sans"' };
export async function uiReady() { await Promise.all(['600 40px "Pretendard"', '700 40px "Pretendard"', '800 40px "Pretendard"', '600 40px "Jost"', '700 40px "Jost"', '800 40px "Jost"', '40px "Black Han Sans"'].map((f) => document.fonts.load(f, '가A1'))); }
const eo = (k) => 1 - Math.pow(1 - clamp(k), 3);
const back = (k, s = 1.5) => { k = clamp(k) - 1; return 1 + k * k * ((s + 1) * k + s); };
export function spaced(g, text, x, y, sp, align = 'left') { const cs = [...text], ws = cs.map((c) => g.measureText(c).width), tot = ws.reduce((a, b) => a + b, 0) + sp * (cs.length - 1); let cx = align === 'center' ? x - tot / 2 : align === 'right' ? x - tot : x; const sa = g.textAlign; g.textAlign = 'left'; cs.forEach((c, i) => { g.fillText(c, cx, y); cx += ws[i] + sp; }); g.textAlign = sa; return tot; }
function plate(g, x, y, w, h, col = C.night) { fillP(g, rrectP(x, y, w, h, 14), col); }

// 큰 수 쓰기(한국식): 384400 → "384,400", 150000000 → "1억 5,000만"
export function fmtNum(n, dig = 0) { if (Math.abs(n) >= 1e8) { const e = Math.floor(n / 1e8), m = Math.round((n % 1e8) / 1e4); return `${e.toLocaleString('ko-KR')}억${m ? ' ' + m.toLocaleString('ko-KR') + '만' : ''}`; } if (Math.abs(n) >= 1e5) { const m = Math.round(n / 1e4); return `${m.toLocaleString('ko-KR')}만`; } return n.toLocaleString('ko-KR', { maximumFractionDigits: dig }); }
// 길이(m) → 읽기 좋은 단위
export function fmtM(m) {
  if (m >= 9.46e15 * .5) return `${fmtNum(+(m / 9.461e15).toPrecision(3))} 광년`;
  if (m >= 1e3) return `${fmtNum(+(m / 1e3).toPrecision(3))} km`;
  if (m >= 1) return `${+m.toPrecision(3)} m`;
  if (m >= .01) return `${+(m * 100).toPrecision(3)} cm`;
  if (m >= 1e-6) return `${+(m * 1e6).toPrecision(3)} µm`;
  return `${+(m * 1e9).toPrecision(3)} nm`;
}

// ── 자막: 왼쪽 아래 한 줄(길면 두 줄), 왼쪽에 해 노랑 막대. k: 들어옴 0..1, out: 나감 0..1. light: 밝은 바탕이면 밤색 판을 깐다
export function subtitle(g, text, k, o = {}) {
  if (!text || k <= 0) return null;
  g.save(); g.font = `700 46px ${FONT.ko}`; g.textBaseline = 'alphabetic';
  let lines = [text]; if (g.measureText(text).width > 1280) { const ws = text.split(' '); let best = 1, bd = 1e9; for (let i = 1; i < ws.length; i++) { const d = Math.abs(g.measureText(ws.slice(0, i).join(' ')).width - g.measureText(ws.slice(i).join(' ')).width); if (d < bd) { bd = d; best = i; } } lines = [ws.slice(0, best).join(' '), ws.slice(best).join(' ')]; }
  const x = 118, lh = 62, yb = H - 86, y0 = yb - (lines.length - 1) * lh, tw = Math.max(...lines.map((l) => g.measureText(l).width));
  const box = [x - 36, y0 - 52, tw + 70, (lines.length - 1) * lh + 76];
  const kk = eo(k), dy = (1 - kk) * 64 + (o.out ? eo(o.out) * 64 : 0);
  if (kk > .02) plate(g, box[0] - 8, box[1] - 6 + (1 - kk) * 30, box[2] + 16, box[3] + 12 - (1 - kk) * 30);
  fillP(g, rrectP(x - 36, y0 - 44 + (1 - kk) * 40, 7, (lines.length - 1) * lh + 58 - (1 - kk) * 40, 3), C.sun);
  g.beginPath(); g.rect(x - 10, y0 - 60, tw + 40, (lines.length - 1) * lh + 84); g.clip();
  g.fillStyle = C.cream; lines.forEach((l, i) => g.fillText(l, x, y0 + i * lh + dy));
  g.restore(); return box;
}

// ── 이름표: 점(ax, ay)에서 가는 지시선을 끌어 위에 작은 꼬리표, 아래 크림색 한 줄. k: 닦임 0..1
export function label(g, ax, ay, tag, text, k, o = {}) {
  if (k <= 0) return null;
  const dx = o.dx ?? 70, dy = o.dy ?? -80, bx = ax + dx, by = ay + dy, right = dx >= 0;
  g.save(); g.font = `700 36px ${FONT.ko}`; const tw = g.measureText(text).width; g.font = `700 19px ${FONT.num}`; const gw = tag ? (g.measureText(tag).width + tag.length * 3) : 0; const bw = Math.max(tw, gw) + 8;
  const x0 = right ? bx : bx - bw, kk = eo(k * 1.25), kl = eo(k * 2.2);
  if (o.dot !== false) { ring(g, ax, ay, 11 * kl, o.col || C.sun, 3); fillP(g, circleP(ax, ay, 5 * kl), o.col || C.sun); }
  const lx = right ? bx - 10 : bx + 10; line(g, [[ax + (right ? 12 : -12) * Math.sign(dx || 1) * .7, ay + Math.sign(dy) * 8], [lerp(ax, lx, kl), lerp(ay, by + 10, kl)]], o.col || C.sun, 2.5);
  if (o.light) plate(g, x0 - 16, by - 52, bw + 32, 86);
  g.beginPath(); g.rect(x0 - 8, by - 64, (bw + 20) * kk, 110); g.clip();
  if (tag) { g.fillStyle = o.tagCol || C.mist; g.font = `700 19px ${FONT.num}`; g.textBaseline = 'alphabetic'; spaced(g, tag, x0, by - 26, 3); }
  g.fillStyle = C.cream; g.font = `700 36px ${FONT.ko}`; g.fillText(text, x0, by + 14);
  g.restore(); return [x0, by - 50, bw, 72];
}
// ── 큰 숫자(가운데 정렬 기준 x): 굴러 올라와 멈춘다. value 는 지금 보여 줄 수(굴리기는 부르는 쪽에서), unit 은 뒤에 작게
export function bigNumber(g, x, y, value, unit, k, o = {}) {
  if (k <= 0) return null;
  g.save(); const size = o.size ?? 150; g.font = `700 ${size}px ${FONT.num}`; const nw = g.measureText(value).width; g.font = `700 ${size * .38}px ${FONT.ko}`; const uw = unit ? g.measureText(unit).width + 18 : 0; const w = nw + uw, x0 = o.align === 'left' ? x : x - w / 2;
  if (o.tag) { g.font = `700 22px ${FONT.ko}`; g.fillStyle = o.tagCol || C.sun; spaced(g, o.tag, x0, y - size * .82, 4); }
  g.beginPath(); g.rect(x0 - 20, y - size * 1.05, w + 40, size * 1.3); g.clip(); const dy = (1 - back(k)) * size * .9;
  g.fillStyle = o.col || C.cream; g.font = `700 ${size}px ${FONT.num}`; g.fillText(value, x0, y + dy);
  if (unit) { g.fillStyle = o.unitCol || C.mist; g.font = `700 ${size * .38}px ${FONT.ko}`; g.fillText(unit, x0 + nw + 18, y + dy); }
  g.restore(); return [x0, y - size, w, size * 1.1];
}

// ── 막(시각) 카드: 화면 가운데서 원이 열리며 밤바탕 카드가 덮는다. stamp = '1시간 뒤' 같은 큰 글(한글로만), title = 막 제목, no = '3막' 같은 작은 꼬리표
export function chapter(g, no, stamp, title, a, u) {
  if (a <= 0) return null;
  const R = Math.hypot(W, H) / 2 + 30, r = R * eo(a);
  g.save(); g.beginPath(); g.arc(W / 2, H / 2, r, 0, TAU); g.clip(); g.fillStyle = C.night; g.fillRect(0, 0, W, H);
  for (const [k, col] of [[.9, C.n2], [.62, C.n3]]) fillP(g, circleP(W / 2, H / 2 - 30, 330 * k * (.85 + .15 * eo(u * 2))), col);
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  const k1 = eo((u - .1) * 3), k2 = eo((u - .28) * 3);
  g.fillStyle = C.mist; g.font = `700 26px ${FONT.ko}`; spaced(g, no, W / 2, 330, 8, 'center');
  g.save(); g.beginPath(); g.rect(0, 360, W, 200); g.clip(); g.fillStyle = C.sun; g.font = `800 170px ${FONT.num}`; const st = stamp || ''; const hasKo = /[가-힣]/.test(st); g.font = hasKo ? `800 150px ${FONT.ko}` : `800 170px ${FONT.num}`; g.fillText(st, W / 2, 515 + (1 - back(k1)) * 190); g.restore();
  g.save(); g.beginPath(); g.rect(0, 560, W, 110); g.clip(); g.fillStyle = C.cream; g.font = `700 64px ${FONT.ko}`; g.fillText(title, W / 2, 640 + (1 - eo(k2)) * 100); g.restore();
  g.restore(); return [W / 2 - 600, 300, 1200, 380];
}
// ── 관측루페 인트로(1.7초): 링이 퍼지고, 루페가 튀어 올라 눈을 크게 뜨고, '관측루페' 글자가 선다. u: 인트로 시작부터 센 초
// o.no: 편 번호('#0003'), o.verse: 시리즈 이름
export const IDENT_SEC = 1.7;
export function ident(g, u, o = {}) {
  const k = u / IDENT_SEC; if (k < 0 || k > 1) return;
  const R = Math.hypot(W, H) / 2 + 30, open = eo(u / .28), close = eo((u - 1.42) / .28), r = R * open * (1 - close);
  g.save(); g.beginPath(); g.arc(W / 2, H / 2, r, 0, TAU); g.clip(); g.fillStyle = C.deep; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 4; i++) { const rr = (u * 520 + i * 260) % 1100; ring(g, W / 2, H / 2, rr, [C.n2, C.n3, C.lilacD, C.n3][i], 10 - i * 2); }
  // 루페: 아래에서 튀어 올라 착지(눌림) → 눈을 크게 뜬다 → 한 번 깜박
  const kl = clamp((u - .08) / .42), hop = back(kl, 2.2), land = Math.max(0, Math.sin(clamp((u - .5) / .22) * Math.PI)) * .12;
  const blink = u > 1.05 && u < 1.17 ? 1 : 0;
  if (kl > 0) lupe(g, W / 2, 318 + (1 - hop) * 260, 200, { wide: eo((u - .45) * 4), sq: land, lid: blink, look: [0, -.1], fin: .25 * Math.sin(u * 9) });
  g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const kw = eo((u - .3) * 3.2);
  g.save(); g.beginPath(); g.rect(0, 440, W, 170); g.clip(); g.font = `800 140px ${FONT.ko}`; const dy = (1 - back(kw)) * 170;
  const wA = g.measureText('관측').width, wB = g.measureText('루페').width, x0 = W / 2 - (wA + wB + 14) / 2; g.textAlign = 'left';
  g.fillStyle = C.sun; g.fillText('관측', x0, 580 + dy); g.fillStyle = C.cream; g.fillText('루페', x0 + wA + 14, 580 + dy); g.restore();
  const k2 = eo((u - .6) * 3); g.textAlign = 'center'; g.fillStyle = C.mist; g.font = `700 34px ${FONT.ko}`; g.save(); g.beginPath(); g.rect(0, 615, W, 80); g.clip(); spaced(g, `${o.no || '#0000'}  ·  ${o.verse || ''}`, W / 2, 665 + (1 - k2) * 60, 4, 'center'); g.restore();
  g.restore();
}
// ── 「실제 과학」 딱지(왼쪽 위): 이 순간 말하는 것이 우리 우주의 실제 사실임을 알린다. src: 출처 기관
export function factTag(g, src, k) {
  if (k <= 0) return null;
  g.save(); g.font = `800 26px ${FONT.ko}`; const cw = g.measureText('실제 과학').width + 40; g.font = `600 24px ${FONT.ko}`; const sw = src ? g.measureText(src).width + 30 : 0; const w = cw + sw;
  g.beginPath(); g.rect(56, 40, w * eo(k * 1.3) + 8, 70); g.clip();
  fillP(g, rrectP(60, 48, cw, 50, 25), C.mint); g.fillStyle = C.night; g.font = `800 26px ${FONT.ko}`; g.textBaseline = 'middle'; g.fillText('실제 과학', 80, 74);
  if (src) { fillP(g, rrectP(60 + cw + 6, 53, sw - 2, 40, 20), C.night); g.fillStyle = C.mist; g.font = `600 24px ${FONT.ko}`; g.fillText(src, 60 + cw + 18, 75); }   // 판: 밝은 하늘·밭 위에서도 읽힌다
  g.restore(); return [60, 48, w, 50];
}
// ── 오해 깨기: 위 가운데에 "흔한 오해" 꼬리표 + 문장. strike 0..1 이면 산호색 줄이 긋는다
export function myth(g, text, k, strike = 0) {
  if (k <= 0) return null;
  g.save(); g.textBaseline = 'alphabetic'; g.font = `700 52px ${FONT.ko}`; const tw = g.measureText(text).width, x0 = W / 2 - tw / 2, y = 196, kk = eo(k);
  fillP(g, rrectP(W / 2 - 92, 88, 184, 46, 23), C.coral); g.fillStyle = C.night; g.font = `800 25px ${FONT.ko}`; g.textAlign = 'center'; g.fillText('흔한 오해', W / 2, 120); g.textAlign = 'left';
  g.save(); g.beginPath(); g.rect(0, 140, W, 80); g.clip(); g.fillStyle = C.cream; g.font = `700 52px ${FONT.ko}`; g.fillText(text, x0, y + (1 - kk) * 70); g.restore();
  if (strike > 0) line(g, [[x0 - 14, y - 17], [x0 - 14 + (tw + 28) * eo(strike), y - 17 - 4 * eo(strike)]], C.coral, 9);
  g.restore(); return [x0, 88, tw, 130];
}
// ── 계기판(오른쪽 아래): 시야 폭과 흐른 시간. fov(m) 와 clock(글) 중 있는 것만. stops: 크기 단계 점들 [m, …] (로그 띠)
export function instrument(g, o = {}) {
  const x1 = W - 70, y = H - 70; if (o.fov == null && !o.clock) return;
  g.save(); g.textBaseline = 'alphabetic'; g.textAlign = 'right';
  plate(g, x1 - 470, y - (o.clock ? 168 : 112), 490, o.clock ? 186 : 130);   // 판은 언제나(밝은 그림이 지나가도 읽히게)
  let yy = y;
  if (o.fov != null) {
    const st = o.stops || [], lo = Math.log10(o.min ?? 1e-2), hi = Math.log10(o.max ?? 1e21), X0 = x1 - 420, Xw = 420, px = (m) => X0 + ((Math.log10(m) - lo) / (hi - lo)) * Xw;
    line(g, [[X0, yy], [x1, yy]], C.n3, 4); line(g, [[X0, yy], [clamp(px(o.fov), X0, x1), yy]], C.sun, 4);
    for (const s of st) { const lit = s >= o.fov; fillP(g, circleP(px(s), yy, lit ? 6 : 5), lit ? C.sun : C.n3); }
    fillP(g, circleP(clamp(px(o.fov), X0, x1), yy, 9), C.cream);
    g.fillStyle = C.cream; g.font = `600 40px ${FONT.num}`; const s = fmtM(o.fov); g.font = /[가-힣]/.test(s) ? `700 38px ${FONT.ko}` : `600 40px ${FONT.num}`; g.fillText(s, x1, yy - 22);
    g.fillStyle = C.mist; g.font = `700 19px ${FONT.ko}`; spaced(g, '시야 폭', x1 - 420, yy - 28, 3); yy -= 78;
  }
  if (o.clock) { g.fillStyle = C.sun; g.font = `800 40px ${FONT.ko}`; g.fillText(o.clock, x1, yy - 8); g.fillStyle = C.mist; g.font = `700 19px ${FONT.ko}`; spaced(g, '흐른 시간', x1 - 420, yy - 14, 3); }
  g.restore();
}
// ── 끝 제목(가운데)
export function endTitle(g, text, sub, k, o = {}) {
  if (k <= 0) return null;
  g.save(); g.textAlign = 'center'; g.textBaseline = 'alphabetic'; const kk = eo(k), k2 = eo(k * 1.3 - .3);
  if (o.light) { g.font = `800 100px ${FONT.ko}`; const tw = Math.max(g.measureText(text).width, 600); fillP(g, rrectP(W / 2 - tw / 2 - 70, 400 - (1 - kk) * 20, tw + 140, sub ? 270 : 180, 24), C.night); }
  g.save(); g.beginPath(); g.rect(0, 400, W, 170); g.clip(); g.fillStyle = C.cream; g.font = `800 100px ${FONT.ko}`; g.fillText(text, W / 2, 530 + (1 - back(kk)) * 140); g.restore();
  if (sub) { g.save(); g.beginPath(); g.rect(0, 560, W, 90); g.clip(); g.fillStyle = C.sun; g.font = `700 44px ${FONT.ko}`; g.fillText(sub, W / 2, 620 + (1 - k2) * 70); g.restore(); }
  g.restore(); return [W / 2 - 700, 420, 1400, 220];
}
// ── 판(밤색 둥근 판): 밝은 바탕 위 글자 밑
export { plate };
