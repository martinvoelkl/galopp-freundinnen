'use strict';
// ===================== Rahmen, Weltkarte, Postfach, Einstellungen =====================
let TAB = 'race';
const VIEWS = {};
const ACT_EXTRA = {};
const AFTER = {};
const DRAW = {};
function showScreen(id) { document.querySelectorAll('.scr').forEach(s => s.classList.toggle('on', s.id === id)); }
function goHub(tab) { if (G.mode === 'race' && tab === 'race') VIEWS.race.jump = true; G.mode = 'hub'; showScreen('hub'); decayAll(); ensureDaily(); $('main').scrollTop = 0; setTab(tab || TAB, true); }
function updTop() {
  if (!S) return;
  $('t-name').textContent = S.player.name;
  $('t-coins').innerHTML = ico('coin') + fmt(S.coins);
  $('t-gems').innerHTML = ico('gem') + fmt(S.gems);
  $('nav-friend').textContent = NET.friends.length > 1 ? frT('Freundinnen', 'Freunde') : NET.friend ? NET.friend.name : frT('Freundin', 'Freunde');
  const mn = $('mail-n'), mln = NET.inboxN + NET.req.in.length; mn.textContent = mln; mn.classList.toggle('on', mln > 0);
  const c = $('cv-me').getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 68, 68); drawGirl(c, 34, 36, .62, meLook(), { t: 1 });
  const hs = horseState(), md = moodOf(hs);
  const al = (t, on) => { const e = document.querySelector(`[data-tab=${t}]`); if (e) e.classList.toggle('alert', !!on); };
  al('stall', md.k === 'grumpy' || md.k === 'angry' || (!hs.saddled && !hs.foal));
  al('friend', !NET.friend || NET.inboxN > 0 || NET.chatN > 0 || NET.req.in.length > 0);
  al('goals', S.mis.list.some((m, i) => !S.mis.claimed.includes(i) && (S.mis.prog[m.k] || 0) >= m.n) || adventOpenable() > 0 || hufOpen() > 0 || blitzOpen() > 0 || duoReady() || tourneyClaimable() || (feat('helfen') && boxOpen() > 0) || (feat('werkstatt') && WK.d && WK.d.todo > 0));
  const cn = $('chat-n'); if (cn) { cn.textContent = NET.chatN || ''; cn.classList.toggle('on', NET.chatN > 0); }
  al('adv', S.chests.length > 0 || seasonOpen() > 0 || BOSSES.some(b => S.boss[b.id] && S.boss[b.id].tr >= 10 && !S.boss[b.id].tamed) || (NET.friends.length ? NET.friends.some(x => raidOpen(x.raid)) : raidOpen(NET.raid)));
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
// Mitzählen, was ausgegeben wird (für die Statistik)
function spent(n) { S.st.spent = Math.max(0, (S.st.spent || 0) + (n || 0)); }
function canPay(p, g) { return S.coins >= p && S.gems >= (g || 0); }
function pay(p, g) { if (!canPay(p, g)) { toast(S.coins < p ? `Dir fehlen noch ${fmt(p - S.coins)} Münzen.` : `Dir fehlen noch ${(g || 0) - S.gems} Edelsteine.`); return false; } S.coins -= p; spent(p); S.gems -= g || 0; SFX.buy(); return true; }
function chips(o) { return Object.keys(o).filter(k => o[k]).map(k => `<span class="sc" style="background:${STAT_C[k]}">+${String(Math.round(o[k] * 10) / 10).replace('.', ',')} ${STAT_N[k]}</span>`).join(''); }

