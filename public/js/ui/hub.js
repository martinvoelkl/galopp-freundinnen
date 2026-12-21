'use strict';
// ===================== Rahmen, Weltkarte, Postfach, Einstellungen =====================
let TAB = 'race';
const VIEWS = {};
const ACT_EXTRA = {};
const AFTER = {};
const DRAW = {};
function showScreen(id) { document.querySelectorAll('.scr').forEach(s => s.classList.toggle('on', s.id === id)); }
function goHub(tab) { G.mode = 'hub'; showScreen('hub'); decayAll(); ensureDaily(); setTab(tab || TAB, true); $('main').scrollTop = 0; }
function updTop() {
  if (!S) return;
  $('t-name').textContent = S.player.name;
  $('t-coins').innerHTML = ico('coin') + fmt(S.coins);
  $('t-gems').innerHTML = ico('gem') + fmt(S.gems);
  $('nav-friend').textContent = NET.friend ? NET.friend.name : 'Freundin';
  const mn = $('mail-n'); mn.textContent = NET.inboxN; mn.classList.toggle('on', NET.inboxN > 0);
  const c = $('cv-me').getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 68, 68); drawGirl(c, 34, 36, .62, meLook(), { t: 1 });
  const hs = horseState(), md = moodOf(hs);
  const al = (t, on) => { const e = document.querySelector(`[data-tab=${t}]`); if (e) e.classList.toggle('alert', !!on); };
  al('stall', md.k === 'grumpy' || md.k === 'angry' || (!hs.saddled && !hs.foal));
  al('friend', !NET.friend || NET.inboxN > 0 || NET.chatN > 0);
  al('goals', S.mis.list.some((m, i) => !S.mis.claimed.includes(i) && (S.mis.prog[m.k] || 0) >= m.n) || adventOpenable() > 0 || hufOpen() > 0 || blitzOpen() > 0 || duoReady() || tourneyClaimable());
  const cn = $('chat-n'); if (cn) { cn.textContent = NET.chatN || ''; cn.classList.toggle('on', NET.chatN > 0); }
  al('adv', S.chests.length > 0 || seasonOpen() > 0 || BOSSES.some(b => S.boss[b.id] && S.boss[b.id].tr >= 10 && !S.boss[b.id].tamed) || (NET.raid && NET.raid.hp <= 0 && NET.raid.dmg.me > 0 && !S.raidC[raidKey(NET.raid)]));
}
function setTab(tab, keepMode) {
  TAB = tab; if (!keepMode) { ST.mode = null; ST.anim = null; }
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('on', t.dataset.tab === tab));
  const v = $('view'); v.innerHTML = VIEWS[tab](); fillIcons(v); updTop();
  AFTER[tab] && AFTER[tab]();
}
function rerender(keepScroll) { const m = $('main'), y = m.scrollTop; setTab(TAB, true); if (keepScroll !== false) m.scrollTop = y; }
function refreshView() { if (G.mode === 'hub') rerender(); else updTop(); }
function coinTxt(p, g) { return `${ico('coin')}${fmt(p)}${g ? ` + ${ico('gem')}${g}` : ''}`; }
function canPay(p, g) { return S.coins >= p && S.gems >= (g || 0); }
function pay(p, g) { if (!canPay(p, g)) { toast(S.coins < p ? `Dir fehlen noch ${fmt(p - S.coins)} Münzen.` : `Dir fehlen noch ${(g || 0) - S.gems} Edelsteine.`); return false; } S.coins -= p; S.gems -= g || 0; SFX.buy(); return true; }
function chips(o) { return Object.keys(o).filter(k => o[k]).map(k => `<span class="sc" style="background:${STAT_C[k]}">+${String(Math.round(o[k] * 10) / 10).replace('.', ',')} ${STAT_N[k]}</span>`).join(''); }

