'use strict';
// ===================== Start, Anmeldung, Aktionen, Schleife =====================
function onResize() { resize(); $('hint-rot').textContent = G.W < G.H ? 'Tipp: Handy quer halten – dann siehst du mehr von der Strecke.' : ''; }
window.addEventListener('resize', onResize);

// ---------- Titelbild ----------
const TITLE = { x: 0 };
const DEMO_EQ = { helm: 'h3', jacke: 'j4', hose: 'p3', stiefel: 'b3', hand: 'g2', acc: 'a2', sattel: 's2', trense: 't2', pad: 'd3', wraps: 'w2', shoe: 'f1', mane: 'm2' };
function renderTitle(dt) {
  const c = cx, t = G.t, port = G.vh > G.vw, Z = port ? 1.24 : 1.05, k = G.sc * G.dpr * Z, vw = G.vw / Z, vh = G.vh / Z, gy = Math.round(vh * (port ? .8 : .8) * k) / k, w = TITLE.w || (TITLE.w = eventWorld(eventNow())), S2 = stage2For(w, 0);
  c.setTransform(k, 0, 0, k, 0, 0); TITLE.x += dt * 190; const cam = TITLE.x;
  drawBack2(c, S2, cam, vw, vh, gy, t); drawCritters2(c, S2, k, w, cam, vw, gy - 44, t);
  const ph = stepPh(cam, 2.8, 1), fp = NET.friend && NET.friend.public, HB = s => [-108 * s, -178 * s, 206 * s, 196 * s], ink = S2.T.night ? 'rgba(5,8,30,.35)' : 'rgba(50,28,20,.3)';
  const frLook = fp ? lookFromPublic(fp) : Object.assign({}, S && S.player.girl === 'lucie' ? GIRLS.leni : GIRLS.lucie);
  const frH = fp && fp.active ? fp.active.def : { coat: '#e6b45a', mane: '#fff4d6', pat: 'blaze', size: .97 }, frEq = fp && fp.eq ? fp.eq : Object.assign({}, DEMO_EQ, { jacke: 'j2', pad: 'd2' });
  const run = (x, y, s, o) => { c.fillStyle = ink; ell(c, x - 6 * s, y + 1, 40 * s, 4.6 * s); litSprite(c, S2, k, x, y, HB(s), q => drawHorse(q, Object.assign({ x: 0, y: 0, s, mode: 'run', hq: 1, noShadow: 1, gait: 2.8, saddled: true, t }, o)), { rim: 1.6, main: 1 }); };
  run(vw * .4 + Math.sin(t * .7) * 9, gy - 25, .92, { ph: ph + 1.3, h: frH, eq: gearFrom(frEq, fp && fp.custom, fp && fp.rar), rider: { girl: frLook, eq: clothFrom(frEq, fp && fp.rar), face: 'laugh' }, aura: fp && fp.rar ? Math.max(1, ...Object.values(fp.rar)) : 0, glow: frH.glow });
  const meH = S ? horseDef(adultIds()[0] && !horseState().foal ? S.active : adultIds()[0]) : HORSE.hafi, meEq = S ? lookEq() : DEMO_EQ;
  run(vw * .6 + Math.sin(t * .5 + 1) * 11, gy + 4, 1.02, { ph, h: meH, eq: gearFrom(meEq, S && S.custom), rider: { girl: S ? meLook() : GIRLS.leni, eq: clothFrom(meEq), face: 'smile' }, aura: S ? maxRarEq() : 0, glow: meH.glow });
  blit2(c, S2.L.rail, cam, 1.06, vw, gy + 49); drawFront2(c, S2, cam, vw, vh, gy, t);
}

// ---------- Schleife ----------
let last = performance.now();
function frame(ts) {
  const dt = Math.min(.05, Math.max(0, (ts - last) / 1000)); last = ts; G.t += dt;
  try {
    if (G.mode === 'race') { if (R.live) { liveFrame(); renderRace(); liveHud(cx); } else { updRace(dt); renderRace(); } }
    else if (G.mode === 'title' || G.mode === 'onboard') renderTitle(dt);
    else if (G.mode === 'hub' && DRAW[TAB]) DRAW[TAB](dt);
    soundScene();
  } catch (err) { console.error(err); }
  requestAnimationFrame(frame);
}

