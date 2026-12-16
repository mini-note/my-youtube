// 사람 크기의 세계(서울의 나): 하늘(낮·노을·밤, 계단 띠), 서울 스카이라인(산·남산 탑·아파트·한강·다리), 바닷가(밀물 높이), 나무, 사람(평면 실루엣), 창문.
// 좌표는 지금 층의 세계 좌표. 화면 1920×1080 을 바탕 크기로 잡았다(카메라 zoom 1 = 그대로).
import { C, W, H, TAU, clamp, lerp, rng, circleP, ellipseP, rrectP, polyP, blobP, lumpP, fillP, shade, line, sparkle } from './flat.js';

// 하늘: kind = 'day' | 'dusk' | 'night' | 'dawn'. 띠는 단단한 계단(그라데이션 없음). horizon: 땅 높이 y
export function sky(g, kind = 'day', o = {}) {
  const x0 = o.x0 ?? -W * 2, x1 = o.x1 ?? W * 3, y0 = o.y0 ?? -H * 3, hz = o.horizon ?? 760;
  const bands = { day: [C.day, C.day2, C.day3], dusk: [C.dusk1, C.dusk2, C.dusk3, C.dusk4], dawn: [C.n3, C.lilacD, '#F59AA0', '#FFD29A'], night: [C.night, C.n2] }[kind] || [C.night];
  g.fillStyle = bands[0]; g.fillRect(x0, y0, x1 - x0, hz - y0 + 400);
  bands.slice(1).forEach((col, i) => { const y = hz - (bands.length - 1 - i) * (o.band ?? 110); g.fillStyle = col; g.fillRect(x0, y, x1 - x0, hz - y + 400); });
}
// 하늘 구름(알약 무리): 낮·노을용
export function skyClouds(g, seed = 2, n = 6, o = {}) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) { const x = (o.x0 ?? -200) + R() * (o.w ?? 2400) + (o.drift || 0) * (.5 + R()), y = (o.y0 ?? 80) + R() * (o.h ?? 360), w = 160 + R() * 260, h = 46 + R() * 30; shade(g, rrectP(x, y, w, h, h / 2), o.col || C.cream, o.colD || C.creamD, 0, -6); shade(g, rrectP(x + w * .2, y - h * .55, w * .45, h, h / 2), o.col || C.cream, o.colD || C.creamD, 0, -6); }
}
// 서울: 북한산 능선 → 남산과 탑 → 높은 탑 하나 → 아파트 숲 → 한강(+다리). night 이면 창문 불빛. y: 강둑 높이(기본 760)
export function seoul(g, o = {}) {
  const y = o.y ?? 760, night = !!o.night, R = rng(o.seed ?? 11), x0 = o.x0 ?? -600, x1 = o.x1 ?? W + 600, lit = o.lights ?? 1;   // lights 0..1: 켜진 창문 비율(정전 연출)
  const hill = night ? [C.n3, '#283070'] : ['#6B8FE0', '#5C7ED0'];
  fillP(g, blobP([[x0, y], [x0 + 200, y - 300], [x0 + 520, y - 380], [x0 + 760, y - 290], [x0 + 1100, y - 420], [x0 + 1400, y - 330], [x0 + 1800, y - 400], [x1, y - 300], [x1, y + 10], [x0, y + 10]]), hill[1]);
  // 남산 + 탑
  const nx = o.tower ?? 1180; fillP(g, ellipseP(nx, y - 40, 330, 190, 0), night ? '#2F3A7E' : C.mintD); fillP(g, ellipseP(nx - 20, y - 50, 300, 175, 0), night ? '#34418A' : C.mint);
  fillP(g, rrectP(nx - 7, y - 400, 14, 200, 4), C.creamD); fillP(g, rrectP(nx - 26, y - 360, 52, 40, 12), C.cream); fillP(g, rrectP(nx - 2, y - 470, 4, 80, 2), C.creamD); if (night && lit > .3) fillP(g, circleP(nx, y - 470, 5), C.coral);
  // 높은 탑(가늘어지는 기둥)
  const tx = o.spire ?? 1640; fillP(g, polyP([[tx - 40, y], [tx - 22, y - 520], [tx, y - 600], [tx + 22, y - 520], [tx + 40, y]]), night ? '#3A4590' : '#B9CBF2'); fillP(g, polyP([[tx, y], [tx, y - 600], [tx + 22, y - 520], [tx + 40, y]]), night ? '#323C84' : '#A2B6E6');
  // 아파트 숲
  for (let x = x0; x < x1; x += 70 + R() * 50) { const h = 120 + R() * 200, w = 60 + R() * 40; if (Math.abs(x - tx) < 70) continue; const col = night ? (R() < .5 ? '#2A3274' : '#313A80') : (R() < .5 ? C.cream : C.creamD); fillP(g, rrectP(x, y - h, w, h + 4, 3), col);
    for (let wy = y - h + 18; wy < y - 14; wy += 22) for (let wx = x + 10; wx < x + w - 10; wx += 16) { const rr = R(), on = night ? rr < .45 && rr < .45 * lit : false; fillP(g, rrectP(wx, wy, 8, 10, 2), on ? C.sun : night ? '#232A66' : '#D9C6A6'); } }
  // 한강
  fillP(g, rrectP(x0, y, x1 - x0, 400, 0), night ? '#20275E' : C.blue);
  for (let i = 0; i < 18; i++) { const wx = x0 + R() * (x1 - x0), wy = y + 30 + R() * 150; fillP(g, rrectP(wx, wy, 50 + R() * 80, 5, 3), night ? (R() < .4 ? C.sunD : '#2B3373') : C.day3); }
  if (o.bridge !== false) { const by = y + 70; fillP(g, rrectP(x0, by - 12, x1 - x0, 16, 4), night ? C.n3 : C.creamD); for (let x = x0 + 60; x < x1; x += 180) fillP(g, rrectP(x, by, 18, 90, 3), night ? '#2A3274' : '#D9C6A6'); if (night && lit > .5) for (let x = x0 + 20; x < x1; x += 60) fillP(g, circleP(x, by - 18, 4), C.sun); }
}
// 바닷가(밀물·썰물): level 0(가장 낮음)~1(가장 높음). 갯벌과 방파제, 기준 눈금
export function coast(g, level = .5, o = {}) {
  const hz = o.horizon ?? 620, R = rng(o.seed ?? 5), hi = o.hi ?? 560, lo = o.lo ?? 760, wl = lerp(lo, hi, clamp(level));
  // 먼바다(수평선은 그대로) → 비탈진 갯벌(왼쪽 높고 오른쪽 낮음) → 갯벌 위로 차오르는 물. 물가가 옆으로 움직인다
  fillP(g, rrectP(-600, hz, W + 1200, H + 800, 0), C.blue); for (let i = 0; i < 10; i++) fillP(g, rrectP(R() * W, hz + 12 + R() * 60, 50 + R() * 90, 5, 3), C.day3);
  const sl = (x) => hi + ((x - 300) * (lo - hi)) / 1000, beach = polyP([[-600, sl(-600)], [1700, sl(1700)], [1700, H + 600], [-600, H + 600]]);
  shade(g, beach, C.sand, C.sandD, 0, -12);
  for (let i = 0; i < 18; i++) { const x = -300 + R() * 1900, yy = sl(x) + 40 + R() * 260; if (x < 1700) fillP(g, ellipseP(x, yy, 26 + R() * 30, 7, 0), C.sandD); }
  g.save(); g.clip(beach); fillP(g, rrectP(-600, wl, W + 1200, H + 800, 0), C.blue); for (let i = 0; i < 14; i++) fillP(g, rrectP(R() * W, wl + 18 + R() * 240, 60 + R() * 100, 6, 3), C.day3); g.restore();
  const sx = 300 + ((wl - hi) * 1000) / (lo - hi); fillP(g, rrectP(sx - 6, wl - 5, Math.max(0, 1700 - sx), 10, 5), C.cream);
  // 방파제 + 수위 눈금
  shade(g, rrectP(1560, hz - 120, 110, 900, 8), C.rock, C.rockD, -6, 0);
  for (let i = 0; i <= 10; i++) { const yy = lo - i * ((lo - hi) / 10); fillP(g, rrectP(1568, yy - 2, i % 2 ? 18 : 34, 4, 2), C.ink); }
  fillP(g, rrectP(1550, wl - 4, 130, 8, 4), C.cream);
  return { water: wl, shore: sx };
}
// 땅(언덕 한 줄)
export function hills(g, y, col, colD, seed = 1) { const R = rng(seed), pts = [[-600, y + 600]]; for (let x = -600; x <= W + 600; x += 240) pts.push([x, y - R() * 60]); pts.push([W + 600, y + 600]); shade(g, blobP(pts), col, colD, 0, -10); }
// 나무(막대 사탕)
export function tree(g, x, y, h = 120, o = {}) { fillP(g, rrectP(x - h * .05, y - h * .5, h * .1, h * .5, 3), o.trunk || '#7A5A8C'); shade(g, circleP(x, y - h * .65, h * .3), o.col || C.mint, o.colD || C.mintD, -h * .05, -h * .05); }