// ---------- Weltkarte ----------
const THUMBS = {};
function thumb(w, key) {
  key = key || w.id; if (THUMBS[key]) return THUMBS[key];
  const cvs = document.createElement('canvas'), W = 360, H = 150, k = 1.6; cvs.width = W * k; cvs.height = H * k;
  const c = cvs.getContext('2d'); c.scale(k, k); drawScene(c, w, 900 + (seedOf(key) % 900), W, H, H - 30, 2.2, { rail: false });
  return THUMBS[key] = cvs.toDataURL('image/jpeg', .82);
}
function worldOpen(wi) { return wi * LPW <= S.maxL && worldReleased(wi); }
VIEWS.race = () => {
  const total = Object.values(S.lv).reduce((a, b) => a + b, 0), ev = eventNow();
  let h = `<div class="hero"><canvas id="cv-hero" width="168" height="168"></canvas><div><h2 class="sec" style="margin:0">Weltreise</h2><p class="muted" style="margin:4px 0 0">${total} von ${NLEV * 3} Sternen · ${WORLDS.length} Länder${S.hero.sel ? `<br><b style="color:var(--rose)">${HERO_N[S.hero.sel]}</b> – im Tab Abenteuer änderbar` : ''}</p></div></div>`;
  h += routineRaceCards();
  h += `<button class="evcard" data-a="goevent" style="--ec:${ev.col};border:0;width:100%;text-align:left"><span class="small">Event im ${new Date().toLocaleDateString('de-DE', { month: 'long' })}</span><h3>${esc(ev.n)}</h3><span class="small">3 Event-Rennen · besondere Sachen im Shop${ev.note ? ' · ' + esc(ev.note) : ''}</span></button>`;
  WORLDS.forEach((w, wi) => {
    const L0 = wi * LPW, rel = worldReleased(wi), open = L0 <= S.maxL && rel, stars = [0, 1, 2, 3, 4].reduce((a, i) => a + (S.lv[L0 + i] || 0), 0);
    const rd = worldReleaseDay(wi), isNew = w.exp && rel && rd && daysBetween(rd, dayKey()) < 7;
    h += `<div class="wcard ${open ? '' : 'lock'}"><div class="wimg"><img alt="" src="${thumb(w)}"><div class="lbl"><span>${w.exp ? 'Expedition' : 'Welt ' + (wi + 1)} · ${esc(w.land)}</span><b>${esc(w.n)}</b></div><div class="cnt">${ico('star', '#ffd23f')}${stars}/15</div>${isNew ? '<span class="new">Neu!</span>' : ''}</div>`;
    if (!rel) { const d = daysBetween(dayKey(), rd); h += `<div class="wlock muted">${ico('lock')}Dieses Land wird in ${d} Tag${d === 1 ? '' : 'en'} entdeckt (${new Date(rd + 'T12:00:00').toLocaleDateString('de-DE', { day: 'numeric', month: 'long' })}).</div>`; }
    else if (!open) h += `<div class="wlock muted">${ico('lock')}Schaffe alle fünf Rennen in „${esc(WORLDS[wi - 1].n)}“, um hierher zu reisen.</div>`;
    h += `<div class="lvls">` + [0, 1, 2, 3, 4].map(i => {
      const L = L0 + i, st2 = S.lv[L] || 0, cur = L === S.maxL;
      return `<button class="lv ${cur ? 'cur' : ''}" data-a="lvl" data-v="${L}" ${L > S.maxL ? 'disabled' : ''} aria-label="Rennen ${i + 1}: ${esc(w.lv[i])}">${NET.ghosts[L] != null ? `<span class="gh">${ico('ghost')}</span>` : ''}<b>${i + 1}</b><span class="ss">${[0, 1, 2].map(j => `<span class="${j < st2 ? '' : 'off'}">${ico('star', '#ffd23f')}</span>`).join('')}</span></button>`;
    }).join('') + `</div></div>`;
  });
  h += `<p class="foot">Neue Länder entdeckst du, wenn du alle fünf Rennen einer Welt schaffst. Die Expeditions-Länder kommen nach und nach dazu.</p>`;
  return h;
};
AFTER.race = () => { const c = $('cv-hero').getContext('2d'); c.clearRect(0, 0, 168, 168); drawGirl(c, 84, 90, 1.25, meLook(), { t: 1 }); };
function storyModal(w, wi, then) {
  const look = rivalLook(wi * 31 + 7);
  modal(`<div class="center"><canvas class="sg" width="220" height="220" style="width:120px;height:120px"></canvas><h2>${esc(w.n)}</h2><p class="muted">${esc(w.land)}</p></div><div class="bubble">${esc(w.rivals[0])}: ${esc(w.story[0])}</div><div class="acts"><button class="btn" data-m="ok">Los geht's!</button></div>`,
    { open: m => drawGirl(m.querySelector('.sg').getContext('2d'), 110, 104, 1.05, Object.assign({}, look.girl, { top: look.girl.top }), { t: 1 }), close: then });
}
async function preRace(L) {
  decayAll();
  if (S.mis) ensureDaily();
  if (CFG.sleeping) { sleepScreen(); return; }
  const I = heroAdjust(levelInfo(L), S.hero.sel || 0), hs = horseState(), md = moodOf(hs), sv = statsFor(S.active).v;
  if (!I.ev && I.li === 0 && !S.seen.stories[I.w.id]) { S.seen.stories[I.w.id] = 1; save(); return storyModal(I.w, I.wi, () => preRace(L)); }
  if (hs.foal) { toast('Ein Fohlen kann noch nicht geritten werden – wähle im Stall ein anderes Pferd.'); return goHub('stall'); }
  const bad = md.k === 'grumpy' || md.k === 'angry';
  const ghostT = NET.ghosts[L], myBest = S.best[L];
  const close = () => { if (G.mode === 'race' && R.done) goHub(I.ev ? 'goals' : 'race'); };
  modal(`<img class="pthumb" alt="" src="${thumb(I.w, I.ev ? 'ev_' + I.ev.id : null)}">
    <h2 style="margin-top:12px">${esc(I.name)}</h2><p class="muted center" style="margin:4px 0 0">${I.ev ? `Event · ${esc(I.ev.n)}` : `${I.w.exp ? 'Expedition' : 'Welt ' + (I.wi + 1)} · ${esc(I.w.n)} (${esc(I.w.land)}) · Rennen ${I.li + 1}`}</p>
    <div class="info"><div>Strecke<b>${fmt(I.len / 20)} m</b></div><div>Münzwert<b>×${I.cv}</b></div><div>Ziel-Bonus<b>+${fmt(I.finish)}</b></div><div>${ghostT != null ? `Geist von ${esc(NET.friend.name)}` : 'Deine Bestzeit'}<b>${ghostT != null ? ghostT.toFixed(1) + ' s' : myBest ? myBest.toFixed(1) + ' s' : '–'}</b></div></div>
    <div class="card" style="padding:10px 12px"><div class="row"><div class="grow"><b class="f" style="font-size:20px">${esc(hs.name)}</b> <span class="muted">${esc(hs.def.breed)}</span></div><span class="sc" style="background:${md.col}">${esc(md.n)}</span></div>
    <div class="stc" style="justify-content:flex-start;margin-top:6px">${STATS.map(k => `<span class="sc" style="background:${STAT_C[k]}">${STAT_N[k]} ${sv[k]}</span>`).join('')}</div></div>
    ${bad ? `<div class="warn">${esc(hs.name)} ist ${esc(md.n.toLowerCase())} (${esc(md.d)}). Im Stall pflegen macht das Pferd wieder fit!</div>` : ''}
    ${S.buff ? `<div class="warn ok">${esc(S.buff.d)}</div>` : ''}${S.boost ? `<div class="warn ok">Power-Paket von ${esc(S.boost.from)}: Start mit Magnet und Schild!</div>` : ''}
    <div class="acts">${hs.saddled ? `<button class="btn" data-m="go">Los geht's!</button>` : `<button class="btn sun" data-m="saddle">Aufsatteln</button><button class="btn" data-m="go" disabled id="b-go">Los geht's!</button>`}
    <button class="btn ghost sm" data-m="care">Erst in den Stall</button></div>`,
    {
      close, on: (k, b, mm) => {
        if (k === 'saddle') { hs.saddled = true; save(); SFX.buy(); b.outerHTML = `<p class="row center" style="justify-content:center;margin:0;color:var(--mint2);font-weight:800">${esc(hs.name)} ist gesattelt!</p>`; mm.querySelector('#b-go').disabled = false; return false; }
        if (k === 'go') { mm._opts.close = null; b.disabled = true; fetchGhost(L).then(g => startRace(L, g)); return; }
        if (k === 'care') { mm._opts.close = null; goHub('stall'); }
      }
    });
}