// ---------- Anmeldung ----------
const HORSE_NAMES = ['Sternchen', 'Flocke', 'Keks', 'Luna', 'Funke', 'Pünktchen', 'Wolke', 'Bonbon', 'Kiwi', 'Muffin', 'Zimt', 'Lotti'];
function onboard() {
  G.mode = 'onboard'; showScreen('onboard');
  const st0 = { girl: null, av: null };
  const ob = $('ob');
  ob.innerHTML = `<h2>Willkommen!</h2><p class="center muted" style="margin:0 0 4px">Wer bist du? Jeder spielt auf dem eigenen Handy.</p>
    <div class="who2">${['leni', 'lucie'].map(g => `<button class="girl" data-g="${g}"><canvas width="300" height="300"></canvas><b>${GIRLS[g].n}</b></button>`).join('')}<button class="girl own" data-g="neu"><canvas width="300" height="300"></canvas><span><b>Jemand anderes</b><small>Gestalte deine eigene Figur</small></span></button></div>
    <div id="ob2" style="display:none;margin-top:14px">
      <div class="card"><label class="f" for="ob-name" style="font-size:18px">Dein Name</label><input id="ob-name" class="field" maxlength="16" autocomplete="off">
      <div class="avbox" style="margin-top:12px"></div>
      <label class="f" for="ob-horse" style="font-size:18px;display:block;margin-top:12px">Wie heißt dein erstes Pferd?</label><input id="ob-horse" class="field" maxlength="14" value="Honig" autocomplete="off">
      ${CFG.needPin ? `<label class="f" for="ob-pin" style="font-size:18px;display:block;margin-top:12px">Familien-Code</label><input id="ob-pin" class="field" autocomplete="off" inputmode="text" placeholder="Den bekommst du von deinen Eltern">` : ''}
      <button class="btn big wide" style="margin-top:14px" data-o="go">Los geht's!</button></div>
    </div>
    <p class="center" style="margin-top:14px"><button class="btn ghost sm" data-o="restore">Ich habe schon einen Spielstand</button></p>`;
  fillIcons(ob);
  const NEU = { hair: '#a8683c', hair2: '#7c4a26', style: 'struppi', eye: '#3a8a8a', top: '#ffb13d', skin: '#ecc09c', freck: '1', mouth: 'grins' };
  const drawCards = () => ob.querySelectorAll('.girl').forEach(b => { const g = b.dataset.g, c = b.querySelector('canvas').getContext('2d'); c.clearRect(0, 0, 300, 300); drawGirl(c, 150, 150, 1.45, st0.pick === g ? st0.av : g === 'neu' ? NEU : GIRLS[g], { t: 1 }); });
  drawCards();
  ob.onclick = async e => {
    const gb = e.target.closest('[data-g]');
    if (gb) {
      const neu = gb.dataset.g === 'neu'; audio(); SFX.pop(); if (st0.pick === gb.dataset.g) return; st0.pick = gb.dataset.g; st0.girl = neu ? 'leni' : gb.dataset.g; st0.av = Object.assign({}, neu ? NEU : GIRLS[st0.girl]); delete st0.av.n; if (neu) st0.av.sex = 'x';
      ob.querySelectorAll('.girl').forEach(x => x.classList.toggle('sel', x === gb));
      $('ob2').style.display = 'block'; $('ob-name').value = neu ? '' : GIRLS[st0.girl].n;
      const box = ob.querySelector('.avbox'); figurEditor(box, st0.av, {}, drawCards);
      drawCards(); setTimeout(() => $('ob2').scrollIntoView({ behavior: 'smooth', block: 'start' }), 60); return;
    }
    const ob2 = e.target.closest('[data-o]'); if (!ob2) return; audio();
    if (ob2.dataset.o === 'restore') return restoreDialog();
    if (ob2.dataset.o === 'go') {
      const name = $('ob-name').value.trim().slice(0, 16), hname = ($('ob-horse').value.trim() || 'Honig').slice(0, 14);
      if (!name) return toast('Wie heißt du?');
      ob2.disabled = true;
      try {
        const r = await api('POST', '/api/register', { pin: CFG.needPin ? $('ob-pin').value : '', name, girl: st0.girl });
        setLogin(r.id, r.token, r.code); NET.rev = 0; lsSet('gf-rev', 0);
        delete st0.av.was; S = newSave(name, st0.girl, st0.av, hname); save(); await syncNow();
        SFX.win(); enterGame(true);
      } catch (err) { ob2.disabled = false; toast(err.message); }
    }
  };
}
function restoreDialog() {
  modal(`<h2>Spielstand holen</h2><p class="center muted small">Gib den Wiederherstellungs-Code ein. Du findest ihn auf dem alten Handy unter Einstellungen → „Gerät wechseln“.</p>
    <textarea id="rc-in" class="field" style="min-height:80px;font-size:13px" autocomplete="off" spellcheck="false"></textarea>
    <div class="acts two"><button class="btn ghost" data-m="x">Abbrechen</button><button class="btn" data-m="ok">Holen</button></div>`, {
    on: (k, b, m) => {
      if (k !== 'ok') return;
      const v = m.querySelector('#rc-in').value.replace(/\s+/g, ''), i = v.indexOf('.');
      if (i < 1) { toast('Der Code sieht nicht richtig aus.'); return false; }
      const id = v.slice(0, i), token = v.slice(i + 1), old = NET.token; NET.token = token;
      api('GET', '/api/me').then(r => {
        setLogin(id, token, r.me.code); takeFriends(r); NET.inboxN = r.inbox; NET.rev = r.rev; lsSet('gf-rev', r.rev);
        if (r.save) { S = normalizeSave(r.save); lsSet('gf-save', S); toast(`Willkommen zurück, ${S.player.name}!`); enterGame(); }
        else { toast('Angemeldet – jetzt fehlt nur noch dein Spielstand.'); onboard(); }
      }).catch(err => { NET.token = old; toast(err.status === 401 ? 'Dieser Code ist nicht (mehr) gültig.' : err.message); });
    }
  });
}
function reconnectDialog() {
  modal(`<h2>Neu verbinden</h2><p class="center">Dieses Handy ist gerade nicht beim Spiel-Server angemeldet. Dein Spielstand ist aber noch da!</p>
    ${CFG.needPin ? `<label class="f" for="rp" style="font-size:18px">Familien-Code</label><input id="rp" class="field" autocomplete="off">` : ''}
    <div class="acts"><button class="btn" data-m="new">Mit diesem Spielstand anmelden</button><button class="btn ghost" data-m="restore">Wiederherstellungs-Code eingeben</button><button class="btn ghost" data-m="off">Erstmal offline spielen</button></div>`, {
    on: (k, b, m) => {
      if (k === 'restore') { setTimeout(restoreDialog, 0); return; }
      if (k === 'off') { enterGame(); return; }
      if (k === 'new') {
        api('POST', '/api/register', { pin: CFG.needPin ? m.querySelector('#rp').value : '', name: S.player.name, girl: S.player.girl })
          .then(r => { setLogin(r.id, r.token, r.code); NET.rev = 0; lsSet('gf-rev', 0); return syncNow(); })
          .then(() => { toast('Verbunden! Gib deinen neuen Freundschafts-Code weiter.'); enterGame(); })
          .catch(err => toast(err.message));
      }
    }
  });
}

