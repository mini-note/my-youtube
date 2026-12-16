// 쇼츠(세로 1080×1920): 본편의 한 구간을 세로로 다시 짠다. 프로젝트에 short.json 이 있으면 main.js 가 이 모드로 켠다.
// - 그림: 본편 숏을 숨긴 캔버스 #c(1920×1080)에 그대로 그리고(자막·계기판·실제 과학 딱지·오해 깨기는 끈다),
//   그 가운데 세로 창(810×1080, 3:4)을 잘라 1.33배로 키워 세로 화면 가운데에 놓는다. 창의 가로 위치는 short.json 의 crop 으로 정한다.
// - 글자: 맨 위 질문(채널 딱지 포함), 큰 자막, 실제 과학 딱지, 오해 깨기, 큰 숫자는 세로에 맞게 새로 그린다. 막 카드는 그리지 않는다. 끝 2.5초는 "본편에서" 끝 화면.
// - 장면 속 이름표(label·ring 등)는 본편 그대로라 창 가장자리에 걸리면 잘린다. window.shortCheck() 가 잘리거나 맨 위 판에 가린 글자를 찾는다(short-info 가 보여 준다).
// - 쇼츠 화면의 가림(위 200px, 아래 약 400px, 오른쪽 약 190px)을 피해 글자는 x 60~880, y 230~1480 안에 둔다.
//
// short.json: {
//   "from": "l1", "to": "l9",              문장 id(그 문장의 시작~끝). 숫자(초)도 된다. 끊는 자리는 문장 사이(쉼)로 한다
//   "pad": [0.25, 0.5],                    앞뒤 여유(초)
//   "title": ["중력이 2배가 되면", "출근길은?"],  맨 위 질문 한두 줄(줄마다 12자 안쪽)
//   "tag": "관측루페 #0003",
//   "crop": [[0, 960], [12.4, 720], [20, 900, 1.5]],  쇼츠 시각(초) → 자를 창의 가운데 x(본편 1920 좌표, 405~1515). 셋째 값(초)이 있으면 그동안 부드럽게 옮긴다
//   "end": { "lines": ["전체 관측은", "본편에서"], "sec": 2.5 }
// }
import * as UI from '../kit/ui.js';
import { C, W, H, fillP, rrectP, clamp } from '../kit/flat.js';
import { lupe } from '../kit/lupe.js';

export const VW = 1080, VH = 1920, CW = 810, Y0 = 230, SH = 1440;   // 자를 창 810×1080 → 1080×1440, 세로 화면 y 230~1670
const SAFE_X0 = 60, SAFE_X1 = 880, MID = (SAFE_X0 + SAFE_X1) / 2;
const FONT = '"Pretendard"';
const eo = (k) => 1 - Math.pow(1 - clamp(k), 3), eio = (k) => { k = clamp(k); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };

export async function setup(F, K, cfg) {
  const c = document.getElementById('c');
  c.style.display = 'none';
  const v = document.createElement('canvas'); v.width = VW; v.height = VH; v.style.display = 'block';
  document.body.appendChild(v);
  const vg = v.getContext('2d'); vg.imageSmoothingEnabled = true; vg.imageSmoothingQuality = 'high';
  Object.assign(F.OPT, { nosub: true, noinst: true, nofact: true, nomyth: true, nobig: true, nochap: true });

  const at = (x, side) => (typeof x === 'number' ? x : side === 0 ? K.S(x) : K.E(x));
  const pad = cfg.pad || [0.25, 0.5];
  const T0 = at(cfg.from, 0) - pad[0], T1 = at(cfg.to, 1) + pad[1], LEN = T1 - T0;
  const END = cfg.end?.sec ?? 2.5;
  const crop = (cfg.crop?.length ? cfg.crop : [[0, W / 2]]).slice().sort((a, b) => a[0] - b[0]);
  // crop: [쇼츠 시각, 가운데 x] 는 그 시각에 바로 옮긴다(숏이 바뀌는 자리에 둔다). [시각, x, 초] 는 그 시각부터 그 초 동안 부드럽게 옮긴다
  const cropAt = (t) => {
    let x = crop[0][1];
    for (let i = 1; i < crop.length; i++) {
      const [tb, xb, d] = crop[i];
      if (t < tb) break;
      x = d ? x + (xb - x) * eio((t - tb) / d) : xb;
    }
    return clamp(x, CW / 2, W - CW / 2);
  };

  // 파이프라인과 도구가 읽는다: 본편에서 자른 구간(초), 끝 화면 길이, 이 구간 안에서 숏이 바뀌는 쇼츠 시각(crop 을 바꿀 자리)
  const cuts = F.SHOTS.map((x) => x.t0 - T0).filter((x) => x > .05 && x < LEN - .05).map((x) => +x.toFixed(2));
  window.SHORT = { from: +T0.toFixed(3), to: +T1.toFixed(3), len: +LEN.toFixed(3), end: END, cuts };
  window.DUR = LEN + END;
  window.EV = [];   // 효과음은 본편 소리에서 잘라 쓴다
  window.TEXTS = undefined;

  const scene = (T, t) => {
    F.render(T);
    const cx = cropAt(t);
    vg.fillStyle = C.night; vg.fillRect(0, 0, VW, VH);
    vg.drawImage(c, cx - CW / 2, 0, CW, H, 0, Y0, VW, SH);
  };

  window.render = (t) => {
    const endK = t > LEN ? (t - LEN) / END : 0, T = T0 + Math.min(t, LEN - 1 / 48);
    scene(T, Math.min(t, LEN));
    if (endK > 0) { endCard(vg, endK, cfg); return; }
    header(vg, cfg, clamp(t / .5));
    facts(vg, K, T);
    myths(vg, K, T);
    bigs(vg, K, T);
    caption(vg, K, T);
  };

  // 잘림 찾기: step 초마다 본편을 그려 장면 속 글자 상자(K.onscreen)가 세로 창 가장자리에 걸리거나 맨 위 판 밑에 깔리는지 본다
  const HEAD_B = (Y0 + 18 + 70 + Math.min(2, (cfg.title || []).length) * 74 - Y0) * H / SH;   // 맨 위 판 아래 끝(본편 y)
  const SKIP = new Set(['sub', 'inst', 'fact', 'myth', 'big', 'chapter']);
  window.shortCheck = (step = .25) => {
    const out = [], open = new Map();
    for (let t = 0; t < LEN; t += step) {
      F.render(T0 + t); const cx = cropAt(t), L = cx - CW / 2, R = cx + CW / 2;
      for (const b of K.onscreen) {
        if (SKIP.has(b.id) || b.pass || b.x1 <= L || b.x0 >= R || b.y1 <= 0 || b.y0 >= H) continue;
        const why = b.x0 < L - 2 || b.x1 > R + 2 ? '창 가장자리에서 잘림' : b.y0 < HEAD_B ? '맨 위 질문 판에 가림' : null;
        if (!why) continue;
        const key = why + '|' + b.text, h = open.get(key);
        if (h && t - h.t1 <= step * 1.5) { h.t1 = t; continue; }
        const fit = b.x1 - b.x0 <= CW - 20 ? [Math.round(clamp(b.x1 + 10 - CW / 2, CW / 2, W - CW / 2)), Math.round(clamp(b.x0 - 10 + CW / 2, CW / 2, W - CW / 2))] : null;
        const hit = { why, text: b.text, t0: t, t1: t, box: [b.x0, b.y0, b.x1, b.y1].map(Math.round), crop: Math.round(cx), fit };
        open.set(key, hit); out.push(hit);
      }
    }
    window.render(0);
    return out.map((h) => ({ ...h, t0: +h.t0.toFixed(2), t1: +(h.t1 + step).toFixed(2) }));
  };

  window.render(0);
}

