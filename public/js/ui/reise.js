'use strict';
// ===================== Reisebuch, Pferdeschule, Gaben und Pferdewahl =====================
const hoofIco = c => ico('horseshoe', c || '#c98500');
const dayShort = d => d ? d.slice(8, 10) + '.' + d.slice(5, 7) + '.' + d.slice(2, 4) : '';
const tripTotal = () => worldsShown().length;
function worldsShown() { return WORLDS.map((w, i) => i).filter(i => i < CITY0 || (i < HAUS0 ? cityOpen() : hausOpen(i))); }
function drawMini(cvs, hs, s) { const c = cvs.getContext('2d'), W = cvs.width, H = cvs.height, k = (s || 1) * H / 132 * (hs.foal ? .62 : 1); c.clearRect(0, 0, W, H); drawHorse(c, { x: W * .47, y: H * .95, s: k, mode: 'stand', h: hs.def, t: 1 }); }

// ---------- Kopfzeile auf der Karte ----------
function tripStrip() {
  const hs = horseState(); if (hs.foal) return `<div class="tstrip"><canvas id="cv-trh" width="168" height="140"></canvas><div class="grow"><b>${esc(hs.name)}</b><small>wächst noch und kann nicht mitreisen</small></div><button class="btn sm ghost" data-a="hpick">Pferd wählen</button></div>`;
  const n = tripN(hs), next = GABE_AT.find(x => x > n), t = tripTitle(hs), nl = schoolNext(hs); let h = `<div class="tstrip"><canvas id="cv-trh" width="168" height="140"></canvas><div class="grow"><b>${esc(hs.name)}</b><small>Stufe ${hs.lvl}${t ? ' · ' + t : ''}</small><small class="tn">${ico('pin', '#e8457a')}${n} von ${tripTotal()} Stempeln</small></div><div class="tbt"><button class="btn sm" data-a="tripbook">Reisebuch</button>${Object.keys(S.horses).length > 1 ? `<button class="btn sm ghost" data-a="hpick">Pferd wählen</button>` : ''}</div></div>`;
  if (gabeOpen(hs)) h += `<button class="tick gold rtick" data-a="gabe"><span class="ic">${ico('sparkle', '#fff')}</span><span class="grow"><b>Eine Gabe für ${esc(hs.name)}!</b><small>Such dir eine von drei Eigenschaften aus.</small></span></button>`;
  if (S.tut.race && schoolOpen(hs)) h += `<button class="tick rtick" style="--ec:#22a596" data-a="school"><span class="ic">${ico(LESSONS[nl].ico, '#ff8fbf')}</span><span class="grow"><b>Pferdeschule</b><small>Lektion ${nl + 1} von ${LESSONS.length}: ${esc(LESSONS[nl].n)}</small></span></button>`;
  return h;
}
AFTER.tripStrip = () => { const c = $('cv-trh'); if (c) drawMini(c, horseState()); };