// ---------- Postfach ----------
function openMail() {
  const items = NET.inbox || [];
  if (!NET.token) { toast('Ohne Verbindung zum Server gibt es keine Post.'); return; }
  const ic = it => ({ gift: 'gift', letter: 'letter', sticker: 'book', hearts: 'visit', care: 'heart', ghostbeat: 'ghost', genes: 'foal', coins: 'coin', linked: 'link', trade: 'trade', trade_done: 'trade', trade_back: 'trade', raidwin: 'raid', tourney: 'trophy', blitz: 'sparkle' }[it.type] || 'mail');
  const lbl = it => ({ gift: 'hat dir ein Geschenk geschickt', letter: 'hat dir einen Brief geschrieben', sticker: 'schenkt dir einen Sticker', hearts: 'war auf deinem Hof', care: 'hat sich um dein Pferd gekümmert', ghostbeat: 'hat deine Bestzeit geknackt', genes: 'schenkt dir einen Zuchtgutschein', coins: 'schenkt dir Münzen', linked: 'ist jetzt mit dir verbunden', trade: 'möchte mit dir tauschen', trade_done: 'hat deinen Tausch angenommen', trade_back: 'hat auf deinen Tausch geantwortet', raidwin: 'hat das gemeinsame Abenteuer geschafft', tourney: 'hat ein Familienturnier gestartet', blitz: 'hat ein Blitz-Event gestartet' }[it.type] || 'hat dir etwas geschickt');
  modal(`<h2>Postfach</h2>${items.length ? items.map(it => `<div class="inbox-it"><span class="ic">${ico(ic(it))}</span><div class="grow"><b>${esc(it.from)}</b> ${esc(lbl(it))}<br><span class="muted small">${relTime(it.created)}</span></div><button class="btn sm" data-m="open" data-id="${it.id}">Öffnen</button></div>`).join('') + `<div class="acts"><button class="btn mint" data-m="all">Alles auspacken</button></div>` : `<p class="muted center">Gerade ist keine neue Post da.${NET.friend ? ` Schreib doch ${esc(NET.friend.name)} einen Brief!` : ''}</p><div class="acts"><button class="btn ghost" data-m="x">Schließen</button></div>`}`,
    { on: (k, b) => { if (k === 'open') { unpack([+b.dataset.id]); } if (k === 'all') unpack(items.map(i => i.id)); } });
}
async function unpack(ids) {
  const items = NET.inbox.filter(i => ids.includes(i.id)); if (!items.length) return;
  const results = items.map(it => Object.assign(applyInbox(it), { it }));
  NET.inbox = NET.inbox.filter(i => !ids.includes(i.id)); NET.inboxN = NET.inbox.length; updTop();
  api('POST', '/api/inbox/ack', { ids }).catch(() => { });
  SFX.unwrap();
  results.forEach(r => {
    let body = r.text ? `<p class="center">${esc(r.text)}</p>` : '';
    if (r.letter) body = letterHtml(r.letter, r.it.from);
    if (r.sticker) body += `<div class="center"><img alt="" src="${stickerImg(r.sticker)}" style="width:120px;border-radius:12px"></div>`;
    if (r.item) body += `<div class="center"><span class="ic big">${itemIco(ITEMS[r.item])}</span></div>`;
    const two = r.race != null || r.trade || r.raidwin || r.go;
    modal(`<div class="center"><span class="ic big">${ico(r.ico)}</span><h2>${esc(r.title)}</h2></div>${body}<div class="acts ${two ? 'two' : ''}">${r.race != null ? '<button class="btn" data-m="race">Revanche!</button>' : ''}${r.trade ? '<button class="btn mint" data-m="tacc">Annehmen</button><button class="btn ghost" data-m="tdec">Ablehnen</button>' : ''}${r.raidwin ? '<button class="btn" data-m="raid">Zum Abenteuer</button>' : ''}${r.go ? '<button class="btn" data-m="go">Hinschauen</button>' : ''}${r.trade ? '' : `<button class="btn ${two ? 'ghost' : ''}" data-m="ok">${r.letter ? 'Schön!' : 'Danke!'}</button>`}</div>${r.trade ? '<p class="muted small center" style="margin:8px 0 0">Du kannst auch später antworten: Tab „Freundin“ → „Tauschen“.</p>' : ''}`,
      { on: k => { if (k === 'race' && r.race <= S.maxL) preRace(r.race); if (k === 'tacc' || k === 'tdec') { answerTrade(r.trade, k === 'tacc'); } if (k === 'raid') { SUB.adv = 'raid'; raidT = 0; setTab('adv'); } if (k === 'go') { SUB.goals = r.go; setTab('goals'); $('main').scrollTop = 0; } } });
  });
  refreshView();
}
function letterHtml(p, from) {
  const me = S.player.name, f = from || '';
  const hello = (LETTER.hello[p.h] || LETTER.hello[0]).replace('{f}', me), bye = (LETTER.bye[p.b] || LETTER.bye[0]).replace('{me}', f);
  return `<div class="paper"><p style="margin:0 0 6px">${esc(hello)}</p>${(p.l || []).slice(0, 3).map(i => `<p style="margin:0 0 6px">${esc(LETTER.lines[i] || '')}</p>`).join('')}<p style="margin:8px 0 0">${esc(bye)}</p><div class="st">${(p.s || []).slice(0, 3).map(s => LETTER.stickers.includes(s) ? ico(s, '#ff5fa2') : '').join('')}</div></div>`;
}