// ---------- Weltkarte ----------
function worldOpen(wi) { return lvOpen(wi * LPW) && worldReleased(wi); }
// Geschichten sprechen meist neutral, wenige Sätze brauchen für Jungen eine eigene Form
const storyT = t => meSex() !== 'm' ? t : t.replace('viele Reiterinnen gesehen, aber keine wie dich', 'viele Reiter gesehen, aber keinen wie dich').replace('die allerbesten Reiterinnen', 'die allerbesten Reiter').replace('Du bist die Königin der Lüfte', 'Du bist der König der Lüfte');
function storyModal(w, wi, then) {
  const look = rivalLook(wi * 31 + 7);
  modal(`<div class="center"><canvas class="sg" width="220" height="220" style="width:120px;height:120px"></canvas><h2>${esc(w.n)}</h2><p class="muted">${esc(w.land)}</p>${w.long ? `<p class="longn">${w.long.replace(/(.{5})/g, '$1&shy;')}</p>` : ''}</div><div class="bubble">${esc(w.rivals[0])}: ${esc(storyT(w.story[0]))}</div><div class="acts"><button class="btn" data-m="ok">Los geht's!</button></div>`,
    { open: m => drawGirl(m.querySelector('.sg').getContext('2d'), 110, 104, 1.05, Object.assign({}, look.girl, { top: look.girl.top }), { t: 1 }), close: then });
}
const tuneTxt = I => { const m = LANDMUSIK[landOf(I.w)]; return m ? `<p class="muted small center" style="margin:2px 0 0">Musik: <b>${esc(m.s)}</b> · ${esc(m.t)}</p>` : ''; };
async function preRace(L, fid) {
  decayAll();
  if (L < NALL) S.seen.map = trkOf(L); // die Karte zeigt danach den passenden Teil
  if (S.mis) ensureDaily();
  if (CFG.sleeping) { sleepScreen(); return; }
  const I = heroAdjust(levelInfo(L), S.hero.sel || 0), hs = horseState(), md = moodOf(hs), sv = statsFor(S.active).v;
  if (!I.ev && I.li === 0 && !S.seen.stories[I.w.id]) { S.seen.stories[I.w.id] = 1; save(); return storyModal(I.w, I.wi, () => preRace(L, fid)); }
  if (hs.foal) { toast('Ein Fohlen kann noch nicht geritten werden – wähle im Stall ein anderes Pferd.'); return goHub('stall'); }
  const bad = md.k === 'grumpy' || md.k === 'angry';
  const myBest = S.best[L], gt = friendTimes(L); let gid = feat('geist') && gt.some(x => x.f.id === fid) ? fid : ghostPick(L, myBest); loadXmas();
  const close = () => { if (G.mode === 'race' && R.done) goHub(I.ev ? 'goals' : 'race'); };
  warmLand(I.w);
  modal(`${stillImg(I.w, I.li, 'pthumb')}
    <h2 style="margin-top:12px">${esc(I.name)}</h2><p class="muted center" style="margin:4px 0 0">${I.ev ? `Event · ${esc(I.ev.n)}` : `${I.w.city ? 'Städtereise' : I.w.exp ? 'Expedition' : 'Welt ' + (I.wi + 1)} · ${esc(I.w.n)} (${esc(I.w.land)}) · Rennen ${I.li + 1}`}</p>
    ${tuneTxt(I)}
    <div class="info"><div>Strecke<b>${fmt(I.len / 20)} m</b></div><div>Münzwert<b>×${(Math.round(I.cv * 100) / 100).toLocaleString('de-DE')}</b></div><div>Ziel-Bonus<b>+${fmt(I.finish)}</b></div><div>1. Platz<b>+${fmt(I.finish)}</b></div></div>
    <div class="g3" aria-label="So gibt es drei Sterne">${isProfi(L) ? `<span>${ico('star', '#ffd23f')}${ico('star', '#ffd23f')}Platz 1</span><span>${ico('star', '#ffd23f')}70 % der Münzen</span>` : ['Ziel erreichen', 'Platz 1', '70 % der Münzen'].map(t => `<span>${ico('star', '#ffd23f')}${t}</span>`).join('')}</div>
    ${profiPre(L)}
    ${timeDuel(L, myBest, undefined, gid)}${xmasTimeBox(L, gid)}
    <div class="card" style="padding:10px 12px"><div class="row"><div class="grow"><b class="f" style="font-size:20px">${esc(hs.name)}</b> <span class="muted">${esc(hs.def.breed)}</span></div><span class="sc" style="background:${md.col}">${esc(md.n)}</span></div>
    <div class="stc" style="justify-content:flex-start;margin-top:6px">${STATS.map(k => `<span class="sc" style="background:${STAT_C[k]}">${STAT_N[k]} ${Math.round(sv[k])}</span>`).join('')}</div></div>${!I.ev && falkeOpen(L) && coinLeft('falke') > 0 ? `<div class="shardl coinl">${coinIco('falke')}<span><b>Falken-Strecke der Woche:</b> Drei Sterne bringen eine Falkenmünze.</span></div>` : ''}
    ${tripPre(L)}${bad ? `<div class="warn">${esc(hs.name)} ist ${esc(md.n.toLowerCase())} (${esc(md.d)}). Im Stall pflegen macht das Pferd wieder fit!</div>` : ''}
    ${windPre()}${S.buff ? `<div class="warn ok">${esc(S.buff.d)}</div>` : ''}${S.boost ? `<div class="warn ok">Power-Paket von ${esc(S.boost.from)}: Start mit Magnet und Schild!</div>` : ''}
    ${raceDayTxt()}
    <div class="acts">${hs.saddled ? `<button class="btn" data-m="go">Los geht's!</button>` : `<button class="btn sun" data-m="saddle">Aufsatteln</button><button class="btn" data-m="go" disabled id="b-go">Los geht's!</button>`}
    <button class="btn ghost sm" data-m="care">Erst in den Stall</button></div>`,
    {
      close, on: (k, b, mm) => {
        if (k === 'ghost') { gid = b.dataset.v; SFX.pop(); mm.querySelectorAll('[data-m=ghost]').forEach(x => x.classList.toggle('on', x.dataset.v === gid)); return false; }
        if (k === 'saddle') { hs.saddled = true; save(); SFX.buy(); b.outerHTML = `<p class="row center" style="justify-content:center;margin:0;color:var(--mint2);font-weight:800">${esc(hs.name)} ist gesattelt!</p>`; mm.querySelector('#b-go').disabled = false; return false; }
        if (k === 'go') { mm._opts.close = null; b.disabled = true; fetchGhost(L, gid).then(g => startRace(L, g)); return; }
        if (k === 'care') { mm._opts.close = null; goHub('stall'); }
      }
    });
}