// ---------- Karten im Stall ----------
function tripCards(hs) {
  if (hs.foal) return ''; const n = tripN(hs), nx = GABE_AT.find(x => x > n), nl = schoolNext(hs); let h = '';
  if (gabeOpen(hs)) h += `<button class="tick gold rtick" data-a="gabe"><span class="ic">${ico('sparkle', '#fff')}</span><span class="grow"><b>Eine Gabe für ${esc(hs.name)}!</b><small>Such dir eine von drei Eigenschaften aus.</small></span></button>`;
  if (S.tut.race && schoolOpen(hs)) h += `<h3 class="sub">Pferdeschule</h3><div class="card"><p style="margin:0 0 8px">Fünf kurze Lektionen für ${esc(hs.name)}. Hier steigt ein junges Pferd am schnellsten auf.</p><div class="lessd">${LESSONS.map((l, i) => `<i class="${hs.sch >> i & 1 ? 'on' : i === nl ? 'nx' : ''}">${ico(l.ico, '#ff8fbf')}</i>`).join('')}</div><button class="btn mint wide" data-a="school">Lektion ${nl + 1}: ${esc(LESSONS[nl].n)}</button></div>`;
  const last = Object.keys(hs.trip).map(Number).sort((a, b) => (hs.trip[b][1] || '').localeCompare(hs.trip[a][1] || '') || b - a).slice(0, 4);
  h += `<h3 class="sub">Reise von ${esc(hs.name)}</h3><div class="card"><div class="row"><b class="grow">${n ? `${n} von ${tripTotal()} Stempeln` : 'Noch kein Stempel im Reisebuch'}</b>${tripTitle(hs) ? `<span class="sc" style="background:#7b61ff">${tripTitle(hs)}</span>` : ''}</div>
    <p class="muted small" style="margin:4px 0 8px">${n ? '' : `Gewinne mit ${esc(hs.name)} ein Rennen, dann gibt es den ersten. `}${nx ? `Bei ${nx} Stempeln wartet eine Gabe.` : 'Alle Gaben sind verdient.'}</p>
    ${last.length ? `<div class="bstamps mini4">${last.map(wi => bookStamp(hs, wi, 1)).join('')}</div>` : ''}${hs.gab.length ? `<div class="gabl">${hs.gab.map(gabeRow).join('')}</div>` : ''}
    <button class="btn wide" data-a="tripbook">Reisebuch öffnen</button></div>`;
  return h;
}
const gabeRow = id => `<div class="gabr"><span class="ic">${ico(GABE[id].ico, '#ff8fbf')}</span><span><b>${GABE[id].n}</b><small>${GABE[id].d}</small></span></div>`;

