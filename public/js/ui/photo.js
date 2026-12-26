'use strict';
// ===================== 2.1: Fotobox – Fotos vom eigenen Pferd =====================
const PHOTO_W = 480, PHOTO_H = 360;
function photoBgs() {
  const o = [{ k: 'stall', n: 'Stall' }];
  WORLDS.forEach((w, i) => { if (worldOpen(i)) o.push({ k: 'w' + i, n: w.n }); });
  o.push({ k: 'event', n: eventNow().n });
  return o;
}
const PBACK = { key: '', v: null };
function photoBack(w, bg, seed, iw, ih) { const key = [bg, seed, iw | 0, ih | 0].join('|'); if (PBACK.key !== key) { PBACK.v = still2(w, [1, 0, 2, 3, 4][seed % 5], iw, ih, 2, { z: .92, g: .8, cx: 200 + seed * 260 }); PBACK.key = key; } return PBACK.v; }
function drawPhoto(c, W, H, o, t) {
  const hs = horseState(), def = hs.def, pad = o.frame === 'polaroid' ? 16 : o.frame === 'none' ? 0 : 22, bottom = o.frame === 'polaroid' ? 62 : pad;
  const iw = W - pad * 2, ih = H - pad - bottom;
  c.save(); c.beginPath(); c.rect(pad, pad, iw, ih); c.clip(); c.translate(pad, pad);
  const gy = ih - 34;
  if (o.bg === 'stall') drawStallBg(c, iw, ih, t, hs.name);
  else { const w = o.bg === 'event' ? eventWorld(eventNow()) : WORLDS[+String(o.bg).slice(1)] || WORLDS[0]; const im = photoBack(w, o.bg, o.seed || 0, iw, ih); c.drawImage(im, 0, 0, iw, ih); }
  const foal = !!hs.foal, rider = o.rider && !foal, sc = (foal ? 1.1 : 1.45) * Math.min(1, iw / 430), y = o.bg === 'stall' ? ih - 30 : gy;
  const tf = FIGUR[o.pose] && !foal; if (tf) drawTanz(c, tanzFoto(o.pose), iw * (o.pose === 'jury' ? .36 : .5), y, sc * 1.12 * (def.size || 1), { h: def, eq: gearFrom(lookEq(), S.custom), saddled: !!o.rider, aura: maxRarEq(), glow: def.glow }, t);
  else drawHorse(c, { x: iw * .5 + (o.pose === 'run' ? -10 : -4), y: y - (o.pose === 'jump' ? 38 : 0), s: sc, mode: FIGUR[o.pose] ? 'stand' : o.pose || 'stand', ph: o.pose === 'run' ? .75 : 0, h: def, eq: gearFrom(lookEq(), S.custom), saddled: rider, rider: rider ? { girl: meLook(), eq: clothFrom(S.eq), face: 'smile' } : null, t, aura: maxRarEq(), glow: def.glow });
  c.restore();
  // Rahmen
  c.save();
  if (o.frame === 'polaroid') { c.fillStyle = '#fffdf8'; c.beginPath(); c.rect(0, 0, W, H); c.rect(pad, pad, iw, ih); c.fill('evenodd'); }
  if (o.frame === 'gold') {
    const g = c.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#b8860b'); g.addColorStop(.3, '#ffe27a'); g.addColorStop(.55, '#c9971f'); g.addColorStop(.8, '#ffe9a3'); g.addColorStop(1, '#a7740a');
    c.fillStyle = g; c.beginPath(); c.rect(0, 0, W, H); c.rect(pad, pad, iw, ih); c.fill('evenodd');
    c.strokeStyle = '#7a5208'; c.lineWidth = 2; c.strokeRect(pad - 2, pad - 2, iw + 4, ih + 4); c.strokeStyle = 'rgba(255,255,255,.6)'; c.strokeRect(5, 5, W - 10, H - 10);
  }
  if (o.frame === 'hearts' || o.frame === 'stars' || o.frame === 'flowers') {
    c.fillStyle = { hearts: '#ffd6e7', stars: '#2b2a6a', flowers: '#e9f8df' }[o.frame]; c.beginPath(); c.rect(0, 0, W, H); c.rect(pad, pad, iw, ih); c.fill('evenodd');
    const step = 30, pts = [];
    for (let x = 11; x < W; x += step) { pts.push([x, 11]); pts.push([x, H - 11]); }
    for (let y = 11 + step; y < H - step / 2; y += step) { pts.push([11, y]); pts.push([W - 11, y]); }
    pts.forEach(([x, y], i) => {
      if (o.frame === 'hearts') { c.fillStyle = ['#ff5fa2', '#ff8fbf', '#e8457a'][i % 3]; heartPath(c, x, y, 7); }
      else if (o.frame === 'stars') { c.fillStyle = ['#ffd23f', '#fff4b0', '#ffb300'][i % 3]; starPath(c, x, y, 8); }
      else { const col = ['#ff9ec7', '#ffd23f', '#b79cff', '#ffffff'][i % 4]; c.fillStyle = col; for (let k = 0; k < 5; k++) { const a = k * 1.2566; c.beginPath(); c.arc(x + Math.cos(a) * 4.5, y + Math.sin(a) * 4.5, 3.8, 0, 7); c.fill(); } c.fillStyle = '#ffb300'; c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill(); }
    });
  }
  // Beschriftung
  const cap = (o.cap || '').trim();
  if (cap) {
    c.font = `800 ${o.frame === 'polaroid' ? 30 : 24}px "Baloo 2", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
    if (o.frame === 'polaroid') { c.fillStyle = '#3b1f4a'; c.fillText(cap, W / 2, H - bottom / 2 + 2, W - 40); }
    else {
      const tw = Math.min(W - 60, c.measureText(cap).width + 36), by = pad + 28;
      c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.roundRect ? c.roundRect(W / 2 - tw / 2, by - 18, tw, 36, 18) : c.rect(W / 2 - tw / 2, by - 18, tw, 36); c.fill();
      c.fillStyle = '#3b1f4a'; c.fillText(cap, W / 2, by + 1, W - 80);
    }
  }
  c.restore();
}
function openPhoto() {
  const hs = horseState(); if (!S.photo.cap) S.photo.cap = hs.name;
  const o = Object.assign({}, S.photo, { seed: 0 }), bgs = photoBgs();
  if (!bgs.some(b => b.k === o.bg)) o.bg = 'stall';
  if (o.cap !== hs.name && S.photo.capFor !== S.active) o.cap = hs.name;
  const opt = (k, list) => list.map(([v, n]) => `<button class="chip ${String(o[k]) === String(v) ? 'on' : ''}" data-pk="${k}" data-v="${v}">${esc(n)}</button>`).join('');
  const html = () => `<h2>Fotobox</h2><canvas class="photoc" width="${PHOTO_W * 2}" height="${PHOTO_H * 2}"></canvas>
    <b>Hintergrund</b><div class="lpick">${opt('bg', bgs.map(b => [b.k, b.n]))}</div>
    <b>Pose</b><div class="lpick">${opt('pose', [['stand', 'Stehen'], ['run', 'Galopp'], ['jump', 'Sprung']].concat(hs.foal ? [] : DRESSUR.map(d => [d.id, d.n])))}${hs.foal ? '' : opt('rider', [[1, 'Mit mir'], [0, 'Nur das Pferd']])}</div>
    <b>Rahmen</b><div class="lpick">${opt('frame', FRAMES.map(f => [f.id, f.n]))}</div>
    <b>Beschriftung</b><input class="field pcap" maxlength="24" value="${esc(o.cap)}" autocomplete="off">
    <div class="acts two"><button class="btn ghost" data-m="x">Schließen</button><button class="btn" data-m="save">${ico('camera', '#fff')} Speichern</button></div>`;
  let m;
  const draw = () => { const cv = m.querySelector('.photoc'), c = cv.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); c.clearRect(0, 0, PHOTO_W, PHOTO_H); drawPhoto(c, PHOTO_W, PHOTO_H, o, 2.4); };
  m = modal(html(), {
    cls: 'wide photom', now: true,
    open: mm => {
      m = mm; draw();
      mm.querySelector('.sheet').addEventListener('click', e => {
        const b = e.target.closest('[data-pk]'); if (!b) return;
        const k = b.dataset.pk; o[k] = k === 'rider' ? +b.dataset.v : b.dataset.v; if (k === 'bg') o.seed = (o.seed + 1) % 7;
        mm.querySelectorAll(`[data-pk="${k}"]`).forEach(x => x.classList.toggle('on', x === b)); SFX.pop(); draw();
      });
      mm.querySelector('.pcap').addEventListener('input', e => { o.cap = e.target.value.slice(0, 24); draw(); });
      if (document.fonts && document.fonts.load) document.fonts.load('800 24px "Baloo 2"').then(draw).catch(() => { });
    },
    on: k => {
      Object.assign(S.photo, { bg: o.bg, frame: o.frame, rider: o.rider, pose: o.pose, cap: o.cap, capFor: S.active }); save();
      if (k !== 'save') return;
      const big = document.createElement('canvas'); big.width = PHOTO_W * 3; big.height = PHOTO_H * 3; const bc = big.getContext('2d'); bc.setTransform(3, 0, 0, 3, 0, 0); drawPhoto(bc, PHOTO_W, PHOTO_H, o, 2.4);
      savePhoto(big, hs.name); return false;
    }
  });
}
function savePhoto(cv, name) {
  const fname = `${(name || 'Pferd').replace(/[^\wäöüÄÖÜß -]/g, '').trim() || 'Pferd'} Foto.png`;
  cv.toBlob(async blob => {
    if (!blob) return toast('Das Foto konnte nicht gespeichert werden.');
    S.st.photos = (S.st.photos || 0) + 1; chron('photo1', 'Das erste Foto mit der Fotobox gemacht', 'camera'); save(); SFX.win();
    try {
      const file = new File([blob], fname, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: name }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = fname; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000); toast('Foto gespeichert!');
  }, 'image/png');
}
Object.assign(ACT_EXTRA, { photo: () => openPhoto() });