// ---------- Postfach ----------
function openMail() {
  const items = NET.inbox || [];
  if (!NET.token) { toast('Ohne Verbindung zum Server gibt es keine Post.'); return; }
  const ic = it => ({ gift: 'gift', letter: 'letter', sticker: 'book', hearts: 'visit', care: 'heart', ghostbeat: 'ghost', genes: 'foal', coins: 'coin', shard: 'dream', linked: 'link', trade: 'trade', trade_done: 'trade', trade_back: 'trade', raidwin: 'raid', tourney: 'trophy', blitz: 'sparkle', stern: 'helfer', lob: 'helfer', nochmal: 'heart', idee: 'birne', topf: 'coin', tester: 'lupe' }[it.type] || 'mail');
  const lbl = it => ({ gift: 'hat dir ein Geschenk geschickt', letter: 'hat dir einen Brief geschrieben', sticker: 'schenkt dir einen Sticker', hearts: 'war auf deinem Hof', care: 'hat sich um dein Pferd gekümmert', ghostbeat: 'hat deine Bestzeit geknackt', genes: 'schenkt dir einen Zuchtgutschein', coins: 'schenkt dir Münzen', shard: 'schenkt dir einen Traumsplitter', linked: 'ist jetzt mit dir verbunden', trade: 'möchte mit dir tauschen', trade_done: 'hat deinen Tausch angenommen', trade_back: 'hat auf deinen Tausch geantwortet', raidwin: 'hat das gemeinsame Abenteuer geschafft', tourney: 'hat ein Familienturnier gestartet', blitz: 'hat ein Blitz-Event gestartet', stern: 'hat Helfersterne für dich', lob: 'hat eine Überraschung für dich', nochmal: 'hat eine Nachricht zu deiner Aufgabe', idee: 'hat Neues aus der Ideenwerkstatt', topf: 'gibt dir Münzen zurück', tester: 'hat einen Ausweis für dich' }[it.type] || 'hat dir etwas geschickt');
  const ask = NET.req.in.map(q => `<div class="inbox-it"><span class="ic">${ico('link')}</span><div class="grow"><b>${esc(q.name)}</b> möchte mit dir befreundet sein</div><button class="btn sm" data-m="ask">Ansehen</button></div>`).join('');
  modal(`<h2>Postfach</h2>${ask}${items.length ? items.map(it => `<div class="inbox-it"><span class="ic">${ico(ic(it))}</span><div class="grow"><b>${esc((it.payload && it.payload.by) || it.from)}</b> ${esc(lbl(it))}<br><span class="muted small">${relTime(it.created)}</span></div><button class="btn sm" data-m="open" data-id="${it.id}">Öffnen</button></div>`).join('') + `<div class="acts"><button class="btn mint" data-m="all">Alles auspacken</button></div>` : ask ? '<div class="acts"><button class="btn ghost" data-m="x">Schließen</button></div>' : `<p class="muted center">Gerade ist keine neue Post da.${NET.friend ? ` Schreib doch ${esc(NET.friend.name)} einen Brief!` : ''}</p><div class="acts"><button class="btn ghost" data-m="x">Schließen</button></div>`}`,
    { on: (k, b) => { if (k === 'open') { unpack([+b.dataset.id]); } if (k === 'all') unpack(items.map(i => i.id)); if (k === 'ask') { setTab('friend'); $('main').scrollTop = 0; } } });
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
      { on: k => { if (k === 'race' && lvOpen(r.race)) preRace(r.race, r.it.fid); if (k === 'tacc' || k === 'tdec') { answerTrade(r.trade, k === 'tacc'); } if (k === 'raid') { selectFriend(r.it.fid); SUB.adv = 'raid'; raidT = 0; setTab('adv'); } if (k === 'go') { SUB.goals = r.go; setTab('goals'); $('main').scrollTop = 0; } } });
  });
  if (items.some(i => WERK_POST.includes(i.type))) refreshWerk(true).then(quietly);
  refreshView();
}
const helloTxt = (h, n, sex) => (LETTER.hello[h] || LETTER.hello[0]).replace('Liebe {f}', sex === 'm' ? 'Lieber {f}' : 'Liebe {f}').replace('{f}', n);
function letterHtml(p, from) {
  const me = S.player.name, f = from || '';
  const hello = helloTxt(p.h, me, meSex()), bye = (LETTER.bye[p.b] || LETTER.bye[0]).replace('{me}', f);
  return `<div class="paper"><p style="margin:0 0 6px">${esc(hello)}</p>${(p.l || []).slice(0, 3).map(i => `<p style="margin:0 0 6px">${esc(LETTER.lines[i] || '')}</p>`).join('')}<p style="margin:8px 0 0">${esc(bye)}</p><div class="st">${(p.s || []).slice(0, 3).map(s => LETTER.stickers.includes(s) ? ico(s, '#ff5fa2') : '').join('')}</div></div>`;
}

