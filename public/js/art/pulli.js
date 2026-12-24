'use strict';
// ===================== Der Wurstwelt-Pulli: 14 Zweien, bunt verteilt, und der Schriftzug =====================
const PULLI = { g: '#f4b62a', d: '#b8541c', r: '#c8321e', w: '#fff6dc' };
// Genau 14 Zweien: [x, y, Größe, Drehung, Farbe] auf einer Fläche von -50…50 × -50…50
const ZWEIEN = [[-37, -33, 15, -.3, 0], [-19, -41, 11, .2, 1], [21, -40, 12, -.15, 0], [38, -31, 15, .28, 1], [-43, -11, 11, .22, 1], [43, -10, 11, -.25, 0], [-7, -26, 12, .12, 1], [11, -22, 10, -.2, 0], [-39, 22, 14, -.18, 0], [-18, 28, 12, .25, 1], [2, 24, 11, -.1, 0], [22, 29, 13, .18, 1], [41, 21, 14, -.26, 0], [-1, 42, 12, .08, 1]];
// Auf dem großen Bild sitzen sie auch auf den Ärmeln: vier auf den Ärmeln, sechs über und vier unter dem Schriftzug
const ZWEIEN_GROSS = [[-68, -34, 21, .3, 0], [-78, 6, 19, .12, 1], [68, -33, 20, -.3, 1], [79, 7, 20, -.1, 0], [-37, -51, 18, -.25, 1], [-14, -41, 17, .15, 0], [14, -44, 19, -.12, 1], [38, -49, 17, .25, 0], [-32, -24, 16, .2, 0], [33, -23, 17, -.18, 1], [-36, 32, 20, -.2, 1], [-12, 42, 17, .18, 0], [13, 32, 19, -.08, 1], [37, 43, 18, .22, 0]];
function zweien2(c, sx, sy, k, L) { c.textAlign = 'center'; c.textBaseline = 'middle'; for (const [x, y, s, a, f] of L || ZWEIEN) { c.save(); c.translate(x * sx, y * sy); c.rotate(a); c.font = `800 ${s * k}px "Baloo 2",sans-serif`; c.fillStyle = f ? PULLI.r : PULLI.w; if (s * k > 7) { c.strokeStyle = f ? '#ffe9b8' : PULLI.d; c.lineWidth = s * k * .14; c.lineJoin = 'round'; c.strokeText('2', 0, 0); } c.fillText('2', 0, 0); c.restore(); } }
function wurstZug(c, y, px, w) { c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `800 ${px}px "Baloo 2",sans-serif`; c.lineJoin = 'round'; c.strokeStyle = PULLI.w; c.lineWidth = px * .26; c.strokeText('Wurstwelt', 0, y, w); c.fillStyle = PULLI.r; c.fillText('Wurstwelt', 0, y, w); }
// Der ganze Pulli von vorn, etwa 200 × 170
function drawPulli(c, x, y, s) {
  c.save(); c.translate(x, y); c.scale(s, s); const body = () => { c.beginPath(); c.moveTo(-24, -78); c.quadraticCurveTo(0, -62, 24, -78); c.lineTo(48, -70); c.quadraticCurveTo(78, -58, 92, 24); c.quadraticCurveTo(95, 38, 88, 44); c.lineTo(68, 48); c.quadraticCurveTo(62, 20, 55, -8); c.quadraticCurveTo(58, 40, 56, 74); c.quadraticCurveTo(0, 86, -56, 74); c.quadraticCurveTo(-58, 40, -55, -8); c.quadraticCurveTo(-62, 20, -68, 48); c.lineTo(-88, 44); c.quadraticCurveTo(-95, 38, -92, 24); c.quadraticCurveTo(-78, -58, -48, -70); c.closePath(); };
  c.fillStyle = 'rgba(60,30,10,.22)'; ell(c, 0, 92, 70, 7); const g = c.createLinearGradient(-90, 0, 90, -20); g.addColorStop(0, '#d8921c'); g.addColorStop(.55, PULLI.g); g.addColorStop(1, '#ffd05a'); c.fillStyle = g; body(); c.fill(); c.save(); c.clip();
  // Strickmaschen
  c.lineWidth = .8; for (let j = 0; j < 38; j++) for (let i = 0; i < 46; i++) { const px = -94 + i * 4.2, py = -78 + j * 4.4; c.strokeStyle = (i + j) % 2 ? 'rgba(160,92,14,.26)' : 'rgba(255,246,200,.36)'; c.beginPath(); c.moveTo(px, py); c.lineTo(px + 1.6, py + 2.6); c.lineTo(px + 3.2, py); c.stroke(); }
  c.fillStyle = 'rgba(110,56,6,.16)'; c.beginPath(); c.moveTo(-55, -8); c.quadraticCurveTo(-46, 30, -50, 80); c.lineTo(-62, 80); c.closePath(); c.fill(); c.beginPath(); c.moveTo(55, -8); c.quadraticCurveTo(48, 30, 50, 80); c.lineTo(62, 80); c.closePath(); c.fill();
  // Bündchen
  for (const [a, b, w, h, r] of [[-60, 66, 120, 20, 0], [-94, 30, 30, 22, -.16], [64, 30, 30, 22, .16]]) { c.save(); c.translate(a + w / 2, b + h / 2); c.rotate(r); c.fillStyle = PULLI.r; c.fillRect(-w / 2, -h / 2, w, h); c.fillStyle = 'rgba(255,255,255,.2)'; for (let i = 0; i < w / 5; i++) c.fillRect(-w / 2 + i * 5, -h / 2, 2, h); c.restore(); } c.restore();
  zweien2(c, 1, 1, 1, ZWEIEN_GROSS); wurstZug(c, 4, 25, 102);
  c.strokeStyle = PULLI.r; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(-23, -77); c.quadraticCurveTo(0, -61, 23, -77); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1.6; for (let i = 0; i < 10; i++) { const u = i / 9, px = -22 + u * 44, py = -77 + Math.sin(u * Math.PI) * 8; seg(c, px, py - 3, px, py + 3); }
  c.strokeStyle = 'rgba(120,60,10,.5)'; c.lineWidth = 1.4; body(); c.stroke(); c.restore();
}
// Auf der Reiterin: kleine Fläche, deshalb ein heller Streifen mit Schriftzug und 14 winzige Zweien
function pulliRider(c) { c.fillStyle = 'rgba(255,240,180,.35)'; for (let i = 0; i < 6; i++) c.fillRect(-9, -22 + i * 4, 18, 1); zweien2(c, .145, .215, .3); c.save(); c.translate(-.4, -10); wurstZug(c, 0, 4.6, 13.6); c.restore(); c.fillStyle = PULLI.r; c.fillRect(-9, -.6, 18, 3); }
// Im Porträt: Ausschnitt der Brust mit Rollkragen
function pulliPortrait(c) {
  c.save(); c.beginPath(); c.moveTo(-60, 104); c.quadraticCurveTo(-58, 52, -22, 46); c.lineTo(22, 46); c.quadraticCurveTo(58, 52, 60, 104); c.closePath(); c.clip(); const g = c.createLinearGradient(-60, 0, 60, 0); g.addColorStop(0, '#dc961e'); g.addColorStop(1, '#ffcb50'); c.fillStyle = g; c.fillRect(-62, 40, 124, 70); c.lineWidth = .7; for (let j = 0; j < 16; j++) for (let i = 0; i < 31; i++) { const px = -62 + i * 4, py = 44 + j * 4; c.strokeStyle = (i + j) % 2 ? 'rgba(160,92,14,.25)' : 'rgba(255,246,200,.35)'; c.beginPath(); c.moveTo(px, py); c.lineTo(px + 1.5, py + 2.4); c.lineTo(px + 3, py); c.stroke(); }
  c.save(); c.translate(0, 82); zweien2(c, 1.06, .52, .92); c.restore(); wurstZug(c, 81, 17, 78); c.restore(); c.strokeStyle = PULLI.r; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-17, 46); c.quadraticCurveTo(0, 62, 17, 46); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 1.4; for (let i = 0; i < 8; i++) { const u = i / 7, px = -16 + u * 32, py = 46 + Math.sin(u * Math.PI) * 8; seg(c, px, py - 2.6, px, py + 2.6); }
}
