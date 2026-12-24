'use strict';
// ===================== Freundin (echte Mitspielerin) =====================
let fdataT = 0;
function friendPub() { return (NET.friend && NET.friend.public) || {}; }
function careNow(h) { const hrs = Math.min(48, (now() - (h.t || now())) / 3.6e6), o = {}; for (const k in DECAY) { const v = h.care[k] - DECAY[k] * hrs; o[k] = v < CARE_FLOOR ? Math.min(h.care[k], CARE_FLOOR) : v; } return o; }
VIEWS.friend = () => {
  if (!NET.token) return `<h2 class="sec">Freundin</h2><div class="card"><p>Du spielst gerade ohne Verbindung zum Server. Sobald das Handy wieder online ist, kannst du hier mit deiner Freundin spielen.</p></div>`;
  if (!NET.friend) return `<h2 class="sec">Verbinde dich mit deiner Freundin</h2>
    <div class="card"><div class="center"><span class="ic big">${ico('link')}</span></div>
    <p>Ihr spielt jede auf ihrem eigenen Handy – und könnt euch trotzdem Geschenke, Briefe und Sticker schicken, gegeneinander Bestzeiten reiten und zusammen Ziele schaffen.</p>
    <b>Dein Code</b><div class="code">${esc(NET.code || '…')}</div><p class="muted small" style="margin:0 0 12px">Sag deiner Freundin diesen Code – oder gib ihren Code hier ein:</p>
    <input id="fcode" class="field" placeholder="z. B. PONY-4821" autocomplete="off" autocapitalize="characters" style="text-transform:uppercase">
    <button class="btn wide" style="margin-top:10px" data-a="flink">Verbinden</button></div>`;
  const f = NET.friend, p = friendPub(), xp = NET.friendship.xp, l = friendLevel(xp), nx = FXP[Math.min(10, l + 1)], pv = FXP[l];
  const pct = l >= 10 ? 100 : (xp - pv) / (nx - pv) * 100;
  const tg = teamGoal(), myT = S.wk.prog[tg.k] || 0, frT = ((NET.fdata && NET.fdata.week && NET.fdata.week.key === S.wk.week) ? NET.fdata.week.friend[tg.k] : 0) || 0, sum = myT + frT;
  const ghosts = ((NET.fdata && NET.fdata.ghosts) || []).filter(g => g.L <= S.maxL).sort((a, b) => b.L - a.L).slice(0, 6);
  const lim = NET.limits || {};
  let h = `<div class="fhead"><canvas id="cv-friend"></canvas><div class="grow"><h2 class="sec" style="margin:0">${esc(f.name)}</h2>
    <div class="hearts">${Array.from({ length: 10 }, (_, i) => `<span class="${i < l ? '' : 'off'}">${ico('heart', '#ff5fa2')}</span>`).join('')}</div>
    <div class="muted small">Freundschaft Stufe ${l}${l < 10 ? ` · noch ${nx - xp} Punkte` : ' · beste Freundinnen!'}</div>
    <div class="bar" style="margin-top:4px"><i style="width:${pct}%;background:#ff5fa2"></i></div>
    <div class="muted small" style="margin-top:6px">Zuletzt da: ${f.lastSeen ? relTime(f.lastSeen) : '–'}${p.stars != null ? ` · ${p.stars} Sterne` : ''}</div></div></div>
  ${CFG.chat === false ? '' : `<button class="chatbtn ${NET.chatN ? 'hot' : ''}" data-a="fchat">${ico('chat')}<span class="grow"><b>Nachrichten</b><span>${NET.chatN ? `${NET.chatN === 1 ? 'Eine neue Nachricht' : NET.chatN + ' neue Nachrichten'} von ${esc(f.name)}!` : `Schreib ${esc(f.name)} in deinen eigenen Worten`}</span></span>${NET.chatN ? `<b class="badge on">${NET.chatN}</b>` : ''}</button>`}
  ${liveBtn()}
  <div class="fgrid" style="margin-top:14px">
    <button class="fact" data-a="fgift">${ico('gift')}<b>Geschenk machen</b><span>${lim.gift != null ? `heute noch ${lim.gift}` : 'bis zu 3 am Tag'}</span></button>
    <button class="fact" data-a="fletter">${ico('letter')}<b>Brief schreiben</b><span>Aus Bausteinen und Stickern</span></button>
    <button class="fact" data-a="fsticker">${ico('book')}<b>Sticker schenken</b><span>${Object.values(S.album).filter(n => n > 1).length} doppelte Sticker</span></button>
    <button class="fact" data-a="fwish">${ico('wish')}<b>${esc(f.name)}s Wunschzettel</b><span>${(p.wishes || []).length ? `${p.wishes.length} Wünsche` : 'noch leer'}</span></button>
    <button class="fact" data-a="fvisit">${ico('visit')}<b>Hof besuchen</b><span>Pferde ansehen und Herzchen dalassen</span></button>
    <button class="fact" data-a="fcare">${ico('heart', '#ff5fa2')}<b>Pflegehilfe</b><span>Kümmere dich um ihre Pferde</span></button>
    <button class="fact" data-a="ftrade">${ico('trade')}<b>Tauschen</b><span>Materialien und Beute tauschen</span></button>
    <button class="fact" data-a="fraid">${ico('raid')}<b>Gemeinsames Abenteuer</b><span>${NET.raid ? (NET.raid.hp > 0 ? `noch ${fmt(NET.raid.hp)} Punkte` : 'diese Woche geschafft!') : 'Jede Woche ein neues'}</span></button>
  </div>
  <h3 class="sub">Team-Ziel dieser Woche</h3><div class="card"><b>${esc(tg.d)}</b><div class="bar" style="margin:8px 0 6px;height:14px"><i style="width:${Math.min(100, sum / tg.n * 100)}%;background:linear-gradient(90deg,#ff5fa2,#7fdcc4)"></i></div>
    <div class="row small"><span>Du: <b>${fmt(myT)}</b></span><span>${esc(f.name)}: <b>${fmt(frT)}</b></span><span class="grow"></span><span>${fmt(sum)} / ${fmt(tg.n)}</span></div>
    ${S.wk.team ? '<p class="muted small" style="margin:8px 0 0">Geschafft! Nächste Woche gibt es ein neues Ziel.</p>' : `<button class="btn wide" style="margin-top:10px" data-a="fteam" ${sum >= tg.n ? '' : 'disabled'}>Belohnung abholen: 800 Münzen, 2 Edelsteine, 1 Sticker</button>`}</div>
  ${friendDreamHtml(f, p)}
  ${friendChronHtml(f, p)}
  <h3 class="sub">Bestzeiten-Duell</h3><div class="card">${ghosts.length ? ghosts.map(g => { const I = levelInfo(g.L), mine = S.best[g.L]; return `<div class="row" style="padding:6px 0;border-bottom:2px dashed var(--line)"><span class="ic sm">${ico('ghost')}</span><div class="grow"><b>${esc(I.name)}</b><br><span class="muted small">${esc(f.name)}: ${raceT(g.time)} · du: ${mine ? raceT(mine) : '–'}</span>${mine && Math.abs(mine - g.time) >= .05 ? `<br><b class="small">${mine < g.time ? `Du bist ${sec1(g.time - mine)} schneller` : `${esc(f.name)} ist ${sec1(mine - g.time)} schneller`}</b>` : ''}</div><button class="btn sm ${mine && mine <= g.time ? 'ghost' : ''}" data-a="lvl" data-v="${g.L}">${mine && mine <= g.time ? 'Nochmal' : 'Herausfordern'}</button></div>`; }).join('') : `<p class="muted small" style="margin:0">Sobald ${esc(f.name)} Rennen beendet, kannst du hier gegen ihre Bestzeit reiten – sie erscheint als Geist auf der Strecke.</p>`}</div>
  <h3 class="sub">Was eure Freundschaft bringt</h3><div class="card">${[[1, `Team-Bonus: +${Math.max(1, l) * 3} % Münzen in jedem Rennen`], [2, `Karotten-Wurf: ${esc(f.name)} wirft dir im Rennen eine Karotte zu`], [5, 'Start-Schild in jedem Rennen'], [8, 'Start-Magnet in jedem Rennen']].map(([n, d]) => `<div class="perk ${l >= n ? '' : 'off'}"><span class="ic">${l >= n ? ico('heart', '#ff5fa2') : ico('lock')}</span><span>${d}${l >= n ? '' : ` <span class="muted">(ab Stufe ${n})</span>`}</span></div>`).join('')}
    ${FGIFT.slice(1).map((g, i) => `<div class="perk ${i + 1 <= l ? '' : 'off'}"><span class="ic">${i + 1 <= l ? ico('star', '#ffd23f') : ico('gift')}</span><span>Stufe ${i + 1}: ${esc(g.d)}</span></div>`).join('')}</div>
  <h3 class="sub">Mein Wunschzettel</h3><div class="card">${S.fr.wishes.length ? S.fr.wishes.map(id => `<div class="row" style="padding:4px 0"><span class="ic sm">${itemIco(ITEMS[id])}</span><span class="grow">${esc(ITEMS[id].n)}</span><button class="btn ghost sm" data-a="wish" data-v="${id}">Entfernen</button></div>`).join('') : '<p class="muted small" style="margin:0">Im Shop kannst du bis zu 3 Sachen auf deinen Wunschzettel setzen. Deine Freundin sieht sie hier.</p>'}</div>
  <p class="foot"><button class="btn ghost sm" data-a="funlink">Verbindung lösen</button></p>`;
  return h;
};
AFTER.friend = () => {
  if (NET.token && now() - fdataT > 20000) { fdataT = now(); Promise.all([refreshFriend(), refreshLimits()]).then(() => { if (TAB === 'friend' && G.mode === 'hub') rerender(); }); }
  if (S.mis && NET.friend) { /* nichts */ }
};
DRAW.friend = () => { const cvs = $('cv-friend'); if (!cvs || !NET.friend) return; const { c, w, h } = fitCanvas(cvs); c.clearRect(0, 0, w, h); drawGirl(c, w / 2, h * .56, w / 130, lookFromPublic(friendPub().name ? friendPub() : { name: NET.friend.name, avatar: GIRLS[NET.friend.girl] }), { t: G.t }); };
async function friendLink() {
  const code = ($('fcode').value || '').trim().toUpperCase();
  if (!code) return toast('Gib den Code deiner Freundin ein.');
  try { const r = await api('POST', '/api/link', { code }); NET.friend = r.friend; NET.friendship = r.friendship; SFX.win(); toast(`Du bist jetzt mit ${r.friend.name} verbunden!`); fdataT = 0; await refreshFriend(); rerender(); }
  catch (e) { toast(e.message); }
}
async function doSend(type, payload, cost, okMsg) {
  if (cost && !canPay(cost)) return toast(`Dir fehlen noch ${fmt(cost - S.coins)} Münzen.`);
  try { await sendToFriend(type, payload); if (cost) { S.coins -= cost; SFX.buy(); } else SFX.mail(); track('social'); if (type === 'gift' || type === 'coins' || type === 'genes' || type === 'shard') { track('gifts'); S.st.gifts = S.st.gifts || 0; } if (type === 'letter') track('letters'); checkBadges(); save(); toast(okMsg); rerender(); return true; }
  catch (e) { toast(e.message); return false; }
}
function giftDialog() {
  const f = NET.friend.name;
  modal(`<h2>Geschenk für ${esc(f)}</h2><p class="muted center small">Sie packt es aus, wenn sie das nächste Mal in die App kommt.</p><div class="gifts">${GIFTS.map(g => `<button class="gift" data-m="${g.id}" ${g.p && S.coins < g.p ? 'disabled' : ''}>${ico(g.ico)}<b>${esc(g.n)}</b><span class="muted">${esc(g.d)}</span><span class="pr">${g.p ? `${ico('coin')}${fmt(g.p)}` : 'du wählst'}</span></button>`).join('')}<button class="gift" data-m="bond">${itemIco(ITEMS[bondNow()[1]])}<b>Freundschaftsstück</b><span class="muted">Kann sie nicht selbst kaufen</span><span class="pr">ansehen</span></button><button class="gift" data-m="shard" ${(NET.limits || {}).shard === 0 || S.coins < SHARD_PRICE ? 'disabled' : ''}>${ico('dream')}<b>Traumsplitter</b><span class="muted">${(NET.limits || {}).shard === 0 ? 'Heute schon geschenkt' : 'Für ihr Traumstück, einmal am Tag'}</span><span class="pr">${ico('coin')}${fmt(SHARD_PRICE)}</span></button></div>`, {
    cls: 'wide', on: k => {
      if (k === 'bond') { setTimeout(bondDialog, 0); return; } if (k === 'shard') { giveShard(); return; }
      const g = GIFTS.find(x => x.id === k); if (!g) return;
      if (g.choose === 'deko') { setTimeout(() => modal(`<h2>Welche Deko?</h2>${DEKO.map(d => `<button class="opt" data-m="${d.id}">${esc(d.n)}</button>`).join('')}`, { on: dk => { const d = DEKO.find(x => x.id === dk); doSend('gift', { kind: 'deko', k: dk, label: d.n }, g.p, `${d.n} ist unterwegs zu ${f}!`); } })); return; }
      if (g.choose === 'coins') { setTimeout(() => modal(`<h2>Wie viele Münzen?</h2>${[100, 500, 1000].map(n => `<button class="opt" data-m="${n}" ${S.coins < n ? 'disabled' : ''}>${fmt(n)} Münzen</button>`).join('')}`, { on: n => doSend('coins', { n: +n }, +n, `${fmt(+n)} Münzen sind unterwegs!`) })); return; }
      if (g.choose === 'horse') { setTimeout(() => modal(`<h2>Welches Pferd?</h2><p class="muted center small">${esc(f)} darf es für ein Fohlen nutzen – dein Pferd bleibt natürlich bei dir.</p>${adultIds().map(id => `<button class="opt" data-m="${id}">${esc(S.horses[id].name)} <span class="muted">(${esc(S.horses[id].def.breed)})</span></button>`).join('')}`, { on: id => { const hh = S.horses[id]; doSend('genes', { def: hh.def, name: hh.name }, g.p, `Zuchtgutschein für ${hh.name} verschickt!`); } })); return; }
      doSend('gift', { kind: g.id, label: g.n }, g.p, `${g.n} ist unterwegs zu ${f}!`);
    }
  });
}
function letterDialog() {
  const f = NET.friend.name, L = { h: 0, l: [], b: 0, s: [] };
  const render = m => {
    m.querySelector('.lp').innerHTML = letterHtml(L, S.player.name).replace(esc((LETTER.hello[L.h]).replace('{f}', S.player.name)), esc(LETTER.hello[L.h].replace('{f}', f)));
    m.querySelectorAll('[data-lk]').forEach(b => { const k = b.dataset.lk, v = b.dataset.v; b.classList.toggle('on', k === 'h' ? L.h === +v : k === 'b' ? L.b === +v : k === 'l' ? L.l.includes(+v) : L.s.includes(v)); });
  };
  modal(`<h2>Brief an ${esc(f)}</h2><div class="lp"></div>
    <b>Anfang</b><div class="lpick">${LETTER.hello.map((x, i) => `<button class="chip" data-lk="h" data-v="${i}">${esc(x.replace('{f}', f))}</button>`).join('')}</div>
    <b>Was willst du sagen? (bis zu 3)</b><div class="lpick">${LETTER.lines.map((x, i) => `<button class="chip" data-lk="l" data-v="${i}">${esc(x)}</button>`).join('')}</div>
    <b>Schluss</b><div class="lpick">${LETTER.bye.map((x, i) => `<button class="chip" data-lk="b" data-v="${i}">${esc(x.replace('{me}', S.player.name))}</button>`).join('')}</div>
    <b>Sticker (bis zu 3)</b><div class="lpick">${LETTER.stickers.map(s => `<button class="chip" data-lk="s" data-v="${s}" style="padding:4px 8px">${ico(s, '#ff5fa2').replace('<svg', '<svg style="width:28px;height:28px"')}</button>`).join('')}</div>
    <div class="acts two"><button class="btn ghost" data-m="x">Abbrechen</button><button class="btn" data-m="send">Abschicken</button></div>`, {
    cls: 'wide',
    open: m => { render(m); m.querySelector('.sheet').addEventListener('click', e => { const b = e.target.closest('[data-lk]'); if (!b) return; const k = b.dataset.lk, v = b.dataset.v; if (k === 'h') L.h = +v; if (k === 'b') L.b = +v; if (k === 'l') { const i = L.l.indexOf(+v); if (i >= 0) L.l.splice(i, 1); else if (L.l.length < 3) L.l.push(+v); } if (k === 's') { const i = L.s.indexOf(v); if (i >= 0) L.s.splice(i, 1); else if (L.s.length < 3) L.s.push(v); } SFX.pop(); render(m); }); },
    on: k => { if (k !== 'send') return; if (!L.l.length) { toast('Wähle mindestens einen Satz aus.'); return false; } doSend('letter', L, 0, `Dein Brief fliegt zu ${f}!`); }
  });
}
function stickerDialog() {
  const p = friendPub(), has = new Set(p.album || []), dups = Object.keys(S.album).filter(k => S.album[k] > 1);
  modal(`<h2>Sticker schenken</h2><p class="muted center small">Du kannst doppelte Sticker verschenken. Herzchen = fehlt ${esc(NET.friend.name)} noch!</p>
    ${dups.length ? `<div class="album" style="margin-top:10px">${dups.map(id => `<button class="stk" data-m="${id}"><img alt="${esc(STICKER[id].n)}" src="${stickerImg(id)}"><span class="n">${S.album[id]}×</span>${!has.has(id) ? `<span class="n" style="left:4px;right:auto;background:#ff5fa2;color:#fff">♥</span>` : ''}</button>`).join('')}</div>` : '<p class="center">Du hast noch keine doppelten Sticker. Die bekommst du in Rennen und bei Missionen.</p>'}`, {
    cls: 'wide', on: id => { if (!STICKER[id] || S.album[id] < 2) return; doSend('sticker', { id }, 0, `Sticker „${STICKER[id].n}“ verschenkt!`).then(ok => { if (ok) { S.album[id]--; save(); } }); }
  });
}
function wishDialog() {
  const p = friendPub(), w = (p.wishes || []).filter(id => ITEMS[id]), f = NET.friend.name;
  modal(`<h2>${esc(f)}s Wunschzettel</h2>${w.length ? w.map(id => `<div class="inbox-it"><span class="ic">${itemIco(ITEMS[id])}</span><div class="grow"><b>${esc(ITEMS[id].n)}</b><br><span class="muted small">${SLOTS[ITEMS[id].slot].n}</span></div><button class="btn sm" data-m="${id}" ${canPay(ITEMS[id].price, ITEMS[id].gems) ? '' : 'disabled'}>Schenken ${coinTxt(ITEMS[id].price, ITEMS[id].gems)}</button></div>`).join('') : `<p class="center">${esc(f)} hat noch nichts auf ihrem Wunschzettel.</p>`}`, {
    on: id => { const it = ITEMS[id]; if (!it) return; if (it.gems && S.gems < it.gems) return toast('Dir fehlen Edelsteine.'); doSend('gift', { kind: 'item', id, label: it.n }, it.price, `${it.n} ist unterwegs – ${f} wird sich riesig freuen!`).then(ok => { if (ok && it.gems) { S.gems -= it.gems; save(); } }); }
  });
}
function visitDialog() {
  const p = friendPub(), f = NET.friend.name;
  track('visit'); save();
  modal(`<h2>${esc(f)}s Hof</h2><canvas class="vpark" style="width:100%;height:min(330px,44vh);display:block;border-radius:18px"></canvas>
    <canvas class="vhorse" style="width:100%;height:170px;display:block;margin-top:8px;border-radius:18px;background:linear-gradient(#ffe3ee,#fff6ef)"></canvas>
    <p class="center"><b>${esc(p.active ? p.active.name : '')}</b> <span class="muted">${esc(p.active ? p.active.def.breed : '')}</span><br><span class="muted small">${p.stars || 0} Sterne · Liga ${esc((LEAGUE[p.tier || 0] || LEAGUE[0]).n)} · ${(p.album || []).length} Sticker · ${p.badges || 0} Abzeichen · ${(p.horses || []).length} Pferde</span></p>
    <div class="acts two"><button class="btn ghost" data-m="x">Tschüss</button><button class="btn" data-m="hearts">${ico('heart', '#fff')} Herzchen dalassen</button></div>`, {
    cls: 'wide',
    open: m => {
      let alive = true; const loop = () => { if (!alive || !m.isConnected) return; const a = fitCanvas(m.querySelector('.vpark')); drawPark(a.c, a.w, a.h, G.t, p.park || {}, (p.horses || []).map(x => ({ def: x.def, foal: x.foal && x.foal < 1 })), p.deko || [], meLook(), lookFromPublic(p));
        const b = fitCanvas(m.querySelector('.vhorse')); b.c.clearRect(0, 0, b.w, b.h); const s = Math.min(b.w * .8 / 125, b.h * .85 / 135); if (p.active) drawHorse(b.c, { x: b.w / 2 - 6 * s, y: b.h * .95, s, mode: 'stand', h: p.active.def, eq: gearFrom(p.eq || START_EQ, p.custom, p.rar), saddled: true, rider: { girl: lookFromPublic(p), eq: clothFrom(p.eq || START_EQ, p.rar) }, t: G.t, aura: Math.max(1, ...Object.values(p.rar || {})), glow: p.active.def.glow, asc: p.asc });
        requestAnimationFrame(loop); };
      loop(); m._stop = () => alive = false;
    },
    on: k => { if (k === 'hearts') { doSend('hearts', { n: 3 }, 0, `Du hast ${f} drei Herzchen dagelassen!`); } }
  });
}
function careHelpDialog() {
  const p = friendPub(), f = NET.friend.name, hs = (p.horses || []).filter(x => x.care);
  modal(`<h2>Pflegehilfe</h2><p class="muted center small">Hilf ${esc(f)} – vor allem, wenn sie ein paar Tage nicht da war. Sie sieht beim nächsten Öffnen, dass du dich gekümmert hast.</p>
    ${hs.map(x => { const c = careNow(x); return `<div class="inbox-it" style="align-items:flex-start"><div class="grow"><b>${esc(x.name)}</b>${x.foal ? ' <span class="muted small">(Fohlen)</span>' : ''}<div class="mini"><span>Futter</span><div class="bar"><i style="width:${c.futter}%"></i></div><b></b></div><div class="mini"><span>Wasser</span><div class="bar"><i style="width:${c.wasser}%;background:#3d8bd9"></i></div><b></b></div><div class="mini"><span>Liebe</span><div class="bar"><i style="width:${c.liebe}%;background:#ff5fa2"></i></div><b></b></div>
      <div class="row" style="margin-top:6px;flex-wrap:wrap"><button class="btn sm mint" data-m="futter:${x.id}">Füttern</button><button class="btn sm mint" data-m="wasser:${x.id}">Tränken</button><button class="btn sm" data-m="liebe:${x.id}">Streicheln</button></div></div></div>`; }).join('') || '<p>Keine Pferde gefunden.</p>'}`, {
    on: k => { const [kk, hid] = k.split(':'); const x = hs.find(y => y.id === hid); if (!x) return; doSend('care', { hid, k: kk, v: { futter: 25, wasser: 30, liebe: 15 }[kk] }, 0, `Danke! ${x.name} freut sich.`); }
  });
}
function claimTeam() {
  const tg = teamGoal(), frT = ((NET.fdata && NET.fdata.week && NET.fdata.week.key === S.wk.week) ? NET.fdata.week.friend[tg.k] : 0) || 0;
  if (S.wk.team || (S.wk.prog[tg.k] || 0) + frT < tg.n) return;
  S.wk.team = true; S.coins += 800; S.gems += 2; addHuf(HUF_SRC.team); const sid = grantRandomSticker({}); track('team'); checkBadges(); save(); SFX.win();
  modal(`<div class="center"><span class="ic big">${ico('trophy')}</span><h2>Team-Ziel geschafft!</h2><p>Du und ${esc(NET.friend.name)} seid ein super Team.</p><p><b>+800 Münzen · +2 Edelsteine</b></p><img alt="" src="${stickerImg(sid)}" style="width:96px;border-radius:12px"></div><div class="acts"><button class="btn" data-m="ok">Juhu!</button></div>`);
  rerender();
}