// ---------- Spielstart ----------
function enterGame(first) {
  decayAll(); ensureDaily();
  goHub(first ? 'race' : TAB);
  if (first) {
    S.seen.v21 = 1; S.seen.v22 = 1; S.seen.v23 = 1; S.seen.v28 = 1; S.seen.v31 = 1; S.seen.v32 = 1; dailyLogin();
    modal(`<div class="center"><canvas class="hc" width="300" height="200" style="width:240px;height:160px"></canvas><h2>Hallo ${esc(S.player.name)}!</h2>
      <p>Das ist <b>${esc(horseState().name)}</b>, dein erstes Pferd. Pflege es im Stall, reite um die Welt und sammle Münzen für tolle Sachen.</p>
      <div class="card" style="text-align:left"><b>${frT('Deine Freundin', 'Deine Freunde')}</b><p class="small" style="margin:4px 0 0">${frT('Ihr spielt jede auf eurem eigenen Handy. Damit ihr euch Geschenke und Briefe schicken könnt, gibt eine von euch im Tab „Freundin“ den Code der anderen ein.', 'Alle spielen auf dem eigenen Handy. Damit ihr euch Geschenke und Briefe schicken könnt, tippt einer von euch im Tab „Freunde“ den Code des anderen ein.')} Dein Code:</p><div class="code">${esc(NET.code)}</div></div></div>
      <div class="acts"><button class="btn" data-m="ok">Los geht's!</button></div>`, { open: m => drawHorse(m.querySelector('.hc').getContext('2d'), { x: 150, y: 190, s: 1.4, mode: 'stand', h: horseDef(), t: 1 }) });
  } else { welcomeBack(); if (S.seen.v2 === 'pending') v2Welcome(); if (S.seen.v21 === 'pending') v21Welcome(); if (S.seen.v22 === 'pending') v22Welcome(); if (S.seen.v23 === 'pending') v23Welcome(); if (S.seen.v31 === 'pending') v31Welcome(S.seen.v28 === 'pending'); else if (S.seen.v28 === 'pending') v28Welcome(); if (S.seen.v32 === 'pending') v32Welcome(); }
  if (CFG.sleeping) sleepScreen();
  checkBadges(); save();
  if (NET.token) { pollInbox(); refreshFriend().then(() => { if (G.mode === 'hub' && !ST.mode) rerender(); }); refreshLimits(); refreshWerk(true).then(() => { updTop(); quietly(); }); refreshRaid().then(() => updTop()); if (CFG.tourney) refreshTourney().then(() => updTop()); }
}
function welcomeBack() {
  const dl = dailyLogin(); if (!dl) return;
  const hs = horseState(), md = moodOf(hs);
  modal(`<div class="center"><span class="ic big">${ico('heart', '#ff5fa2')}</span><h2>Schön, dass du da bist!</h2>
    <p><b>${dl.n}. Tag${dl.n > 1 ? ' in Folge' : ''}</b> · +${fmt(dl.coins)} Münzen${dl.gems ? ` · +${dl.gems} Edelsteine` : ''}</p>
    ${dl.saved ? `<p class="small muted">Du warst ${dl.saved} Tag${dl.saved > 1 ? 'e' : ''} nicht da – kein Problem, deine Serie läuft weiter.</p>` : ''}
    ${md.k === 'grumpy' || md.k === 'angry' ? `<div class="warn">${esc(hs.name)} hat dich vermisst und braucht ein bisschen Pflege im Stall.</div>` : ''}
    ${NET.inboxN ? `<div class="warn ok">Im Postfach wartet ${NET.inboxN === 1 ? 'etwas' : NET.inboxN + ' Sachen'} auf dich!</div>` : ''}</div>
    <div class="acts"><button class="btn" data-m="ok">Weiter</button>${NET.inboxN ? '<button class="btn mint" data-m="mail">Post öffnen</button>' : ''}</div>`, { on: k => { if (k === 'mail') setTimeout(openMail, 0); } });
}
function play() {
  audio();
  if (!S) return onboard();
  if (!NET.token) return reconnectDialog();
  enterGame();
}