// 사람(평면): pose = 'stand' | 'up'(하늘을 올려다봄) | 'point'(위를 가리킴) | 'walk' | 'sit' | 'wave' | 'hold'(가슴 앞에 든다)
// o = { body: 'adult'|'child', top, low, hair, flip, phase(걷기), mood: 'calm'|'wow'|'worry'|'smile', bag }
export function person(g, x, y, h = 180, pose = 'stand', o = {}) {
  const child = o.body === 'child', s = h / 180, top = o.top || C.coral, topD = o.topD || shadeOf(top), low = o.low || C.ink, f = o.flip ? -1 : 1, ph = o.phase || 0;
  g.save(); g.translate(x, y); g.scale(f * s, s);
  const legH = child ? 52 : 70, bodyH = child ? 58 : 72, headR = child ? 24 : 21, hipY = -legH, shY = hipY - bodyH, hy = shY - headR - 6;
  const sw = pose === 'walk' ? Math.sin(ph * TAU) : 0;
  for (const k of [-1, 1]) { const a = pose === 'sit' ? 1.35 : sw * .45 * k; line(g, [[k * 9, hipY], [k * 9 + Math.sin(a) * legH * .55, hipY + Math.cos(a) * legH * .55], [k * 9 + Math.sin(a) * legH * .55 + (pose === 'sit' ? 0 : Math.sin(a * .5) * legH * .45), hipY + Math.cos(a) * legH * .55 + legH * .45]], low, 15); }
  // 걷기: 옆에서 본 걸음처럼 두 팔이 어깨 한 점에서 서로 반대로(같은 쪽 다리와도 반대로) 흔든다. 먼 팔은 몸 뒤에 먼저 그린다
  const walkArm = (ang, near) => { const L = child ? 44 : 56, sx = near ? 3 : -3, sy = shY + 12, ex = sx + Math.sin(ang) * L, ey = sy + Math.cos(ang) * L; line(g, [[sx, sy], [ex, ey]], near ? topD : shadeOf(topD), 13); fillP(g, circleP(ex, ey, 7), near ? C.skin : C.skinD); return [ex, ey]; };
  const walking = pose === 'walk' && !o.arms;
  if (walking && !o.ear) walkArm(sw * .7, false);
  // 목: 머리 밑에서 몸통 위까지(몸통과 머리가 위아래를 덮는다)
  const nw = child ? 13 : 15; fillP(g, rrectP(-nw / 2 + 2, shY - 12, nw, 22, 5), C.skinD);
  shade(g, rrectP(-24, shY, 48, bodyH + 8, 18), top, topD, -4, -4);
  const arm = (k, ang) => { const L = child ? 44 : 56; const sx = k * 22, sy = shY + 12, ex = sx + Math.sin(ang) * L * k, ey = sy + Math.cos(ang) * L; line(g, [[sx, sy], [ex, ey]], topD, 13); fillP(g, circleP(ex, ey, 7), C.skin); return [ex, ey]; };
  const A = { stand: [.15, .15], up: [.2, .2], point: [.2, 2.7], sit: [.5, .5], wave: [.2, 2.4 + .3 * Math.sin(ph * TAU * 2)], hold: [-1.2, 1.2] }[pose] || [.15, .15];
  if (o.arms) A.splice(0, 2, ...o.arms);   // o.arms: [뒤 팔, 앞 팔] 각도를 직접(예: 누워서 아이 안기)
  let hand; if (walking) hand = walkArm(-sw * .7, true); else { if (!o.ear) arm(-1, A[0]); hand = arm(1, A[1]); }
  const look = pose === 'up' || pose === 'point' || o.lookUp ? -.5 : 0;   // o.lookUp: 앉아서도 올려다본다
  g.save(); g.translate(0, hy); g.rotate(look * .5);
  fillP(g, circleP(0, 0, headR), C.skin); g.save(); g.clip(circleP(0, 0, headR)); fillP(g, circleP(headR * .25, headR * .25, headR), C.skinD); fillP(g, circleP(0, 0, headR * .92), C.skin); g.restore();
  fillP(g, ellipseP(-2, -headR * .45, headR * 1.05, headR * .65, 0), o.hair || C.hair);
  if (o.long) fillP(g, rrectP(-headR * 1.05, -headR * .4, headR * .6, headR * 1.6, 8), o.hair || C.hair);
  if (o.back) { fillP(g, circleP(0, -1, headR * 1.03), o.hair || C.hair); if (o.long) fillP(g, rrectP(-headR * 1.05, -4, headR * 2.1, headR * 1.75, 9), o.hair || C.hair); g.restore(); g.restore(); return { head: [x, y + hy * s], hand: [x + f * hand[0] * s, y + hand[1] * s] }; }   // o.back: 뒷모습(얼굴 없음)
  const ey = look < 0 ? -2 : 2; fillP(g, circleP(6, ey, 2.6), C.ink); fillP(g, circleP(15, ey, 2.6), C.ink);
  if (o.mood === 'wow') fillP(g, ellipseP(11, 11, 4, 5.5, 0), C.ink); else if (o.mood === 'worry') line(g, [[6, 13], [16, 11]], C.ink, 2.5); else if (o.mood === 'smile') { g.save(); g.strokeStyle = C.ink; g.lineWidth = 2.5; g.beginPath(); g.arc(11, 9, 5, .2, Math.PI - .2); g.stroke(); g.restore(); }
  g.restore();
  // o.ear 0..1: 뒤 팔을 굽혀 손을 귀에 댄다(0 이면 내린 팔)
  if (o.ear) { const q = clamp(o.ear), el = [lerp(-27, -49, q), lerp(shY + 40, shY + 24, q)], hd = [lerp(-30, -20, q), lerp(shY + 66, hy + 4, q)]; line(g, [[-20, shY + 13], el, hd], topD, 13); fillP(g, circleP(hd[0], hd[1], 7.5), C.skin); }
  g.restore();
  return { head: [x + f * 0 * s, y + hy * s], hand: [x + f * hand[0] * s, y + hand[1] * s] };
}
function shadeOf(hex) { const n = parseInt(hex.slice(1), 16), r = n >> 16, gg = (n >> 8) & 255, b = n & 255, k = .82; return '#' + [r, gg, b].map((v) => Math.round(v * k).toString(16).padStart(2, '0')).join(''); }
// 창문 틀(방 안에서 밤하늘 보기): 바깥 그림은 inside(g) 로, 창틀 안쪽만 보인다
export function windowFrame(g, x, y, w, h, inside, o = {}) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); inside(g); g.restore();
  const fr = o.col || C.creamD; fillP(g, rrectP(x - 26, y - 26, w + 52, 26, 4), fr); fillP(g, rrectP(x - 26, y + h, w + 52, 34, 4), fr); fillP(g, rrectP(x - 26, y, 26, h, 0), fr); fillP(g, rrectP(x + w, y, 26, h, 0), fr); fillP(g, rrectP(x + w / 2 - 9, y, 18, h, 0), fr);
}