// ---------- Tauschbörse ----------
function tradeable(id) { const it = ITEMS[id]; return it && (it.price > 0 || it.uniq) && it.src !== 'bond' && !it.ev && id !== 'dC'; }
async function tradeDialog() {
  const f = NET.friend.name, p = friendPub(), T = { give: { mats: {}, item: null }, want: { mats: {}, item: null } };
  let open = { mine: [], forMe: [] };
  try { open = await api('GET', '/api/trades'); } catch (e) { }
  const myItems = Object.keys(S.owned).filter(id => tradeable(id) && !Object.values(S.eq).includes(id)).sort((a, b) => rarOf(b) - rarOf(a));
  const frItems = Object.keys(p.own || {}).filter(id => tradeable(id) && (!S.owned[id] || rarOf(id) < p.own[id])).sort((a, b) => p.own[b] - p.own[a]);
  const step = k => k === 'staub' ? 10 : 1;
  const side = (key, items, rar) => `<div class="tside"><div class="tmats">${MATS.map(m => { const v = T[key].mats[m.id] || 0, max = key === 'give' ? (S.mat[m.id] || 0) : 999; return `<div class="tm ${v ? 'on' : ''}"><span class="ic sm">${ico(m.id)}</span><span class="grow small">${esc(m.n)}${key === 'give' ? ` <span class="muted">(${fmt(S.mat[m.id] || 0)})</span>` : ''}</span><button class="btn ghost sm" data-m="${key}:${m.id}:-" ${v ? '' : 'disabled'}>−</button><b>${v}</b><button class="btn ghost sm" data-m="${key}:${m.id}:+" ${v + step(m.id) <= max ? '' : 'disabled'}>+</button></div>`; }).join('')}</div>
    ${items.length ? `<div class="titems">${items.slice(0, 40).map(id => `<button class="ti ${T[key].item && T[key].item.id === id ? 'on' : ''} r${rar(id)}" data-m="${key}:item:${id}" title="${esc(ITEMS[id].n)}">${itemIco(ITEMS[id])}</button>`).join('')}</div>${T[key].item ? `<p class="small center" style="margin:4px 0 0">${esc(ITEMS[T[key].item.id].n)} ${rarTag(T[key].item.r)}</p>` : ''}` : `<p class="muted small">${key === 'give' ? 'Keine Sachen zum Tauschen (angezogene Sachen bleiben bei dir).' : `${esc(f)} hat nichts, was dir fehlt.`}</p>`}</div>`;
  const offers = () => `${open.forMe.length ? `<h3 class="sub">Angebote von ${esc(f)}</h3>${open.forMe.map(t => `<div class="inbox-it"><div class="grow small">Gibt: <b>${esc(tradeTxt(t.give))}</b><br>Wünscht sich: <b>${esc(tradeTxt(t.want))}</b></div><button class="btn sm mint" data-m="acc:${t.id}">Annehmen</button><button class="btn sm ghost" data-m="dec:${t.id}">Nein</button></div>`).join('')}` : ''}
    ${open.mine.length ? `<h3 class="sub">Deine offenen Angebote</h3>${open.mine.map(t => `<div class="inbox-it"><div class="grow small">Du gibst: <b>${esc(tradeTxt(t.give))}</b><br>Du wünschst dir: <b>${esc(tradeTxt(t.want))}</b></div><button class="btn sm ghost" data-m="can:${t.id}">Zurücknehmen</button></div>`).join('')}` : ''}`;
  const render = m => { m.querySelector('.tbody').innerHTML = `${offers()}<h3 class="sub">Ich gebe</h3>${side('give', myItems, id => rarOf(id))}<h3 class="sub">Ich wünsche mir</h3>${side('want', frItems, id => p.own[id])}`; fillIcons(m); };
  modal(`<h2>Tauschen mit ${esc(f)}</h2><p class="muted center small">Stell dir ein Angebot zusammen. ${esc(f)} kann es annehmen oder ablehnen. Willst du nur schenken, lass „Ich wünsche mir“ leer.</p><div class="tbody"></div>
    <div class="acts two"><button class="btn ghost" data-m="x">Schließen</button><button class="btn" data-m="send">Angebot schicken</button></div>`, {
    cls: 'wide', open: render,
    on: (k, b, m) => {
      const [a, c, d] = k.split(':');
      if (a === 'give' || a === 'want') {
        if (c === 'item') { const r = a === 'give' ? rarOf(d) : p.own[d]; T[a].item = T[a].item && T[a].item.id === d ? null : { id: d, r, up: a === 'give' ? (S.up[d] || 0) : 0 }; }
        else { const v = (T[a].mats[c] || 0) + (d === '+' ? step(c) : -step(c)); T[a].mats[c] = Math.max(0, v); if (!T[a].mats[c]) delete T[a].mats[c]; }
        SFX.pop(); render(m); return false;
      }
      if (a === 'acc' || a === 'dec') { const t = open.forMe.find(x => x.id === +c); answerTrade({ tid: t.id, give: t.give, want: t.want }, a === 'acc').then(ok => { if (ok) { open.forMe = open.forMe.filter(x => x.id !== t.id); render(m); } }); return false; }
      if (a === 'can') { api('POST', '/api/trade/cancel', { id: +c }).then(r => { tradeTake(r.give); save(); open.mine = open.mine.filter(x => x.id !== +c); toast('Angebot zurückgenommen.'); render(m); }).catch(e => toast(e.message)); return false; }
      if (a === 'send') {
        const empty = x => !Object.keys(x.mats).length && !x.item;
        if (empty(T.give) && empty(T.want)) { toast('Wähle etwas zum Tauschen aus.'); return false; }
        if (!tradePay(T.give)) { toast('Das hast du gerade nicht.'); return false; }
        save();
        api('POST', '/api/trade', { give: T.give, want: T.want }).then(r => { if (r.friendship) NET.friendship = r.friendship; SFX.mail(); toast(empty(T.want) ? `Dein Geschenk ist unterwegs zu ${f}!` : `Dein Angebot ist unterwegs zu ${f}!`); track('social'); save(); refreshView(); })
          .catch(e => { tradeTake(T.give); save(); toast(e.message); refreshView(); });
      }
    }
  });
}
async function answerTrade(tp, accept) {
  if (accept && !tradeCan(tp.want)) { toast('Dafür fehlt dir gerade etwas (angezogene Sachen kannst du nicht abgeben).'); return false; }
  try {
    const r = await api('POST', '/api/trade/answer', { id: tp.tid, accept });
    if (accept) { tradePay(r.want); const got = tradeTake(r.give); SFX.win(); toast(got.length ? `Getauscht! Du bekommst: ${got.join(', ')}` : 'Getauscht!'); }
    else toast('Tausch abgelehnt.');
    save(); refreshView(); return true;
  } catch (e) { toast(e.message); return e.status === 409; }
}

function friendChronHtml(f, p) {
  const fc = (p.chron || []).slice(0, 5), ft = p.troph || [];
  if (!fc.length && !ft.length) return '';
  return `<h3 class="sub">Neues aus ${esc(f.name)}s Stall</h3><div class="card">${ft.length ? `<div class="shelf mini">${ft.slice(-8).reverse().map(t => `<div class="tro">${trophyIco(t.k, 34)}<span>${esc(t.n)}</span></div>`).join('')}</div>` : ''}${fc.map(c => `<div class="cit"><span class="ic sm">${ico(c.ico || 'star', '#ff5fa2')}</span><span class="grow">${esc(c.txt)}</span><i>${dShort(c.d)}</i></div>`).join('')}</div>`;
}