// ---------- Reisebuch ----------
function bookStamp(hs, wi, mini) {
  const w = WORLDS[wi], m = tripMask(hs, wi), gold = m === TRIP_FULL, open = worldOpen(wi), d = m ? dayShort(hs.trip[wi][1]) : '';
  const pips = mini ? '' : `<span class="pips">${[0, 1, 2, 3, 4].map(i => `<i class="${m >> i & 1 ? 'on' : ''}"></i>`).join('')}</span>`;
  if (!m) return `<button class="bst off" ${open ? `data-m="w" data-v="${wi}"` : 'disabled'} aria-label="${esc(w.n)}, noch kein Stempel"><span class="bimg">${open ? hoofIco('#dcbfd2') : ico('lock')}</span><b>${esc(w.n)}</b>${pips}</button>`;
  return `<${mini ? 'div' : 'button'} class="bst ${gold ? 'gold' : ''}" ${mini ? '' : `data-m="w" data-v="${wi}"`} aria-label="${esc(w.n)}, ${bitN(m)} von 5 Rennen gewonnen"><span class="bimg">${stillImg(w, 0)}<svg class="pmk" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="26"/><circle cx="30" cy="30" r="19"/><path d="M4 24h52M4 36h52"/>${d ? `<text x="30" y="33.6">${d}</text>` : `<text x="30" y="33.6">✓</text>`}</svg></span><b>${esc(w.n)}</b>${pips}</${mini ? 'div' : 'button'}>`;
}
function tripModal() {
  const hs = horseState(), n = tripN(hs), all = tripTotal(), g = tripGoldN(hs), W = worldsShown(), sect = (t, l) => l.length ? `<h3 class="sub">${t}</h3><div class="bstamps">${l.map(i => bookStamp(hs, i)).join('')}</div>` : '';
  const m = modal(`<div class="center"><canvas class="tbh" width="420" height="260"></canvas><h2>Reisebuch von ${esc(hs.name)}</h2><p class="muted" style="margin:2px 0 0">${n} von ${all} Stempeln${g ? ` · ${g} in Gold` : ''}${tripTitle(hs) ? ' · ' + tripTitle(hs) : ''}</p></div>
    <div class="gsteps"><div class="bar"><i style="width:${Math.min(100, n / GABE_AT[2] * 100)}%;background:#e8457a"></i></div>${GABE_AT.map((x, i) => `<span class="${n >= x ? 'on' : ''}" style="left:${x / GABE_AT[2] * 100}%">${hs.gab[i] ? ico(GABE[hs.gab[i]].ico, '#fff') : ico('gift')}<small>${x}</small></span>`).join('')}</div>
    ${gabeOpen(hs) ? `<div class="acts"><button class="btn sun" data-m="gabe">Eine Gabe aussuchen</button></div>` : ''}${hs.gab.length ? `<div class="gabl">${hs.gab.map(gabeRow).join('')}</div>` : ''}
    <p class="small center muted" style="margin:10px 0 0">Ein Sieg bringt den Stempel. Wer in einem Land alle fünf Rennen gewinnt, bekommt ihn in Gold.</p>
    ${sect('Weltreise', W.filter(i => i < CITY0))}${sect('Städtereise', W.filter(i => i >= CITY0 && i < HAUS0))}${sect('Riesenhaus', W.filter(i => i >= HAUS0))}
    <div class="acts"><button class="btn ghost" data-m="x">Schließen</button></div>`, {
    cls: 'wide', now: true, open: mm => { drawMini(mm.querySelector('.tbh'), hs); fillStills(); },
    on: (k, b) => { if (k === 'gabe') { setTimeout(gabeModal, 0); return; } if (k === 'w') { const wi = +b.dataset.v, mk = tripMask(hs, wi); let i = 0; while (i < LPW - 1 && mk >> i & 1) i++; const L = lvOpen(wi * LPW + i) && mk !== TRIP_FULL ? wi * LPW + i : wi * LPW; setTimeout(() => preRace(L), 0); } }
  });
  return m;
}
// ---------- Gabe aussuchen ----------
function gabeModal() {
  const hs = horseState(); if (gabeOpen(hs) < 1 || document.querySelector('.modal.gabem')) return;
  modal(`<div class="center"><canvas class="tbh" width="420" height="260"></canvas><h2>Eine Gabe für ${esc(hs.name)}</h2><p class="muted" style="margin:2px 0 8px">Auf der Reise hat ${esc(hs.name)} etwas gelernt. Such eine Eigenschaft aus. Sie bleibt für immer!</p></div>
    ${gabeOffer(hs).map(g => `<button class="opt gabr" data-m="${g.id}"><span class="ic">${ico(g.ico, '#ff8fbf')}</span><span><b>${g.n}</b><small>${g.d}</small></span></button>`).join('')}
    <div class="acts"><button class="btn ghost sm" data-m="x">Später entscheiden</button></div>`, {
    now: true, cls: 'gabem', open: m => drawMini(m.querySelector('.tbh'), hs),
    on: k => { if (!takeGabe(hs, k)) return; SFX.fanfare(); toast(`${hs.name} ist jetzt ${/^(Frohnatur|Bergziege|Elster|Karottennase|Nachteule|Wasserratte|Zielrakete)$/.test(GABE[k].n) ? 'eine' : 'ein'} ${GABE[k].n}!`.replace(/ist jetzt ein Tiefer Atem/, 'hat jetzt einen tiefen Atem')); refreshView(); if (gabeOpen(hs)) setTimeout(gabeModal, 0); }
  });
}
// ---------- Pferd wählen ----------
function pickModal() {
  const ids = Object.keys(S.horses).sort((a, b) => (S.horses[a].foal || 0) - (S.horses[b].foal || 0) || horseLvl(S.horses[b]) - horseLvl(S.horses[a]) || tripN(S.horses[b]) - tripN(S.horses[a]));
  modal(`<h2>Wer reist heute?</h2><div class="hpl">${ids.map(id => {
    const h = S.horses[id], n = tripN(h), g = gabeOpen(h); return `<button class="opt hpk ${id === S.active ? 'on' : ''}" data-m="h" data-v="${id}" ${h.foal ? 'disabled' : ''}><canvas width="168" height="140" data-hp="${id}"></canvas><span class="grow"><b>${esc(h.name)}</b><small>${h.foal ? 'wächst noch' : `Stufe ${h.lvl}${h.asc ? ' ' + '★'.repeat(h.asc) : ''} · ${n} ${n === 1 ? 'Stempel' : 'Stempel'}`}</small>${h.foal ? '' : g ? `<small class="hot">Gabe wartet!</small>` : schoolOpen(h) ? `<small class="mintt">Pferdeschule: Lektion ${schoolNext(h) + 1}</small>` : tripTitle(h) ? `<small>${tripTitle(h)}</small>` : ''}</span></button>`;
  }).join('')}</div><div class="acts"><button class="btn ghost" data-m="x">Schließen</button></div>`, {
    open: m => m.querySelectorAll('[data-hp]').forEach(c => drawMini(c, S.horses[c.dataset.hp])),
    on: (k, b) => { if (k !== 'h') return; S.active = b.dataset.v; ST.mode = null; ST.anim = null; mapLast = -1; SFX.neigh(); save(); if (TAB === 'race') VIEWS.race.jump = true; rerender(false); }
  });
}
// ---------- Pferdeschule ----------
function schoolModal() {
  const hs = horseState(), nl = schoolNext(hs); if (!schoolOpen(hs)) return;
  modal(`<h2>Pferdeschule</h2><p class="muted center" style="margin:2px 0 8px">Kurze Lektionen für ${esc(hs.name)}. Rempler kosten hier keine Herzen, und du darfst so oft üben, wie du willst.</p>
    ${LESSONS.map((l, i) => { const ok = hs.sch >> i & 1, open = ok || i === nl; return `<button class="opt gabr ${i === nl ? 'on' : ''}" data-m="l" data-v="${i}" ${open ? '' : 'disabled style="opacity:.5"'}><span class="ic">${open ? ico(l.ico, '#ff8fbf') : ico('lock')}</span><span class="grow"><b>${i + 1}. ${esc(l.n)}</b><small>${ok ? 'Geschafft' : `+${fmt(Math.round(l.xp * horseXpMul(hs)))} EP`}</small></span>${ok ? `<span class="ic sm">${ico('star', '#ffd23f')}</span>` : ''}</button>`; }).join('')}
    <div class="acts"><button class="btn ghost" data-m="x">Schließen</button></div>`, { on: (k, b) => { if (k === 'l') setTimeout(() => lessonModal(+b.dataset.v), 0); } });
}
function lessonModal(i) {
  const l = LESSONS[i], hs = horseState(), who = l.id === 'fangen' ? ['Fridolin', FOAL_FRIDOLIN, 1.1] : l.id === 'ausritt' ? ['Flecki', PONY_FLECKI, 1.4] : null; if (CFG.sleeping) return sleepScreen(); warmLand(WORLDS[0]);
  modal(`<div class="center">${who ? `<canvas class="pboss" width="360" height="220"></canvas>` : `<span class="ic big">${ico(l.ico, '#ff8fbf')}</span>`}<h2>${esc(l.n)}</h2><p class="muted" style="margin:2px 0 0">Pferdeschule · Lektion ${i + 1} von ${LESSONS.length}</p></div>
    <div class="bubble">${esc(who ? who[0] : 'Reitlehrerin Frau Hollerbusch')}: ${esc(l.say)}</div><p class="center" style="margin:10px 0 0">${esc(l.d)}</p>
    <div class="acts"><button class="btn" data-m="go">Los geht's!</button><button class="btn ghost sm" data-m="x">Zurück</button></div>`, {
    open: m => { if (who) drawHorse(m.querySelector('.pboss').getContext('2d'), { x: 180, y: 210, s: who[2], mode: 'stand', h: Object.assign({ st: {} }, who[1]), t: 1, face: 'happy' }); },
    on: k => { if (k === 'go') startLesson(i); else if (G.mode === 'race') goHub('stall'); }
  });
}
function drawGrad(cvs, hs) {
  const c = cvs.getContext('2d'), w = cvs.width, h = cvs.height, g = c.createRadialGradient(w / 2, h * .55, 10, w / 2, h * .55, w * .5); g.addColorStop(0, 'rgba(255,225,130,.9)'); g.addColorStop(1, 'rgba(255,225,130,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  drawHorse(c, { x: w * .47, y: h * .96, s: h / 128, mode: 'stand', hq: 1, h: hs.def, t: 1, face: 'joy' });
  const x = w * .56, y = h * .56, R0 = h * .075; c.save(); c.translate(x, y); for (const s of [-1, 1]) { c.fillStyle = '#c42f64'; c.beginPath(); c.moveTo(0, 0); c.lineTo(s * R0 * .9, R0 * 2.7); c.lineTo(s * R0 * .35, R0 * 2.35); c.lineTo(-s * R0 * .1, R0 * 2.7); c.fill(); }
  for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; c.fillStyle = i % 2 ? '#ff7aa6' : '#e8457a'; circ(c, Math.cos(a) * R0, Math.sin(a) * R0, R0 * .34); } c.fillStyle = '#fff3b0'; circ(c, 0, 0, R0 * .86); c.fillStyle = '#e09a00'; c.font = `800 ${R0 * 1.1}px "Baloo 2",sans-serif`; c.textAlign = 'center'; c.fillText('1', 0, R0 * .38); c.restore();
}
// ---------- Zeilen vor und nach dem Rennen ----------
function tripPre(L) {
  if (L >= NALL) return ''; const hs = horseState(), wi = Math.floor(L / LPW), m = tripMask(hs, wi); if (tripWon(hs, L)) return '';
  return `<div class="shardl tripl">${ico('pin', '#e8457a')}<span>${m ? `<b>Hier hat ${esc(hs.name)} noch nicht gewonnen.</b> ${LPW - bitN(m) === 1 ? 'Mit diesem Sieg wird der Stempel golden!' : `Noch ${LPW - bitN(m)} Siege bis zum goldenen Stempel.`}` : `<b>${esc(hs.name)} ist zum ersten Mal in ${esc(WORLDS[wi].city ? WORLDS[wi].n : WORLDS[wi].land)}.</b> Ein Sieg bringt den Stempel ins Reisebuch.`}</span></div>`;
}
function tripLine(t) {
  if (!t) return ''; const hs = horseState(), w = WORLDS[t.wi], n = tripN(hs), nx = GABE_AT.find(x => x > n);
  return `<div class="tripres ${t.gold ? 'gold' : ''} ${t.stamp ? 'new' : ''}">${bookStamp(hs, t.wi, 1)}<div><b>${t.gold ? 'Goldener Stempel!' : t.stamp ? `Neuer Stempel für ${esc(hs.name)}!` : `Erster Sieg von ${esc(hs.name)} hier`}</b><small>${t.gold ? `Alle fünf Rennen gewonnen: ${esc(w.n)}.` : t.stamp ? `${n} von ${tripTotal()} im Reisebuch.${nx && !t.gabe ? ` Bei ${nx} gibt es eine Gabe.` : ''}` : `Noch ${t.left} ${t.left === 1 ? 'Sieg' : 'Siege'} bis zum goldenen Stempel.`} +${t.xp} EP${t.up ? ` · <span class="up">Stufe ${hs.lvl}!</span>` : ''}</small></div></div>${t.gabe ? `<div class="acts"><button class="btn sun" data-m="gabe">${ico('sparkle', '#fff')} Eine Gabe aussuchen</button></div>` : ''}`;
}
Object.assign(ACT_EXTRA, { tripbook: () => tripModal(), gabe: () => gabeModal(), hpick: () => pickModal(), school: () => schoolModal() });
