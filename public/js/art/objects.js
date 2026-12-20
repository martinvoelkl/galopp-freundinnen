'use strict';
// ===================== Hindernisse, Münzen, Sticker =====================
function drawObs(c, o, w, x, gy, t) {
  const sk = w.obs[o.kind], k = sk[0], c1 = sk[1], v = sk[2];
  const W = o.w, H = o.h, y = gy + (o.dy || 0);
  c.save(); c.translate(x, y);
  if (o.kind !== 'gap') { c.fillStyle = 'rgba(40,20,30,.18)'; ell(c, W / 2, 1, W / 2 + 6, 3.5); }
  if (o.hit && o.kind !== 'gap') { c.globalAlpha = .55; c.translate(0, 4); c.rotate(.2); }
  const OL = 'rgba(40,20,10,.35)';
  const outline = () => { c.strokeStyle = OL; c.lineWidth = 1; c.stroke(); };
  switch (k) {
    case 'bale': c.fillStyle = vgrad(c, -H, 0, shade(c1, .15), shade(c1, -.12)); rrect(c, 0, -H, W, H, 6); c.fill(); outline(); c.strokeStyle = shade(c1, -.22); c.lineWidth = 1.2; for (let i = 1; i < 5; i++) seg(c, 3, -H + i * H / 5, W - 3, -H + i * H / 5 + (i % 2 ? 1 : -1)); c.strokeStyle = '#b5651d'; c.lineWidth = 2.5; seg(c, W * .3, -H, W * .3, 0); seg(c, W * .7, -H, W * .7, 0); break;
    case 'bale2': for (let i = 0; i < 2; i++) { c.fillStyle = vgrad(c, -H, 0, shade(c1, .15), shade(c1, -.12)); rrect(c, i * W / 2, -H, W / 2 - 2, H, 6); c.fill(); outline(); c.strokeStyle = '#b5651d'; c.lineWidth = 2.5; seg(c, i * W / 2 + W / 4, -H, i * W / 2 + W / 4, 0); } break;
    case 'fence': {
      const hi = v === 1 || o.kind === 'high';
      c.fillStyle = vgrad(c, -H - 6, 0, shade(c1, .1), shade(c1, -.15)); c.fillRect(-2, -H - 6, 6, H + 6); c.fillRect(W - 4, -H - 6, 6, H + 6);
      c.strokeStyle = OL; c.lineWidth = .8; c.strokeRect(-2, -H - 6, 6, H + 6); c.strokeRect(W - 4, -H - 6, 6, H + 6);
      const n = hi ? 3 : 2; for (let i = 0; i < n; i++) { const yy = -H + i * (H / n) + 2; for (let s2 = 0; s2 < 4; s2++) { c.fillStyle = s2 % 2 ? '#e8457a' : (c1 === '#ffffff' ? '#ffffff' : shade(c1, .35)); c.fillRect(-6 + s2 * (W + 12) / 4, yy, (W + 12) / 4, 5); } c.fillStyle = 'rgba(0,0,0,.15)'; c.fillRect(-6, yy + 4, W + 12, 1.2); }
      c.fillStyle = shade(c1, -.25); c.fillRect(-4, -H - 8, 10, 3); c.fillRect(W - 6, -H - 8, 10, 3);
      break;
    }
    case 'water': {
      c.fillStyle = shade(w.gr.dirt, -.25); rrect(c, -4, -5, W + 8, 22, 8); c.fill();
      const g = vgrad(c, -3, 15, shade(c1, .2), shade(c1, -.25)); c.fillStyle = g; rrect(c, 0, -3, W, 18, 7); c.fill();
      if (v === 'glow') { const a = (Math.sin(t * 3) + 1) / 2; c.fillStyle = `rgba(200,170,255,${.2 + a * .3})`; rrect(c, 0, -3, W, 18, 7); c.fill(); }
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.5; for (let i = 0; i < 3; i++) { const wx = ((t * 20 + i * W / 3) % W); seg(c, wx, 2 + i * 4, Math.min(W - 3, wx + 10), 2 + i * 4); }
      if (v === 'koi') { c.fillStyle = '#ff8a2a'; ell(c, W * .3 + Math.sin(t * 2) * 8, 8, 6, 2.5); c.fillStyle = '#fff'; ell(c, W * .7 + Math.cos(t * 2) * 8, 6, 5, 2); }
      if (v === 'lotus') { for (const lx of [.25, .7]) { c.fillStyle = '#3c8a4a'; ell(c, W * lx, 2, 6, 2); c.fillStyle = '#ff9ec7'; ell(c, W * lx, -1, 2.5, 3.5); } }
      break;
    }
    case 'canyon': { const g = vgrad(c, -4, 60, '#5b2c1c', '#1f0e08'); c.fillStyle = g; c.beginPath(); c.moveTo(0, -4); c.lineTo(W, -4); c.lineTo(W - 10, 80); c.lineTo(10, 80); c.fill(); break; }
    case 'cloudgap': { const g = vgrad(c, -4, 80, '#9ad0ff', '#e6f4ff'); c.fillStyle = g; c.fillRect(0, -4, W, 90); c.fillStyle = '#fff'; cloud(c, W * .2, 40, .4); break; }
    case 'rock': c.fillStyle = vgrad(c, -H, 0, shade(c1, .15), shade(c1, -.15)); c.beginPath(); c.moveTo(0, 0); c.lineTo(3, -H * .6); c.lineTo(W * .35, -H); c.lineTo(W * .75, -H * .85); c.lineTo(W, -H * .3); c.lineTo(W, 0); c.closePath(); c.fill(); outline(); c.fillStyle = 'rgba(255,255,255,.22)'; c.beginPath(); c.moveTo(W * .3, -H * .9); c.lineTo(W * .5, -H * .9); c.lineTo(W * .35, -H * .5); c.fill(); break;
    case 'log': c.fillStyle = vgrad(c, -H, 0, shade(c1, .18), shade(c1, -.18)); rrect(c, 0, -H, W, H, H / 2); c.fill(); outline(); c.strokeStyle = shade(c1, -.3); c.lineWidth = 1; for (let i = 1; i < 5; i++) seg(c, i * W / 6, -H + 3, i * W / 6 + 6, -H + 6); c.fillStyle = shade(c1, .3); ell(c, W - H / 2, -H / 2, H / 2 - 1, H / 2 - 1); c.strokeStyle = shade(c1, -.2); c.lineWidth = 1.2; c.beginPath(); c.arc(W - H / 2, -H / 2, H / 4, 0, TAU); c.stroke(); break;
    case 'logs': for (let r = 0; r < 2; r++) for (let i = 0; i < 3 - r; i++) { c.fillStyle = c1; circ(c, 10 + i * 22 + r * 11, -9 - r * 16, 10); c.strokeStyle = OL; c.lineWidth = .8; c.beginPath(); c.arc(10 + i * 22 + r * 11, -9 - r * 16, 10, 0, TAU); c.stroke(); c.fillStyle = shade(c1, .3); circ(c, 10 + i * 22 + r * 11, -9 - r * 16, 6); } if (w.snow) { c.fillStyle = '#fff'; ell(c, W / 2, -H + 2, W / 2.2, 4); } break;
    case 'pot': if (v === 'can') { c.fillStyle = vgrad(c, -H, 0, '#e8eef4', '#9aa4b0'); rrect(c, W * .2, -H, W * .6, H, 4); c.fill(); outline(); c.fillStyle = '#9aa4b0'; c.fillRect(W * .15, -H, W * .7, 4); break; }
      c.fillStyle = vgrad(c, -H, 0, shade(v === 'brass' ? '#e0b040' : c1, .15), shade(v === 'brass' ? '#e0b040' : c1, -.18)); c.beginPath(); c.moveTo(W * .3, -H); c.lineTo(W * .7, -H); c.quadraticCurveTo(W * 1.1, -H * .55, W * .65, 0); c.lineTo(W * .35, 0); c.quadraticCurveTo(-W * .1, -H * .55, W * .3, -H); c.fill(); outline(); c.strokeStyle = '#7a3a1a'; c.lineWidth = 2; seg(c, W * .12, -H * .5, W * .88, -H * .5); break;
    case 'column': if (v === 'morris') { c.fillStyle = '#2f5a3a'; c.fillRect(0, -H, W, H); ['#ff6b9a', '#ffd23f', '#6bd3ff'].forEach((col, i) => { c.fillStyle = col; c.fillRect(2, -H + 8 + i * 14, W - 4, 11); }); c.fillStyle = '#2f5a3a'; ell(c, W / 2, -H, W / 2 + 3, 6); } else { c.fillStyle = vgrad(c, 0, 0, c1, c1); c.fillStyle = c1; c.fillRect(2, -H, W - 4, H); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(W * .6, -H, W * .3, H); c.fillStyle = c1; c.fillRect(-2, -H - 4, W + 4, 5); c.fillRect(-2, -4, W + 4, 4); c.strokeStyle = shade(c1, -.15); c.lineWidth = 1.5; for (let i = 1; i < 4; i++) seg(c, i * W / 4, -H + 2, i * W / 4, -4); } break;
    case 'block': c.fillStyle = vgrad(c, -H, 0, shade(c1, .1), shade(c1, -.12)); c.fillRect(0, -H, W, H); c.strokeStyle = shade(c1, -.25); c.lineWidth = 1.5; c.strokeRect(0, -H, W, H); seg(c, 0, -H / 2, W, -H / 2); for (let i = 1; i < 4; i++) seg(c, i * W / 4 + (i % 2) * 8, -H, i * W / 4 + (i % 2) * 8, -H / 2); break;
    case 'castle': c.fillStyle = c1; c.fillRect(2, -H * .6, W - 4, H * .6); c.fillRect(0, -H, W * .3, H); c.fillRect(W * .7, -H, W * .3, H); c.fillStyle = 'rgba(0,0,0,.1)'; c.fillRect(W * .7, -H, W * .1, H); c.fillStyle = shade(c1, -.15); c.fillRect(W * .4, -H * .3, W * .2, H * .3); c.strokeStyle = '#555'; c.lineWidth = 1; seg(c, W * .15, -H, W * .15, -H - 10); c.fillStyle = '#ff6b9a'; c.fillRect(W * .15, -H - 10, 7, 5); break;
    case 'board': c.save(); c.translate(W / 2, -H / 2); c.rotate(.08); c.fillStyle = c1; ell(c, 0, 0, W / 2, H / 2); c.fillStyle = '#fff'; c.fillRect(-1.5, -H / 2 + 4, 3, H - 8); c.fillStyle = '#ffd23f'; ell(c, 0, -H / 4, W / 4, 4); c.restore(); break;
    case 'barrel': c.fillStyle = vgrad(c, 0, 0, c1, c1); c.fillStyle = c1; c.beginPath(); c.moveTo(2, 0); c.quadraticCurveTo(-3, -H / 2, 2, -H); c.lineTo(W - 2, -H); c.quadraticCurveTo(W + 3, -H / 2, W - 2, 0); c.fill(); outline(); c.fillStyle = 'rgba(255,255,255,.15)'; c.fillRect(W * .2, -H + 2, W * .15, H - 4); c.fillStyle = '#5b5b68'; c.fillRect(0, -H * .8, W, 3); c.fillRect(0, -H * .25, W, 3); break;
    case 'wall': c.fillStyle = c1; c.fillRect(0, -H, W, H); c.strokeStyle = shade(c1, -.25); c.lineWidth = 1.5; for (let r = 0; r < Math.ceil(H / 10); r++) { seg(c, 0, -r * 10, W, -r * 10); for (let i = 0; i < 3; i++) seg(c, (i + (r % 2) * .5) * W / 2.5, -r * 10, (i + (r % 2) * .5) * W / 2.5, -r * 10 - 10); } c.fillStyle = shade(c1, .15); c.fillRect(-2, -H - 3, W + 4, 4); break;
    case 'ice': c.fillStyle = 'rgba(190,230,255,.92)'; rrect(c, 0, -H, W, H, 4); c.fill(); outline(); c.strokeStyle = '#ffffff'; c.lineWidth = 2; seg(c, 6, -H + 6, 14, -H + 6); seg(c, 6, -H + 6, 6, -H + 14); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(W * .6, -H + 4, 4, H - 8); break;
    case 'snowman': c.fillStyle = '#fff'; circ(c, W / 2, -12, 13); circ(c, W / 2, -33, 10); circ(c, W / 2, -50, 8); c.fillStyle = 'rgba(150,180,220,.3)'; ell(c, W / 2 + 4, -10, 8, 10); c.fillStyle = '#2a2a3a'; c.fillRect(W / 2 - 7, -66, 14, 9); c.fillRect(W / 2 - 10, -58, 20, 3); c.fillStyle = '#ff8a2a'; c.beginPath(); c.moveTo(W / 2 + 3, -50); c.lineTo(W / 2 + 13, -49); c.lineTo(W / 2 + 3, -47); c.fill(); c.fillStyle = '#2a2a3a'; circ(c, W / 2 + 2, -53, 1.3); circ(c, W / 2 - 3, -53, 1.3); c.fillStyle = '#e63946'; c.fillRect(W / 2 - 9, -43, 18, 4); break;
    case 'cactusO': c.fillStyle = c1; rrect(c, W / 2 - 6, -H, 12, H, 6); c.fill(); rrect(c, W / 2 - 18, -H * .7, 8, H * .4, 4); c.fill(); rrect(c, W / 2 + 10, -H * .8, 8, H * .4, 4); c.fill(); c.fillRect(W / 2 - 14, -H * .36, 10, 5); c.fillRect(W / 2 + 4, -H * .46, 10, 5); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(W / 2 - 3, -H + 4, 2, H - 6); c.fillStyle = '#ff6b9a'; circ(c, W / 2, -H - 2, 3); break;
    case 'lantern': c.fillStyle = c1; c.fillRect(W / 2 - 4, -H * .6, 8, H * .6); c.fillRect(W / 2 - 11, -4, 22, 4); c.fillRect(W / 2 - 9, -H * .78, 18, H * .2); c.fillStyle = '#ffe08a'; c.fillRect(W / 2 - 5, -H * .74, 10, H * .12); c.fillStyle = shade(c1, -.15); c.beginPath(); c.moveTo(W / 2 - 15, -H * .78); c.lineTo(W / 2, -H); c.lineTo(W / 2 + 15, -H * .78); c.fill(); break;
    case 'bamboo': { const n = Math.max(3, Math.round(W / 6)); for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? c1 : shade(c1, -.12); c.fillRect(i * W / n, -H - (i % 2) * 4, W / n - 1, H + (i % 2) * 4); c.fillStyle = shade(c1, -.3); c.fillRect(i * W / n, -H * .5, W / n - 1, 1.5); } c.fillStyle = '#7a5236'; c.fillRect(-2, -H * .7, W + 4, 3); break; }
    case 'mound': c.fillStyle = vgrad(c, -H, 0, shade(c1, .12), shade(c1, -.15)); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(W * .2, -H * .4, W * .38, -H); c.lineTo(W * .58, -H * .92); c.quadraticCurveTo(W * .8, -H * .4, W, 0); c.fill(); outline(); c.fillStyle = shade(c1, -.2); circ(c, W * .45, -H * .5, 2); circ(c, W * .6, -H * .3, 2); break;
    case 'branch': c.strokeStyle = c1; c.lineWidth = 5; c.lineCap = 'round'; seg(c, 0, 0, W / 2, -H); seg(c, W, 0, W / 2, -H); c.lineWidth = 4; seg(c, -6, -H * .6, W + 6, -H * .75); c.lineWidth = 1.5; for (let i = 0; i < 5; i++) seg(c, i * W / 4, -H * .64 - i * 1.4, i * W / 4 + 3, -H * .64 - i * 1.4 - 5); if (w.id === 'canada') { c.fillStyle = '#d8592a'; for (let i = 0; i < 4; i++) ell(c, i * W / 3, -H * .7 - 3, 3, 2); } break;
    case 'root': c.strokeStyle = c1; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 2); c.quadraticCurveTo(W / 2, -H * 1.6, W, 2); c.stroke(); c.strokeStyle = shade(c1, .25); c.lineWidth = 2; c.beginPath(); c.moveTo(3, -1); c.quadraticCurveTo(W / 2, -H * 1.5, W - 3, -1); c.stroke(); break;
    case 'stump': c.fillStyle = vgrad(c, -H, 0, shade(c1, .1), shade(c1, -.15)); c.fillRect(2, -H, W - 4, H); c.fillStyle = shade(c1, .35); ell(c, W / 2, -H, W / 2 - 2, 4); c.fillStyle = '#3cc46b'; ell(c, W - 2, -H * .5, 5, 3, .5); break;
    case 'planter': c.fillStyle = c1; c.beginPath(); c.moveTo(0, -H * .6); c.lineTo(W, -H * .6); c.lineTo(W - 4, 0); c.lineTo(4, 0); c.fill(); for (let i = 0; i < 5; i++) { c.fillStyle = ['#ff6b9a', '#ffd23f', '#ffffff', '#ff8fbf', '#c58cff'][i]; circ(c, 4 + i * (W - 8) / 4, -H * .6 - 4 - (i % 2) * 6, 4.5); } c.fillStyle = '#3c7a4a'; c.fillRect(2, -H * .66, W - 4, 4); break;
    case 'iron': c.fillStyle = c1; c.fillRect(-2, -H * .3, W + 4, 3); c.fillRect(-2, -H * .8, W + 4, 3); for (let i = 0; i < 4; i++) { const xx = i * W / 3; c.fillRect(xx - 1.5, -H, 3, H); c.beginPath(); c.moveTo(xx - 3.5, -H); c.lineTo(xx, -H - 7); c.lineTo(xx + 3.5, -H); c.fill(); } c.fillStyle = '#ffd23f'; for (let i = 0; i < 4; i++) circ(c, i * W / 3, -H - 7, 1.2); break;
    case 'benchO': c.fillStyle = c1; c.fillRect(0, -H * .5, W, 5); c.fillRect(0, -H, W, 4); c.fillRect(0, -H * .78, W, 4); c.fillStyle = '#2a2a3a'; c.fillRect(4, -H * .5, 4, H * .5); c.fillRect(W - 8, -H * .5, 4, H * .5); c.fillRect(2, -H, 3, H * .5); c.fillRect(W - 5, -H, 3, H * .5); break;
    case 'clog': c.fillStyle = vgrad(c, -H, 0, '#ffe066', '#e0a800'); c.beginPath(); c.moveTo(2, 0); c.lineTo(2, -H * .7); c.quadraticCurveTo(6, -H, W * .5, -H * .8); c.quadraticCurveTo(W, -H * .4, W, 0); c.closePath(); c.fill(); outline(); c.fillStyle = '#7a5a2a'; ell(c, W * .3, -H * .7, 6, 3); c.fillStyle = '#ff6b9a'; circ(c, W * .65, -H * .45, 3); break;
    case 'cheese': for (let i = 0; i < 3; i++) { c.fillStyle = vgrad(c, -H, 0, '#ffd85a', '#e8b030'); rrect(c, i * W / 3, -H + (i === 1 ? 0 : 6), W / 3 - 2, H - (i === 1 ? 0 : 6), 8); c.fill(); outline(); c.fillStyle = '#c0392b'; c.fillRect(i * W / 3 + 4, -H / 2, W / 3 - 10, 3); } break;
    case 'mushroomO': c.fillStyle = '#f0e6d8'; c.fillRect(W / 2 - 5, -H * .6, 10, H * .6); c.fillStyle = c1; c.beginPath(); c.arc(W / 2, -H * .6, W / 2 + 2, Math.PI, 0); c.fill(); c.fillStyle = '#fff'; circ(c, W * .35, -H * .75, 3); circ(c, W * .65, -H * .8, 2.4); break;
    case 'crystalO': c.fillStyle = c1; c.beginPath(); c.moveTo(0, 0); c.lineTo(W * .2, -H * .8); c.lineTo(W * .5, -H); c.lineTo(W * .8, -H * .8); c.lineTo(W, 0); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.moveTo(W * .3, -H * .7); c.lineTo(W * .5, -H * .95); c.lineTo(W * .45, -H * .3); c.fill(); sparkles(c, W / 2, -H / 2, W / 2, H / 2, 2, t, '#fff', 3); break;
    case 'cloudO': c.fillStyle = v === 1 ? '#ffe8f4' : '#ffffff'; c.beginPath(); c.arc(W * .3, -H * .45, H * .45, 0, TAU); c.arc(W * .62, -H * .55, H * .55, 0, TAU); c.arc(W * .85, -H * .35, H * .35, 0, TAU); c.rect(W * .1, -H * .4, W * .8, H * .4); c.fill(); c.fillStyle = 'rgba(200,180,240,.3)'; ell(c, W / 2, -2, W / 2, 3); break;
    case 'rainbowO': RAINBOW.forEach((col, i) => { c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.arc(W / 2, 0, H - i * 3, Math.PI, TAU); c.stroke(); }); break;
    case 'starO': c.fillStyle = '#fff3b0'; c.fillRect(W / 2 - 3, -H + 12, 6, H - 12); c.fillStyle = c1; starPath(c, W / 2, -H + 6, 11); sparkles(c, W / 2, -H + 6, 12, 10, 2, t, '#fff', 7); break;
    case 'egg': c.fillStyle = c1; ell(c, W / 2, -H / 2, W / 2, H / 2); outline(); c.strokeStyle = '#ffe066'; c.lineWidth = 3; c.beginPath(); c.moveTo(2, -H * .4); c.quadraticCurveTo(W / 4, -H * .55, W / 2, -H * .4); c.quadraticCurveTo(W * .75, -H * .25, W - 2, -H * .4); c.stroke(); c.fillStyle = '#ff6fa8'; for (let i = 0; i < 3; i++) circ(c, W * (.3 + i * .2), -H * .7, 2); break;
    case 'pumpkin': c.fillStyle = vgrad(c, -H, 0, '#ffa040', '#e06a10'); ell(c, W * .3, -H / 2, W * .3, H / 2); ell(c, W * .7, -H / 2, W * .3, H / 2); ell(c, W / 2, -H / 2, W * .32, H / 2); c.fillStyle = '#3c7a3a'; c.fillRect(W / 2 - 2, -H - 4, 4, 6); break;
    case 'giftbox': c.fillStyle = vgrad(c, -H, 0, shade(c1, .15), shade(c1, -.15)); c.fillRect(0, -H, W, H); c.fillStyle = '#ffd23f'; c.fillRect(W / 2 - 3, -H, 6, H); c.fillRect(0, -H * .55, W, 5); c.beginPath(); c.ellipse(W / 2 - 6, -H - 3, 6, 4, -.4, 0, TAU); c.fill(); c.beginPath(); c.ellipse(W / 2 + 6, -H - 3, 6, 4, .4, 0, TAU); c.fill(); break;
    // bewegte Hindernisse
    case 'bird': drawBird(c, v, c1, W, t, o); break;
    case 'roller': { const r = H / 2, rot = (o.rot || 0); c.translate(W / 2, -r); c.rotate(rot); if (v === 'snow') { c.fillStyle = '#fff'; circ(c, 0, 0, r); c.fillStyle = '#dbe9f7'; circ(c, -r * .3, r * .2, r * .4); } else if (v === 'temari') { c.fillStyle = '#fff'; circ(c, 0, 0, r); c.strokeStyle = c1; c.lineWidth = 3; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(0, 0, r, r * .35, i * 1.05, 0, TAU); c.stroke(); } c.fillStyle = '#7b61ff'; circ(c, 0, 0, 3); } else if (v === 'star') { c.fillStyle = c1; starPath(c, 0, 0, r + 2); c.fillStyle = '#fff3b0'; circ(c, 0, 0, r * .35); } else if (v === 'pumpkin') { c.fillStyle = '#ff8a2a'; circ(c, 0, 0, r); c.strokeStyle = '#d0600a'; c.lineWidth = 1.5; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(0, 0, r * (.3 + i * .3), r, 0, 0, TAU); c.stroke(); } } else { c.strokeStyle = c1; c.lineWidth = 1.6; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(Math.cos(i) * 3, Math.sin(i * 2) * 3, r * (.5 + hash(i) * .5), i, i + 3.5); c.stroke(); } } break; }
    case 'crab': { c.translate(W / 2, 0); const s2 = Math.sin(t * 14) * 2; c.fillStyle = c1; ell(c, 0, -9, 12, 7); c.strokeStyle = c1; c.lineWidth = 2; for (let i = -1; i <= 1; i += 2) for (let j = 0; j < 3; j++) seg(c, i * 8, -6, i * (13 + j * 2), -1 + (j % 2 ? s2 : -s2)); c.lineWidth = 3; seg(c, -9, -12, -15, -20); seg(c, 9, -12, 15, -20); ell(c, -16, -22, 4, 3); ell(c, 16, -22, 4, 3); c.fillStyle = '#fff'; circ(c, -4, -17, 2.5); circ(c, 4, -17, 2.5); c.fillStyle = '#222'; circ(c, -4, -17, 1.2); circ(c, 4, -17, 1.2); break; }
    case 'quad': drawQuad(c, v, c1, W, t, o); break;
    case 'frog': { const hp = Math.max(0, Math.sin(t * 5 + o.x)) * 12; c.translate(W / 2, -hp); c.fillStyle = c1; ell(c, 0, -8, 11, 8); circ(c, -5, -15, 4); circ(c, 5, -15, 4); c.fillStyle = '#fff'; circ(c, -5, -16, 2.4); circ(c, 5, -16, 2.4); c.fillStyle = '#222'; circ(c, -5, -16, 1.2); circ(c, 5, -16, 1.2); c.fillStyle = shade(c1, -.2); ell(c, -9, -2, 5, 2.5); ell(c, 9, -2, 5, 2.5); break; }
    case 'roo': case 'bunny': { const hp = Math.max(0, Math.sin(t * 6 + o.x)) * 16; c.translate(W / 2, -hp); const col = c1; c.fillStyle = col; ell(c, 2, -12, 8, 11, -.3); ell(c, -6, -24, 5, 4.5); if (k === 'roo') { c.beginPath(); c.moveTo(-7, -28); c.lineTo(-6, -35); c.lineTo(-3, -28); c.fill(); c.lineWidth = 4; c.strokeStyle = col; c.beginPath(); c.moveTo(8, -6); c.quadraticCurveTo(18, -2, 22, 2); c.stroke(); } else { ell(c, -7, -32, 1.8, 6); ell(c, -4, -32, 1.8, 6); c.fillStyle = '#fff'; circ(c, 10, -10, 3.5); } c.fillStyle = '#222'; circ(c, -8, -25, 1.1); c.fillStyle = shade(col, -.1); ell(c, 4, -1, 7, 2.5); break; }
  }
  c.restore();
}
function drawBird(c, kind, col, W, t, o) {
  const hop = Math.abs(Math.sin(t * 9 + o.x)) * 3; c.translate(W / 2, -hop);
  if (kind === 'puffin') { c.fillStyle = '#2a2a30'; ell(c, 0, -11, 9, 10); c.fillStyle = '#ffffff'; ell(c, -3, -9, 5, 7); ell(c, -5, -20, 5, 4.5); c.fillStyle = '#2a2a30'; ell(c, -2, -22, 5, 3); c.fillStyle = '#ff8a2a'; c.beginPath(); c.moveTo(-9, -20); c.lineTo(-16, -18); c.lineTo(-9, -15); c.fill(); c.strokeStyle = '#ff8a2a'; c.lineWidth = 2; seg(c, -2, -2, -3, 0); seg(c, 3, -2, 4, 0); return; }
  if (kind === 'peacock') { const f = (Math.sin(t * 2) + 1) / 2; for (let i = 0; i < 7; i++) { c.save(); c.translate(6, -10); c.rotate(-1.2 + i * .33 * (.6 + f * .4)); c.fillStyle = '#2a8a6a'; ell(c, 0, -14, 3.5, 12); c.fillStyle = '#3a6ad0'; circ(c, 0, -22, 2.4); c.restore(); } c.fillStyle = '#2a6ab0'; ell(c, 0, -10, 7, 8); ell(c, -5, -20, 3.5, 4); c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(-8, -20); c.lineTo(-12, -19); c.lineTo(-8, -18); c.fill(); return; }
  if (kind === 'rhea') { c.fillStyle = col; ell(c, 0, -22, 12, 9); c.lineWidth = 3; c.strokeStyle = col; seg(c, -8, -26, -12, -40); ell(c, -13, -42, 3.5, 3); c.strokeStyle = '#8a7a6a'; c.lineWidth = 2; const s2 = Math.sin(t * 14) * 3; seg(c, -2, -14, -4 + s2, 0); seg(c, 3, -14, 5 - s2, 0); return; }
  c.fillStyle = col; ell(c, 0, -10, 10, 8); ell(c, -8, -18, 6, 6);
  if (kind === 'chicken') { c.fillStyle = '#e63946'; c.beginPath(); c.moveTo(-10, -24); c.lineTo(-8, -28); c.lineTo(-6, -24); c.fill(); }
  if (kind === 'duck') { c.fillStyle = '#3c8a4a'; ell(c, -8, -19, 6, 5.5); }
  c.fillStyle = '#ffb02e'; c.beginPath(); c.moveTo(-14, -18); c.lineTo(-19, -16); c.lineTo(-14, -15); c.fill();
  c.fillStyle = '#222'; circ(c, -9, -19, 1.2);
  c.strokeStyle = '#ffb02e'; c.lineWidth = 2; seg(c, -2, -3, -3 + Math.sin(t * 18) * 2, 0); seg(c, 3, -3, 4 - Math.sin(t * 18) * 2, 0);
  c.fillStyle = shade(col, -.15); ell(c, 4, -11, 6, 4, -.4);
}
function drawQuad(c, kind, col, W, t, o) {
  c.translate(W / 2, 0); const s2 = Math.sin(t * 10 + o.x) * .35;
  const legs = kind === 'panda' ? '#1f1f24' : kind === 'raccoon' ? '#4a4a52' : kind === 'sheep' ? '#2b2b2b' : '#6a4a32';
  c.strokeStyle = legs; c.lineWidth = 3; seg(c, -7, -10, -7 + s2 * 6, 0); seg(c, 7, -10, 7 - s2 * 6, 0);
  if (kind === 'sheep') { c.fillStyle = col; for (let i = 0; i < 7; i++) circ(c, -9 + (i % 4) * 6, -16 + Math.floor(i / 4) * 6, 5.5); c.fillStyle = '#2b2b2b'; ell(c, -14, -17, 5, 4.5, -.3); c.fillStyle = '#fff'; circ(c, -15, -18, 1.3); return; }
  if (kind === 'panda') { c.fillStyle = '#ffffff'; ell(c, 0, -14, 13, 9); c.fillStyle = '#1f1f24'; ell(c, -2, -14, 6, 9.5); circ(c, -14, -24, 3); circ(c, -8, -25, 3); c.fillStyle = '#ffffff'; circ(c, -12, -18, 7); c.fillStyle = '#1f1f24'; ell(c, -14, -18, 2, 2.6); ell(c, -9, -18, 2, 2.6); return; }
  c.fillStyle = col; ell(c, 0, -14, 13, 7.5);
  c.fillStyle = kind === 'raccoon' ? '#8a8a92' : shade(col, -.25); ell(c, -14, -17, 5, 4.5, -.3);
  if (kind === 'raccoon') { c.fillStyle = '#2a2a30'; ell(c, -15, -18, 4, 1.8); c.strokeStyle = '#2a2a30'; c.lineWidth = 3; for (let i = 0; i < 3; i++) seg(c, 12 + i * 3, -14, 13 + i * 3, -10); }
  if (kind === 'warthog') { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(-17, -15); c.lineTo(-20, -20); c.lineTo(-16, -17); c.fill(); }
  if (kind === 'goat') { c.strokeStyle = '#8a7a6a'; c.lineWidth = 2; seg(c, -13, -21, -10, -26); c.fillStyle = col; ell(c, -16, -12, 1.5, 3); }
  c.fillStyle = '#fff'; circ(c, -15, -18, 1.3); c.fillStyle = '#222'; circ(c, -15.4, -18, .7);
}
function drawCoin(c, x, y, t, s) {
  const sx = Math.abs(Math.cos(t * 4 + x * .02)) * .8 + .2; s = s || 1;
  c.save(); c.translate(x, y); c.scale(sx * s, s);
  c.fillStyle = '#d88a00'; circ(c, 0, .6, 8.2); c.fillStyle = vgrad(c, -7, 7, '#ffe680', '#f5b400'); circ(c, 0, 0, 7.4);
  c.strokeStyle = '#d88a00'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-3, 3.5); c.lineTo(-3, 0); c.arc(0, 0, 3, Math.PI, 0); c.lineTo(3, 3.5); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.75)'; ell(c, -3, -3.5, 1.6, 2.6, .6);
  c.restore();
}
function drawGem(c, x, y, t) { c.save(); c.translate(x, y + Math.sin(t * 3 + x) * 2); c.fillStyle = '#3fd6c6'; c.beginPath(); c.moveTo(-8, -3); c.lineTo(-4, -8); c.lineTo(4, -8); c.lineTo(8, -3); c.lineTo(0, 9); c.fill(); c.fillStyle = '#22a596'; c.beginPath(); c.moveTo(-8, -3); c.lineTo(8, -3); c.lineTo(0, 9); c.fill(); c.fillStyle = '#9af5ea'; c.beginPath(); c.moveTo(-4, -8); c.lineTo(0, -3); c.lineTo(4, -8); c.fill(); sparkle(c, 6, -8, 3 + Math.sin(t * 6) * 1.5, '#fff'); c.restore(); }