// ---------- Aktionen ----------
const ACT = {
  play, profile, mail: openMail, settings, pause: togglePause,
  lvl: v => preRace(+v),
  goevent: () => { SUB.goals = 'event'; setTab('goals'); $('main').scrollTop = 0; },
  'goshop-event': () => { SUB.shop = 'e'; SUB.sel = null; setTab('shop'); $('main').scrollTop = 0; },
  // Stall
  hsw: v => { const ids = Object.keys(S.horses), i = ids.indexOf(S.active); S.active = ids[(i + (+v) + ids.length) % ids.length]; ST.mode = null; ST.anim = null; SFX.pop(); save(); rerender(); },
  care: v => careAct(v), trick: v => doTrick(v),
  // Shop
  sub: v => { SUB.shop = v; SUB.sel = null; if (v === 'design') SUB.draft = null; rerender(); },
  item: v => { SUB.sel = v; SFX.pop(); rerender(); },
  buy: v => { if (buyItem(v)) rerender(); },
  equip: v => { if (!wearItem(v)) return; SFX.pop(); checkBadges(); save(); rerender(); },
  wish: v => {
    const w = S.fr.wishes, i = w.indexOf(v);
    if (i >= 0) { w.splice(i, 1); toast('Vom Wunschzettel genommen.'); }
    else if (w.length >= 3) { toast('Auf deinem Wunschzettel ist Platz für 3 Sachen.'); return; }
    else { w.push(v); toast(NET.friend ? `${NET.friends.length > 1 ? frT('Deine Freundinnen', 'Deine Freunde') + ' können' : NET.friend.name + ' kann'} deinen Wunsch jetzt sehen!` : 'Steht jetzt auf deinem Wunschzettel.'); }
    SFX.pop(); save(); queueSync(300); rerender();
  },
  dset: (v, b) => { const g = $('dglit'); if (g) SUB.draft.glitter = g.checked ? 1 : 0; SUB.draft[b.dataset.k] = v; SFX.pop(); rerender(); },
  dsave: () => {
    const g = $('dglit'); if (g) SUB.draft.glitter = g.checked ? 1 : 0;
    if (!S.owned.dC) { if (!pay(2500)) return; S.owned.dC = 1; seeLook('dC', 1); }
    S.custom = Object.assign({}, SUB.draft); wearItem('dC'); delete S.look.pad; checkBadges(); save(); SFX.win(); toast('Deine eigene Schabracke ist fertig!'); rerender();
  },
  train: v => { const hs = horseState(), l = hs.tr[v]; if (hs.foal || l >= trainTop()) return; if (!pay(trainPrice(hs, v))) return; hs.tr[v]++; addBond(hs, 2); track('train'); checkBadges(); save(); toast(`${hs.name}: ${STAT_N[v]} Stufe ${l + 1}!`); rerender(); },
  pup: v => { const l = S.pu[v]; if (l >= 5 || !pay(PUP_COST[l])) return; S.pu[v]++; checkBadges(); save(); toast('Power-Up verbessert!'); rerender(); },
  // Park
  psub: v => { SUB.park = v; rerender(); },
  build: v => { const b = BUILDING[v], l = S.park[v] || 0; if (!b || l >= b.max || !pay(buildCost(b, l))) return; S.park[v] = l + 1; SFX.win(); checkBadges(); save(); toast(`${b.n}: ${l ? 'Stufe ' + (l + 1) : 'gebaut'}!`); rerender(); },
  hbuy: v => {
    const H = HORSE[v]; if (!H || H.price < 0) return;
    if (ownedCount() >= capacity()) { toast('Alle Boxen sind belegt – baue zuerst den Stall aus.'); return; }
    if (!pay(H.price, H.gems)) return;
    const id = 'h' + (++S.hseq); S.horses[id] = newHorseState(id, defFromMarket(H)); chron(null, `${H.n} ist in den Stall eingezogen`, 'horseshoe'); checkBadges(); save();
    modal(`<div class="center"><canvas class="hc" width="300" height="200" style="width:240px;height:160px"></canvas><h2>${esc(H.n)} ist da!</h2><p>${esc(H.breed)} · ${esc(H.pd)}</p><p class="muted small">In der Pferdeschule lernt ${esc(H.n)} schnell das Wichtigste. Danach beginnt die eigene Reise um die Welt.</p></div><div class="acts two"><button class="btn ghost" data-m="ok">Super!</button><button class="btn" data-m="ride">Gleich reiten</button></div>`,
      { open: m => drawHorse(m.querySelector('.hc').getContext('2d'), { x: 150, y: 190, s: 1.4, mode: 'stand', h: S.horses[id].def, t: 1 }), on: k => { if (k === 'ride') { S.active = id; save(); setTab('stall'); } } });
    rerender();
  },
  hride: v => { const hs = S.horses[v]; if (!hs) return; S.active = v; ST.mode = null; save(); toast(hs.foal ? `${hs.name} wartet im Stall auf dich.` : `${hs.name} ist jetzt dein Rennpferd!`); setTab('stall'); $('main').scrollTop = 0; },
  hname: v => {
    const hs = S.horses[v]; if (!hs) return;
    modal(`<h2>Neuer Name</h2><input id="hn" class="field" maxlength="14" value="${esc(hs.name)}"><div class="acts two"><button class="btn ghost" data-m="x">Abbrechen</button><button class="btn" data-m="ok">Speichern</button></div>`,
      { on: (k, b, m) => { if (k !== 'ok') return; const n = m.querySelector('#hn').value.trim().slice(0, 14); if (n) { hs.name = n; save(); rerender(); } } });
  },
  bsel: (v, b) => { SUB[b.dataset.k] = v; SFX.pop(); rerender(); },
  breed: () => {
    const B = breedPartner(), A = SUB.ba; if (!A || !B || A === SUB.bb) return;
    if (foalsGrowing() >= (S.park.fohlen || 0)) return toast('Alle Plätze im Fohlenstall sind belegt.');
    if (ownedCount() >= capacity()) return toast('Alle Boxen sind voll – baue den Stall aus.');
    const name = ($('fname').value.trim() || pick(HORSE_NAMES)).slice(0, 14);
    if (!pay(breedCost(horseDef(A), B.def))) return;
    const id = breedFoal(A, B.id || null, B.gi != null ? B.gi : null, name); SUB.bb = null; save(); SFX.win();
    const f = S.horses[id];
    modal(`<div class="center"><canvas class="hc" width="300" height="200" style="width:240px;height:160px"></canvas><h2>Willkommen, ${esc(f.name)}!</h2><p>Ein ${esc(f.def.breed)}-Fohlen. In etwa ${Math.round(foalDuration() / 864e5 * 10) / 10} Tagen ist es groß – mit Pflege geht es schneller.</p>${f.def.glitter ? '<div class="warn ok">Ein Glitzerfohlen! Wie selten!</div>' : ''}</div><div class="acts"><button class="btn" data-m="ok">Hallo, Kleines!</button></div>`,
      { open: m => drawHorse(m.querySelector('.hc').getContext('2d'), { x: 150, y: 190, s: .9, mode: 'stand', h: f.def, t: 1 }) });
    rerender();
  },
  // Freundin
  flink: () => friendLink(),
  funlink: () => { const f = NET.friend; if (!f) return; modal(`<h2>Verbindung mit ${esc(f.name)} lösen?</h2><p class="center">Ihr könnt euch danach keine Post mehr schicken. Eure Freundschaftspunkte bleiben gespeichert, falls ihr euch wieder verbindet.</p><div class="acts two"><button class="btn ghost" data-m="x">Nein</button><button class="btn" data-m="ok">Ja, lösen</button></div>`,
    { on: k => { if (k === 'ok') api('POST', '/api/unlink', { f: f.id }).then(r => { takeFriends(r); refreshRaid(); pollInbox(); rerender(); }).catch(e => toast(e.message)); } }); },
  fgift: () => refreshLimits().then(giftDialog), fletter: () => letterDialog(), fsticker: () => stickerDialog(),
  fwish: () => refreshFriend().then(wishDialog), fvisit: () => refreshFriend().then(visitDialog), fcare: () => refreshFriend().then(careHelpDialog),
  fteam: () => claimTeam(),
  ftrade: () => refreshFriend().then(tradeDialog),
  fraid: () => { SUB.adv = 'raid'; raidT = 0; setTab('adv'); $('main').scrollTop = 0; },
  // Ziele
  gsub: v => { SUB.goals = v; rerender(); },
  asub: v => { SUB.album = v; rerender(); },
  mclaim: v => { const txt = claimMission(+v); if (txt) { SFX.win(); toast(txt); checkBadges(); save(); rerender(); } },
  wclaim: () => { const wm = weeklyMission(); if (S.wk.claimed || (S.wk.prog[wm.k] || 0) < wm.n) return; S.wk.claimed = true; S.gems += 2; S.coins += 300; addSeasonXp(200); addHuf(HUF_SRC.weekly); const fx3 = coinFox('weekly'); SFX.win(); toast(`Wochenmission geschafft: +2 Edelsteine, +300 Münzen, +${HUF_SRC.weekly} Hufeisen${fx3 ? `, +${fx3} Fuchsmünzen` : ''}!`); checkBadges(); save(); rerender(); },
  advent: v => openAdvent(+v),
  sview: v => {
    const s = STICKER[v]; if (!s) return; const n = S.album[v] || 0, canGive = n > 1 && NET.friend;
    modal(`<div class="center"><img alt="" src="${stickerImg(v)}" style="width:180px;border-radius:16px"><h2>${esc(s.n)}</h2><p class="muted">${n > 1 ? `Du hast ihn ${n}-mal.` : 'Einmal in deinem Album.'}</p></div><div class="acts">${canGive ? `<button class="btn" data-m="give">${NET.friends.length > 1 ? 'Verschenken' : esc(NET.friend.name) + ' schenken'}</button>` : ''}<button class="btn ghost" data-m="ok">Schließen</button></div>`,
      { on: k => { if (k === 'give') chooseFriend(`Wem schenkst du „${s.n}“?`, f => doSend('sticker', { id: v }, 0, `Sticker „${s.n}“ für ${f.name} ist unterwegs!`, f.id).then(ok => { if (ok) { S.album[v]--; save(); rerender(); } })); } });
  }
};
Object.assign(ACT, ACT_EXTRA);
document.addEventListener('click', e => {
  if (e.target.closest('.modal')) return;
  const tb = e.target.closest('[data-tab]');
  if (tb) { audio(); SFX.pop(); setTab(tb.dataset.tab); $('main').scrollTop = 0; return; }
  const b = e.target.closest('[data-a]:not([data-ico])'); if (!b || b.disabled) return;
  const fn = ACT[b.dataset.a]; if (!fn) return;
  audio(); try { fn(b.dataset.v, b); } catch (err) { console.error(err); toast('Hoppla, da ist etwas schiefgegangen.'); }
});

