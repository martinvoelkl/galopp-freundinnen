'use strict';
// ===================== 2.1: Ansichten für Wochenkiste, Blitz-Event, Turnier und Chronik =====================
const dShort = d => { const [y, m, dd] = String(d).split('-'); return `${+dd}.${+m}.${y !== String(new Date().getFullYear()) ? y.slice(2) : ''}`; };
function timeLeft(end) {
  const ms = end - now(); if (ms <= 0) return 'vorbei';
  const d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 3.6e6);
  return d >= 1 ? `noch ${d} Tag${d === 1 ? '' : 'e'}${d < 3 && h ? ` und ${h} Std.` : ''}` : h >= 1 ? `noch ${h} Stunde${h === 1 ? '' : 'n'}` : 'nur noch kurz';
}

// ---------- Zeilen im Ergebnisfenster nach einem Rennen ----------
function v21Lines(bz, recs, tn) {
  let h = '';
  if (bz && bz.n) h += `<div class="v21l" style="--ec:${bz.ev.col}"><span class="ic sm">${ico(bz.ev.ico, '#fff')}</span><span><b>+${bz.n} Blitz-Punkte</b> · ${esc(bz.ev.n)}${bz.open ? ` · <b>${bz.open === 1 ? 'eine Belohnung' : bz.open + ' Belohnungen'} bereit!</b>` : ''}</span></div>`;
  if (bz && bz.sid) h += `<div class="rsticker"><img alt="" src="${stickerImg(bz.sid)}"><div><b>Glitzer-Sticker!</b><br><span class="muted">${esc(STICKER[bz.sid].n)}</span></div></div>`;
  if (tn) h += `<div class="warn ok">Turnier „${esc(tn.t.name)}“: ${fmt(tn.pts)} Punkte${tn.better ? ' – deine neue Bestleistung in diesem Rennen!' : ` · deine Bestleistung: ${fmt(tnState(tn.t).best[tn.i])}`}</div>`;
  if (recs && recs.length) h += `<div class="warn ok">Neuer Rekord: ${recs.map(k => esc((RECORDS.find(r => r.k === k) || {}).n || k)).join(', ')}!</div>`;
  return h;
}

// ---------- Wochenkiste (im Ziele-Tab unter Missionen) ----------
function hufCard() {
  const n = hufN(), max = HUF_STAGES[HUF_STAGES.length - 1].n;
  let h = `<div class="card hufc"><div class="row"><span class="ic">${ico('horseshoe')}</span><div class="grow"><b class="f" style="font-size:19px">Wochenkiste</b><br><span class="muted small">${n} Hufeisen diese Woche</span></div></div>
    <div class="bar" style="height:14px;margin:10px 0 8px"><i style="width:${Math.min(100, n / max * 100)}%;background:linear-gradient(90deg,#ffc53d,#ff9f43)"></i></div>
    <div class="hufg">${HUF_STAGES.map((s, i) => {
      const got = S.wk.hc.includes(i), can = n >= s.n && !got, C = CHESTS[s.chest];
      return `<button class="hufs ${got ? 'got' : can ? 'can' : ''}" data-a="hufclaim" data-v="${i}" ${can ? '' : 'disabled'}><span class="ic">${ico('chest', C.col)}</span><b>${s.n}</b><span class="lab">${got ? 'geöffnet' : esc(C.n.replace('truhe', ''))}${s.gems && !got ? ` + ${s.gems} ${ico('gem')}` : ''}</span></button>`;
    }).join('')}</div>
    <p class="muted small" style="margin:8px 0 0">Hufeisen gibt es fürs tägliche Vorbeischauen, für jede Mission und für die Wochenziele. Ab Montag fängt die Kiste wieder leer an.</p>`;
  if (NET.friends.length) {
    const me = Math.min(n, HUF_DUO), one = NET.friends.length === 1, bar = (nm, v, col) => `<div class="row small" style="margin-top:4px"><span class="grow">${esc(nm)}</span><b>${v}/${HUF_DUO}</b></div><div class="bar"><i style="width:${v / HUF_DUO * 100}%;background:${col}"></i></div>`;
    h += `<div class="duo2"><b>Doppel-Ziel${one ? ' mit ' + esc(NET.friend.name) : ''}</b><span class="muted small">${one ? `Habt ihr beide ${HUF_DUO} Hufeisen, bekommt ihr beide eine Goldtruhe.` : `Hast du ${HUF_DUO} Hufeisen und jemand ${frT('von deinen Freundinnen', 'aus deinem Freundeskreis')} auch, bekommst du eine Goldtruhe.`}</span>
      ${bar('Du', me, '#ff5fa2')}${NET.friends.map(x => bar(x.name, Math.min(friendWk(x, 'huf'), HUF_DUO), '#7fdcc4')).join('')}
      ${S.wk.duo ? '<p class="muted small" style="margin:6px 0 0">Geschafft! Nächste Woche geht es wieder los.</p>' : `<button class="btn wide sm" style="margin-top:8px" data-a="duoclaim" ${duoReady() ? '' : 'disabled'}>Goldtruhe abholen</button>`}</div>`;
  }
  return h + '</div>';
}