// ---------- Sticker ----------
const STICK_CACHE = {};
function motif(c, m, x, y, s, t) {
  c.save(); c.translate(x, y); c.scale(s, s);
  switch (m) {
    case 'snowflake': c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.lineCap = 'round'; for (let i = 0; i < 6; i++) { c.save(); c.rotate(i * Math.PI / 3); seg(c, 0, 0, 0, -22); seg(c, 0, -12, -6, -18); seg(c, 0, -12, 6, -18); c.restore(); } break;
    case 'heart': c.fillStyle = '#ff5fa2'; heartPath(c, 0, 2, 16); c.fillStyle = 'rgba(255,255,255,.5)'; circ(c, -8, -6, 4); break;
    case 'blossom': for (let i = 0; i < 5; i++) { c.fillStyle = '#ffc7da'; ell(c, Math.cos(i * 1.26) * 10, Math.sin(i * 1.26) * 10, 9, 7, i * 1.26); } c.fillStyle = '#ffd23f'; circ(c, 0, 0, 5); break;
    case 'egg': c.fillStyle = '#c9a7f0'; ell(c, 0, 0, 14, 19); c.strokeStyle = '#ffe066'; c.lineWidth = 3; seg(c, -13, -3, 13, -3); c.strokeStyle = '#7fdcc4'; seg(c, -12, 6, 12, 6); break;
    case 'flower': for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ff9ec7' : '#ff6fa8'; ell(c, Math.cos(i * .785) * 11, Math.sin(i * .785) * 11, 7, 5, i * .785); } c.fillStyle = '#fff3b0'; circ(c, 0, 0, 6); break;
    case 'sun': c.fillStyle = '#ffd23f'; circ(c, 0, 0, 12); for (let i = 0; i < 10; i++) { c.save(); c.rotate(i * .628); c.fillRect(-2, -22, 4, 7); c.restore(); } break;
    case 'shell': c.fillStyle = '#ffb3c6'; c.beginPath(); c.moveTo(0, 14); c.lineTo(-18, -6); c.quadraticCurveTo(0, -24, 18, -6); c.closePath(); c.fill(); c.strokeStyle = '#ff8fa8'; c.lineWidth = 1.5; for (let i = -2; i <= 2; i++) seg(c, 0, 14, i * 8, -14 + Math.abs(i) * 3); break;
    case 'shooting': c.strokeStyle = 'rgba(255,240,180,.7)'; c.lineWidth = 3; seg(c, -22, 14, 4, -4); c.fillStyle = '#ffe066'; starPath(c, 8, -8, 12); break;
    case 'apple': c.fillStyle = '#e63946'; ell(c, -5, 2, 11, 13); ell(c, 5, 2, 11, 13); c.strokeStyle = '#6b3f22'; c.lineWidth = 2.5; seg(c, 0, -10, 2, -18); c.fillStyle = '#3cc46b'; ell(c, 7, -15, 6, 3, -.4); break;
    case 'pumpkin': c.fillStyle = '#ff8a2a'; ell(c, -8, 2, 10, 13); ell(c, 8, 2, 10, 13); ell(c, 0, 2, 11, 14); c.fillStyle = '#3b1f4a'; c.beginPath(); c.moveTo(-8, -2); c.lineTo(-4, 3); c.lineTo(-12, 3); c.fill(); c.beginPath(); c.moveTo(8, -2); c.lineTo(12, 3); c.lineTo(4, 3); c.fill(); c.fillRect(-7, 8, 14, 3); c.fillStyle = '#3c7a3a'; c.fillRect(-2, -14, 4, 5); break;
    case 'lantern': c.fillStyle = '#ffd23f'; ell(c, 0, 2, 12, 16); c.fillStyle = '#ff8a2a'; ell(c, 0, 2, 7, 11); c.strokeStyle = '#5a3a22'; c.lineWidth = 2; seg(c, 0, -14, 0, -24); seg(c, -10, -24, 10, -24); break;
    case 'tree': for (let i = 0; i < 3; i++) { c.fillStyle = '#2f7a4a'; c.beginPath(); c.moveTo(-18 + i * 4, 12 - i * 10); c.lineTo(0, -10 - i * 10); c.lineTo(18 - i * 4, 12 - i * 10); c.fill(); } c.fillStyle = '#ffd23f'; starPath(c, 0, -32, 6); c.fillStyle = '#e63946'; circ(c, -6, 4, 2); circ(c, 7, -4, 2); break;
    case 'horseshoe': c.strokeStyle = '#ffc53d'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(-12, -14); c.lineTo(-12, 2); c.arc(0, 2, 12, Math.PI, 0, true); c.lineTo(12, -14); c.stroke(); break;
    case 'star': c.fillStyle = '#ffd23f'; starPath(c, 0, 0, 20); break;
    case 'clover': c.fillStyle = '#3cc46b'; for (const [a, b] of [[-7, -7], [7, -7], [-7, 7], [7, 7]]) circ(c, a, b, 8); break;
    case 'crown': c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(-18, 12); c.lineTo(-16, -10); c.lineTo(-6, 0); c.lineTo(0, -16); c.lineTo(6, 0); c.lineTo(16, -10); c.lineTo(18, 12); c.fill(); c.fillStyle = '#ff6fa8'; circ(c, 0, 2, 3); break;
    case 'unicorn': drawHorse(c, { x: -38, y: 64, s: .9, h: { coat: '#ffffff', mane: 'rainbow', pat: 'plain' }, mode: 'stand', t: 1, noShadow: 1 }); c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(-2, -24); c.lineTo(2, -24); c.lineTo(4, -40); c.fill(); break;
    case 'rainbow': RAINBOW.forEach((col, i) => { c.strokeStyle = col; c.lineWidth = 3.5; c.beginPath(); c.arc(0, 10, 22 - i * 3.5, Math.PI, TAU); c.stroke(); }); break;
    case 'moon': c.fillStyle = '#ffe066'; circ(c, 0, 0, 16); c.fillStyle = '#5a3a9a'; circ(c, 8, -5, 14); break;
    case 'butterfly': c.fillStyle = '#ff9ed2'; ell(c, -10, -6, 10, 8, -.5); ell(c, 10, -6, 10, 8, .5); c.fillStyle = '#a78bff'; ell(c, -8, 8, 7, 6, .4); ell(c, 8, 8, 7, 6, -.4); c.fillStyle = '#3b1f4a'; ell(c, 0, 0, 2, 11); break;
    case 'feather': c.fillStyle = '#7fdcc4'; c.beginPath(); c.moveTo(-14, 16); c.quadraticCurveTo(-10, -10, 14, -18); c.quadraticCurveTo(6, 4, -14, 16); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 1.5; seg(c, -14, 16, 12, -16); break;
    case 'gem': drawGem(c, 0, 0, 1); c.scale(2, 2); break;
    case 'trophy': c.fillStyle = '#ffc53d'; c.beginPath(); c.moveTo(-12, -16); c.lineTo(12, -16); c.lineTo(10, 0); c.quadraticCurveTo(0, 8, -10, 0); c.fill(); c.fillRect(-3, 4, 6, 8); c.fillStyle = '#8a5530'; c.fillRect(-10, 12, 20, 5); break;
    case 'friends': c.fillStyle = '#ff8fbf'; heartPath(c, 0, -2, 9); drawGirl(c, -14, 6, .18, GIRLS.leni, { t: 1 }); drawGirl(c, 14, 6, .18, GIRLS.lucie, { t: 1 }); break;
  }
  c.restore();
}
function stickerImg(id) {
  if (STICK_CACHE[id]) return STICK_CACHE[id];
  const s = STICKER[id], cv = document.createElement('canvas'), W = 120, H = 150, k = 1.5; cv.width = W * k; cv.height = H * k;
  const c = cv.getContext('2d'); c.scale(k, k);
  const glitter = s.kind === 'glitter';
  c.fillStyle = glitter ? rainbowGrad(c, 0, 0, W, H) : '#ffffff'; rrect(c, 2, 2, W - 4, H - 4, 14); c.fill();
  c.save(); rrect(c, 8, 8, W - 16, H - 36, 10); c.clip();
  if (s.kind === 'land') { drawScene(c, WORLDS[s.wi], 400 + s.wi * 211, W, H - 36, 96, 2, { rail: false }); }
  else if (s.kind === 'breed') { c.fillStyle = vgrad(c, 8, H - 28, '#dff3ff', '#eaf9e4'); c.fillRect(0, 0, W, H); const H0 = HORSE[s.h]; drawHorse(c, { x: 50, y: 108, s: .9, h: H0, mode: 'stand', t: 1, noShadow: 1 }); }
  else if (s.kind.startsWith('ev_')) {
    const ev = EVENTS.find(e => e.id === s.ev), w = eventWorld(ev), it = EVENT_ITEMS[ev.id];
    if (s.kind === 'ev_land') drawScene(c, w, 700, W, H - 36, 96, 2, { rail: false });
    else { c.fillStyle = vgrad(c, 0, H, shade(ev.col, .55), shade(ev.col, .2)); c.fillRect(0, 0, W, H); }
    if (s.kind === 'ev_horse') { const pad = it.find(r => r[0] === 'pad') || it[2]; drawHorse(c, { x: 54, y: 108, s: .8, h: HORSE.hafi, mode: 'stand', t: 1, saddled: true, eq: { pad: ITEMS[pad[1]] || ITEMS.d2, sattel: ITEMS.s2, trense: ITEMS.t2, mane: ITEMS[it[2][1]].slot === 'mane' ? ITEMS[it[2][1]] : null }, noShadow: 1 }); }
    if (s.kind === 'ev_motif') { motif(c, ev.motif, W / 2, 62, 1.6, 1); sparkles(c, W / 2, 60, 44, 40, 5, 1, '#fff', 3); }
    if (s.kind === 'ev_girl') { const g = Object.assign({}, GIRLS.leni, { top: ITEMS[it[1][1]].c1 }); drawGirl(c, W / 2, 74, .62, g, { t: 1, helm: ITEMS[it[0][1]].slot === 'helm' ? ITEMS[it[0][1]] : null }); }
  } else if (glitter) { c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(0, 0, W, H); motif(c, s.m, W / 2, 62, 1.7, 1); sparkles(c, W / 2, 60, 46, 44, 9, 1.3, '#ffd23f', 7); }
  c.restore();
  c.fillStyle = glitter ? '#ffffff' : '#3b1f4a'; c.font = '800 12px "Baloo 2",sans-serif'; c.textAlign = 'center';
  const name = s.n.length > 17 ? s.n.slice(0, 16) + '…' : s.n; c.fillText(name, W / 2, H - 14);
  return STICK_CACHE[id] = cv.toDataURL('image/png');
}