// ---------- Hintergrund & Zeit ----------
function checkSleep() {
  const el = document.querySelector('.sleep');
  if (CFG.sleeping && S && G.mode !== 'title') { if (!el) { if (G.mode === 'race' && !R.done) { R.done = true; goHub(); } sleepScreen(); } }
  else if (el) el.remove();
}
async function refreshConfig() { try { const r = await api('GET', '/api/config'), o = (CFG.off || []).join(); Object.assign(CFG, r); checkSleep(); if ((CFG.off || []).join() !== o) quietly(); } catch (e) { } }
let lastDay = dayKey();
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (G.mode === 'race' && !R.paused && !R.done) togglePause(); if (S) { save(); syncNow(); } return; }
  if (!S || G.mode === 'title' || G.mode === 'onboard') return;
  refreshConfig(); decayAll();
  if (NET.token) { pollInbox(); refreshFriend(); }
  if (dayKey() !== lastDay) { lastDay = dayKey(); ensureDaily(); welcomeBack(); }
  if (G.mode === 'hub' && !ST.mode && !document.querySelector('.modal')) rerender();
});
setInterval(() => {
  if (!S || G.mode === 'title' || G.mode === 'onboard') return;
  decayAll(); save();
  if (G.mode === 'hub' && TAB === 'stall' && !ST.mode) updCareBars();
  if (NET.token) pollInbox();
  if (dayKey() !== lastDay) { lastDay = dayKey(); ensureDaily(); if (G.mode === 'hub') { welcomeBack(); if (!ST.mode) rerender(); } }
  checkReminder();
}, 60000);
setInterval(() => { if (S && NET.token && G.mode !== 'title') { refreshConfig(); if (NET.friends.length) refreshFriend(); } }, 5 * 60000);