// ---------- Profil, Aussehen, Einstellungen ----------
function profile() {
  const av = Object.assign({}, S.player.avatar), l = meLook();
  modal(`<h2>Mein Aussehen</h2><div class="avbox"></div>
    <label class="f" for="pn" style="font-size:18px;display:block;margin-top:12px">Name</label><input id="pn" class="field" maxlength="16" value="${esc(S.player.name)}">
    <div class="acts two"><button class="btn ghost" data-m="x">Abbrechen</button><button class="btn" data-m="ok">Speichern</button></div>`, {
    dismiss: false, open: m => figurEditor(m.querySelector('.avbox'), av, { top: l.top, jfx: l.jfx }),
    on: (k, b, m) => { if (k === 'ok') { const n = m.querySelector('#pn').value.trim().slice(0, 16); if (n) S.player.name = n; delete av.was; S.player.avatar = av; save(); syncNow(); refreshView(); } }
  });
}
function settings() {
  const restore = NET.id && NET.token ? `${NET.id}.${NET.token}` : '';
  modal(`<h2>Einstellungen</h2>
    <div class="row" style="justify-content:space-between;padding:10px 0;border-bottom:2px dashed var(--line)"><span>Musik</span><button class="btn sm ${musicOn() ? 'mint' : 'ghost'}" data-m="mus">${musicOn() ? 'An' : 'Aus'}</button></div>
    <div class="row" style="justify-content:space-between;padding:10px 0;border-bottom:2px dashed var(--line)"><span>Geräusche</span><button class="btn sm ${S.set.sound ? 'mint' : 'ghost'}" data-m="snd">${S.set.sound ? 'An' : 'Aus'}</button></div>
    <div style="padding:10px 0;border-bottom:2px dashed var(--line)"><b>Dein Freundschafts-Code</b><div class="code">${esc(NET.code || '–')}</div><p class="muted small" style="margin:0">Den gibst du ${frT('deiner Freundin', 'deinen Freunden')}, damit ihr euch verbinden könnt.</p></div>
    ${restore ? `<div style="padding:10px 0;border-bottom:2px dashed var(--line)"><b>Gerät wechseln</b><p class="muted small" style="margin:4px 0 8px">Mit diesem Code holst du deinen Spielstand auf ein neues Handy. Gib ihn niemandem außer deinen Eltern!</p><button class="btn ghost sm" data-m="showr">Wiederherstellungs-Code zeigen</button><div id="rc" style="display:none"><textarea readonly class="field" style="font-size:12px;min-height:70px">${esc(restore)}</textarea></div></div>` : ''}
    <div style="padding:10px 0;border-bottom:2px dashed var(--line)"><b>Statistik</b><p class="muted small" style="margin:4px 0 0">${S.st.races} Rennen · ${S.st.wins} Siege · ${fmt(S.st.earned)} Münzen in Rennen verdient · ${fmt(S.st.spent || 0)} Münzen ausgegeben (gezählt ab Version 3.4) · ${Object.keys(S.badges).length} Abzeichen · ${albumCount()} Sticker</p></div>
    <p class="muted small center">Galopp-Freundinnen Version ${esc(APP_VERSION)}${NET.online ? '' : ' · offline'}</p>${updWaiting() ? `<div class="warn">Version ${esc(CFG.version)} ist da, läuft aber noch nicht. Schließ das Spiel ganz und öffne es neu.</div>` : ''}
    <details class="muted small center" style="margin:0 0 8px"><summary style="cursor:pointer;min-height:32px">Wer singt und spielt hier?</summary><p style="margin:4px 0 0">Chöre: 20 echte Sängerinnen und Sänger aus VocalSet (Wilkins, Seetharaman, Wahl, Pardo), epic-choir von thepok, CC BY 4.0. Gesungene Texte und Jodler: Vocal: CHiAKi (DiffSinger). Spieluhr: UbikPhonik, CC BY 4.0. Instrumente: Versilian Studios, Karoryfer Samples, FreePats, Philharmonia Orchestra und viele andere.</p></details>
    <div class="acts"><button class="btn" data-m="ok">Fertig</button></div>`, {
    on: (k, b, m) => {
      if (k === 'snd' || k === 'mus') { const mu = musicOn(); S.set.music = k === 'mus' ? !mu : mu; if (k === 'snd') S.set.sound = !S.set.sound; const on = k === 'mus' ? S.set.music : S.set.sound; save(); soundSettings(); SFX.pop(); b.textContent = on ? 'An' : 'Aus'; b.className = 'btn sm ' + (on ? 'mint' : 'ghost'); return false; }
      if (k === 'showr') { m.querySelector('#rc').style.display = 'block'; b.remove(); return false; }
    }
  });
}
function sleepScreen() {
  if (document.querySelector('.sleep')) return;
  const d = document.createElement('div'); d.className = 'sleep';
  d.innerHTML = `<canvas width="300" height="200" style="width:240px;height:160px"></canvas><h2>Die Pferde schlafen jetzt</h2><p>${meSex() === 'm' ? 'Auch Reiter brauchen' : 'Auch Reiterinnen brauchen'} Schlaf. Morgen geht das Abenteuer weiter!</p><p class="small" style="opacity:.7">Ruhezeit ${esc(CFG.sleepHours)} Uhr</p>`;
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