// 판(밤색 둥근 판)과 줄바꿈
const plate = (g, x, y, w, h, col = C.night) => fillP(g, rrectP(x, y, w, h, 22), col);
function wrap(g, text, maxW) {
  const words = String(text).split(/\s+/), lines = [];
  if (g.measureText(words.join(' ')).width <= maxW) return [words.join(' ')];
  // 두 줄이면 두 줄 길이가 비슷한 자리에서 나눈다("…콘크리트 / 벽" 처럼 한 낱말만 넘어가지 않게)
  let best = null;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' '), b = words.slice(i).join(' '), wa = g.measureText(a).width, wb = g.measureText(b).width;
    if (wa <= maxW && wb <= maxW && (!best || Math.max(wa, wb) < best[0])) best = [Math.max(wa, wb), a, b];
  }
  if (best) return [best[1], best[2]];
  let cur = '';
  for (const w of words) { const n = cur ? cur + ' ' + w : w; if (g.measureText(n).width <= maxW || !cur) cur = n; else { lines.push(cur); cur = w; } }
  if (cur) lines.push(cur);
  return lines;
}

// 맨 위: 채널 딱지 + 질문 한두 줄
function header(g, cfg, k) {
  const lines = (cfg.title || []).slice(0, 2);
  if (!lines.length && !cfg.tag) return;
  g.save();
  g.font = `800 60px ${FONT}`;
  const tw = Math.max(260, ...lines.map((l) => g.measureText(l).width)) + 64, h = 70 + lines.length * 74;
  const x = SAFE_X0 - 12, y = Y0 + 18 - (1 - eo(k)) * 30;
  plate(g, x, y, Math.min(tw, SAFE_X1 - x), h);
  g.textBaseline = 'alphabetic'; g.textAlign = 'left';
  if (cfg.tag) { g.font = `700 28px ${FONT}`; g.fillStyle = C.sun; g.fillText(cfg.tag, x + 32, y + 50); }
  g.font = `800 60px ${FONT}`; g.fillStyle = C.cream;
  lines.forEach((l, i) => g.fillText(l, x + 32, y + 118 + i * 74));
  g.restore();
}

// 실제 과학 딱지: 질문 판 아래 왼쪽
function facts(g, K, T) {
  for (const f of K.OV.facts) {
    const a = K.env(T, f.t0, f.t1, .45, .3); if (a <= 0) continue;
    g.save(); g.translate(0, Y0 + 250); UI.factTag(g, f.src, a); g.restore();
  }
}

// 오해 깨기: 질문 판 아래, '흔한 오해' 꼬리표 + 문장 두 줄까지(세로에 맞게 새로 그린다). 그을 때가 되면 산호색 줄이 긋는다
function myths(g, K, T) {
  for (const m of K.OV.myths) {
    const a = K.env(T, m.t0, m.t1, .4, .3); if (a <= 0) continue;
    const strike = m.strikeAt ? clamp((T - m.strikeAt) / .4) : 0;
    g.save();
    g.font = `800 50px ${FONT}`;
    const lines = wrap(g, m.text, SAFE_X1 - SAFE_X0 - 60).slice(0, 2);
    const w = Math.max(...lines.map((l) => g.measureText(l).width)) + 56, h = lines.length * 64 + 92, x = SAFE_X0 - 12, y = Y0 + 330 - (1 - eo(a)) * 24;
    plate(g, x, y, w, h);
    g.font = `800 28px ${FONT}`; const bw = g.measureText('흔한 오해').width + 36;
    fillP(g, rrectP(x + 28, y + 22, bw, 44, 22), C.coral); g.fillStyle = C.night; g.textBaseline = 'middle'; g.fillText('흔한 오해', x + 46, y + 45);
    g.font = `800 50px ${FONT}`; g.fillStyle = C.cream; g.textBaseline = 'alphabetic';
    lines.forEach((l, i) => {
      const ly = y + 122 + i * 64; g.fillText(l, x + 28, ly);
      if (strike > 0) { const lw = g.measureText(l).width * strike; fillP(g, rrectP(x + 24, ly - 22, lw + 8, 8, 4), C.coral); }
    });
    g.restore();
  }
}