// ---------- Start ----------
async function boot() {
  fillIcons(document); onResize();
  $('ver').textContent = 'Version ' + APP_VERSION;
  const local = lsGet('gf-save', null);
  if (local && local.player && local.horses) { try { S = normalizeSave(local); } catch (e) { console.error(e); S = null; } }
  $('title').querySelector('[data-a=play]').textContent = S ? 'Spielen' : "Los geht's";
  G.mode = 'title'; showScreen('title');
  requestAnimationFrame(frame);
  if (NET.token) {
    try {
      const r = await api('GET', '/api/me');
      NET.code = r.me.code; lsSet('gf-code', r.me.code); takeFriends(r); NET.inboxN = r.inbox; Object.assign(CFG, r.config);
      if (r.save && (!S || (r.save.updated || 0) > (S.updated || 0))) { S = normalizeSave(r.save); lsSet('gf-save', S); }
      NET.rev = r.rev; lsSet('gf-rev', r.rev);
      if (S && (!r.save || (S.updated || 0) > (r.save.updated || 0))) queueSync(800);
      $('title').querySelector('[data-a=play]').textContent = S ? 'Spielen' : "Los geht's";
      if (NET.friend) refreshFriend();
    } catch (e) { if (e.status === 401) onLoggedOut(); }
  }
}
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  window.addEventListener('load', () => {
    const hadCtl = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadCtl && !window.__reloaded && G.mode !== 'race') { window.__reloaded = true; location.reload(); } });
    navigator.serviceWorker.register('/sw.js').then(reg => {
      reg.addEventListener('updatefound', () => { const w = reg.installing; if (w) w.addEventListener('statechange', () => { if (w.state === 'installed' && navigator.serviceWorker.controller) toast('Eine neue Version ist da – beim nächsten Öffnen ist sie aktiv.'); }); });
    }).catch(() => { });
  });
}
boot();