// ---------- Blitz-Event ----------
function viewBlitz() {
  const b = ensureBlitz(), ev = b.ev, pts = S.bz.pts, max = BLITZ_STAGES[BLITZ_STAGES.length - 1].n, fp = friendPub();
  let h = `<div class="evcard" style="--ec:${ev.col}"><span class="small">Blitz-Event · ${esc(timeLeft(b.end))}${b.manual ? ' · extra für euch gestartet' : ''}</span><h3>${esc(ev.n)}</h3><span>${esc(ev.d)}</span></div>
    <div class="card"><div class="row"><span class="ic">${ico('sparkle')}</span><div class="grow"><b class="f" style="font-size:22px">${fmt(pts)} Blitz-Punkte</b><br><span class="muted small">${NET.friend && fp.blitz && fp.blitz.key === S.bz.key ? `${esc(NET.friend.name)}: ${fmt(fp.blitz.pts)} Punkte` : 'Punkte gibt es nur, solange das Event läuft.'}</span></div></div>
    <div class="bar" style="height:14px;margin-top:10px"><i style="width:${Math.min(100, pts / max * 100)}%;background:${ev.col}"></i></div></div>`;
  h += `<h3 class="sub">Belohnungen</h3>` + BLITZ_STAGES.map((s, i) => {
    const got = S.bz.claimed.includes(i), can = pts >= s.n && !got;
    return `<div class="mis"><span class="ic">${s.trophy ? trophyIco('blitz', 34) : s.chest ? ico('chest', CHESTS[s.chest].col) : s.gems ? ico('gem') : ico('coin')}</span><div class="grow"><b>${esc(s.d)}</b><div class="bar"><i style="width:${Math.min(100, pts / s.n * 100)}%;background:${got ? '#22a596' : ev.col}"></i></div><span class="muted small">${fmt(Math.min(pts, s.n))} / ${fmt(s.n)}</span></div>${got ? '<b class="muted">Abgeholt</b>' : `<button class="btn sm" data-a="bzclaim" data-v="${i}" ${can ? '' : 'disabled'}>Abholen</button>`}</div>`;
  }).join('');
  h += `<p class="muted small" style="margin:0 2px 10px">Punkte gibt es für jedes Rennen (mehr für Platz 1 und Sterne), für jede Mission und fürs tägliche Vorbeischauen. Vergessene Belohnungen landen am Ende automatisch in deiner Schatzkammer.</p>`;
  if (!b.manual) { const nx = blitzNow(b.end + 6e4); h += `<p class="muted small" style="margin:0 2px 10px">Danach kommt: <b>${esc(nx.ev.n)}</b></p>`; }
  return h;
}

