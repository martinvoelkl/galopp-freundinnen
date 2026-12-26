'use strict';
// ===================== Ziele: Missionen, Event, Liga, Album, Abzeichen =====================
function adventOpenable() { const d = new Date(); if (d.getMonth() !== 11) return 0; if (S.advent.year !== d.getFullYear()) return Math.min(24, d.getDate()); return Math.min(24, d.getDate()) - S.advent.opened.length; }
VIEWS.goals = () => {
  ensureDaily();
  if ({ werk: !feat('werkstatt'), help: !feat('helfen'), blitz: !feat('blitz') }[SUB.goals]) SUB.goals = 'mis';
  const sub = SUB.goals, ev = eventNow(), dec = new Date().getMonth() === 11;
  const tnOn = !!tourneyNow(), nb = { mis: hufOpen() + (duoReady() ? 1 : 0) + S.mis.list.filter((m, i) => !S.mis.claimed.includes(i) && (S.mis.prog[m.k] || 0) >= m.n).length, blitz: blitzOpen(), turnier: tourneyClaimable() ? 1 : 0, event: dec ? adventOpenable() : 0, werk: WK.d ? WK.d.todo : 0, help: boxOpen() };
  let h = `<h2 class="sec">Ziele</h2><div class="chips">${[['mis', 'Missionen'], feat('werkstatt') && ['werk', 'Ideenwerkstatt'], feat('helfen') && ['help', 'Helfen'], feat('blitz') && ['blitz', 'Blitz-Event'], tnOn && ['turnier', 'Turnier'], ['event', ev.n], ['liga', 'Liga'], ['chronik', 'Chronik'], ['album', 'Sammelalbum'], ['badges', 'Abzeichen']].filter(Boolean).map(([k, n]) => `<button class="chip ${sub === k ? 'on' : ''}" data-a="gsub" data-v="${k}">${esc(n)}${nb[k] > 0 ? `<span class="nb">${nb[k]}</span>` : ''}</button>`).join('')}</div>`;
  if (sub === 'werk') h += viewWerk();
  if (sub === 'help') h += viewHelp();
  if (sub === 'blitz') h += viewBlitz();
  if (sub === 'turnier') h += viewTourney();
  if (sub === 'chronik') h += viewChron();
  if (sub === 'mis') {
    const mr = missionReward();
    h += `<div class="card" style="margin-bottom:12px"><div class="row"><span class="ic">${ico('heart', '#ff5fa2')}</span><div class="grow"><b class="f" style="font-size:19px">${S.streak.n} Tag${S.streak.n === 1 ? '' : 'e'} dabei</b><br><span class="muted small">Schonfrist diese Woche: ${S.streak.freeze} Tag${S.streak.freeze === 1 ? '' : 'e'} – eine Pause ist kein Problem.</span></div></div></div>`;
    h += hufCard();
    h += `<h3 class="sub" style="margin-top:4px">Heute</h3>` + S.mis.list.map((m, i) => { const p = Math.min(m.n, S.mis.prog[m.k] || 0), done = S.mis.claimed.includes(i); return `<div class="mis"><span class="ic">${ico(done ? 'star' : 'goals', '#ffd23f')}</span><div class="grow"><b>${esc(m.d)}</b><div class="bar"><i style="width:${p / m.n * 100}%;background:${done ? '#22a596' : '#ffc53d'}"></i></div><span class="muted small">${fmt(p)} / ${fmt(m.n)}</span></div>${done ? '<b class="muted">Erledigt</b>' : `<button class="btn sm" data-a="mclaim" data-v="${i}" ${p >= m.n ? '' : 'disabled'}>+${fmt(mr)}</button>`}</div>`; }).join('');
    h += `<p class="muted small" style="margin:0 2px 10px">Alle drei geschafft? Dann gibt es zusätzlich einen Traumsplitter, einen Edelstein und einen Sticker. Morgen kommen neue Missionen.</p>`;
    const wm = weeklyMission(), wp = Math.min(wm.n, S.wk.prog[wm.k] || 0);
    h += `<h3 class="sub">Diese Woche</h3><div class="mis"><span class="ic">${ico('trophy')}</span><div class="grow"><b>${esc(wm.d)}</b><div class="bar"><i style="width:${wp / wm.n * 100}%;background:#7b61ff"></i></div><span class="muted small">${fmt(wp)} / ${fmt(wm.n)}</span></div>${S.wk.claimed ? '<b class="muted">Erledigt</b>' : `<button class="btn sm" data-a="wclaim" ${wp >= wm.n ? '' : 'disabled'}>2 ${ico('gem')}</button>`}</div>`;
  }
  if (sub === 'event') {
    const w = eventWorld(ev), ev3 = S.evLv[ev.id] || {}, ei = EVENTS.indexOf(ev);
    h += `<div class="wcard"><div class="wimg">${stillImg(w, 0)}<div class="lbl"><span>Event im ${new Date().toLocaleDateString('de-DE', { month: 'long' })}</span><b>${esc(ev.n)}</b></div></div>
      <div class="lvls" style="grid-template-columns:repeat(3,minmax(0,1fr))">${[0, 1, 2].map(k => `<button class="lv" data-a="lvl" data-v="${1000 + ei * 10 + k}"><b>${k + 1}</b><span class="small">${esc(ev.lv[k])}</span><span class="ss">${[0, 1, 2].map(j => `<span class="${j < (ev3[k] || 0) ? '' : 'off'}">${ico('star', '#ffd23f')}</span>`).join('')}</span></button>`).join('')}</div></div>
      <p class="muted small" style="margin:0 2px 10px">In Event-Rennen findest du Event-Sticker. Die Event-Sachen im Shop gibt es nur diesen Monat.${ev.note ? ' ' + esc(ev.note) : ''}</p>
      <button class="btn mint wide" data-a="goshop-event">Zu den Event-Sachen</button>`;
    if (new Date().getMonth() === 11) {
      const d = new Date(), y = d.getFullYear(); if (S.advent.year !== y) { S.advent = { year: y, opened: [] }; }
      h += `<h3 class="sub">Adventskalender</h3><p class="muted small" style="margin:0 2px 8px">Jeden Tag ein Türchen – verpasste Türchen darfst du nachholen.</p><div class="advent">${ADVENT.map(a => { const op = S.advent.opened.includes(a.d), can = a.d <= d.getDate(); return `<button class="door ${op ? 'open' : ''} ${!can && !op ? 'lockd' : ''}" data-a="advent" data-v="${a.d}" ${op || !can ? 'disabled' : ''}>${op ? ico(a.t === 'coins' ? 'coin' : a.t === 'gems' ? 'gem' : a.t === 'horse' ? 'foal' : a.t === 'sticker' ? 'book' : 'gift').replace('<svg', '<svg style="width:28px;height:28px"') : a.d}</button>`; }).join('')}</div>`;
    }
  }
  if (sub === 'liga') {
    const lr = leagueRaces(), tier = LEAGUE[S.league.tier], tot = leagueTotal();
    h += `<div class="card"><div class="row"><span class="ic big" style="width:56px;height:56px">${ico('trophy')}</span><div class="grow"><b class="f" style="font-size:22px">Liga ${esc(tier.n)}</b><br><span class="muted small">Wochenpokal: ${fmt(tot)} von ${fmt(tier.need)} Punkten</span></div></div>
      <div class="tier">${LEAGUE.map((l, i) => `<span style="background:${i <= S.league.tier ? l.col : '#eee'}"></span>`).join('')}</div>
      <div class="bar" style="height:14px"><i style="width:${Math.min(100, tot / tier.need * 100)}%;background:${tier.col}"></i></div>
      ${S.league.won ? '<p class="warn ok">Pokal gewonnen! Du bist aufgestiegen. Nächste Woche geht es weiter.</p>' : `<p class="muted small" style="margin:8px 0 0">Reite die drei Pokal-Rennen. Für jedes zählt dein bestes Ergebnis: Münzen + Platz + Sterne. Absteigen kann man nicht.</p>`}
      ${NET.friends.filter(x => x.public && x.public.league != null).map(x => `<p class="muted small" style="margin:6px 0 0">${esc(x.name)}: Liga ${esc((LEAGUE[x.public.tier || 0] || LEAGUE[0]).n)}, ${fmt(x.public.league)} Punkte diese Woche</p>`).join('')}</div>`;
    if (S.maxL < 3) h += `<div class="card" style="margin-top:12px"><b>Die Liga startet bald!</b><p class="muted small" style="margin:4px 0 0">Schaffe zuerst die ersten drei Rennen auf dem Bauernhof. Danach kannst du jede Woche um den Pokal reiten.</p></div>`;
    else h += `<h3 class="sub">Pokal-Rennen dieser Woche</h3>` + lr.map((L, i) => { const I = levelInfo(L); return `<div class="mis"><span class="ic">${ico('flag')}</span><div class="grow"><b>${esc(I.name)}</b><br><span class="muted small">${esc(I.w.n)} · bestes Ergebnis: ${fmt(S.league.best[i])} Punkte</span></div><button class="btn sm" data-a="lvl" data-v="${L}">Reiten</button></div>`; }).join('');
  }
  if (sub === 'album') {
    const pg = SUB.album;
    h += `<p class="muted" style="margin:0 2px 8px">${albumCount()} von ${STICKERS.length} Stickern gesammelt. Doppelte kannst du ${frT('deiner Freundin', 'deinen Freunden')} schenken.</p><div class="chips">${ALBUM.map(p => { const n = STICKERS.filter(s => s.page === p.id), have = n.filter(s => S.album[s.id]).length; return `<button class="chip ${pg === p.id ? 'on' : ''}" data-a="asub" data-v="${p.id}">${esc(p.n)} ${have}/${n.length}</button>`; }).join('')}</div>`;
    const page = ALBUM.find(p => p.id === pg);
    h += `<p class="muted small" style="margin:0 2px 8px">Seite komplett: ${page.reward.gems} Edelsteine${page.reward.coins ? ` + ${fmt(page.reward.coins)} Münzen` : ''}${S.albumDone[pg] ? ' – schon geschafft!' : ''}</p>`;
    h += `<div class="album">${STICKERS.filter(s => s.page === pg).map(s => S.album[s.id] ? `<button class="stk" data-a="sview" data-v="${s.id}"><img alt="${esc(s.n)}" src="${stickerImg(s.id)}">${S.album[s.id] > 1 ? `<span class="n">${S.album[s.id]}×</span>` : ''}</button>` : `<div class="stk miss" title="${esc(s.n)}">?</div>`).join('')}</div>`;
  }
  if (sub === 'badges') {
    const got = BADGES.filter(b => S.badges[b.id]).length;
    h += `<p class="muted" style="margin:0 2px 10px">${got} von ${BADGES.length} Abzeichen. Jedes bringt eine Belohnung.</p>`;
    const cats = [...new Set(BADGES.map(b => b.cat))];
    cats.forEach(cat => { h += `<h3 class="sub">${esc(cat)}</h3><div class="badges">${BADGES.filter(b => b.cat === cat).map(b => `<div class="bdg ${S.badges[b.id] ? '' : 'off'}">${ico('medal', S.badges[b.id] ? '#e8457a' : '#b8a8bc')}<span>${esc(b.n)}</span></div>`).join('')}</div>`; });
  }
  return h;
};
function openAdvent(d) {
  const a = ADVENT[d - 1], now2 = new Date(); if (now2.getMonth() !== 11 || d > now2.getDate() || S.advent.opened.includes(d)) return;
  S.advent.opened.push(d); let txt = a.n, img = '';
  if (a.t === 'coins') S.coins += a.v; if (a.t === 'gems') S.gems += a.v; if (a.t === 'item') ownItem(a.v);
  if (a.t === 'sticker') { const sid = grantRandomSticker({ ev: 'advent' }); txt = `Sticker: ${STICKER[sid].n}`; img = `<img alt="" src="${stickerImg(sid)}" style="width:96px;border-radius:12px">`; }
  if (a.t === 'horse' && !Object.values(S.horses).some(h => h.def.market === 'schnee')) { const id = 'h' + (++S.hseq); S.horses[id] = newHorseState(id, defFromMarket(HORSE.schnee)); S.horses[id].gift = 1; }
  SFX.unwrap(); checkBadges(); save();
  modal(`<div class="center"><span class="ic big">${ico('calendar')}</span><h2>Türchen ${d}</h2><p><b>${esc(txt)}</b></p>${img}${a.t === 'horse' ? '<canvas class="hc" width="300" height="200" style="width:220px;height:146px"></canvas><p>Schneeflocke wohnt ab jetzt in deinem Stall!</p>' : ''}</div><div class="acts"><button class="btn" data-m="ok">Danke!</button></div>`,
    { open: m => { const cvs = m.querySelector('.hc'); if (cvs) drawHorse(cvs.getContext('2d'), { x: 150, y: 190, s: 1.5, mode: 'stand', h: HORSE.schnee, t: 1 }); } });
  rerender();
}
