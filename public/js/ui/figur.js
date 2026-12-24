'use strict';
// ===================== Figuren-Editor: vier Bereiche, jede Auswahl als Bild der eigenen Figur =====================
// Aufbau: [Überschrift, Feld, Art, Ausschnitt, nur wenn]. Art: sw Farbpunkte, ch Knöpfe, pic kleine Bilder (Ausschnitt: 1 = Gesicht ganz nah)
const FIG_TABS = {
  person: { n: 'Person', g: [['Ich bin', 'sex', 'ch'], ['Hautton', 'skin', 'sw'], ['Gesichtsform', 'face', 'pic']] },
  haare: { n: 'Haare', g: [['Frisur', 'style', 'pic'], ['Haarfarbe', 'hair', 'sw'], ['Stirn', 'fringe', 'pic', 0, av => !(HAIR2[av.style] && HAIR2[av.style].own)], ['Farbige Strähnen', 'streak', 'sw']] },
  gesicht: { n: 'Gesicht', g: [['Augenfarbe', 'eye', 'sw'], ['Augenform', 'eyes', 'pic', 1], ['Wimpern', 'lash', 'pic', 1], ['Augenbrauen', 'brow', 'pic', 1], ['Nase', 'nose', 'pic', 1], ['Mund', 'mouth', 'pic', 1], ['Sommersprossen', 'freck', 'pic', 1], ['Wangen', 'blush', 'pic', 1], ['Muttermal', 'mole', 'pic', 1]] },
  extras: { n: 'Extras', g: [['Brille', 'glas', 'pic'], ['Farbe der Brille', 'glasc', 'sw', 0, av => av.glas && av.glas !== ''], ['Ohrringe', 'ear', 'pic'], ['Farbe der Ohrringe', 'earc', 'sw', 0, av => av.ear], ['Im Haar', 'deko', 'pic'], ['Farbe im Haar', 'decoc', 'sw', 0, av => av.deko || ['highpony', 'puffs'].includes(av.style)], ['Auf der Wange', 'cheek', 'pic']] }
};
const figVal = (av, k) => av[k] == null ? (k === 'sex' ? 'w' : { glasc: '#3a2f4a', earc: '#ffc53d', decoc: '#ff6fa8' }[k] || '') : av[k];
function figSet(av, k, a) {
  if (k === 'sex') { // passende Grundeinstellung, solange noch nichts Eigenes gewählt ist
    const own = av.sex || 'w'; av.sex = a[0]; if (own === a[0]) return;
    if (a[0] === 'm' && !BOY_STYLES.includes(av.style)) { av.was = av.style; av.style = 'kurz'; av.lash = 'kurz'; } else if (a[0] !== 'm' && av.was) { av.style = av.was; delete av.was; if (av.lash === 'kurz') delete av.lash; } return;
  }
  if (k === 'style') delete av.was; if (a[0] === '') delete av[k]; else av[k] = a[0]; if (k === 'hair') av.hair2 = a[1];
}
function figRandom(av) {
  const p = (k, chance) => { const l = AVATAR[k]; if (chance != null && Math.random() > chance) { delete av[k]; return; } figSet(av, k, l[Math.floor(Math.random() * l.length)]); }, sex = av.sex || 'w';
  figSet(av, 'hair', AVATAR.hair[Math.floor(Math.random() * (Math.random() < .7 ? 9 : AVATAR.hair.length))]); av.style = sex === 'm' ? pick(BOY_STYLES.concat(['afro', 'locs', 'pixie'])) : pick(AVATAR.style.filter(s => sex === 'x' || !['igel', 'undercut', 'kurz'].includes(s[0])))[0];
  ['skin', 'eye'].forEach(k => p(k)); p('fringe', .7); p('streak', .2); p('face', .6); p('eyes', .6); p('brow', .5); p('nose', .6); p('mouth', .7); p('freck', .35); p('mole', .15); p('blush', .25); p('cheek', .15); p('glas', .25); p('glasc', .8); p('ear', sex === 'm' ? .12 : .4); p('earc', .7); p('deko', sex === 'm' ? .08 : .35); p('decoc', .8); if (sex === 'm') av.lash = 'kurz'; else p('lash', .5);
}
// el: leerer Kasten; av wird direkt verändert; top: Kleidung für das Bild; cb nach jeder Änderung
function figurEditor(el, av, top, cb) {
  let tab = 'person'; const look = o => Object.assign({}, av, top, o);
  el.innerHTML = `<div class="avx"><div class="avtop"><canvas class="avpv" width="400" height="400"></canvas><button type="button" class="btn ghost sm" data-avr="1">Zufall</button></div><div class="avtabs" role="tablist">${Object.entries(FIG_TABS).map(([k, t]) => `<button type="button" role="tab" data-avt="${k}">${t.n}</button>`).join('')}</div><div class="avopts"></div></div>`;
  const box = el.querySelector('.avopts');
  const small = (cv, o, zoom) => { const c = cv.getContext('2d'), A = look(o); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 132, 132); if (zoom) drawGirl(c, 66, 58, 1.42, A, { t: 1 }); else drawGirl(c, 66, 74, .86, A, { t: 1 }); };
  const opt = (k, a) => { const o = {}; const t = Object.assign({}, av); figSet(t, k, a); for (const q of ['style', 'fringe', 'face', 'eyes', 'lash', 'brow', 'nose', 'mouth', 'freck', 'mole', 'blush', 'cheek', 'glas', 'ear', 'deko']) o[q] = t[q]; return o; };
  const order = k => { const l = AVATAR[k].map((a, i) => [a, i]), b = a => k === 'style' && av.sex === 'm' && BOY_STYLES.includes(a[0][0]) ? 0 : 1; return l.sort((x, y) => b(x) - b(y)); }; // Jungen sehen die kurzen Frisuren zuerst
  const paint = () => { const c = el.querySelector('.avpv').getContext('2d'); c.clearRect(0, 0, 400, 400); drawGirl(c, 200, 196, 1.86, look(), { t: 1 }); box.querySelectorAll('canvas').forEach(cv => { const g = cv.closest('[data-av]'), k = g.dataset.av; small(cv, opt(k, AVATAR[k][+g.dataset.i]), +cv.dataset.z); }); };
  const build = () => {
    el.querySelectorAll('[data-avt]').forEach(b => { b.classList.toggle('on', b.dataset.avt === tab); b.setAttribute('aria-selected', b.dataset.avt === tab); });
    box.innerHTML = FIG_TABS[tab].g.filter(g => !g[4] || g[4](av)).map(([n, k, art, z]) => `<b>${n}</b>` + (art === 'sw' ? `<div class="swatches">${AVATAR[k].map((a, i) => `<button type="button" class="sw-c ${figVal(av, k) === a[0] ? 'on' : ''} ${a[0] ? '' : 'none'}" data-av="${k}" data-i="${i}" ${a[0] ? `style="background:${a[1] && a[1][0] === '#' ? `linear-gradient(135deg,${a[0]} 55%,${a[1]} 56%)` : a[0]}"` : ''} aria-label="${esc(a[2] || (a[1] && a[1][0] !== '#' ? a[1] : '') || 'Hautton ' + (i + 1))}"></button>`).join('')}</div>`
      : art === 'ch' ? `<div class="chipset">${AVATAR[k].map((a, i) => `<button type="button" class="chip ${figVal(av, k) === a[0] ? 'on' : ''}" data-av="${k}" data-i="${i}">${a[1]}</button>`).join('')}</div>`
        : `<div class="avpics">${order(k).map(([a, i]) => `<button type="button" class="${figVal(av, k) === a[0] ? 'on' : ''}" data-av="${k}" data-i="${i}"><canvas width="132" height="132" data-z="${z || 0}"></canvas><span>${a[1]}</span></button>`).join('')}</div>`)).join('');
    paint();
  };
  el.onclick = e => {
    const t = e.target.closest('[data-avt]'), b = e.target.closest('[data-av]'), r = e.target.closest('[data-avr]');
    if (t) { tab = t.dataset.avt; SFX.pop(); build(); el.querySelector('.avtabs').scrollIntoView({ block: 'nearest' }); return; } if (r) { figRandom(av); SFX.gem(); build(); cb && cb(); return; }
    if (!b) return; const k = b.dataset.av; figSet(av, k, AVATAR[k][+b.dataset.i]); SFX.pop();
    if (['sex', 'style', 'glas', 'ear', 'deko'].includes(k)) build(); else { box.querySelectorAll(`[data-av=${k}]`).forEach(x => x.classList.toggle('on', x === b)); paint(); } cb && cb();
  };
  build(); return { redraw: build };
}