// ---------- Profil, Aussehen, Einstellungen ----------
function avatarEditor(av, onChange) {
  const sw = (arr, key) => `<div class="swatches">${arr.map((a, i) => `<button class="sw-c ${(av[key] === a[0]) ? 'on' : ''}" data-av="${key}" data-i="${i}" style="background:${a[0]}" aria-label="${esc(a[2] || a[1] || '')}"></button>`).join('')}</div>`;
  return `<b>Haarfarbe</b>${sw(AVATAR.hair, 'hair')}<b>Frisur</b><div class="chipset">${AVATAR.style.map(([k, n]) => `<button class="chip ${av.style === k ? 'on' : ''}" data-av="style" data-v="${k}">${n}</button>`).join('')}</div><b>Augen</b>${sw(AVATAR.eye, 'eye')}<b>Haut</b>${sw(AVATAR.skin, 'skin')}`;
}
function bindAvatar(root, av, redraw) {
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-av]'); if (!b) return; const k = b.dataset.av;
    if (k === 'style') av.style = b.dataset.v;
    else { const a = AVATAR[k][+b.dataset.i]; av[k] = a[0]; if (k === 'hair') av.hair2 = a[1]; }
    root.querySelectorAll(`[data-av=${k}]`).forEach(x => x.classList.toggle('on', x === b)); SFX.pop(); redraw();
  });
}
function profile() {
  const av = Object.assign({}, S.player.avatar);
  modal(`<h2>Mein Aussehen</h2><div class="center"><canvas class="pv" width="240" height="240" style="width:140px;height:140px"></canvas></div>
    <label class="f" for="pn" style="font-size:18px">Name</label><input id="pn" class="field" maxlength="16" value="${esc(S.player.name)}">
    <div class="avbox" style="margin-top:12px">${avatarEditor(av)}</div>
    <div class="acts two"><button class="btn ghost" data-m="x">Abbrechen</button><button class="btn" data-m="ok">Speichern</button></div>`, {
    open: m => { const draw = () => { const c = m.querySelector('.pv').getContext('2d'); c.clearRect(0, 0, 240, 240); drawGirl(c, 120, 118, 1.15, Object.assign({}, av, { top: meLook().top }), { t: 1 }); }; draw(); bindAvatar(m.querySelector('.avbox'), av, draw); },
    on: (k, b, m) => { if (k === 'ok') { const n = m.querySelector('#pn').value.trim().slice(0, 16); if (n) S.player.name = n; S.player.avatar = av; save(); syncNow(); refreshView(); } }
  });
}
function settings() {
  const restore = NET.id && NET.token ? `${NET.id}.${NET.token}` : '';
  modal(`<h2>Einstellungen</h2>
    <div class="row" style="justify-content:space-between;padding:10px 0;border-bottom:2px dashed var(--line)"><span>Ton</span><button class="btn sm ${S.set.sound ? 'mint' : 'ghost'}" data-m="snd">${S.set.sound ? 'An' : 'Aus'}</button></div>
    <div style="padding:10px 0;border-bottom:2px dashed var(--line)"><b>Dein Freundschafts-Code</b><div class="code">${esc(NET.code || '–')}</div><p class="muted small" style="margin:0">Den gibst du deiner Freundin, damit ihr euch verbinden könnt.</p></div>
    ${restore ? `<div style="padding:10px 0;border-bottom:2px dashed var(--line)"><b>Gerät wechseln</b><p class="muted small" style="margin:4px 0 8px">Mit diesem Code holst du deinen Spielstand auf ein neues Handy. Gib ihn niemandem außer deinen Eltern!</p><button class="btn ghost sm" data-m="showr">Wiederherstellungs-Code zeigen</button><div id="rc" style="display:none"><textarea readonly class="field" style="font-size:12px;min-height:70px">${esc(restore)}</textarea></div></div>` : ''}
    <div style="padding:10px 0;border-bottom:2px dashed var(--line)"><b>Statistik</b><p class="muted small" style="margin:4px 0 0">${S.st.races} Rennen · ${S.st.wins} Siege · ${fmt(S.st.earned)} Münzen verdient · ${Object.keys(S.badges).length} Abzeichen · ${albumCount()} Sticker</p></div>
    <p class="muted small center">Galopp-Freundinnen Version ${esc(APP_VERSION)}${NET.online ? '' : ' · offline'}</p>
    <div class="acts"><button class="btn" data-m="ok">Fertig</button></div>`, {
    on: (k, b, m) => {
      if (k === 'snd') { S.set.sound = !S.set.sound; save(); b.textContent = S.set.sound ? 'An' : 'Aus'; b.className = 'btn sm ' + (S.set.sound ? 'mint' : 'ghost'); return false; }
      if (k === 'showr') { m.querySelector('#rc').style.display = 'block'; b.remove(); return false; }
    }
  });
}
function sleepScreen() {
  if (document.querySelector('.sleep')) return;
  const d = document.createElement('div'); d.className = 'sleep';
  d.innerHTML = `<canvas width="300" height="200" style="width:240px;height:160px"></canvas><h2>Die Pferde schlafen jetzt</h2><p>Auch Reiterinnen brauchen Schlaf. Morgen geht das Abenteuer weiter!</p><p class="small" style="opacity:.7">Ruhezeit ${esc(CFG.sleepHours)} Uhr</p>`;
  $('app').appendChild(d);
  const c = d.querySelector('canvas').getContext('2d'); drawHorse(c, { x: 150, y: 190, s: 1.5, mode: 'stand', h: horseDef(), t: 1, blink: true, emote: 'zzz', noShadow: 1 });
}
let playStart = now(), reminded = false;
function checkReminder() {
  if (!CFG.reminderMin || reminded || !S) return;
  if (now() - playStart > CFG.reminderMin * 60000 && G.mode === 'hub') {
    reminded = true;
    modal(`<div class="center"><canvas class="hc" width="300" height="200" style="width:220px;height:146px"></canvas><h2>Zeit für eine Pause?</h2><p>Du spielst schon ${CFG.reminderMin} Minuten. ${esc(horseState().name)} ruht sich jetzt ein bisschen aus – du vielleicht auch?</p><div class="acts"><button class="btn" data-m="ok">Okay!</button></div></div>`,
      { open: m => drawHorse(m.querySelector('.hc').getContext('2d'), { x: 150, y: 190, s: 1.4, mode: 'stand', h: horseDef(), t: 1, blink: true, emote: 'zzz' }) });
  }
}