// 큰 숫자(본편 bigNumber): 세로 화면 가운데 위쪽, 밤색 판 위에 다시 그린다. 폭이 넘치면 줄인다
function bigs(g, K, T) {
  for (const b of K.OV.bigs) {
    const a = K.env(T, b.t0, b.t1, .5, .3); if (a <= 0) continue;
    const v = String(typeof b.value === 'function' ? b.value(T) : b.value), unit = b.unit || '', o = b.o || {};
    let size = Math.min(o.size ?? 150, 150);
    g.save();
    const wOf = (sz) => { g.font = `700 ${sz}px ${UI.FONT.num}`; const nw = g.measureText(v).width; g.font = `700 ${sz * .38}px ${UI.FONT.ko}`; return nw + (unit ? g.measureText(unit).width + 18 : 0); };
    while (size > 70 && wOf(size) > SAFE_X1 - SAFE_X0 - 80) size -= 6;
    const w = wOf(size), y = 820, top = y - size * 1.05 - (o.tag ? 44 : 0);
    g.globalAlpha = clamp(a * 1.4); plate(g, MID - w / 2 - 40, top - 20, w + 80, y + size * .3 - top + 40); g.globalAlpha = 1;
    UI.bigNumber(g, MID, y, v, unit, a, { tag: o.tag, size, align: 'center' });
    g.restore();
  }
}

// 큰 자막: 그 순간의 문장(본편 자막 cue). 아래 가림 위, 오른쪽 버튼 왼쪽
function caption(g, K, T) {
  const q = K.T.cues.find((c) => T >= c.t0 - .12 && T <= c.t1 + .3);
  if (!q || q.hide) return;
  const k = clamp((T - (q.t0 - .12)) / .22), out = clamp((T - (q.t1 + .12)) / .18);
  if (out >= 1) return;
  g.save();
  g.font = `800 58px ${FONT}`;
  const lines = wrap(g, q.text, SAFE_X1 - SAFE_X0 - 60).slice(0, 2);
  const w = Math.max(...lines.map((l) => g.measureText(l).width)) + 56, h = lines.length * 72 + 34;
  const yb = 1470 - (1 - eo(k)) * 18;
  plate(g, MID - w / 2, yb - h, w, h);
  g.fillStyle = C.cream; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  lines.forEach((l, i) => g.fillText(l, MID, yb - h + 62 + i * 72));
  g.restore();
}

// 끝 화면: 화면을 밤색으로 덮고, 루페가 아래(본편 링크 자리)를 가리킨다
function endCard(g, k, cfg) {
  const a = eo(k * 3);
  g.save();
  g.globalAlpha = .88 * a; g.fillStyle = C.deep; g.fillRect(0, 0, VW, VH); g.globalAlpha = 1;
  const hop = Math.sin(clamp(k * 3) * Math.PI) * 18;
  lupe(g, MID, 860 - hop, 360, { wide: 1, look: [0, .9], point: [MID + 40, 1760], blush: .6, smile: .3 });   // 아래(본편 링크가 뜨는 자리)를 가리킨다
  const lines = cfg.end?.lines || ['전체 관측은', '본편에서'];
  g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.font = `800 76px ${FONT}`;
  lines.forEach((l, i) => { g.fillStyle = i === lines.length - 1 ? C.sun : C.cream; g.fillText(l, MID, 1180 + i * 92 + (1 - a) * 30); });
  if (cfg.tag) { g.font = `700 32px ${FONT}`; g.fillStyle = C.mist; g.fillText(cfg.tag, MID, 1180 + lines.length * 92 + 20); }
  g.restore();
}