// ---------- Familienturnier ----------
let tnT = 0;
function viewTourney() {
  const t = tourneyNow();
  if (!t) return `<div class="card"><b>Gerade läuft kein Familienturnier.</b><p class="muted small" style="margin:4px 0 0">Ein Turnier startet, wer euren Spiel-Server betreut. Dann bekommt ihr Post, und hier geht es los: drei Rennen, ein paar Tage Zeit, und am Ende gibt es Pokale.</p></div>`;
  const act = tourneyActive(), ts = S.tn[t.id] || { best: [0, 0, 0], claimed: false }, rows = (NET.tn && NET.tn.tourney && NET.tn.tourney.id === t.id && NET.tn.rows) || [], me = myTourneyRow();
  let h = `<div class="evcard" style="--ec:#e09a00"><span class="small">Familienturnier · ${act ? esc(timeLeft(t.end)) : now() < t.start ? 'startet bald' : 'beendet'}</span><h3>${esc(t.name)}</h3><span>Drei Rennen. Für jedes zählt dein bestes Ergebnis: Münzen + Platz + Sterne. Pferde mit wenig Glück bekommen ihren Nachteil bei den Münzen ausgeglichen.</span></div>`;
  h += `<h3 class="sub">Rangliste</h3><div class="card">${rows.length ? rows.map(r => `<div class="tnrow ${r.id === (NET.tn.me || NET.id) ? 'me' : ''}"><b class="pl">${r.place}.</b><span class="grow">${esc(r.name)}</span><b>${fmt(r.total)}</b></div>`).join('') : '<p class="muted small" style="margin:0">Noch ist niemand ein Turnierrennen geritten. Sei die Erste!</p>'}</div>`;
  if (act) {
    h += `<h3 class="sub">Turnier-Rennen</h3>` + t.levels.map((L, i) => { const I = levelInfo(Math.min(L, NLEV - 1)), open = L <= S.maxL; return `<div class="mis"><span class="ic">${ico('flag')}</span><div class="grow"><b>${esc(I.name)}</b><br><span class="muted small">${esc(I.w.n)} · ${ts.best[i] ? `beste: ${fmt(ts.best[i])} Punkte` : 'noch nicht geritten'}</span></div>${open ? `<button class="btn sm" data-a="lvl" data-v="${L}">Reiten</button>` : '<span class="muted small">noch gesperrt</span>'}</div>`; }).join('');
  } else if (now() >= t.end) {
    if (tourneyClaimable() && me) { const rw = TOURNEY_RW[Math.min(me.place, TOURNEY_RW.length) - 1]; h += `<div class="card center"><span class="ic big">${trophyIco(rw.trophy, 72)}</span><h3 class="f">Platz ${me.place}!</h3><p>Dein Preis: ${esc(rw.n)}, ${esc(CHESTS[rw.chest].n)} und ${rw.gems} Edelsteine.</p><button class="btn wide" data-a="tnclaim">Pokal abholen</button></div>`; }
    else if (ts.claimed) h += `<p class="muted center">Deinen Pokal hast du schon abgeholt. Er steht in deiner Chronik.</p>`;
    else if (!ts.best.some(v => v > 0)) h += `<p class="muted center">Bei diesem Turnier warst du nicht dabei. Beim nächsten bestimmt!</p>`;
  }
  return h;
}

