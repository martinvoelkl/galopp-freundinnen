'use strict';
// ===================== Live zusammen reiten: Treffpunkt, Einladung, Ergebnis =====================
LIVE.m = null; LIVE.v = ''; LIVE.sel = { mode: 'duell', wi: -1 }; LIVE.edit = false; LIVE.greet = {};
const LIVE_WHY = { nein: n => `${n} kann gerade nicht. Vielleicht später!`, weg: n => `${n} ist gegangen.`, zeit: () => 'Die Einladung ist abgelaufen.', keiner: () => 'Der Treffpunkt ist nicht mehr da.' };
// ---------- Knopf im Tab „Freundin“ ----------
function liveBtn() {
  if (!feat('live')) return '';
  const f = NET.friend, p = presOf(f.id), on = LIVE.on && p.on, r = LIVE.room, wait = r && r.st === 'lobby', o = wait && (friendBy(r.f) || f);
  const t = wait ? (r.me.joined ? `Dein Treffpunkt${o !== f ? ` mit ${esc(o.name)}` : ''} ist offen – tippe zum Zurückkehren` : `${esc(o.name)} wartet am Treffpunkt auf dich!`) : LIVE.blocked ? 'Live geht gerade nicht – tippe für mehr' : on ? (p.busy ? `${esc(f.name)} reitet gerade ein Rennen` : `${esc(f.name)} ist gerade da – reitet live los!`) : 'Live gegeneinander oder als Team, jede am eigenen Handy';
  return `<button class="chatbtn livebtn ${on || wait ? 'hot' : ''}" data-a="flive">${ico('trophy')}<span class="grow"><b>Zusammen reiten</b><span>${t}</span></span><i class="ldot ${on ? 'on' : ''}" aria-hidden="true"></i></button>`;
}
function liveUi() { // Anzeige auffrischen, ohne jemanden zu stören
  if (G.mode === 'hub' && TAB === 'friend' && !ST.mode && !document.querySelector('.modal')) rerender();
  if (LIVE.m && LIVE.m.isConnected && (LIVE.v === 'lobby' || LIVE.v === 'pick')) liveShow(LIVE.v);
}
function liveHello(id) { // eine Freundin ist gerade gekommen
  const f = friendBy(id); if (!f || G.mode !== 'hub' || LIVE.room || now() - (LIVE.greet[id] || 0) < 600000) return; LIVE.greet[id] = now(); SFX.mail(); toast(`${f.name} ist jetzt auch da!`);
}
// ---------- Raum ----------
function liveRoom(m) {
  const old = LIVE.room, r = LIVE.room = m.room, L = LIVE.run, name = (friendBy((m.room || old || {}).f) || NET.friend || { name: 'Jemand' }).name, open = LIVE.m && LIVE.m.isConnected;
  if (!r) {
    if (LIVE.invM && LIVE.invM.isConnected) { LIVE.invM.close(); if (!m.me) toast('Die Einladung wurde zurückgezogen.'); }
    if (L && !L.res) { if (L.gone || m.why === 'keiner') liveAbort('Das Live-Rennen ist vorbei.'); return; }
    if (L && L.res) { if (open && LIVE.v === 'result') liveShow('result'); return; }
    if (old && !m.me && m.why !== 'keiner') { if (open || old.me.joined) toast((LIVE_WHY[m.why] || LIVE_WHY.weg)(name)); }
    if (open && LIVE.v !== 'pick') liveClose(); liveUi(); return;
  }
  if (r.st === 'load') { if (L && L.round === r.round && L.id === r.id) return; if (!r.me.joined) return; LIVE.edit = false; return liveStart(r); }
  if (r.st === 'run') { if (L && L.round === r.round && L.id === r.id) { L.at = r.at; L.away = !r.fr.on; } else liveSend({ t: 'leave' }); return; }
  // Treffpunkt
  if (L && !L.res) return liveAbort('Das Live-Rennen ist vorbei.');
  if (L && L.res && LIVE.v !== 'lobby') { if (open && LIVE.v === 'result') liveShow('result'); return; }
  if (!r.me.joined) { liveInvite(); if (LIVE.invM && LIVE.invM.isConnected && LIVE.invM.live !== r.id + r.mode + r.wi) { LIVE.invM.close(); LIVE.invSeen = ''; } liveUi(); return; }
  if (old && old.id === r.id && !old.fr.joined && r.fr.joined) { SFX.mail(); toast(`${name} ist da!`); }
  warmLand(WORLDS[clamp(r.wi, 0, WORLDS.length - 1)]); if (!LIVE.edit) liveShow('lobby');
}
// Einladung zeigen, sobald es niemanden stört (nicht mitten im Rennen oder beim Striegeln)
function liveInvite() {
  const r = LIVE.room; if (!r || r.st !== 'lobby' || r.me.joined || r.host || LIVE.invSeen === r.id || G.mode !== 'hub' || ST.mode || CFG.sleeping || !friendBy(r.f) || document.querySelector('.modal')) return;
  LIVE.invSeen = r.id; const M = LIVE_MODE[r.mode], w = WORLDS[clamp(r.wi, 0, WORLDS.length - 1)]; SFX.mail(); vib(60);
  LIVE.invM = modal(`<div class="center"><span class="ic big">${ico(M.ico)}</span><h2>${esc(liveF().name)} lädt dich ein!</h2><p style="margin:4px 0"><b>${esc(M.n)}</b> · ${esc(w.n)}</p><p class="muted small">${esc(M.d)}</p></div>
    <div class="acts"><button class="btn mint" data-m="yes">Mitreiten!</button><button class="btn ghost" data-m="no">Gerade nicht</button></div>`,
    { dismiss: false, on: k => { if (k === 'yes') { if (!liveHorseOk()) return; selectFriend(r.f); refreshFriend(); liveSend({ t: 'accept' }); } else liveSend({ t: 'decline' }); } });
  LIVE.invM.live = r.id + r.mode + r.wi;
}
function liveHorseOk() { if (!horseState().foal) return true; const a = adultIds()[0]; if (!a) { toast('Dein Fohlen ist noch zu klein zum Reiten.'); return false; } S.active = a; save(); toast(`${S.horses[a].name} reitet mit – dein Fohlen ist noch zu klein.`); return true; }
// ---------- Fenster ----------
function liveClose() { if (LIVE.m) { const m = LIVE.m; LIVE.m = null; LIVE.v = ''; m.close(); } }
function liveShow(v) {
  LIVE.v = v; const html = { pick: livePickHtml, lobby: liveLobbyHtml, wait: liveWaitHtml, result: liveResultHtml }[v](), after = m => { fillIcons(m); if (v === 'lobby') liveLobbyArt(m); const on = m.querySelector('.lworlds .on'); if (v === 'pick' && on) on.parentNode.scrollLeft = on.offsetLeft - 90; };
  if (LIVE.m && LIVE.m.isConnected) { const sh = LIVE.m.querySelector('.sheet'), y = sh.scrollTop, k = LIVE.m.view; sh.innerHTML = html; LIVE.m.view = v; sh.scrollTop = k === v ? y : 0; after(LIVE.m); return; }
  LIVE.m = modal(html, { now: true, dismiss: false, cls: 'livem', on: liveOn, open: after, close: () => { LIVE.m = null; } }); LIVE.m.view = v;
}
function liveWorlds() { return WORLDS.map((w, i) => i).filter(worldOpen); }
function liveOpen() {
  if (!NET.token) return toast('Ohne Verbindung zum Server geht das gerade nicht.');
  if (!NET.friend) return toast('Verbinde dich zuerst mit jemandem.');
  if (CFG.sleeping) return sleepScreen();
  if (!liveHorseOk()) return;
  LIVE.taken = false; LIVE.wait = 0; if (!LIVE.ws) liveConnect(); refreshFriend().then(() => liveUi()); queueSync(100); LIVE.edit = false;
  const r = LIVE.room; if (r && r.st === 'lobby' && r.me.joined) return liveShow('lobby');
  if (r && r.st === 'lobby') { LIVE.invSeen = ''; return liveInvite(); }
  liveShow('pick');
}
function livePickHtml() {
  const s = LIVE.sel, f = liveF().name, on = LIVE.on && LIVE.fr.on, edit = LIVE.edit && LIVE.room;
  const st = LIVE.blocked ? `<div class="warn"><b>Live geht gerade nicht.</b> Der Server ist da, aber die Live-Verbindung kommt nicht durch. Frag deine Eltern: In der Anleitung steht das unter „Live zusammen reiten“.</div>` : !LIVE.on ? '<p class="muted small center">Verbindung wird aufgebaut …</p>' : on ? `<div class="warn ok">${esc(f)} ist gerade da!</div>` : `<div class="warn sunny">${esc(f)} ist gerade nicht im Spiel. Du kannst ${pfE(liveF(), 'sie', 'ihn')} trotzdem einladen: Die Einladung erscheint, sobald das Spiel dort offen ist.</div>`;
  return `<h2>Zusammen reiten</h2>${edit ? '' : st}
    <div class="lmodes">${Object.keys(LIVE_MODE).map(k => { const M = LIVE_MODE[k]; return `<button class="lmode ${s.mode === k ? 'on' : ''}" data-m="mode" data-v="${k}">${ico(M.ico)}<span class="grow"><b>${esc(M.n)}</b><span>${esc(M.d)}</span></span></button>`; }).join('')}</div>
    <b class="f" style="font-size:18px">Wo reitet ihr?</b><div class="chips lworlds"><button class="chip ${s.wi < 0 ? 'on' : ''}" data-m="world" data-v="-1">Überraschung</button>${liveWorlds().map(i => `<button class="chip ${s.wi === i ? 'on' : ''}" data-m="world" data-v="${i}">${esc(WORLDS[i].n)}</button>`).join('')}</div>
    <div class="acts two lstick"><button class="btn ghost" data-m="${edit ? 'back' : 'x'}">Zurück</button><button class="btn" data-m="${edit ? 'set' : 'invite'}" ${LIVE.on ? '' : 'disabled'}>${edit ? 'Übernehmen' : `${esc(f)} einladen`}</button></div>`;
}
function liveScore(id) { const f = friendBy(id), v = f && liveVs(id); return v && (v.me || v.fr || v.tie) ? `Siege bisher: du ${v.me} · ${esc(f.name)} ${v.fr}${v.tie ? ` · gleichauf ${v.tie}` : ''}` : ''; }
function liveLobbyHtml() {
  const r = LIVE.room; if (!r) return '<p class="center">Der Treffpunkt ist zu.</p><div class="acts"><button class="btn ghost" data-m="x">Schließen</button></div>';
  const M = LIVE_MODE[r.mode], w = WORLDS[clamp(r.wi, 0, WORLDS.length - 1)], f = liveF(), tag = (n, p, me) => `<span class="ltag ${p.ready ? 'ok' : ''}">${esc(n)}<i>${!p.joined ? 'eingeladen' : !p.on && !me ? 'kurz weg' : p.ready ? 'bereit' : 'noch nicht bereit'}</i></span>`;
  const hs = r.mode === 'duell' ? liveScore(r.f) : '';
  return `<h2>${esc(M.n)}</h2><p class="muted center" style="margin:2px 0 8px">${esc(w.n)} (${esc(w.land)})</p>
    <div class="livepic">${stillImg(w, 2, 'lvbg')}<canvas class="lvc"></canvas></div>
    <div class="ltags">${tag('Du', r.me, 1)}${tag(f.name, r.fr)}</div>
    <div class="afl ltips">${M.tips.map(t => `<div>${ico('star', '#ffc53d')}<span>${esc(t)}</span></div>`).join('')}</div>
    ${hs ? `<p class="center small muted" style="margin:8px 0 0">${hs}</p>` : ''}
    ${!r.fr.joined ? `<p class="center small" style="margin:10px 0 0">${LIVE.fr.on ? (LIVE.fr.busy ? `${esc(f.name)} reitet noch ein Rennen und sieht deine Einladung gleich danach.` : `Einladung ist da – warte auf ${esc(f.name)} …`) : `${esc(f.name)} ist gerade nicht im Spiel. Lass das Fenster offen oder schreib ${pfE(f, 'ihr', 'ihm')}.`}</p>` : ''}
    <div class="lstick"><div class="acts">${r.fr.joined ? `<button class="btn ${r.me.ready ? 'ghost' : 'mint'} big" data-m="${r.me.ready ? 'unready' : 'ready'}">${r.me.ready ? `Warte auf ${esc(f.name)} …` : 'Bereit!'}</button>` : CFG.chat === false ? '' : `<button class="btn sun" data-m="chat">${ico('chat')} Nachricht schreiben</button>`}</div>
    <div class="acts ${r.host ? 'two' : ''}">${r.host ? '<button class="btn ghost sm" data-m="edit">Etwas anderes</button>' : ''}<button class="btn ghost sm" data-m="leave">Verlassen</button></div></div>`;
}
function liveLobbyArt(m) {
  const cvs = m.querySelector('.lvc'), r = LIVE.room; if (!cvs || !r) return; const { c, w, h } = fitCanvas(cvs), F = liveFriend(), s = Math.min(1.12, h / 165); c.clearRect(0, 0, w, h);
  drawHorse(c, { x: w * .29, y: h - 12, s, mode: 'stand', h: horseDef(), eq: gearEq(), saddled: true, rider: { girl: meLook(), eq: clothEq(), face: 'smile' }, t: 1, face: r.me.ready ? 'joy' : 'happy' });
  drawHorse(c, { x: w * .74, y: h - 12, s, mode: 'stand', h: F.look.h, eq: F.look.gear, saddled: true, rider: { girl: F.look.girl, eq: F.look.eq, face: 'smile' }, t: 1.6, face: r.fr.ready ? 'joy' : 'happy', alpha: r.fr.joined ? 1 : .45 });
}
function liveWaitHtml() {
  const L = LIVE.run; if (!L) return ''; const f = L.fr.name;
  return `<div class="center"><span class="ic big">${ico('flag', '#22a596')}</span><h2>${L.mode === 'duell' ? 'Im Ziel!' : 'Du bist im Ziel!'}</h2><p>Deine Zeit: <b>${liveSec(L.fin)}</b></p></div>
    <p class="center" style="margin:10px 0 6px">${esc(f)} reitet noch …</p><div class="bar" style="height:14px"><i class="lwbar" style="width:0;background:#ff5fa2"></i></div>
    <div class="acts"><button class="btn ghost" data-m="cheer">${ico('heart', '#ff5fa2')} Anfeuern</button></div>`;
}
setInterval(() => { const L = LIVE.run, b = LIVE.v === 'wait' && LIVE.m && LIVE.m.querySelector('.lwbar'); if (b && L) b.style.width = clamp((L.snap ? L.snap.x : 0) / R.len * 100, 2, 100) + '%'; }, 250);
function liveResultHtml() {
  const L = LIVE.run, m = L && L.res; if (!m) return ''; const f = L.fr.name, rw = L.rw, r = LIVE.room, here = r && r.st === 'lobby' && r.fr.joined, row = (n, v, on) => `<div class="lres ${on ? 'on' : ''}"><span class="grow">${esc(n)}</span><b>${v}</b></div>`;
  let title, body = '';
  if (L.mode === 'duell') {
    title = m.fr.gone ? 'Im Ziel!' : rw.r > 0 ? 'Gewonnen!' : rw.r < 0 ? `${f} war schneller!` : 'Fotofinish!'; const d = m.me.fin != null && m.fr.fin != null ? Math.abs(m.me.fin - m.fr.fin) : null;
    body = row('Du', m.me.fin != null ? liveSec(m.me.fin) : 'nicht im Ziel', rw.r >= 0) + row(f, m.fr.fin != null ? liveSec(m.fr.fin) : m.fr.gone ? 'musste los' : 'nicht im Ziel', rw.r <= 0) + (d != null ? `<p class="center small muted" style="margin:8px 0 0">${d < 30 ? 'Nur ein Wimpernschlag Unterschied – das zählt als unentschieden!' : `${d < 2000 ? 'Nur ' : ''}${liveSec(d)} Unterschied${d < 700 ? ' – war das knapp!' : ''}`}</p>` : '');
  } else if (L.mode === 'boss') {
    const b = liveSpec({ mode: 'boss', wi: r ? r.wi : R.I.wi, seed: 0 }).b, all = Math.max(1, m.max), a = Math.min(100, m.me.d / all * 100), g = Math.min(100 - a, m.fr.d / all * 100);
    title = m.win ? 'Zusammen geschafft!' : 'Knapp entwischt!';
    body = `<p class="center" style="margin:0 0 8px">${m.win ? `${esc(b.n)} ist müde und trottet zufrieden nach Hause.` : `${esc(b.n)} hatte nur noch ${fmt(m.hp)} von ${fmt(m.max)} Punkten.`}</p><div class="bar raidbar" style="height:16px"><i class="me" style="width:${a}%"></i><i class="fr" style="width:${g}%"></i></div><div class="row small" style="margin-top:6px"><span><i class="dotc me"></i>Du: <b>${fmt(m.me.d)}</b></span><span class="grow"></span><span><i class="dotc fr"></i>${esc(f)}: <b>${fmt(m.fr.d)}</b></span></div>${m.win ? '' : '<p class="center small muted" style="margin:8px 0 0">Tipp: Funkensterne hängen oft hoch – ein zweiter Sprung in der Luft hilft.</p>'}`;
  } else {
    const st = rw.st; title = st.every(Boolean) ? 'Traumteam!' : 'Im Ziel!';
    body = `<div class="stars">${st.map(x => `<span class="${x ? '' : 'off'}">${ico('star', '#ffd23f')}</span>`).join('')}</div>${['Ziel erreicht', `Team-Topf: ${fmt(m.me.c + m.fr.c)} von ${fmt(L.goal)}`, 'Gemeinsam ins Ziel (höchstens 3 Sekunden Abstand)'].map((t, i) => `<div class="lres ${st[i] ? 'on' : ''}"><span class="grow">${esc(t)}</span><span class="ic sm">${ico(st[i] ? 'star' : 'lock', '#ffd23f')}</span></div>`).join('')}`;
  }
  const helped = L.help || L.helped ? `<p class="center small" style="margin:8px 0 0">${[L.help ? `Du hast ${esc(f)} ${L.help}-mal aufgeholfen` : '', L.helped ? `${esc(f)} hat dir ${L.helped}-mal aufgeholfen` : ''].filter(Boolean).join(' · ')}</p>` : '', sc = L.mode === 'duell' ? liveScore(L.fid) : '';
  return `<h2>${esc(title)}</h2><p class="muted center" style="margin:2px 0 10px">${esc(L.M.n)} · ${esc(R.w.n)}</p>${body}${helped}${sc ? `<p class="center small muted" style="margin:6px 0 0">${sc}</p>` : ''}
    ${flyLine(rw.fly)}<ul class="lines">${rw.lines.map(([n, v]) => `<li><span>${esc(n)}</span><b>${v > 0 ? '+' : ''}${fmt(v)}</b></li>`).join('')}<li><span>Gesamt</span><span class="row" style="gap:6px"><span class="ic sm">${ico('coin')}</span>${fmt(rw.total)}</span></li></ul>
    ${m.xp && m.xp.add ? `<p class="row center" style="justify-content:center;margin:6px 0 0"><span class="ic sm">${ico('heart', '#ff5fa2')}</span><b>+${m.xp.add} Freundschaftspunkte</b></p>` : ''}
    ${rw.chest ? `<div class="warn ok">Euer erster gemeinsamer Erfolg heute: eine ${esc(CHESTS[rw.chest].n)} liegt in deiner Schatzkammer!</div>` : ''}
    ${here ? '' : `<p class="center small muted" style="margin:10px 0 0">${esc(f)} ist nicht mehr am Treffpunkt.</p>`}
    <div class="lstick"><div class="acts ${here ? 'two' : ''}">${here ? `<button class="btn mint" data-m="again">${L.mode === 'duell' ? 'Revanche!' : 'Nochmal!'}</button>` : ''}<button class="btn ghost" data-m="leave">Zurück</button></div>${here && r.fr.ready ? `<p class="center small" style="margin:8px 0 0"><b>${esc(f)} möchte gleich nochmal!</b></p>` : ''}</div>`;
}
function liveOn(k, b) {
  const s = LIVE.sel;
  switch (k) {
    case 'mode': s.mode = b.dataset.v; SFX.pop(); liveShow('pick'); return false;
    case 'world': s.wi = +b.dataset.v; SFX.pop(); liveShow('pick'); return false;
    case 'invite': case 'set': {
      const ws = liveWorlds(), wi = s.wi < 0 || !ws.includes(s.wi) ? pick(ws.length ? ws : [0]) : s.wi; LIVE.edit = false; b.disabled = true;
      liveSend({ t: k, f: liveF().id, mode: s.mode, wi }); return false;
    }
    case 'back': LIVE.edit = false; liveShow('lobby'); return false;
    case 'edit': LIVE.edit = true; s.mode = LIVE.room.mode; s.wi = LIVE.room.wi; liveShow('pick'); return false;
    case 'ready': liveSend({ t: 'ready', on: 1 }); SFX.pop(); return false;
    case 'unready': liveSend({ t: 'ready', on: 0 }); return false;
    case 'chat': openChat(liveF().id); return false;
    case 'cheer': liveSend({ t: 'ev', k: 'herz' }); SFX.pop(); toast('Angefeuert!'); return false;
    case 'again': liveOver(); liveShow('lobby'); liveSend({ t: 'ready', on: 1 }); return false;
    case 'leave': liveSend({ t: 'leave' }); liveOver(); LIVE.room = null; LIVE.m = null; LIVE.v = ''; if (G.mode === 'race') { R.done = true; setTimeout(() => goHub('friend'), 0); } else setTimeout(liveUi, 0); return;
  }
  LIVE.m = null; LIVE.v = '';
}
Object.assign(ACT_EXTRA, { flive: () => liveOpen() });
// ---------- Start: erst wenn alle Teile geladen sind ----------
setInterval(liveTick, 500);
document.addEventListener('visibilitychange', () => { if (!document.hidden) { LIVE.taken = false; LIVE.wait = 0; LIVE.best = 1e9; if (LIVE.on) livePing(); setTimeout(liveTick, 50); } });
