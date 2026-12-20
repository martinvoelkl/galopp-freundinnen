'use strict';
// ===================== Zeichen-Grundlagen =====================
const TAU = Math.PI * 2;
function seg(c, x1, y1, x2, y2) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
function ell(c, x, y, rx, ry, a) { c.beginPath(); c.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), a || 0, 0, TAU); c.fill(); }
function rrect(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
const RAINBOW = ['#ff6b9a', '#ffb34d', '#ffe066', '#7be07b', '#6bd3ff', '#b48cff'];
function rainbowGrad(c, x0, y0, x1, y1) { const g = c.createLinearGradient(x0, y0, x1, y1); RAINBOW.forEach((col, i) => g.addColorStop(i / 5, col)); return g; }
function vgrad(c, y0, y1, a, b) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
function shade(hex, f) {
  if (!hex || hex[0] !== '#') return hex;
  let n = parseInt(hex.slice(1), 16), r = n >> 16, g = n >> 8 & 255, b = n & 255;
  if (f < 0) { r *= 1 + f; g *= 1 + f; b *= 1 + f; } else { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; }
  return 'rgb(' + (r | 0) + ',' + (g | 0) + ',' + (b | 0) + ')';
}
function rgba(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; }
function hash(n) { n = Math.imul(n ^ 0x5bd1e995, 0x27d4eb2d); n ^= n >>> 15; n = Math.imul(n, 0x165667b1); return ((n ^ n >>> 13) >>> 0) / 4294967296; }
function lum(hex) { if (!hex || hex[0] !== '#') return .5; const n = parseInt(hex.slice(1), 16); return ((n >> 16) * .299 + (n >> 8 & 255) * .587 + (n & 255) * .114) / 255; }
// sanft zulaufendes Rohr (Beine, Arme)
function tube(c, x1, y1, w1, x2, y2, w2) {
  const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  c.beginPath();
  c.moveTo(x1 + nx * w1 / 2, y1 + ny * w1 / 2); c.lineTo(x2 + nx * w2 / 2, y2 + ny * w2 / 2);
  c.arc(x2, y2, w2 / 2, Math.atan2(ny, nx), Math.atan2(ny, nx) + Math.PI);
  c.lineTo(x1 - nx * w1 / 2, y1 - ny * w1 / 2);
  c.arc(x1, y1, w1 / 2, Math.atan2(-ny, -nx), Math.atan2(-ny, -nx) + Math.PI);
  c.closePath(); c.fill();
}
function bez(p0, p1, p2, p3, u) { const a = 1 - u; return [a * a * a * p0[0] + 3 * a * a * u * p1[0] + 3 * a * u * u * p2[0] + u * u * u * p3[0], a * a * a * p0[1] + 3 * a * a * u * p1[1] + 3 * a * u * u * p2[1] + u * u * u * p3[1]]; }
// Haarsträhne / Blatt: von (x,y) in Richtung (dx,dy)
function strand(c, x, y, dx, dy, w, bend) {
  const l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, mx = x + dx * .5 + nx * bend, my = y + dy * .5 + ny * bend;
  c.beginPath(); c.moveTo(x + nx * w / 2, y + ny * w / 2);
  c.quadraticCurveTo(mx + nx * w * .35, my + ny * w * .35, x + dx, y + dy);
  c.quadraticCurveTo(mx - nx * w * .35, my - ny * w * .35, x - nx * w / 2, y - ny * w / 2);
  c.closePath(); c.fill();
}
function sparkle(c, x, y, r, col) {
  c.fillStyle = col || '#fff'; c.beginPath();
  c.moveTo(x, y - r); c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r); c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r); c.fill();
}
function sparkles(c, x, y, rx, ry, n, t, col, seed) {
  for (let i = 0; i < n; i++) {
    const a = (Math.sin(t * 3 + i * 1.7 + (seed || 0)) + 1) / 2; if (a < .35) continue;
    sparkle(c, x + (hash(i * 13 + (seed || 0)) - .5) * rx * 2, y + (hash(i * 31 + 7 + (seed || 0)) - .5) * ry * 2, 1 + a * 2.6, col);
  }
}
function heartPath(c, x, y, s) { c.beginPath(); c.moveTo(x, y + s * .9); c.bezierCurveTo(x - s * 1.6, y - s * .2, x - s * .6, y - s * 1.3, x, y - s * .4); c.bezierCurveTo(x + s * .6, y - s * 1.3, x + s * 1.6, y - s * .2, x, y + s * .9); c.fill(); }
function starPath(c, x, y, r, inner) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * (inner || .45) : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); }
function cloud(c, x, y, s) { c.beginPath(); c.arc(x, y, 14 * s, 0, TAU); c.arc(x + 16 * s, y - 7 * s, 17 * s, 0, TAU); c.arc(x + 34 * s, y, 13 * s, 0, TAU); c.rect(x, y - 2 * s, 34 * s, 14 * s); c.fill(); }
function itemPaint(c, it, x0, y0, x1, y1) { return it && it.fx === 'rainbow' ? rainbowGrad(c, x0, y0, x1, y1) : (it ? it.c1 : '#999'); }
function patternDots(c, it, x, y, w, h, t, seed) {
  if (!it) return; const fx = it.fx;
  if (fx === 'dots' || fx === 'hearts' || fx === 'stars' || fx === 'snow' || fx === 'flowers2') {
    c.fillStyle = it.c2;
    for (let i = 0; i < 7; i++) { const px = x + hash(i * 7 + seed) * w, py = y + hash(i * 11 + seed + 3) * h; if (fx === 'dots') circ(c, px, py, 1.4); else if (fx === 'hearts') heartPath(c, px, py, 1.7); else if (fx === 'snow') starPath(c, px, py, 2, .3); else if (fx === 'flowers2') { for (let k = 0; k < 5; k++) circ(c, px + Math.cos(k * 1.26) * 1.4, py + Math.sin(k * 1.26) * 1.4, 1); } else starPath(c, px, py, 2.3); }
  } else if (fx === 'glitter' || fx === 'fairy') sparkles(c, x + w / 2, y + h / 2, w / 2, h / 2, 5, t, fx === 'fairy' ? '#fff3b0' : '#ffffff', seed);
  else if (fx === 'stripes') { c.fillStyle = it.c2; for (let i = 0; i < 3; i++) c.fillRect(x, y + h * (i + .5) / 3.4, w, h / 9); }
  else if (fx === 'checks') { c.fillStyle = it.c2; for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) c.fillRect(x + i * w / 5, y + j * h / 3, w / 5, h / 3); }
}
