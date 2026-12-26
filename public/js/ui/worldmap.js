'use strict';
// ===================== Weltkarte, Standbilder und Aktionskarten =====================
const PIX0 = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
const STILL = {}, STJOB = {}; let stillT = 0;
// Bild eines Landes im Rennlook. Wird erst nach dem Aufbau der Seite gemalt, damit nichts ruckelt.
function stillImg(w, li, cls, alt) {
  const key = [w.id, li, w.night || 0].join('_'); if (!STILL[key]) { STJOB[key] = () => { const v = still2(w, li, 360, 168, Math.min(2, window.devicePixelRatio || 1) * .9, { cx: 240 + (seedOf(w.id) % 500) }); STILL[key] = v.toDataURL('image/jpeg', .86); v.width = 1; }; if (!stillT) stillT = setTimeout(fillStills, 70); }
  return `<img class="${cls || ''}" alt="${alt || ''}" data-st="${key}" src="${STILL[key] || PIX0}">`;
}
function fillStills() {
  stillT = 0; if (G.mode === 'race') return; const im = [...document.querySelectorAll('img[data-st]')].find(e => !e.dataset.ok && (STILL[e.dataset.st] || STJOB[e.dataset.st])); if (!im) return;
  const k = im.dataset.st; if (!STILL[k]) STJOB[k](); delete STJOB[k]; document.querySelectorAll(`img[data-st="${k}"]`).forEach(e => { e.src = STILL[k]; e.dataset.ok = 1; }); stillT = setTimeout(fillStills, 40);
}
// ---------- Karte ----------
const MAPIMG = new Map(); let mapObs = null, mapJump = false, mapLast = -1;
const mapKey = (wi, st) => { const n = mapNb(wi); return [wi, mapW(), st.lock, st.from.toFixed(2), n.p ? n.p.lock : '-', n.n ? n.n.lock : '-'].join('|'); };
const mapW = () => Math.min(780, Math.max(280, $('main').clientWidth - 24));
// Drei Karten: die Weltreise ('w'), die Städtereise ('c') und das Riesenhaus ('h'). mapCur ist das nächste offene Rennen auf der jeweiligen Karte.
const mapTrk = () => S.seen.map === 'c' || (S.seen.map === 'h' && feat('helfen')) ? S.seen.map : 'w', mapFirst = () => ({ w: 0, c: CITY0, h: HAUS0 })[mapTrk()];
// Im Riesenhaus: das erste offene Rennen, das noch fehlt, sonst das letzte offene
function hausCur() { let last = -1; for (let L = HL0; L < NALL; L++) if (lvOpen(L)) { last = L; if (!S.lv[L]) return L; } return last; }
const mapCur = wi => wi >= HAUS0 ? hausCur() : wi >= CITY0 ? (cityOpen() ? CL0 + S.maxC : -1) : S.maxL;
const mapLock = wi => !worldReleased(wi) ? 'fern' : (wi >= HAUS0 ? !hausOpen(wi) : wi * LPW > mapCur(wi)) ? 'zu' : '';
function mapNb(wi) { const [lo, hi] = mapEdge(wi), f = i => i < lo || i > hi ? null : { lock: mapLock(i), H: mapLock(i) ? MAPL : MAPH }; return { lock: mapLock(wi), p: f(wi - 1), n: f(wi + 1) }; }
function mapState(wi) { const L0 = wi * LPW, rel = worldReleased(wi), at = wi >= HAUS0 ? L0 + [0, 1, 2, 3, 4, 5].find(i => i === 5 || !S.lv[L0 + i]) : mapCur(wi), open = !mapLock(wi); return { L0, open, lock: !rel ? 'fern' : !open ? 'zu' : '', H: open ? MAPH : MAPL, from: at >= L0 + LPW ? 1 : MAP_U[clamp(at - L0, 0, 4)] }; }
function starsRow(n) { return `<span class="ss">${[0, 1, 2].map(j => `<span class="${j < n ? '' : 'off'}">${ico('star', '#ffd23f')}</span>`).join('')}</span>`; }
function mapHTML() {
  const W = mapW(), fls = {}; NET.friends.forEach((f, i) => { const c = mapTrk() === 'c', m = mapTrk() !== 'h' && f.public && f.public[c ? 'maxC' : 'maxL']; if (m != null && m !== false && m >= 0) { const l = c ? CL0 + Math.min(m, NCITY - 1) : Math.min(m, NLEV - 1); (fls[l] = fls[l] || []).push(i); } }); let h = `<div class="wmap" id="wmap" style="width:${W}px">`;
  const [lo, hi] = mapTrk() === 'h' ? [HROOM, HROOM] : trackOf(mapFirst()), hs = horseState(), meL = mapMe(); WORLDS.slice(lo, hi + 1).forEach((w, k) => {
    const wi = lo + k;
    const st = mapState(wi), sg = mapSg(wi), nb = mapNb(wi), { L0, H } = st, stars = [0, 1, 2, 3, 4].reduce((a, i) => a + (S.lv[L0 + i] || 0), 0), rd = worldReleaseDay(wi), isNew = w.exp && !st.lock && rd && daysBetween(rd, dayKey()) < 7, R2 = L2[w.id], g = Object.assign({}, GR_FARM, R2 && R2.ground);
    h += `<section class="mpw ${st.lock}" data-wi="${wi}" style="height:${H}px;background:${g.soft ? g.soft[0] : g.meadow[0]}" aria-label="${esc(w.n)}"><img alt="" src="${PIX0}">`;
    const head = `<small>${w.haus ? 'Riesenhaus' : w.city ? 'Ort ' + (k + 1) : w.exp ? 'Expedition' : 'Welt ' + (wi + 1)} · ${esc(w.land)}</small><b>${esc(w.n)}</b>`;
    if (st.lock) {
      const d = st.lock === 'fern' ? daysBetween(dayKey(), rd) : 0;
      h += `<div class="mfog">${head}<span>${ico('lock')}${st.lock === 'fern' ? `Dieses Land wird in ${d} Tag${d === 1 ? '' : 'en'} entdeckt (${new Date(rd + 'T12:00:00').toLocaleDateString('de-DE', { day: 'numeric', month: 'long' })}).` : w.haus ? `Das erste Rennen öffnet sich mit einem Helferstern ${RAUM_IN[w.room]}.` : `Schaffe alle fünf Rennen in „${esc(WORLDS[wi - 1].n)}“, um hierher zu reisen.`}</span></div></section>`; return;
    }
    h += `<div class="msign ${sg > 0 ? 'l' : 'r'}" style="top:${Math.round(H * .428)}px">${head}<i>${ico('star', '#ffd23f')}${stars}/15</i>${mapStamp(hs, wi)}${isNew ? '<em>Neu!</em>' : ''}</div>`;
    for (let i = 0; i < LPW; i++) {
      const L = L0 + i, [x, y] = mapPt(wi, MAP_U[i], W, H, nb), n = S.lv[L] || 0, cur = L === meL, off = !lvOpen(L);
      h += `<button class="mlv ${cur ? 'cur' : ''} ${n === 3 ? 'gold' : n ? 'done' : ''}" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px" data-a="lvl" data-v="${L}" ${off ? 'disabled' : ''} aria-label="Rennen ${i + 1}: ${esc(w.lv[i])}">${NET.friends.some(x => x.gh[L] != null) ? `<span class="gh">${ico('ghost')}</span>` : ''}${tripWon(hs, L) ? `<span class="hf">${hoofIco('#c98500')}</span>` : ''}<b>${off ? ico('lock') : i + 1}</b>${off ? (w.haus && i >= hausN(wi) ? `<em class="nd">${ico('star', '#ffd23f')}${HAUS_AT[i]}</em>` : '') : starsRow(n)}</button>`;
      if (cur) { const rt = x > W * .62 ? true : x < W * .38 ? false : sg < 0; h += `<canvas class="mme ${rt ? '' : 'flip'}" id="cv-mapme" width="288" height="264" style="left:${(x + (rt ? -76 : 76)).toFixed(1)}px;top:${(y + (wi === lo && !i ? 26 : 9)).toFixed(1)}px"></canvas>`; }
      // Freundinnen stehen neben ihrer Station, mehrere als kleine Gruppe
      const g2 = (fls[L] || []).map(i => NET.friends[i]); if (g2.length) h += `<span class="mfr ${g2.length > 1 ? 'grp' : ''}" style="left:${(x + (x > W * .62 ? 38 : x < W * .38 ? -38 : sg * 38)).toFixed(1)}px;top:${(y - 26).toFixed(1)}px" title="${esc(friendNames(g2))}">${fls[L].map(i => `<canvas data-mfr="${i}" width="96" height="96"></canvas>`).join('')}<i>${esc(g2.length > 2 ? g2.length + frT(' Freundinnen', ' Freunde') : friendNames(g2))}</i></span>`;
    }
    h += `</section>`;
  });
  return h + `</div>`;
}
function mapPaint(el) {
  const wi = +el.dataset.wi, st = mapState(wi), W = mapW(), key = mapKey(wi, st), im = el.querySelector('img'); let u = MAPIMG.get(key);
  if (u) { im.src = u; return 0; }
  const v = paintMap(wi, W, st.H, Math.min(2, window.devicePixelRatio || 1), Object.assign({ nb: mapNb(wi) }, st)); v.toBlob(b => { v.width = 1; if (!b) return; for (const [k, o] of MAPIMG) if (k.startsWith(wi + '|')) { URL.revokeObjectURL(o); MAPIMG.delete(k); } u = URL.createObjectURL(b); MAPIMG.set(key, u); if (im.isConnected) im.src = u; }, 'image/jpeg', .88); return 1;
}
function mapStart() {
  if (mapObs) mapObs.disconnect(); const q = new Set(); let busy = 0;
  const step = () => { busy = 0; if (TAB !== 'race' || G.mode !== 'hub') return; const mid = $('main').scrollTop + $('main').clientHeight / 2, l = [...q].filter(e => e.isConnected); if (!l.length) return; const wm = $('wmap').offsetTop, el = l.sort((a, b) => Math.abs(wm + a.offsetTop + a.offsetHeight / 2 - mid) - Math.abs(wm + b.offsetTop + b.offsetHeight / 2 - mid))[0]; q.delete(el); const n = mapPaint(el); busy = setTimeout(step, n ? 45 : 0); };
  mapObs = new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting && !e.target.dataset.ok) { e.target.dataset.ok = 1; q.add(e.target); } }); if (!busy) busy = setTimeout(step, 10); }, { root: $('main'), rootMargin: '900px 0px' });
  document.querySelectorAll('.mpw').forEach(e => { const st = mapState(+e.dataset.wi), u = MAPIMG.get(mapKey(+e.dataset.wi, st)); if (u) { e.querySelector('img').src = u; e.dataset.ok = 1; } else mapObs.observe(e); });
  const me = $('cv-mapme'); if (me) { const c = me.getContext('2d'); c.scale(2.4, 2.4); c.fillStyle = 'rgba(40,24,20,.3)'; ell(c, 58, 103, 34, 5); drawHorse(c, { x: 58, y: 103, s: .66, mode: 'stand', hq: 1, noShadow: 1, gait: 0, h: horseDef(), eq: gearEq(), saddled: true, rider: { girl: meLook(), eq: clothEq(), face: 'happy' }, t: 1 }); }
  // Nach einem gewonnenen Rennen läuft das Pferd zur nächsten Station
  const at = mapMe(); if (me && mapLast >= 0 && mapLast === at - 1 && at % LPW) { const wi = Math.floor(at / LPW), st = mapState(wi), nb = mapNb(wi), i = at % LPW, a = mapPt(wi, MAP_U[i - 1], mapW(), st.H, nb), b = mapPt(wi, MAP_U[i], mapW(), st.H, nb), f = me.classList.contains('flip') ? ' scaleX(-1)' : ''; if (me.animate) me.animate([{ transform: `translate(${a[0] - b[0]}px,${a[1] - b[1]}px)${f}` }, { transform: `translate(0,0)${f}` }], { duration: 1500, delay: 350, fill: 'backwards', easing: 'cubic-bezier(.45,0,.4,1)' }); }
  mapLast = at;
  document.querySelectorAll('[data-mfr]').forEach(e => drawGirl(e.getContext('2d'), 48, 50, .86, friendLook(NET.friends[+e.dataset.mfr]), { t: 1 }));
}
function mapToMe(smooth) { const e = document.querySelector('.mlv.cur') || document.querySelector('.mpw'); if (!e) return; const m = $('main'), y = e.getBoundingClientRect().top - m.getBoundingClientRect().top + m.scrollTop - m.clientHeight * .5; m.scrollTo({ top: Math.max(0, y), behavior: smooth ? 'smooth' : 'auto' }); }
window.addEventListener('resize', () => { if (S && TAB === 'race' && G.mode === 'hub' && $('wmap') && Math.abs($('wmap').offsetWidth - mapW()) > 2) rerender(); });
// Hier steht das Pferd auf seiner eigenen Reise
const mapMe = () => { const hs = horseState(); return mapTrk() === 'h' ? hausNext(hs) : hs.foal ? mapCur(mapFirst()) : tripNext(hs, mapTrk()); };
const mapStamp = (hs, wi) => { const m = hs.foal ? 0 : tripMask(hs, wi); return `<i class="mst ${m === TRIP_FULL ? 'gold' : m ? 'on' : ''}" aria-label="${m ? 'Stempel von' : 'Noch kein Stempel für'} ${esc(hs.name)}">${ico('horseshoe')}</i>`; };
// Plakat für das Monats-Event
function evPoster(ev, extra) { return `<button class="poster" data-a="goevent">${stillImg(eventWorld(ev), 0)}<span class="ptag" style="background:${ev.col}">Event im ${new Date().toLocaleDateString('de-DE', { month: 'long' })}</span><span class="ptx"><b>${esc(ev.n)}</b><small>${extra}</small></span></button>`; }

