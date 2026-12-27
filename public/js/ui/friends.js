'use strict';
// ===================== 2.8: mehrere Freundinnen =====================
// Leiste mit allen Freundinnen, Anfragen, neue Freundin verbinden und die Bestzeiten-Ranglisten.
// Alles andere im Tab „Freundin“ gilt immer für die ausgewählte (NET.friend).
const friendLook = f => lookFromPublic(f.public && f.public.name ? f.public : { name: f.name, avatar: GIRLS[f.girl] });
function friendRow() {
  return `<div class="frow">${NET.friends.map(f => { const on = LIVE.on && presOf(f.id).on, me = f === NET.friend; return `<button class="fchip ${me ? 'on' : ''}" data-a="fsel" data-v="${f.id}" aria-pressed="${me}"><span class="fav"><canvas width="112" height="112" data-fav="${f.id}"></canvas>${on ? '<i class="fon" aria-label="ist gerade da"></i>' : ''}${f.chatN ? `<b class="badge on">${f.chatN}</b>` : ''}</span><span class="fnm">${esc(f.name)}</span></button>`; }).join('')}
    ${NET.friends.length < NET.max ? `<button class="fchip add" data-a="fadd"><span class="fav">+</span><span class="fnm">Neu</span></button>` : ''}</div>`;
}
function drawFavs() { document.querySelectorAll('[data-fav]').forEach(e => { const f = friendBy(e.dataset.fav); if (f) drawGirl(e.getContext('2d'), 56, 60, 1, friendLook(f), { t: 1 }); }); }
// Kleine Auswahl für andere Tabs, mark = Freundin mit Punkt kennzeichnen
function friendPicker(mark) { return NET.friends.length < 2 ? '' : `<div class="chips">${NET.friends.map(f => `<button class="chip ${f === NET.friend ? 'on' : ''}" data-a="fsel" data-v="${f.id}">Mit ${esc(f.name)}${mark && mark(f) ? '<i class="cdot"></i>' : ''}</button>`).join('')}</div>`; }
function chooseFriend(title, cb) {
  if (NET.friends.length < 2) return NET.friend && cb(NET.friend);
  setTimeout(() => modal(`<h2>${esc(title)}</h2>${NET.friends.map(f => `<button class="opt" data-m="${f.id}">${esc(f.name)}</button>`).join('')}<div class="acts"><button class="btn ghost" data-m="x">Abbrechen</button></div>`, { on: id => { const f = friendBy(id); if (f) cb(f); } }), 0);
}
// ---------- Anfragen ----------
function reqHtml() {
  return NET.req.in.map(q => `<div class="card freq"><div class="row"><span class="ic">${ico('link')}</span><div class="grow"><b>${esc(q.name)} möchte mit dir befreundet sein</b><br><span class="muted small">Sag nur Ja, wenn ihr euch wirklich kennt.</span></div></div><div class="acts two"><button class="btn mint" data-a="fyes" data-v="${q.id}">Ja, gern!</button><button class="btn ghost" data-a="fno" data-v="${q.id}">Nein</button></div></div>`).join('')
    + NET.req.out.map(q => `<div class="card freq row"><span class="ic sm">${ico('letter')}</span><span class="grow small">Deine Anfrage an <b>${esc(q.name)}</b> ist unterwegs und wartet auf ein Ja.</span><button class="btn ghost sm" data-a="fcancel" data-v="${q.id}">Zurücknehmen</button></div>`).join('');
}
async function answerFriend(id, accept) {
  try {
    const r = await api('POST', '/api/friend/answer', { id, accept }); takeFriends(r); updTop();
    if (accept) { SFX.win(); const f = friendBy(id); if (f) { selectFriend(id); toast(`Du bist jetzt mit ${f.name} verbunden!`); chron(null, `Mit ${f.name} verbunden`, 'link'); save(); } } else toast('Anfrage abgelehnt.');
  } catch (e) { toast(e.message); await refreshFriend(); }
  rerender();
}
// ---------- Neue Freundin ----------
const codeField = `<input id="fcode" class="field" placeholder="z. B. PONY-4821" autocomplete="off" autocapitalize="characters" style="text-transform:uppercase">`;
async function linkCode(raw) {
  const code = (raw || '').trim().toUpperCase(); if (!code) { toast('Gib einen Freundschafts-Code ein.'); return false; }
  try {
    const r = await api('POST', '/api/link', { code }); takeFriends(r); fdataT = 0;
    if (r.pending) { SFX.mail(); toast(`Deine Anfrage an ${r.to.name} ist unterwegs!`); } else { SFX.win(); selectFriend(r.friend.id); toast(r.already ? `Du bist schon mit ${r.friend.name} verbunden.` : `Du bist jetzt mit ${r.friend.name} verbunden!`); if (!r.already) { chron(null, `Mit ${r.friend.name} verbunden`, 'link'); save(); } }
    updTop(); return true;
  } catch (e) { toast(e.message); return false; }
}
function addFriendDialog() {
  if (!NET.token) return toast('Ohne Verbindung zum Server geht das gerade nicht.');
  modal(`<div class="center"><span class="ic big">${ico('link')}</span><h2>Neue Freundschaft</h2></div>
    <p class="center small" style="margin:4px 0 10px">Tippe den Code vom anderen Handy ein. Dort kommt dann eine Anfrage an. Nach dem Ja seid ihr verbunden.</p>
    ${codeField}<p class="muted small center" style="margin:14px 0 0">Oder gib deinen Code weiter:</p><div class="code">${esc(NET.code || '…')}</div>
    <p class="muted small center" style="margin:0">Gib ihn nur Kindern, die du wirklich kennst. Du kannst bis zu ${NET.max} ${frT('Freundinnen', 'Freunde')} haben.</p>
    <div class="acts two"><button class="btn ghost" data-m="x">Zurück</button><button class="btn" data-m="send">Anfragen</button></div>`,
    { on: (k, b, m) => { if (k !== 'send') return; b.disabled = true; linkCode(m.querySelector('#fcode').value).then(ok => { if (ok) { m.close(); rerender(); } else b.disabled = false; }); return false; } });
}
// ---------- Bestzeiten ----------
// Alle Strecken, auf denen Freunde eine neue Zeit oder eine von Weihnachten haben, die neueste zuerst
function bestLevels() { const s = new Set(); (NET.xmas || []).forEach(x => { if (x.L < XMAS_MAX && friendBy(x.f) && lvOpen(x.L)) s.add(x.L); }); NET.friends.forEach(f => Object.keys(f.gh).forEach(L => { if (+L < NALL && lvOpen(+L)) s.add(+L); })); return [...s].sort((a, b) => b - a); }
function bestCard(L) {
  const I = levelInfo(L), mine = S.best[L], rows = timeRows(L, mine), xr = xmasRows(L), i = rows.findIndex(x => x.me), lead = i >= 0 && rows[i].p === 1;
  return `<div class="card btcard"><div class="row"><div class="grow"><b>${esc(I.name)}</b><br><span class="muted small">${esc(I.w.n)}</span></div><button class="btn sm ${lead ? 'ghost' : ''}" data-a="lvl" data-v="${L}">${lead ? 'Nochmal' : mine ? 'Einholen' : 'Reiten'}</button></div>${rows.length ? timeList(rows) : ''}${xr.length ? `<p class="muted small xhead">Weihnachts-Rekorde</p>${timeList(xr)}` : ''}</div>`;
}
const leadRows = L => { const r = timeRows(L, S.best[L]); return r.length ? r : xmasRows(L); }; // solange es keine neue Zeit gibt, gilt die von Weihnachten
function bestSum(list) { // Wie viele Strecken führt wer an?
  const n = {}; list.forEach(L => leadRows(L).filter(x => x.p === 1).forEach(x => { const k = x.me ? 'me' : x.f.id; n[k] = (n[k] || 0) + 1; }));
  const l = [{ n: 'Du', c: n.me || 0, me: 1 }, ...NET.friends.map(f => ({ n: f.name, c: n[f.id] || 0 }))].sort((a, b) => b.c - a.c);
  return `<div class="bsum">${l.map(x => `<span class="${x.me ? 'me' : ''}">${ico('crown', '#ffc53d')}<b>${x.c}</b>${esc(x.n)}</span>`).join('')}</div>`;
}
function bestAllHtml() {
  if (!NET.friends.length) return `<div class="card center"><p class="muted">Sobald du mit jemandem verbunden bist, siehst du hier eure Bestzeiten auf jeder Strecke.</p></div>${xmasHtml()}`;
  const l = bestLevels(); if (!l.length) return `<div class="card center"><p class="muted">Noch gibt es keine Zeiten auf Strecken, die du schon kennst.</p></div>${xmasHtml()}`;
  return `<p class="muted small" style="margin:2px 2px 8px">So viele Strecken führt ihr jeweils an:</p>${bestSum(l)}${xmasHtml()}${l.map(bestCard).join('')}`;
}
function bestShort(f) { // Abschnitt im Tab „Freundin“
  const l = bestLevels(), more = `<button class="btn ghost wide sm" style="margin-top:10px" data-a="fbest">Alle Strecken ansehen</button>`;
  if (NET.friends.length > 1) return `<h3 class="sub">Bestzeiten</h3>${l.length ? bestSum(l) + l.slice(0, 3).map(bestCard).join('') + (l.length > 3 ? more : '') : '<div class="card"><p class="muted small" style="margin:0">Sobald die ersten Rennen beendet sind, seht ihr hier, wer auf welcher Strecke vorne liegt.</p></div>'}`;
  return `<h3 class="sub">Bestzeiten-Duell</h3><div class="card">${l.length ? l.slice(0, 6).map(L => { const I = levelInfo(L), xm = f.gh[L] == null, mine = xm ? S.bestAlt[L] : S.best[L], t = xm ? (xmasTimes(L).find(x => x.f === f) || {}).t : f.gh[L]; return `<div class="row" style="padding:6px 0;border-bottom:2px dashed var(--line)"><span class="ic sm">${ico('ghost')}</span><div class="grow"><b>${esc(I.name)}</b><br><span class="muted small">${xm ? 'Weihnachten · ' : ''}${esc(f.name)}: ${raceT(t)} · du: ${mine ? raceT(mine) : '–'}</span>${mine && Math.abs(mine - t) >= .05 ? `<br><b class="small">${mine < t ? `Du ${xm ? 'warst' : 'bist'} ${sec1(t - mine)} schneller` : `${esc(f.name)} ${xm ? 'war' : 'ist'} ${sec1(mine - t)} schneller`}</b>` : ''}</div><button class="btn sm ${!xm && mine && mine <= t ? 'ghost' : ''}" data-a="lvl" data-v="${L}">${xm ? 'Reiten' : mine && mine <= t ? 'Nochmal' : 'Herausfordern'}</button></div>`; }).join('') + (l.length > 6 ? more : '') : `<p class="muted small" style="margin:0">Sobald ${esc(f.name)} Rennen beendet, kannst du hier gegen diese Bestzeit reiten. Sie erscheint als Geist auf der Strecke.</p>`}</div>`;
}
// ---------- Neu in 2.8 ----------
function v28Welcome() {
  S.seen.v28 = 1; save(); const P = (i, a, t) => `<p>${ico(i, a)}<span>${t}</span></p>`;
  modal(`<div class="center"><span class="ic big">${ico('sparkle', '#ffc53d')}</span><h2>Neu im Stall!</h2></div>
    <div class="card v21n">
      ${P('sparkle', '#ffc53d', '<b>Deine Figur:</b> 23 Frisuren, Strähnen, Sommersprossen, Brillen, Ohrringe und vieles mehr. Tippe oben links auf dein Bild.')}
      ${P('heart', '#ff5fa2', `<b>Bis zu ${NET.max} ${frT('Freundinnen', 'Freunde')}:</b> Tippe im Tab „${NET.friend ? esc(NET.friend.name) : frT('Freundin', 'Freunde')}“ auf „Neu“ und gib einen Code ein. Nachrichten und Geschenke gehören immer nur euch beiden.`)}
      ${P('crown', '#ffc53d', '<b>Bestzeiten-Rangliste:</b> Wer ist auf welcher Strecke vorne? Vor jedem Rennen suchst du aus, wer als Geist mitreitet.')}
      ${P('horseshoe', '', '<b>Mehr Zeit zum Sammeln:</b> Zauber, Truhen und Pferdestufen brauchen jetzt mehr Geduld. Alles, was du schon hast, bleibt dir.')}
    </div><p class="muted small center" style="margin:10px 0 0">${NET.friend ? `Du und ${esc(NET.friend.name)} bleibt verbunden, mit allem, was ihr schon habt.` : ''}</p>
    <div class="acts two"><button class="btn ghost" data-m="fig">Figur gestalten</button><button class="btn" data-m="ok">Los geht's!</button></div>`, { on: k => { if (k === 'fig') setTimeout(profile, 0); } });
}
Object.assign(ACT_EXTRA, {
  fsel: v => { if (!selectFriend(v)) return; SFX.pop(); raidT = 0; rerender(TAB === 'friend' ? false : undefined); }, fadd: () => addFriendDialog(),
  fyes: v => answerFriend(v, true), fno: v => { const q = NET.req.in.find(x => x.id === v); if (q) modal(`<h2>Anfrage ablehnen?</h2><p class="center">${esc(q.name)} erfährt davon nichts. Willst du später doch, gib einfach den Code ein.</p><div class="acts two"><button class="btn ghost" data-m="x">Zurück</button><button class="btn" data-m="ok">Ablehnen</button></div>`, { on: k => { if (k === 'ok') answerFriend(v, false); } }); },
  fcancel: v => api('POST', '/api/friend/cancel', { id: v }).then(r => { takeFriends(r); rerender(); }).catch(e => toast(e.message)),
  fbest: () => { SUB.adv = 'rang'; SUB.board = 'zeit'; setTab('adv'); $('main').scrollTop = 0; }
});