// ---------- Chronik, Pokalregal, Rekorde ----------
function viewChron() {
  const list = chronList(), n = SUB.chronN || 30, ligaT = S.troph.filter(t => t.k === 'liga').length, oldCups = Math.max(0, (S.st.cups || 0) - ligaT);
  let h = `<h3 class="sub" style="margin-top:0">Pokalregal</h3><div class="card">`;
  if (!S.troph.length && !oldCups) h += `<p class="muted small" style="margin:0">Noch leer. Pokale gibt es für Wochenpokale in der Liga, geschaffte Blitz-Events und Familienturniere.</p>`;
  else h += `<div class="shelf">${S.troph.slice().reverse().map(t => `<div class="tro">${trophyIco(t.k, 46)}<span>${esc(t.n)}</span><i>${dShort(t.d)}</i></div>`).join('')}${oldCups ? `<div class="tro">${trophyIco('liga', 46)}<span>${oldCups} ältere Liga-Pokale</span><i>vor 2.1</i></div>` : ''}</div>`;
  h += `</div><h3 class="sub">Rekorde</h3><div class="recg">${recordRows().map(r => `<div class="rec"><span class="ic sm">${ico(r.ico)}</span><span class="n">${esc(r.n)}</span><b>${esc(r.v)}</b>${r.d ? `<i>${dShort(r.d)}</i>` : ''}</div>`).join('')}</div>`;
  h += `<h3 class="sub">Chronik von ${esc(S.player.name)}s Stall</h3>`;
  if (!list.length) return h + `<div class="card"><p class="muted small" style="margin:0">Hier schreibt das Spiel automatisch auf, was du erlebst: erste Siege, neue Pferde, besiegte Bosspferde, legendäre Beute und vieles mehr.</p></div>`;
  let mon = '';
  h += `<div class="card chron">`;
  list.slice(0, n).forEach(c => {
    const m = c.d.slice(0, 7); if (m !== mon) { mon = m; h += `<div class="cmon">${new Date(m + '-15T12:00:00').toLocaleDateString('de-DE', { month: 'long', year: 'numeric' })}</div>`; }
    h += `<div class="cit"><span class="ic sm">${ico(c.ico || 'star', '#ff5fa2')}</span><span class="grow">${esc(c.txt)}</span><i>${dShort(c.d)}</i></div>`;
  });
  h += `</div>${list.length > n ? `<button class="btn ghost wide" data-a="chronmore">Ältere Einträge zeigen</button>` : ''}`;
  return h;
}

// ---------- Karten auf der Weltkarte ----------
function routineRaceCards() {
  const b = blitzNow(), t = tourneyNow(); let h = '';
  if (t && (tourneyActive() || tourneyClaimable())) h += `<button class="tick gold" data-a="gogoal" data-v="turnier"><span class="ic">${ico('trophy')}</span><span class="grow"><small>Familienturnier · ${tourneyActive() ? esc(timeLeft(t.end)) : 'Pokal abholen!'}</small><b>${esc(t.name)}</b><small>Drei Rennen · Pokale für alle, die mitreiten</small></span></button>`;
  if (feat('blitz')) h += `<button class="tick" data-a="gogoal" data-v="blitz" style="--ec:${b.ev.col}"><span class="ic">${ico('sparkle')}</span><span class="grow"><small>Blitz-Event · ${esc(timeLeft(b.end))}</small><b>${esc(b.ev.n)}</b><small>${esc(b.ev.d)}</small></span></button>`;
  return h;
}

// ---------- „Neu in 2.1“ ----------
function v21Welcome() {
  S.seen.v21 = 1; save();
  modal(`<div class="center"><span class="ic big">${ico('sparkle')}</span><h2>Neu im Spiel!</h2></div>
    <div class="card v21n">
      <p>${ico('chat')}<span><b>Nachrichten:</b> Schreib ${NET.friend ? esc(NET.friend.name) : frT('deiner Freundin', 'deinen Freunden')} jetzt in eigenen Worten. Tab „${NET.friend ? esc(NET.friend.name) : 'Freundin'}“ → Nachrichten.</span></p>
      <p>${ico('horseshoe')}<span><b>Wochenkiste:</b> Sammle Hufeisen mit Missionen und jedem Besuch. Vier Truhen pro Woche, und ein Doppel-Ziel für euch beide.</span></p>
      <p>${ico('sparkle')}<span><b>Blitz-Events:</b> Alle zwei Wochen eine neue Sonderregel für alle Rennen, mit eigener Belohnungsleiste und Pokal.</span></p>
      <p>${ico('trophy')}<span><b>Familienturniere</b> mit Rangliste und Pokalen.</span></p>
      <p>${ico('book')}<span><b>Chronik:</b> Dein Stall schreibt jetzt Tagebuch, mit Pokalregal und Rekorden.</span></p>
      <p>${ico('camera', '#7b61ff')}<span><b>Fotobox:</b> Im Stall Fotos von deinem Pferd machen und speichern.</span></p>
    </div><div class="acts"><button class="btn" data-m="ok">Los geht's!</button></div>`);
}