VIEWS.race = () => {
  const trk = mapTrk(), city = trk === 'c', haus = trk === 'h', n0 = haus ? HAUS.length * LPW : city ? NCITY : NLEV, total = Object.keys(S.lv).reduce((a, L) => a + (trkOf(+L) === trk ? S.lv[L] : 0), 0), ev = eventNow();
  const fr = haus ? Math.max(HL0, hausCur()) : city ? CL0 + Math.max(0, S.maxC) : Math.min(S.maxL, NLEV - 1), shut = (city && !cityOpen()) || (haus && hausCur() < 0), nx = shut ? fr : Math.min(mapMe(), (trackOf(mapFirst())[1] + 1) * LPW - 1), I = levelInfo(nx), can = !shut && worldOpen(I.wi), F = levelInfo(fr), more = !shut && nx !== fr && !S.lv[fr] && worldOpen(F.wi) && !horseState().foal, old = VIEWS.race.jump; VIEWS.race.jump = false; mapJump = old;
  let h = `<div class="trip"><canvas id="cv-hero" width="168" height="168"></canvas><div class="grow"><h2 class="sec">${haus ? 'Riesenhaus' : city ? 'Städtereise' : 'Weltreise'}</h2><div class="tbar"><i style="width:${total / (n0 * 3) * 100}%"></i><span>${ico('star', '#ffd23f')}${total} von ${n0 * 3} Sternen</span></div>${S.hero.sel ? `<small><b>${HERO_N[S.hero.sel]}</b> – im Tab Abenteuer änderbar</small>` : `<small>${haus ? 'Sechs Räume, 30 zusätzliche Rennen' : city ? CITIES.length + ' Orte rund um die Welt' : CITY0 + ' Länder auf einer Karte'}</small>`}</div></div>`;
  h += `<div class="mswitch ${feat('helfen') ? '' : 'zwei'}" role="tablist">${[['w', 'Weltreise', ''], ['c', 'Städtereise', cityOpen() && !S.seen.cities ? 'Neu' : '', !cityOpen()], feat('helfen') && ['h', 'Riesenhaus', !S.seen.haus ? 'Neu' : '']].filter(Boolean).map(([k, n, e, l]) => `<button role="tab" class="${trk === k ? 'on' : ''}" aria-selected="${trk === k}" data-a="maptrk" data-v="${k}">${l ? ico('lock') : ''}${n}${e ? `<em>${e}</em>` : ''}</button>`).join('')}</div>`;
  raceDay(); if (!shut) h += windTick(); h += werkTick(); if (haus) return HROOM >= 0 ? h + raumView(HROOM) : h + hausView() + (can ? `<div class="gorow"><button class="btn go" data-a="lvl" data-v="${nx}">${ico('play')}<span><small>Nächstes Ziel von ${esc(horseState().name)}</small>${esc(I.w.land)} · Rennen ${I.li + 1}</span></button></div>` : '') + hausCard();
  h += tripStrip() + (can ? `<div class="gorow"><button class="btn go" data-a="lvl" data-v="${nx}">${ico('play')}<span><small>${tripMask(horseState(), I.wi) || horseState().foal ? 'Weiter reiten' : `Nächstes Ziel von ${esc(horseState().name)}`}</small>${esc(I.w.n)} · Rennen ${I.li + 1}</span></button><button class="btn ghost" data-a="mapme" aria-label="Auf der Karte zeigen">${ico('pin')}</button></div>${more ? `<button class="btn ghost wide sm newl" data-a="lvl" data-v="${fr}">Neu entdecken: ${esc(F.w.n)} · Rennen ${F.li + 1}</button>` : ''}` : '');
  h += `<div class="posters">${evPoster(ev, `3 Event-Rennen · besondere Sachen im Shop${ev.note ? ' · ' + esc(ev.note) : ''}`)}${routineRaceCards()}</div>`;
  if (city) { const w = wurstCard(); return h + (cityOpen() ? w + mapHTML() + `<p class="foot">Einen neuen Ort entdeckst du, wenn du alle fünf Rennen des vorigen geschafft hast.</p>` : cityTeaser()); }
  h += mapHTML();
  return h + `<p class="foot">Neue Länder entdeckst du, wenn du alle fünf Rennen einer Welt schaffst. Die Expeditions-Länder kommen nach und nach dazu.</p>`;
};
AFTER.race = () => { AFTER.tripStrip(); hausAfter(); const c = $('cv-hero').getContext('2d'); c.clearRect(0, 0, 168, 168); drawGirl(c, 84, 90, 1.25, meLook(), { t: 1 }); mapStart(); if (mapJump) { mapJump = false; setTimeout(() => mapToMe(false), 0); } };
Object.assign(ACT_EXTRA, {
  mapme: () => mapToMe(true),
  maptrk: v => { if (S.seen.map === v || (v === 'w' && !S.seen.map)) return; S.seen.map = v; HROOM = -1; if (v === 'c' && cityOpen()) S.seen.cities = 1; if (v === 'h') S.seen.haus = 1; save(); mapLast = -1; VIEWS.race.jump = true; SFX.pop(); setTab('race'); }
});
// Bevor die Städtereise offen ist: Vorschau auf vier Orte und der Weg dorthin
function cityTeaser() {
  const left = CITY_NEED - S.maxL, W = id => WORLDS.findIndex(w => w.id === id);
  return `<div class="card cteas"><div class="cgrid">${['newyork', 'wurstwelt', 'tokio', 'zauber'].map(id => `<span>${stillImg(WORLDS[W(id)], 1)}<b>${esc(WORLDS[W(id)].n)}</b></span>`).join('')}</div><h3>18 Orte, 90 Rennen</h3>${CITY_SOON ? `<p class="muted">München, Paris, New York, Tokio, der Hügel mit dem längsten Namen der Welt und ein paar Überraschungen. Gerade werden noch die Koffer gepackt. Mit dem nächsten großen Update geht es los!</p></div>` : `<p class="muted">München, Paris, New York, Tokio, der Hügel mit dem längsten Namen der Welt und ein paar Überraschungen. Die Städtereise öffnet, sobald du „Paris bei Nacht“ auf der Weltreise geschafft hast. Noch ${left} Rennen!</p><div class="bar" style="height:14px"><i style="width:${S.maxL / CITY_NEED * 100}%"></i></div></div>`}`;
}
// Würstchen-Zähler auf der Karte, sobald die Wurstwelt erreicht ist
function wurstCard() { const wi = WORLDS.findIndex(w => w.wurst); if (!lvOpen(wi * LPW)) return ''; const n = wurstN(), own = !!S.owned[WURST_ITEM]; return `<div class="card wbar"><img alt="" src="${wurstImg()}"><div class="grow"><b>${own ? `${fmt(n)} Würstchen gefangen` : `${fmt(n)} von ${WURST_GOAL} Würstchen`}</b>${own ? '<br><span class="small muted">Den Wurstwelt-Pulli hast du dir verdient!</span>' : `<div class="bar"><i style="width:${Math.min(100, n / WURST_GOAL * 100)}%;background:#e8902a"></i></div>`}</div></div>`; }
