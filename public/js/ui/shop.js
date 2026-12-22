'use strict';
// ===================== Shop =====================
const SUB = { shop: 'k', slot: { k: 'helm', p: 'sattel' }, sel: null, park: 'build', goals: 'mis', friend: 'home', album: 'rassen' };
function setOf(id) { return SETS.find(s => s.items.includes(id)); }
VIEWS.shop = () => {
  const sub = SUB.shop, ev = eventNow();
  let h = `<h2 class="sec">Reitershop</h2>${sub === 'dream' ? '' : dreamBar()}<div class="chips">${[['dream', 'Traumstück'], ['k', 'Kleidung'], ['p', 'Pferdezubehör'], ['e', ev.n], ['sets', 'Sets'], ['design', 'Schabracke gestalten'], ['t', 'Training'], ['u', 'Power-Ups']].map(([k, n]) => `<button class="chip ${sub === k ? 'on' : ''}" data-a="sub" data-v="${k}">${esc(n)}</button>`).join('')}</div>`;
  if (sub === 'dream') h += viewDream();
  if (sub === 'k' || sub === 'p' || sub === 'e') {
    let list, slot;
    if (sub === 'e') list = ITEM_LIST.filter(i => i.ev === ev.id);
    else { slot = SUB.slot[sub]; list = ITEM_LIST.filter(i => i.slot === slot && (i.price >= 0 || S.owned[i.id]) && (!i.ev || S.owned[i.id] || i.ev === ev.id) && (i.id !== 'dC' || S.custom)); }
    const selId = SUB.sel && ITEMS[SUB.sel] && (sub === 'e' ? ITEMS[SUB.sel].ev === ev.id : ITEMS[SUB.sel].slot === slot) ? SUB.sel : (sub === 'e' ? list[0].id : S.eq[slot]);
    const sel = itemFor(selId);
    h += `<canvas class="prev" id="cv-prev"></canvas>`;
    const set = setOf(sel.id);
    const sr = rarOf(sel.id);
    h += `<div class="abar"><span class="ii ${sr >= 3 ? 'r' + sr : ''}">${itemIco(sel)}</span><div class="grow"><b class="f" style="font-size:18px">${esc(sel.n)}${S.up[sel.id] ? ` <span class="upn2" style="font-size:14px">+${S.up[sel.id]}</span>` : ''}</b>${sr ? ' ' + rarTag(sr) : ''}<div class="stc" style="justify-content:flex-start;margin-top:3px">${chips(sr ? itemStats(sel.id) : sel.st) || '<span class="muted small">ohne Bonus</span>'}</div>${sr && sel.id !== 'dC' ? `<button class="btn ghost sm" style="margin-top:6px" data-a="itemview" data-v="${sel.id}">${ico('anvil')} Schmiede</button>` : ''}${sel.fx === 'pegasus' ? '<div class="muted small">Extra: Doppelsprung in der Luft!</div>' : ''}${set ? `<div class="muted small">Teil vom ${esc(set.n)}</div>` : ''}</div>${shopBtn(sel)}</div>`;
    if (sub === 'e') h += `<p class="muted small" style="margin:0 2px 10px">Diese Sachen gibt es nur im ${new Date().toLocaleDateString('de-DE', { month: 'long' })} – nächstes Jahr kommen sie wieder.</p>`;
    else h += `<div class="chips">${Object.keys(SLOTS).filter(k => SLOTS[k].g === sub).map(k => `<button class="chip ${slot === k ? 'on' : ''}" data-a="slot" data-v="${k}">${SLOTS[k].n}</button>`).join('')}</div>`;
    h += `<div class="items">${list.map(it0 => {
      const it = itemFor(it0.id), own = S.owned[it.id], eq = S.eq[it.slot] === it.id, wished = S.fr.wishes.includes(it.id), st2 = setOf(it.id), rr = rarOf(it.id);
      return `<button class="item ${rr > 1 ? 'r' + rr : ''} ${eq ? 'eq' : ''} ${sel.id === it.id ? 'sel' : ''}" data-a="item" data-v="${it.id}">${S.up[it.id] ? `<span class="upn">+${S.up[it.id]}</span>` : ''}${wished ? `<span class="wishm">${ico('wish')}</span>` : ''}${st2 && !st2.ev ? `<span class="setm">Set</span>` : ''}<span class="ii">${itemIco(it)}</span><b>${esc(it.n)}</b><span class="stc">${chips(rr ? itemStats(it.id) : it.st)}</span>${rr > 1 ? rarTag(rr) : ''}<span class="pr">${eq ? 'Angezogen' : own ? 'Im Schrank' : it.price === -3 ? 'Beute' : it.src === 'bond' ? 'Nur geschenkt' : it.price < 0 ? 'Geschenk' : coinTxt(it.price, it.gems)}</span></button>`;
    }).join('')}${sub !== 'e' ? ITEM_LIST.filter(i => i.slot === slot && i.price === -1 && !S.owned[i.id]).map(() => `<div class="item" style="opacity:.55"><span class="ii">${ico('gift')}</span><b>Freundschafts-Geschenk</b><span class="muted small">Kommt, wenn eure Freundschaft wächst.</span></div>`).join('') + ITEM_LIST.filter(i => i.slot === slot && i.src === 'bond' && bondNow().includes(i.id) && !S.owned[i.id]).map(i => `<button class="item r${i.r0}" style="opacity:.75" data-a="itemview" data-v="${i.id}"><span class="ii">${itemIco(i)}</span><b>${esc(i.n)}</b><span class="muted small">Freundschaftsstück: gibt es nur geschenkt</span></button>`).join('') : ''}</div>`;
  }
  if (sub === 'sets') {
    h += `<p class="muted" style="margin:0 2px 10px">Trägst du 3 Teile eines Sets, gibt es einen Bonus. Mit dem ganzen Set gibt es einen großen Bonus und mehr Münzen.</p>`;
    h += SETS.map(s => {
      const own = s.items.filter(i => S.owned[i]).length, worn = s.items.filter(i => Object.values(S.eq).includes(i)).length;
      return `<div class="rc" style="align-items:flex-start"><div class="grow"><b>${esc(s.n)}</b><p>ab 3 Teilen: ${chips(st(s.b3))}<br>komplett: ${chips(st(s.bf))} · +${Math.round(s.coin * 100)} % Münzen<br>Effekt: ${SETFX_N[s.fx] || 'Funkeln'}</p><div class="setrow">${s.items.map(i => `<span class="${S.owned[i] ? 'on' : ''}" title="${esc(ITEMS[i].n)}">${S.owned[i] ? itemIco(ITEMS[i]) : ico('lock')}</span>`).join('')}</div></div><span class="muted small">${own}/${s.items.length}<br>${worn ? `${worn} an` : ''}</span></div>`;
    }).join('');
  }
  if (sub === 'design') {
    const p = S.custom || { c1: '#ff6fa8', c2: '#ffffff', pat: 'dots', letter: (S.player.name[0] || 'L').toUpperCase(), glitter: 0 };
    SUB.draft = SUB.draft || Object.assign({}, p);
    const d = SUB.draft, cols = ['#ff6fa8', '#e8457a', '#c58cff', '#7b61ff', '#3d8bd9', '#7fdcc4', '#22a596', '#ffd23f', '#ff9f43', '#ffffff', '#2b2b35', '#8a5530'];
    h += `<canvas class="prev" id="cv-prev"></canvas>
      <div class="card" style="margin-top:10px"><b>Grundfarbe</b><div class="swatches">${cols.map(c2 => `<button class="sw-c ${d.c1 === c2 ? 'on' : ''}" data-a="dset" data-k="c1" data-v="${c2}" style="background:${c2}" aria-label="Farbe"></button>`).join('')}</div>
      <b>Musterfarbe</b><div class="swatches">${cols.map(c2 => `<button class="sw-c ${d.c2 === c2 ? 'on' : ''}" data-a="dset" data-k="c2" data-v="${c2}" style="background:${c2}" aria-label="Farbe"></button>`).join('')}</div>
      <b>Muster</b><div class="chipset">${[['none', 'ohne'], ['dots', 'Punkte'], ['stripes', 'Streifen'], ['hearts', 'Herzen'], ['stars', 'Sterne'], ['checks', 'Karos']].map(([k, n]) => `<button class="chip ${d.pat === k ? 'on' : ''}" data-a="dset" data-k="pat" data-v="${k}">${n}</button>`).join('')}</div>
      <b>Buchstabe</b><div class="chipset">${['', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(L => `<button class="chip ${d.letter === L ? 'on' : ''}" data-a="dset" data-k="letter" data-v="${L}" style="min-width:40px">${L || '–'}</button>`).join('')}</div>
      <label class="row" style="margin-top:6px"><input type="checkbox" id="dglit" ${d.glitter ? 'checked' : ''} style="width:22px;height:22px"> Glitzer</label></div>
      <div class="acts" style="display:grid;gap:10px;margin-top:12px">${S.owned.dC ? `<button class="btn" data-a="dsave">Speichern & anlegen</button>` : `<button class="btn" data-a="dsave" ${canPay(2500) ? '' : 'disabled'}>Gestalten für ${coinTxt(2500)}</button><p class="muted small center" style="margin:0">Einmal bezahlen, danach jederzeit kostenlos umgestalten. Bonus: +3 Glück, +2 Ausdauer, +1 Sprungkraft.</p>`}</div>`;
  }
  if (sub === 't') {
    const hs = horseState();
    if (hs.foal) h += `<p class="muted">${esc(hs.name)} ist noch ein Fohlen. Training geht erst, wenn es erwachsen ist.</p>`;
    else {
      h += `<p class="muted" style="margin:0 2px 10px">Training für <b style="color:var(--plum)">${esc(hs.name)}</b> (${esc(hs.def.breed)}). Jede Stufe gibt +2. Das Pferd wechselst du im Stall.</p>`;
      h += ['tempo', 'ausdauer', 'sprung', 'glueck'].map(k => { const l = hs.tr[k], cost = trainCost(hs.def, l); return `<div class="rc"><span class="ic">${ico(k)}</span><div class="grow"><b>${STAT_N[k]}</b><p>Stufe ${l} von 10 · +${l * 2} ${STAT_N[k]}</p><div class="dots">${Array.from({ length: 10 }, (_, i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</div></div>${l >= 10 ? '<b class="muted">Meister</b>' : `<button class="btn sm" data-a="train" data-v="${k}" ${S.coins < cost ? 'disabled' : ''}>${coinTxt(cost)}</button>`}</div>`; }).join('');
    }
  }
  if (sub === 'u') {
    h += `<p class="muted" style="margin:0 2px 10px">Power-Ups findest du unterwegs in den Rennen. Hier machst du sie stärker.</p>`;
    h += PUPS.map(p => { const l = S.pu[p.id], cost = PUP_COST[l]; return `<div class="rc"><span class="ic">${ico(p.id)}</span><div class="grow"><b>${p.n}</b><p>Jetzt: ${p.d(l)}${l < 5 ? `<br>Nächste Stufe: ${p.d(l + 1)}` : ''}</p><div class="dots">${Array.from({ length: 5 }, (_, i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</div></div>${l >= 5 ? '<b class="muted">Max</b>' : `<button class="btn sm" data-a="pup" data-v="${p.id}" ${S.coins < cost ? 'disabled' : ''}>${coinTxt(cost)}</button>`}</div>`; }).join('');
  }
  return h;
};
function shopBtn(it) {
  const wish = it.price > 0 && !S.owned[it.id] ? `<button class="btn ghost sm" data-a="wish" data-v="${it.id}" aria-label="Auf den Wunschzettel">${ico('wish')}</button>` : '';
  if (S.eq[it.slot] === it.id) return `<span class="muted" style="font-weight:800">Angezogen</span>`;
  if (S.owned[it.id]) return `<button class="btn mint sm" data-a="equip" data-v="${it.id}">Anziehen</button>`;
  if (it.price < 0) return `<span class="muted">Geschenk</span>`;
  return `<span class="row" style="gap:6px">${wish}<button class="btn sm" data-a="buy" data-v="${it.id}" ${canPay(it.price, it.gems) ? '' : 'disabled'}>${coinTxt(it.price, it.gems)}</button></span>`;
}
DRAW.shop = () => {
  const cvs = $('cv-prev'); if (!cvs) return;
  const { c, w, h } = fitCanvas(cvs), t = G.t;
  c.clearRect(0, 0, w, h);
  if (SUB.shop === 'dream') { c.fillStyle = 'rgba(232,69,122,.08)'; ell(c, w / 2, h * .93, w * .36, 10); return drawDreamPrev(c, w, h); }
  const eq = Object.assign({}, S.eq); let custom = S.custom;
  if (SUB.shop === 'design') { eq.pad = 'dC'; custom = SUB.draft; }
  else if (SUB.sel && ITEMS[SUB.sel]) eq[ITEMS[SUB.sel].slot] = SUB.sel;
  const hs = horseState(), H = hs.foal ? HORSE.hafi : hs.def, clothes = SUB.shop === 'k' || (SUB.shop === 'e' && SUB.sel && SLOTS[ITEMS[SUB.sel].slot].g === 'k');
  c.fillStyle = 'rgba(232,69,122,.08)'; ell(c, w / 2, h * .93, w * .36, 10);
  if (clothes) { const s = Math.min(w / 120, h / 150) * 1.05; drawHorse(c, { x: w / 2 + 8 * s, y: h * 1.3, s: s * 1.35 / (H.size || 1), mode: 'stand', h: H, eq: gearFrom(eq, custom), saddled: true, rider: { girl: meLook(), eq: clothFrom(eq) }, t, noShadow: 1, aura: maxRarEq(eq) }); }
  else { const s = Math.min(w * .8 / 125, h * .8 / 135); drawHorse(c, { x: w / 2 - 6 * s, y: h * .94, s, mode: 'stand', h: H, eq: gearFrom(eq, custom), saddled: true, rider: SUB.shop === 'design' ? null : { girl: meLook(), eq: clothFrom(eq) }, t, aura: maxRarEq(eq), glow: H.glow }); }
};