// ---------- „Neu in 2.2“ ----------
function v22Welcome() {
  S.seen.v22 = 1; save();
  modal(`<div class="center"><span class="ic big">${ico('picture')}</span><h2>Alles neu gemalt!</h2></div>
    <div class="card v21n">
      <p>${ico('flag')}<span><b>Alle Länder</b> sehen jetzt anders aus: Morgenlicht, Abendsonne, Regen, Nebel und Nordlicht. Schau, welche Tiere am Rand stehen!</span></p>
      <p>${ico('pin')}<span><b>Weltkarte:</b> Dein Pferd reist auf einer echten Karte von Land zu Land.${NET.friend ? ` Du siehst dort auch, wo ${esc(NET.friend.name)} gerade ist.` : ''}</span></p>
      <p>${ico('house')}<span><b>Dein Stall</b> hat ein Fenster mit der echten Tageszeit, ein Regal für deine Pokale und eine Katze. Tipp sie mal an!</span></p>
    </div><div class="acts"><button class="btn" data-m="ok">Los geht's!</button></div>`);
}

// ---------- Aktionen ----------
Object.assign(ACT_EXTRA, {
  gogoal: v => { SUB.goals = v; setTab('goals'); $('main').scrollTop = 0; },
  hufclaim: v => { const r = claimHuf(+v); if (!r) return; if (r.s && r.s.shard) r.res.shard = r.s.shard; rerender(); chestModal(r.res); if (r.gems) toast(`+${r.gems} Edelsteine${r.sid ? ' und ein Sticker' : ''}!`); },
  duoclaim: () => { const res = claimDuo(); if (!res) return; rerender(); chestModal(res); },
  bzclaim: v => { const r = claimBlitz(+v); if (!r) return; SFX.win(); rerender(); if (r.res) chestModal(r.res); else toast(`${r.s.d} abgeholt!`); if (r.s.trophy) toast('Ein neuer Pokal steht in deiner Chronik!'); },
  tnclaim: () => { const r = claimTourney(); if (!r) return; SFX.win(); rerender(); chestModal(r.res); toast(`${r.rw.n} und ${r.rw.gems} Edelsteine!`); },
  chronmore: () => { SUB.chronN = (SUB.chronN || 30) + 40; rerender(); }
});
AFTER.goals = () => {
  if (SUB.goals === 'werk' || SUB.goals === 'help') { const b = $('wboard'); if (b) { b.scrollLeft = WK.sx || 0; b.onscroll = () => { WK.sx = b.scrollLeft; }; } if (NET.token && now() - WK.t > 12000) refreshWerk().then(() => { if (TAB === 'goals' && (SUB.goals === 'werk' || SUB.goals === 'help')) quietly(); }); }
  if (SUB.goals === 'turnier' && NET.token && now() - tnT > 15000) { tnT = now(); refreshTourney().then(() => { if (TAB === 'goals' && SUB.goals === 'turnier' && G.mode === 'hub' && !document.querySelector('.modal')) rerender(); }); }
  if (SUB.goals === 'mis' && NET.friend && now() - fdataT > 20000) { fdataT = now(); refreshFriend().then(() => { if (TAB === 'goals' && SUB.goals === 'mis' && G.mode === 'hub' && !document.querySelector('.modal')) rerender(); }); }
};
