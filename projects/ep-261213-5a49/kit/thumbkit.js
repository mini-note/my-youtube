// 썸네일 글자·표시 도구. 규칙은 studio/auto/thumbnail-guide.md. 좌표는 1920×1080 화면 기준(올릴 때 1280×720 으로 줄인다).
// TK.title(g, ['첫 줄', '둘째 줄'], { hot: [1] 또는 { 1: '강조할 낱말' }, x, y, size, align: 'left'|'center'|'right', hotCol })
// TK.tag(g, '관측루페 #0147')  왼쪽 위 작은 시리즈 딱지
// TK.badge(g, '단 10장', x, y, { rot })  둥근 숫자 딱지(빨강)
// TK.arrow(g, x0, y0, x1, y1)  빨간 화살표,  TK.ring(g, x, y, r)  빨간 동그라미
// TK.split(g, drawA, drawB, { at: 960 })  좌우 비교(가운데 찢긴 선)
// TK.punch(g, x, y, r)  주인공 둘레를 밝히고 가장자리를 어둡게
const HOT = '#FFD43B', RED = '#E5322D', INK = '#141210';
export const TK = {
  bg(g, col = INK) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = col; g.fillRect(0, 0, 1920, 1080); },
  title(g, lines, o = {}) {
    const size = o.size ?? 190, lh = size * 1.08, al = o.align || 'left', x = o.x ?? 70, y0 = (o.y ?? 1040) - lh * (lines.length - 1);
    g.save(); g.font = `${size}px "Black Han Sans"`; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.miterLimit = 2;
    lines.forEach((ln, i) => {
      const hot = Array.isArray(o.hot) ? (o.hot.includes(i) ? ln : '') : (o.hot?.[i] || ''), parts = hot && ln.includes(hot) ? [ln.slice(0, ln.indexOf(hot)), hot, ln.slice(ln.indexOf(hot) + hot.length)] : [ln, '', ''];
      const w = g.measureText(ln).width, sx = al === 'left' ? x : al === 'center' ? x - w / 2 : x - w, y = y0 + i * lh; let cx = sx;
      g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 26; g.shadowOffsetY = 10; g.lineWidth = size * .16; g.strokeStyle = INK; g.strokeText(ln, sx, y); g.shadowColor = 'transparent';
      parts.forEach((p, k) => { if (!p) return; g.fillStyle = k === 1 ? (o.hotCol || HOT) : (o.col || '#FFFFFF'); g.fillText(p, cx, y); cx += g.measureText(p).width; });
    }); g.restore();
  },
  tag(g, text, o = {}) { g.save(); g.font = `800 ${o.size ?? 44}px "Pretendard"`; const w = g.measureText(text).width + 44, x = o.x ?? 52, y = o.y ?? 48; g.fillStyle = 'rgba(20,18,16,.88)'; g.fillRect(x, y, w, 72); g.fillStyle = o.col || '#F7F0E0'; g.textBaseline = 'middle'; g.fillText(text, x + 22, y + 38); g.restore(); },
  badge(g, text, x, y, o = {}) { g.save(); g.translate(x, y); g.rotate(o.rot ?? -.08); g.font = `${o.size ?? 110}px "Black Han Sans"`; const w = g.measureText(text).width + 70, h = (o.size ?? 110) * 1.25; g.fillStyle = o.bg || RED; g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 20; g.shadowOffsetY = 8; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, h * .22); g.fill(); g.shadowColor = 'transparent'; g.fillStyle = '#FFFFFF'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, h * .04); g.restore(); },
  arrow(g, x0, y0, x1, y1, o = {}) { const a = Math.atan2(y1 - y0, x1 - x0), L = Math.hypot(x1 - x0, y1 - y0), w = o.w ?? 34; g.save(); g.translate(x0, y0); g.rotate(a); g.fillStyle = o.col || RED; g.strokeStyle = '#FFFFFF'; g.lineWidth = 8; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, -w / 2); g.lineTo(L - w * 2.2, -w / 2); g.lineTo(L - w * 2.2, -w * 1.4); g.lineTo(L, 0); g.lineTo(L - w * 2.2, w * 1.4); g.lineTo(L - w * 2.2, w / 2); g.lineTo(0, w / 2); g.closePath(); g.stroke(); g.fill(); g.restore(); },
  ring(g, x, y, r, o = {}) { g.save(); g.lineWidth = o.w ?? 16; g.strokeStyle = '#FFFFFF'; g.beginPath(); g.ellipse(x, y, r + 6, r * (o.sq ?? 1) + 6, 0, 0, 7); g.stroke(); g.lineWidth = (o.w ?? 16) - 6; g.strokeStyle = o.col || RED; g.beginPath(); g.ellipse(x, y, r, r * (o.sq ?? 1), 0, 0, 7); g.stroke(); g.restore(); },
  split(g, A, B, o = {}) { const at = o.at ?? 960; g.save(); g.beginPath(); g.rect(0, 0, at, 1080); g.clip(); A(g); g.restore(); g.save(); g.beginPath(); g.rect(at, 0, 1920 - at, 1080); g.clip(); B(g); g.restore(); g.save(); g.fillStyle = '#FFFFFF'; g.beginPath(); for (let y = 0; y <= 1080; y += 36) g.lineTo(at + (y / 36 % 2 ? 10 : -10), y); for (let y = 1080; y >= 0; y -= 36) g.lineTo(at + (y / 36 % 2 ? 22 : 2), y); g.fill(); g.restore(); },
  punch(g, x, y, r = 520, a = .62) { g.save(); const q = g.createRadialGradient(x, y, r * .35, x, y, r * 1.9); q.addColorStop(0, 'rgba(0,0,0,0)'); q.addColorStop(1, `rgba(10,8,6,${a})`); g.fillStyle = q; g.fillRect(0, 0, 1920, 1080); g.restore(); },
};
