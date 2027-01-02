'use strict';
// ===================== Ideenwerkstatt und Helferaufgaben =====================
// Die Daten liegen auf dem Server (server/werk.js). Hier wird nur angezeigt und abgeschickt.
const WK = { d: null, t: 0, err: '' };
const HELP_BOX = 5; // alle fünf Helfersterne gibt es eine Kiste
const WCOL = [
  ['idee', 'Ideen', 'birne', 'Hier wird abgestimmt. Am Monatsende rückt die Idee mit den meisten Punkten weiter.'],
  ['auftrag', 'Vorbereiten', 'feder', 'Bringt eure Einfälle ein, schreibt den besten Auftrag und füllt den Topf.'],
  ['bau', 'In Arbeit', 'hammer', 'Hier wird gerade gebaut. Immer nur eine Sache, dann wird sie richtig gut.'],
  ['test', 'Testen', 'lupe', 'Die Testerinnen und Tester probieren alles aus und sagen, was noch fehlt.'],
  ['fertig', 'Fertig', 'trophy', 'Geschafft! Das ist schon im Spiel.']
];
const WKIND = { strecke: ['Strecken', 'flag'], pferd: ['Pferde', 'horseshoe'], mode: ['Mode und Ausrüstung', 'bag'], freunde: ['Freunde', 'heart'], spiel: ['Spielideen', 'sparkle'], fehler: ['Etwas klappt nicht', 'hammer'] };
const wIdea = id => WK.d && WK.d.ideas ? WK.d.ideas.find(i => i.id === +id) : null, wPts = i => i.effort ? i.votes / i.effort : 0;
const huf3 = n => `<span class="hufn" aria-label="Aufwand ${n} von 3">${[1, 2, 3].map(k => `<span class="${k <= n ? '' : 'off'}">${ico('horseshoe', '#c98500')}</span>`).join('')}</span>`;
const deNum = v => v.toLocaleString('de-DE', { maximumFractionDigits: 1 });

function takeWerk(d) {
  WK.d = d; WK.t = now(); WK.err = ''; if (d.off || !d.help) return; const h = S.help, was = JSON.stringify([h.stars, h.rooms]), N0 = hausSt(), neu = []; h.stars = Math.max(h.stars, d.help.stars);
  for (const r in d.help.rooms || {}) if (RAUM_WI[r]) h.rooms[r] = Math.max(h.rooms[r] || 0, d.help.rooms[r]); // hier wird nie etwas weniger
  HAUS.forEach((w, k) => { for (let i = N0[k]; i < hausN(HAUS0 + k); i++) neu.push(HL0 + k * LPW + i); }); if (neu.length) doorModal(neu, HAUS.map((w, k) => HAUS0 + k).filter((wi, k) => !N0[k]));
  if (JSON.stringify([h.stars, h.rooms]) !== was) { checkBadges(); save(); }
}
async function refreshWerk(force) { if (!NET.token || (!force && now() - WK.t < 12000)) return; WK.t = now(); try { takeWerk(await api('GET', '/api/werk')); } catch (e) { WK.err = e.message; } }
const werkShow = () => { if (G.mode === 'hub') { if (TAB === 'goals' || (TAB === 'race' && mapTrk() === 'h')) rerender(); else updTop(); } };
// Abschicken und danach frisch anzeigen
async function wDo(path, body, msg) { try { const d = await api('POST', '/api/' + path, body || {}); takeWerk(d); if (msg) toast(msg); werkShow(); return d; } catch (e) { SFX.nope && SFX.nope(); toast(e.message); refreshWerk(true).then(werkShow); return null; } }
const wAdults = () => { const a = WK.d && WK.d.help ? WK.d.help.adults : []; return a.length < 2 ? a[0] || '' : a.slice(0, -1).join(', ') + ' oder ' + a[a.length - 1]; };

// Formular abschicken: Es schließt sich erst, wenn alles angekommen ist. So geht kein Text verloren.
function wSend(m, b, path, body, msg, then) { b.disabled = true; wDo(path, body, msg).then(r => { b.disabled = false; if (!r) return; m.close(); if (then) then(r); }); return false; }
// ---------- Hinweis auf der Karte ----------
// In der Beta steht der Testkoffer immer da, die Hinweise aus der Werkstatt kommen darunter
function werkTick() {
  return (CFG.beta ? `<button class="tick rtick" style="--ec:#3a6ad0" data-a="koffer"><span class="ic">${ico('lupe', '#ffd23f')}</span><span class="grow"><b>Beta: Testkoffer</b><small>Spielstände laden, alles öffnen, Fehler finden</small></span></button>` : '') + werkHint();
}
function werkHint() {
  const d = WK.d; if (!d || !d.ideas || !feat('werkstatt')) return ''; const r = d.round, vote = r && r.soon && d.left > 0 && d.ideas.some(i => i.status === 'idee');
  if (vote && !d.ideas.some(i => i.status === 'test' && d.tester === 'ja' && !i.tested)) return `<button class="tick rtick" style="--ec:#3a6ad0" data-a="gowerk"><span class="ic">${ico('heart', '#ff5fa2')}</span><span class="grow"><b>${r.left === 1 ? 'Heute ist der letzte Abstimmtag!' : `Noch ${r.left} Tage abstimmen!`}</b><small>Du hast noch ${d.left} ${d.left === 1 ? 'Stimme' : 'Stimmen'} frei.</small></span></button>`;
  if (!d.todo) return ''; const t = d.ideas.find(i => i.status === 'test' && d.tester === 'ja' && !i.tested), n = d.ideas.filter(i => i.status === 'auftrag' && i.others.some(o => !o.my)).length;
  return `<button class="tick rtick" style="--ec:#3a6ad0" data-a="gowerk"><span class="ic">${ico(t ? 'lupe' : 'feder', '#ffd23f')}</span><span class="grow"><b>${t ? 'Testauftrag für dich!' : 'Deine Meinung zählt!'}</b><small>${t ? esc(t.title) : n === 1 ? 'Ein neuer Auftrag wartet auf deine Sterne.' : 'Neue Aufträge warten auf deine Sterne.'}</small></span></button>`;
}
// ---------- Werkstatt ----------
function wCard(i, rank) {
  const c = `<button class="wk k-${i.status}" data-a="widea" data-v="${i.id}"><b>${esc(i.title)}</b><small>Nr. ${i.id} · von ${esc(i.mine ? 'dir' : i.by)}</small>`, u = dueTag(i);
  if (i.status === 'neu') return c + `<span class="wtag">wartet auf die Spielleitung</span>${u}</button>`;
  if (i.status === 'idee') return c + `<span class="wsum"><span>${ico('heart', '#ff5fa2')}<b>${i.votes}</b></span><i>:</i>${huf3(i.effort)}<i>=</i><b class="wp">${deNum(wPts(i))}</b></span>${rank === 1 && i.votes ? '<span class="wtag top">ganz vorne</span>' : ''}${i.my ? `<span class="wtag my">${i.my} ${i.my === 1 ? 'Stimme' : 'Stimmen'} von dir</span>` : ''}</button>`;
  if (i.status === 'auftrag') { const o = i.others.filter(x => !x.my).length; const k = (i.notes || []).filter(n => n.status === 'ja').length; return c + potBar(i) + `${k ? `<span class="wtag ok">${k} ${k === 1 ? 'Einfall' : 'Einfälle'} im Ticket</span>` : ''}${myNotes(i).length ? '' : '<span class="wtag my">Deine Einfälle zählen!</span>'}${i.myPrompt ? '' : '<span class="wtag my">Schreib einen Auftrag!</span>'}${o ? `<span class="wtag top">${o} zu bewerten</span>` : ''}${u}</button>`; }
  if (i.status === 'bau') return c + `${i.round > 1 ? `<span class="wtag">Runde ${i.round}</span>` : ''}${u}</button>`;
  if (i.status === 'test') return c + testLamp(i) + `${WK.d.tester === 'ja' && !i.tested ? '<span class="wtag top">Du bist dran!</span>' : ''}${u}</button>`;
  return c + `${i.version ? `<span class="wtag ok">Version ${esc(i.version)}</span>` : ''}</button>`;
}
const tage = n => n === 1 ? 'nur noch heute' : `noch ${n} Tage`;
const myNotes = i => (i.notes || []).filter(n => n.mine);
// Fortschrittsbalken der laufenden Monatsrunde
function roundBar() {
  const d = WK.d, r = d.round; if (!r) return ''; const p = Math.round((r.days - r.left + 1) / r.days * 100);
  return `<div class="card wround ${r.soon ? 'soon' : ''}"><div class="row"><b class="grow">Abstimmung im ${r.name}</b><b>${tage(r.left)}</b></div><span class="bar" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100" aria-label="Zeit dieser Runde"><i style="width:${p}%"></i></span><small>Am ${r.end} um Mitternacht ist Schluss. Dann rückt die Idee mit den meisten Punkten weiter, und alle Stimmen sind wieder frei.</small>${r.won ? `<small class="won">${ico('trophy')}Im ${r.won.month} hat „${esc(r.won.title)}“ gewonnen.</small>` : ''}</div>`;
}
function bonusLine() {
  const d = WK.d, e = d.earned, n = d.nextVotes, plan = [`${d.base} hat jedes Kind`, e.ideas ? `${e.ideas} für ${e.ideas === 1 ? 'deine angenommene Idee' : 'deine angenommenen Ideen'}` : '', e.work ? '1 fürs Mitarbeiten' : ''].filter(Boolean).join(' + ');
  return `<p class="muted small" style="margin:-4px 2px 10px">${n > d.base ? `Im ${d.round.next} hast du <b>${n} Stimmen</b>: ${plan}.` : 'Mehr Stimmen für den nächsten Monat: eine für jede angenommene neue Idee und eine fürs Mitarbeiten, mit einem Einfall in „Vorbereiten“ oder einem bestätigten Fehler.'}</p>`;
}
// Die User Story: Als … möchte ich …, wenn ich …, damit …
const storyHtml = i => !i.story ? `<div class="bubble">${esc(i.why)}</div>` : `<div class="bubble wstory"><b>Als</b> ${esc(i.story.who)} <b>möchte ich</b> ${esc(i.story.want)}, <b>wenn ich</b> ${esc(i.story.wenn)}, <b>damit</b> ${esc(i.why)}</div>`;
const dueText = i => { const u = i.due; if (!u) return ''; if (u.late) return 'dauert etwas länger als geplant'; return i.status === 'neu' ? `Antwort bis ${u.date}` : i.status === 'idee' ? `Abstimmung bis ${u.date}` : `bis ${u.date}`; };
const dueTag = i => i.due && i.status !== 'idee' ? `<span class="wtag due ${i.due.late ? 'late' : ''}">${dueText(i)}</span>` : '';
// Der Fahrplan eines Tickets mit den festen Fristen
function planHtml(at) {
  const R = WK.d.rules, P = [['neu', 'Neu', `Die Spielleitung antwortet innerhalb von ${R.answer} Tagen.`], ['idee', 'Ideen', 'Abstimmen bis zum Monatsende. Die Idee bleibt hier, bis sie gewinnt.'], ['auftrag', 'Vorbereiten', `Vom 1. bis ${R.prep}. des Monats: Einfälle, Aufträge, Topf.`], ['bau', 'In Arbeit', `Bis zum ${R.build}. wird gebaut.`], ['test', 'Testen', 'Bis zum Monatsende wird geprüft.'], ['fertig', 'Fertig', 'Am 1. des nächsten Monats kommt das Update.']];
  return `<ol class="wplan">${P.map(([s, n, t]) => `<li class="${s === at ? 'on' : ''}"><b>${n}</b><small>${t}</small></li>`).join('')}</ol>`;
}
// Die Einfälle stehen im Ticket, angenommene mit Namen für alle
function notesHtml(i) {
  const l = i.notes || [], ok = l.filter(n => n.status === 'ja'), mine = l.filter(n => n.mine && n.status !== 'ja');
  if (i.status !== 'auftrag' && !ok.length && !mine.length) return '';
  return `<h3 class="sub">Einfälle im Ticket</h3>${ok.length ? `<ul class="wnotes">${ok.map(n => `<li>${esc(n.text)}<small>von ${esc(n.mine ? 'dir' : n.by)}</small></li>`).join('')}</ul>` : '<p class="muted small center">Noch steht hier nichts. Wer hat den ersten guten Einfall?</p>'}${mine.map(n => `<div class="wnote ${n.status}">${esc(n.text)}<small>${n.status === 'offen' ? 'wartet auf die Spielleitung' : `passt noch nicht: ${esc(n.reply)}`}</small></div>`).join('')}${i.status === 'auftrag' ? '<div class="acts"><button class="btn mint" data-m="einfall">Einfall ins Ticket schreiben</button></div>' : ''}`;
}
function wEinfall(id) {
  const i = wIdea(id), d = WK.d;
  modal(`<h2>Dein Einfall</h2><p class="center muted" style="margin:0 0 6px">${esc(i.title)}</p><label class="fl">Was darf auf keinen Fall fehlen?<small>Ein Einfall pro Mal: eine Figur, eine Farbe, ein Geräusch, eine Regel …</small><textarea class="field" id="we-t" rows="4" maxlength="300" placeholder="Es wäre toll, wenn …"></textarea></label><p class="muted small" style="margin:8px 0 0">Die Spielleitung liest ihn zuerst. Wird er angenommen, steht er mit deinem Namen im Ticket, und du hast im nächsten Monat eine Stimme mehr. Die gibt es einmal pro Monat, auch wenn du viele Einfälle hast.</p>
    <div class="acts"><button class="btn sun" data-m="go">Abschicken</button><button class="btn ghost sm" data-m="x">Zurück</button></div>`, { cls: 'wide', dismiss: false, on: (k, b, m) => {
    if (k !== 'go') { setTimeout(() => wIdeaModal(id), 0); return; } const t = m.querySelector('#we-t').value.trim(); if (!t) { toast('Schreib erst deinen Einfall auf.'); return false; }
    return wSend(m, b, 'werk/einfall', { id, text: t }, 'Dein Einfall ist bei der Spielleitung.', () => wIdeaModal(id));
  } });
}
const potBar = i => !i.pot ? '' : `<span class="wpot"><span class="bar"><i style="width:${Math.min(100, i.pot.n / i.pot.goal * 100)}%;background:#c98a4a"></i></span><small>${i.pot.n >= i.pot.goal ? 'Topf ist voll!' : `${i.pot.n} von ${i.pot.goal} Bausteinen`}</small></span>`;
const testLamp = i => { const t = i.tests || { ok: 0, neu: 0 }; return `<span class="wlamp">${'<i class="ok"></i>'.repeat(t.ok)}${'<i class="neu"></i>'.repeat(t.neu)}${t.ok + t.neu ? '' : '<i></i>'}<small>${t.ok + t.neu ? `${t.ok} × fertig, ${t.neu} × noch nicht` : 'noch keine Rückmeldung'}</small></span>`; };
function viewWerk() {
  const d = WK.d; if (!NET.token) return '<div class="card"><p style="margin:0">Die Ideenwerkstatt braucht eine Verbindung zum Server.</p></div>';
  if (!d) return `<div class="card center"><p style="margin:0">${WK.err ? esc(WK.err) : 'Die Ideenwerkstatt wird aufgeschlossen …'}</p></div>`;
  const by = s => d.ideas.filter(i => i.status === s), rank = by('idee').slice().sort((a, b) => wPts(b) - wPts(a) || b.votes - a.votes || a.id - b.id), no = by('spaeter');
  const list = s => s === 'idee' ? [...rank.map((i, k) => wCard(i, k + 1)), ...by('neu').map(i => wCard(i))] : (s === 'fertig' ? by(s).sort((a, b) => b.updated - a.updated) : by(s)).map(i => wCard(i));
  const beta = CFG.beta ? `<div class="card center"><h3>Das hier ist die Beta</h3><p>Auch die Werkstatt hier ist zum Ausprobieren: Nichts davon kommt ins echte Spiel. Darunter kannst du bewerten, was neu ist. Findest du etwas, das nicht klappt, tippe unten auf „Neues Ticket“ und dann auf „Fehler“.</p><button class="btn wide" data-a="koffer">Testkoffer öffnen</button></div>` : '';
  return `${beta}${testenHtml(d)}<div class="whead"><span class="ic">${ico('birne', '#ffd23f')}</span><div class="grow"><b>Ihr entscheidet mit!</b><small>Was als Nächstes ins Spiel kommt, plant ihr hier zusammen, wie ein echtes Entwicklungsteam.</small></div></div>
    <div class="acts two"><button class="btn sun" data-a="wticket">Neues Ticket</button><button class="btn ghost" data-a="whow">So geht das: Regeln</button></div>
    ${roundBar()}<div class="wvotes"><span>Deine Stimmen</span>${Array.from({ length: d.votes }, (_, k) => `<i class="${k < d.left ? 'on' : ''}">${ico('heart', '#ff5fa2')}</i>`).join('')}<small>${d.left ? `${d.left} frei` : 'alle vergeben'}</small></div>${d.round ? bonusLine() : ''}
    <div class="wboard" id="wboard" tabindex="0" aria-label="Board, seitlich wischen">${WCOL.map(([s, n, ic, tx]) => { const l = list(s); return `<section class="wcol c-${s}"><h3>${ico(ic, '#fff')}${n}<em>${l.length}</em></h3><p>${tx}</p>${l.join('') || '<div class="wempty">Noch leer</div>'}</section>`; }).join('')}</div>
    ${CFG.beta ? '' : d.tester === 'ja' ? `<div class="card row wtest"><span class="ic">${ico('lupe', '#ffd23f')}</span><div class="grow"><b>Du hast einen Testausweis</b><br><small>Neue Sachen probierst du in der Beta aus. Dort kann nichts kaputtgehen, und dein echter Spielstand bleibt hier.</small></div>${d.betaUrl ? `<a class="btn sm" href="${esc(d.betaUrl)}" target="_blank" rel="noopener">Zur Beta</a>` : ''}</div>`
      : `<div class="card row wtest"><span class="ic">${ico('lupe', '#ffd23f')}</span><div class="grow"><b>Neues zuerst ausprobieren?</b><br><small>${d.tester === 'frage' ? 'Deine Bewerbung ist angekommen. Die Spielleitung meldet sich per Post.' : 'Testerinnen und Tester spielen Neues zuerst und sagen ehrlich, was noch fehlt.'}</small></div>${d.tester ? '' : '<button class="btn sm" data-a="wtester">Bewerben</button>'}</div>`}
    ${reportsHtml(d)}
    ${no.length ? `<h3 class="sub">Gerade nicht</h3>${no.map(i => `<div class="mis wno"><span class="ic">${ico('moon')}</span><div class="grow"><b>${esc(i.title)}</b><br><span class="muted small">Grund: ${esc(i.note)}</span></div></div>`).join('')}<p class="muted small" style="margin:0 2px">Ein Nein heißt nicht, dass die Idee schlecht ist. Manchmal passt sie nur gerade nicht.</p>` : ''}`;
}
function wHow() {
  const d = WK.d, B = (t, x) => `<div class="card wrule"><b class="f">${t}</b><p>${x}</p></div>`;
  modal(`<h2>Unsere Regeln</h2><p class="center muted" style="margin:0 0 8px">So arbeitet ein Entwicklungsteam. Die Regeln gelten für alle, auch für die Spielleitung.</p>
    <h3 class="sub">Jeden Monat am 1.</h3>${B('Update und neue Runde', 'Das fertige Ticket kommt ins Spiel. Die Idee mit den meisten Punkten rückt nach „Vorbereiten“. Alle Stimmen sind wieder frei. Dauert etwas länger, steht es am Ticket.')}
    <h3 class="sub">Der Fahrplan</h3>${planHtml('')}
    <h3 class="sub">Deine Stimmen</h3>${B(`${d.base} Stimmen hat jedes Kind`, 'Jede neue Idee von dir, die angenommen wird, bringt im nächsten Monat eine Stimme mehr. Wird ein Einfall von dir in „Vorbereiten“ angenommen oder ein Fehler von dir bestätigt, kommt noch eine dazu (eine pro Monat).')}
    ${B('Punkte', 'Die Spielleitung schätzt den Aufwand in Hufeisen. Punkte sind Stimmen geteilt durch Aufwand.')}
    <h3 class="sub">Welches Ticket wofür?</h3>${Object.values(MTYPE).map(t => B(t.n, t.d)).join('')}${B('Antwort', `Auf jedes Ticket antwortet die Spielleitung innerhalb von ${d.rules.answer} Tagen.`)}
    <h3 class="sub">Eine Idee schreiben</h3>${B('User Story', '<b>Als</b> … <b>möchte ich</b> …, <b>wenn ich</b> …, <b>damit</b> … So weiß jeder, für wen etwas ist, was es tun soll, wann man es braucht und warum.')}
    <div class="acts"><button class="btn" data-m="ok">Verstanden!</button></div>`, { cls: 'wide' });
}
function wNew() {
  const F = (k, t, mx, ph, rows) => `<label class="fl">${t}<${rows ? `textarea rows="${rows}"` : 'input autocomplete="off"'} class="field" id="wi-${k}" maxlength="${mx}" placeholder="${ph}">${rows ? '</textarea>' : ''}</label>`;
  modal(`<h2>Deine Idee</h2>${F('t', 'Wie heißt deine Idee?', 60, 'zum Beispiel: Rennen unter Wasser')}
    <p class="muted small" style="margin:10px 0 0">Schreib sie als <b>User Story</b>, so wie echte Entwicklungsteams:</p>
    ${F('who', 'Als …', 40, 'Reiterin')}${F('want', 'möchte ich …', 160, 'unter Wasser reiten', 2)}${F('wenn', 'wenn ich …', 160, 'im Sommer ein Rennen starte', 2)}${F('w', 'damit …', 300, 'ich Fische und Muscheln sehen kann', 2)}
    <div class="fl">Worum geht es?</div><div class="wkinds">${Object.entries(WKIND).filter(([k]) => k !== 'fehler').map(([k, [n, i]], x) => `<button class="chip ${x === 0 ? 'on' : ''}" data-m="k" data-v="${k}">${ico(i)}${n}</button>`).join('')}</div>
    <p class="muted small" style="margin:8px 0 0">Die Spielleitung antwortet innerhalb von ${WK.d.rules.answer} Tagen. Wird deine Idee angenommen, hast du im nächsten Monat eine Stimme mehr.</p>
    <div class="acts"><button class="btn sun" data-m="go">Einreichen</button><button class="btn ghost sm" data-m="x">Abbrechen</button></div>`, { dismiss: false, on: (k, b, m) => {
    if (k === 'k') { m.querySelectorAll('.wkinds .chip').forEach(e => e.classList.toggle('on', e === b)); return false; } if (k !== 'go') return;
    const v = n => m.querySelector('#wi-' + n).value.trim(), miss = [['t', 'Gib deiner Idee noch einen Namen.'], ['who', 'Schreib dazu, wer du bist: Als …'], ['want', 'Was möchtest du?'], ['wenn', 'Wann möchtest du das? Wenn ich …'], ['w', 'Wozu ist das gut? Damit …']].find(x => !v(x[0]));
    if (miss) { toast(miss[1]); return false; }
    return wSend(m, b, 'werk/idee', { title: v('t'), who: v('who'), want: v('want'), wenn: v('wenn'), why: v('w'), kind: m.querySelector('.wkinds .on').dataset.v }, 'Danke! Deine Idee ist bei der Spielleitung.');
  } });
}
const promptHtml = (p, by) => `<div class="wprompt">${[['Was wird gebaut?', p.was], ['Wie sieht es aus?', p.wie], ['Fertig ist es, wenn …', p.fertig]].filter(x => x[1]).map(([t, x]) => `<b>${t}</b><p>${esc(x)}</p>`).join('')}${by ? `<small>Auftrag von ${esc(by)}</small>` : ''}</div>`;
function wIdeaModal(id) {
  const i = wIdea(id), d = WK.d; if (!i) return; const s = i.status, K = WKIND[i.kind] || WKIND.spiel;
  let h = `<div class="center"><span class="wkind">${ico(K[1])}${K[0]}</span><h2>${esc(i.title)}</h2><p class="muted small" style="margin:0">Idee Nr. ${i.id} von ${esc(i.mine ? 'dir' : i.by)}</p></div>${storyHtml(i)}${i.due ? `<p class="center small wdue ${i.due.late ? 'late' : ''}">${dueText(i)}${i.due.update && !i.due.late ? ` · Update geplant am ${i.due.update}` : ''}</p>` : ''}`, acts = '';
  if (s === 'neu') h += '<p class="center">Die Spielleitung schaut sich deine Idee an. Du bekommst Post, sobald es weitergeht.</p>';
  if (i.note && s !== 'spaeter') h += `<p class="center small"><b>Spielleitung:</b> ${esc(i.note)}</p>`;
  if (s === 'idee') { h += `<div class="card wcalc"><div><b>${i.votes}</b><small>Stimmen</small></div><i>:</i><div>${huf3(i.effort)}<small>Aufwand</small></div><i>=</i><div><b class="wp">${deNum(wPts(i))}</b><small>Punkte</small></div></div><p class="muted small center">Die meisten Punkte am ${d.round.end} gewinnen. Noch ${d.round.left === 1 ? 'bis heute Nacht' : `${d.round.left} Tage`}.</p>`; acts = `<div class="acts two"><button class="btn sun" data-m="up" ${d.left ? '' : 'disabled'}>Stimme geben</button><button class="btn ghost" data-m="down" ${i.my ? '' : 'disabled'}>Zurücknehmen</button></div><p class="muted small center" style="margin:6px 0 0">Du hast hier ${i.my} von ${d.votes} Stimmen liegen, ${d.left} ${d.left === 1 ? 'ist' : 'sind'} noch frei.</p>`; }
  if (s === 'auftrag') {
    const full = i.pot.n >= i.pot.goal, mx = i.pot.me >= i.pot.max; h += `<h3 class="sub">Der Topf</h3><div class="wwall" aria-label="${i.pot.n} von ${i.pot.goal} Bausteinen">${Array.from({ length: i.pot.goal }, (_, k) => `<i class="${k < i.pot.n ? 'on' : ''}"></i>`).join('')}</div>${i.pot.who.length ? `<p class="small center muted" style="margin:0 0 8px">${i.pot.who.map(w => `${esc(w.name)} ${w.n}`).join(' · ')}</p>` : ''}
      ${full ? '<p class="center"><b>Voll! Jetzt kann es bald losgehen.</b></p>' : mx ? '<p class="center">Du hast schon die Hälfte beigetragen. Jetzt sind die anderen dran!</p>' : `<div class="acts two"><button class="btn mint sm" data-m="stein" ${d.help.stones ? '' : 'disabled'}>${ico('stein')} Helferstein (${d.help.stones})</button><button class="btn sun sm" data-m="coin" ${S.coins >= d.stoneCoins ? '' : 'disabled'}>${ico('coin')} ${fmt(d.stoneCoins)}</button></div>`}
      ${notesHtml(i)}
      <h3 class="sub">Der beste Auftrag</h3>${i.myPrompt ? promptHtml(i.myPrompt) + `<p class="muted small center">${i.myPrompt.n ? `Schon ${i.myPrompt.n}-mal bewertet.` : 'Noch nicht bewertet.'} Von wem welcher Auftrag ist, bleibt bis zum Schluss geheim.</p>` : '<p>Was soll die Computer-Hilfe genau bauen? Je klarer dein Auftrag, desto besser das Ergebnis.</p>'}
      <div class="acts"><button class="btn ${i.myPrompt ? 'ghost sm' : ''}" data-m="write">${i.myPrompt ? 'Auftrag ändern' : 'Auftrag schreiben'}</button></div>${i.others.length ? `<h3 class="sub">Aufträge der anderen</h3>${i.others.map((o, k) => `<div class="card worder"><b class="f">Auftrag ${k + 1}</b>${promptHtml(o)}<button class="btn sm ${o.my ? 'ghost' : 'sun'}" data-m="rate" data-v="${o.id}">${o.my ? `Bewertet: ${o.my.join(' / ')}` : 'Bewerten'}</button></div>`).join('')}` : ''}`;
  }
  if (s !== 'auftrag' && s !== 'idee' && s !== 'neu') h += notesHtml(i);
  if (i.win && s !== 'auftrag') h += `<h3 class="sub">Der gewählte Auftrag</h3>${promptHtml(i.win, i.win.by)}`;
  if (s === 'bau') h += `<p class="center">${i.round > 1 ? `Runde ${i.round}: Die Rückmeldungen werden gerade eingebaut.` : 'Daran wird gerade gebaut.'}</p>`;
  if (s === 'test') { h += `<h3 class="sub">Das wird geprüft</h3><ol class="wsteps">${i.steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>${testLamp(i)}`; acts = d.tester === 'ja' ? `${d.betaUrl ? `<div class="acts"><a class="btn" href="${esc(d.betaUrl)}" target="_blank" rel="noopener">In der Beta ausprobieren</a></div>` : ''}<div class="acts"><button class="btn mint" data-m="test">${i.tested ? 'Rückmeldung ändern' : 'Rückmeldung geben'}</button></div>` : '<p class="muted small center">Testen dürfen alle mit Testausweis. Bewerben kannst du dich in der Ideenwerkstatt.</p>'; }
  if (s !== 'spaeter') h += `<h3 class="sub">Fahrplan</h3>${planHtml(s)}`;
  if (i.reports && i.reports.length) h += `<h3 class="sub">Rückmeldungen</h3>${i.reports.slice().reverse().map(r => `<div class="card wrep ${r.verdict}"><b>${esc(r.by)}${i.round > 1 ? ` · Runde ${r.round}` : ''}: ${r.verdict === 'ok' ? 'Kann ins Spiel!' : 'Bitte überarbeiten'}</b><p>${ico('heart', '#ff5fa2')}${esc(r.good)}</p>${r.bad ? `<p>${ico('hammer')}${esc(r.bad)}</p>` : ''}</div>`).join('')}`;
  if (s === 'fertig') h += `<div class="card center wcred"><b>Danke an das ganze Team!</b><p>Idee: ${esc(i.by)}${i.win ? ` · Auftrag: ${esc(i.win.by)}` : ''}${i.tests ? ` · Getestet von: ${esc(i.tests.who.join(', '))}` : ''}</p></div>`;
  if (s === 'spaeter') h += `<p class="center"><b>Gerade nicht:</b> ${esc(i.note)}</p>`;
  const m = modal(`${h}${acts}<div class="acts"><button class="btn ghost sm" data-m="x">Schließen</button></div>`, { cls: 'wide', now: true, on: (k, b) => {
    const go = (path, body, ok) => { m.querySelectorAll('[data-m]').forEach(e => { e.disabled = true; }); const y = m.firstChild.scrollTop; wDo(path, body).then(r => { if (r) ok(r); if (!m.isConnected) return; m.close(); const n = wIdeaModal(id); if (n) { n.firstChild.style.animation = 'none'; n.firstChild.scrollTop = y; } }); return false; };
    if (k === 'up' || k === 'down') return go('werk/stimme', { id, n: k === 'up' ? 1 : -1 }, () => SFX.pop());
    if (k === 'stein') return go('werk/stein', { id }, () => { SFX.gem(); toast('Ein Baustein von dir!'); });
    if (k === 'coin') return S.coins < d.stoneCoins ? false : go('werk/stein', { id, mit: 'muenzen' }, r => { S.coins = Math.max(0, S.coins - r.paid); spent(r.paid); save(); updTop(); SFX.coin(); });
    if (k === 'einfall') setTimeout(() => wEinfall(id), 0); if (k === 'write') setTimeout(() => wWrite(id), 0); if (k === 'rate') setTimeout(() => wRate(id, +b.dataset.v), 0); if (k === 'test') setTimeout(() => wTest(id), 0);
  } });
  return m;
}
function wWrite(id) {
  const i = wIdea(id), p = i.myPrompt || { was: '', wie: '', fertig: '' }, F = (k, t, tip, mx, ph) => `<label class="fl">${t}<small>${tip}</small><textarea class="field" id="wp-${k}" rows="3" maxlength="${mx}" placeholder="${ph}">${esc(p[k])}</textarea></label>`;
  modal(`<h2>Dein Auftrag</h2><p class="center muted" style="margin:0 0 6px">${esc(i.title)}</p>${F('was', 'Was soll gebaut werden?', 'Erkläre es jemandem, der das Spiel nicht kennt.', 400, 'Baue eine Rennstrecke, auf der …')}${F('wie', 'Wie sieht es aus und fühlt sich an?', 'Farben, Tiere, Geräusche, Stimmung', 400, 'Der Himmel ist …')}${F('fertig', 'Woran merken wir, dass es fertig ist?', 'Etwas, das man nachprüfen kann', 300, 'Man kann …')}
    <div class="acts"><button class="btn sun" data-m="go">Auftrag abgeben</button><button class="btn ghost sm" data-m="x">Zurück</button></div>`, { cls: 'wide', dismiss: false, on: (k, b, m) => {
    if (k !== 'go') { setTimeout(() => wIdeaModal(id), 0); return; } const v = n => m.querySelector('#wp-' + n).value.trim(); if (!v('was') || !v('fertig')) { toast('Fülle mindestens das erste und das letzte Feld aus.'); return false; }
    return wSend(m, b, 'werk/auftrag', { id, was: v('was'), wie: v('wie'), fertig: v('fertig') }, 'Auftrag abgegeben!', () => wIdeaModal(id));
  } });
}
function wRate(id, pid) {
  const o = wIdea(id).others.find(x => x.id === pid), v = (o.my || [0, 0, 0]).slice(), Q = [['Verständlich', 'Weiß man genau, was gemeint ist?'], ['Vollständig', 'Fehlt noch etwas Wichtiges?'], ['Begeisternd', 'Bekommst du Lust darauf?']];
  modal(`<h2>Bewerte den Auftrag</h2>${promptHtml(o)}<p class="muted small center" style="margin:6px 0">Bewerte den Text, nicht die Person. Darum steht hier kein Name.</p>${Q.map(([t, x], q) => `<div class="wq"><div class="grow"><b>${t}</b><small>${x}</small></div><span class="wst" data-q="${q}">${[1, 2, 3].map(n => `<button data-m="s" data-v="${q}${n}" class="${v[q] >= n ? 'on' : ''}" aria-label="${n} von 3 Sternen">${ico('star', '#ffd23f')}</button>`).join('')}</span></div>`).join('')}
    <div class="acts"><button class="btn sun" data-m="go">Fertig bewertet</button><button class="btn ghost sm" data-m="x">Zurück</button></div>`, { on: (k, b, m) => {
    if (k === 's') { const q = +b.dataset.v[0], n = +b.dataset.v[1]; v[q] = n; m.querySelectorAll(`[data-q="${q}"] button`).forEach((e, j) => e.classList.toggle('on', j < n)); SFX.pop(); return false; }
    if (k === 'go') { if (v.includes(0)) { toast('Vergib in allen drei Fragen Sterne.'); return false; } return wSend(m, b, 'werk/bewerten', { id: pid, a: v[0], b: v[1], c: v[2] }, 'Danke für deine Bewertung!', () => wIdeaModal(id)); } setTimeout(() => wIdeaModal(id), 0);
  } });
}
function wTest(id) {
  const i = wIdea(id), st = i.steps.map(() => ''), OPT = [['ja', 'Klappt'], ['nein', 'Klappt nicht'], ['offen', 'Nicht getestet']];
  modal(`<h2>Deine Rückmeldung</h2><p class="center muted" style="margin:0 0 8px">${esc(i.title)}</p>${i.steps.map((x, n) => `<div class="wtq"><b>${n + 1}. ${esc(x)}</b><div class="wopt">${OPT.map(([v, t]) => `<button class="chip" data-m="s" data-n="${n}" data-v="${v}">${t}</button>`).join('')}</div></div>`).join('')}
    <label class="fl">Was hat dir gefallen?<textarea class="field" id="wt-g" rows="2" maxlength="400"></textarea></label><label class="fl">Was kann noch besser werden?<small>Je genauer, desto besser: Wo warst du, was hast du getippt, was ist passiert?</small><textarea class="field" id="wt-b" rows="3" maxlength="400"></textarea></label>
    <div class="acts two"><button class="btn mint" data-m="ok">Kann ins Spiel!</button><button class="btn sun" data-m="neu">Bitte überarbeiten</button></div><div class="acts"><button class="btn ghost sm" data-m="x">Später</button></div>`, { cls: 'wide', dismiss: false, on: (k, b, m) => {
    if (k === 's') { st[+b.dataset.n] = b.dataset.v; b.parentElement.querySelectorAll('.chip').forEach(e => e.classList.toggle('on', e === b)); return false; } if (k !== 'ok' && k !== 'neu') return;
    const g = m.querySelector('#wt-g').value.trim(), bad = m.querySelector('#wt-b').value.trim(); if (st.includes('')) { toast('Geh erst alle Prüfpunkte durch.'); return false; } if (!g) { toast('Schreib auch auf, was dir gefallen hat.'); return false; } if (k === 'neu' && !bad) { toast('Was soll besser werden? Schreib es kurz dazu.'); return false; }
    return wSend(m, b, 'werk/test', { id, steps: st, good: g, bad, verdict: k }, 'Danke! Genau so wird das Spiel besser.', () => { S.st.tests = (S.st.tests || 0) + 1; checkBadges(); save(); });
  } });
}
// ---------- Helferaufgaben ----------
const boxOpen = () => Math.max(0, Math.floor(S.help.stars / HELP_BOX) - (S.help.box || 0));
function viewHelp() {
  const d = WK.d && WK.d.help, who = wAdults(), st = hausSt().reduce((a, b) => a + b, 0);
  let h = `<div class="card whelp"><div class="row"><span class="ic big">${ico('helfer', '#ffd23f')}</span><div class="grow"><b class="f">${S.help.stars} ${S.help.stars === 1 ? 'Helferstern' : 'Helfersterne'}</b><br><small>${st} von ${HAUS.length * LPW} Rennen im Riesenhaus sind offen</small></div></div><button class="btn wide ghost" data-a="gohaus" style="margin-top:10px">Zum Riesenhaus</button></div>`;
  if (boxOpen()) h += `<button class="tick gold rtick" data-a="helpbox"><span class="ic">${ico('chest')}</span><span class="grow"><b>Eine Helferkiste für dich!</b><small>Die gibt es für je ${HELP_BOX} Helfersterne.</small></span></button>`;
  if (!d) return h + `<div class="card"><p style="margin:0">${NET.token ? 'Die Aufgaben werden geladen …' : 'Für neue Aufgaben brauchst du eine Verbindung zum Server.'}</p></div>`;
  if (!d.adults.length) return h + `<div class="card"><b class="f">Mach deine Eltern zum Team!</b><p style="margin:6px 0 0">Wenn du zu Hause hilfst, bekommst du Helfersterne. Dafür braucht ein Erwachsener einen Eltern-Link. Den gibt es bei der Spielleitung.</p></div>`;
  const G2 = HAUS.map(w => [w, raumTasks(w.room)]).filter(x => x[1].length);
  h += G2.length ? G2.map(([w, T]) => { const wi = RAUM_WI[w.room], l = raumNext(wi); return `<div class="hsub"><h3 class="sub">${esc(w.land)}</h3><button data-a="room" data-v="${wi}">${l ? `noch ${sterne(l)} bis Rennen ${hausN(wi) + 1}` : 'alle Rennen offen'}</button></div>${T.map(t => taskRow(t, who)).join('')}`; }).join('') : `<div class="card"><p style="margin:0">Noch keine Aufgaben. ${esc(who)} kann welche eintragen.</p></div>`;
  h += '<p class="muted small" style="margin:0 2px 10px">Alles ist freiwillig. Sterne laufen nie ab, und was offen ist, bleibt offen.</p>';
  if (d.last.length) h += `<h3 class="sub">Zuletzt</h3>${d.last.slice(0, 6).map(l => `<div class="mis whl"><span class="ic">${ico(l.status === 'ja' ? 'star' : 'heart', l.status === 'ja' ? '#ffd23f' : '#ff5fa2')}</span><div class="grow"><b>${esc(l.title)}</b><br><span class="muted small">${l.status === 'ja' ? `+${l.stars} von ${esc(l.by)}` : `${esc(l.by)}: Schau noch mal drauf!`}${l.note ? ` · „${esc(l.note)}“` : ''}</span></div></div>`).join('')}`;
  return h;
}
// Post aus Werkstatt und Elternhaus
const WERK_POST = ['stern', 'lob', 'nochmal', 'idee', 'topf', 'tester'];
function werkInbox(it) {
  const p = it.payload || {}, n = p.stars || 1, st = n === 1 ? 'einen Helferstern' : `${n} Helfersterne`;
  switch (it.type) {
    case 'stern': return { title: `${p.by} sagt Danke!`, text: `„${p.title}“ ist bestätigt, du bekommst ${st}${RAUM_IN[p.room] ? ' ' + RAUM_IN[p.room] : ''}.${p.note ? ` „${p.note}“` : ''}`, ico: 'helfer', go: 'help' };
    case 'lob': return { title: 'Ein Überraschungsstern!', text: `${p.by} hat dir ${st}${RAUM_IN[p.room] ? ' ' + RAUM_IN[p.room] : ''} geschenkt: „${p.title}“`, ico: 'helfer', go: 'help' };
    case 'nochmal': return { title: 'Fast geschafft!', text: `${p.by} meint: Schau bei „${p.title}“ noch einmal drauf.${p.note ? ` „${p.note}“` : ''} Danach kannst du es gleich wieder melden.`, ico: 'heart', go: 'help' };
    case 'tester': return { title: 'Dein Testausweis ist da!', text: 'Du darfst Neues zuerst ausprobieren. Drei Dinge machen gute Testerinnen und Tester aus: genau hinschauen, ehrlich sein und freundlich schreiben.', ico: 'lupe', go: 'werk' };
    case 'topf': S.coins += p.coins || 0; spent(-(p.coins || 0)); return { title: 'Münzen zurück', text: `„${p.title}“ wird gerade doch nicht gebaut. Deine ${fmt(p.coins || 0)} Münzen aus dem Topf sind wieder da, deine Helfersteine auch.`, ico: 'coin' };
    case 'idee': return Object.assign({ go: 'werk' }, { gewonnen: { title: 'Die Abstimmung ist entschieden!', text: `„${p.title}“ hat im ${p.month} gewonnen. Bring jetzt deine Einfälle ins Ticket. Und alle Stimmen sind wieder frei!`, ico: 'trophy' }, abstimmen: { title: p.left === 1 ? 'Letzter Abstimmtag!' : `Noch ${p.left} Tage abstimmen!`, text: `Bis zum ${p.end} kannst du deine Stimmen vergeben oder umverteilen.`, ico: 'heart' }, einfall_ja: { title: 'Dein Einfall ist dabei!', text: `Er steht jetzt im Ticket „${p.title}“. Im ${p.month} hast du ${p.votes} Stimmen.${p.note ? ` ${p.note}` : ''}`, ico: 'birne' }, einfall_nein: { title: 'Antwort auf deinen Einfall', text: `Zu „${p.title}“ passt er noch nicht: ${p.note} Schreib gern einen neuen.`, ico: 'feder' }, idee: { title: 'Deine Idee ist auf dem Board!', text: `Alle können jetzt für „${p.title}“ stimmen.`, ico: 'birne' }, spaeter: { title: 'Gerade nicht', text: `„${p.title}“ wird erst einmal nicht gebaut. Der Grund: ${p.note}`, ico: 'moon' }, auftrag: { title: 'Das kommt als Nächstes dran!', text: `„${p.title}“ ist ausgewählt. Schreib einen Auftrag dafür und hilf, den Topf zu füllen.`, ico: 'feder' }, test: { title: 'Ein Testauftrag!', text: `„${p.title}“ ist in der Beta. Probier es aus und sag, was du denkst.`, ico: 'lupe' }, meldung_ok: { title: 'Fehler bestätigt!', text: `„${p.title}“ wird repariert. Danke fürs genaue Hinschauen!${p.note ? ` ${p.note}` : ''}`, ico: 'lupe' }, meldung_fertig: { title: 'Repariert!', text: `„${p.title}“ ist behoben.${p.note ? ` ${p.note}` : ''}`, ico: 'hammer' }, meldung_zu: { title: 'Antwort zu deinem Fehler', text: `„${p.title}“: ${p.note}`, ico: 'feder' }, meldung_antwort: { title: 'Antwort von den Entwicklern', text: `Zu „${p.title}“: ${p.note}`, ico: 'feder' }, meldung_danke: { title: 'Dein Feedback ist angekommen', text: `Danke für deine Meinung zu „${p.title}“.${p.note ? ` ${p.note}` : ''}`, ico: 'heart' }, bau: { title: 'Neue Runde', text: `„${p.title}“ wird noch einmal überarbeitet.${p.note ? ` ${p.note}` : ''} Danke fürs Testen!`, ico: 'hammer' }, fertig: { title: 'Fertig und im Spiel!', text: `„${p.title}“ ist jetzt für alle da${p.version ? `, ab Version ${p.version}` : ''}. Das habt ihr zusammen geschafft!`, ico: 'trophy' } }[p.status] || { title: p.title, text: '', ico: 'birne' });
  }
  return null;
}
function v32Welcome() {
  S.seen.v32 = 1; save(); const P = (i, a, t) => `<p>${ico(i, a)}<span>${t}</span></p>`;
  modal(`<div class="center"><div class="doorpic haus"><img alt="" src="${hausImg()}"></div><h2>Jetzt entwickelt ihr mit!</h2></div><div class="card v21n">${feat('werkstatt') ? P('birne', '#ffc53d', '<b>Ideenwerkstatt:</b> Reicht eigene Ideen ein, stimmt ab und schreibt den Auftrag, nach dem gebaut wird.') : ''}${feat('helfen') ? P('house', '#c58cff', '<b>Riesenhaus:</b> Sechs Räume mit 30 zusätzlichen Rennen. Hilfst du zu Hause in der Küche, geht auch hier in der Küche etwas auf.') : ''}${P('lupe', '#3a6ad0', '<b>Testausweis:</b> Bewirb dich und probiere Neues vor allen anderen aus.')}${P('moon', '#e0a300', '<b>Ausgeruht:</b> Pausen lohnen sich. Danach gibt es Rennen mit doppelten Münzen und Power-ups.')}${P('horseshoe', '#c98500', '<b>Dressur:</b> Im Stall übt dein Pferd fünf Figuren auf zwei Beinen und zeigt sie der Jury.')}${P('heart', '#ff5fa2', 'Alles, was du schon hast, bleibt genau so.')}</div><div class="acts two"><button class="btn ghost" data-m="ok">Weiterspielen</button><button class="btn sun" data-m="go">Ansehen</button></div>`, { open: () => fillStills(), on: k => { if (k === 'go') ACT.gowerk(); } });
}
const goGoal = v => { SUB.goals = v; setTab('goals'); $('main').scrollTop = 0; refreshWerk(true).then(quietly); };
Object.assign(ACT_EXTRA, {
  gowerk: () => goGoal('werk'), gohelp: () => goGoal('help'), wnew: () => wNew(), wticket: () => wTicket(), wurteil: v => { const [id, level] = v.split(':').map(Number); wDo('werk/urteil', { id, level }, 'Danke für dein Urteil!'); }, wsatz: v => wSatz(+v), wauch: v => wDo('werk/auch', { id: +v }, 'Gut zu wissen! Die Spielleitung sieht, dass dich das auch trifft.'), whow: () => wHow(), widea: v => wIdeaModal(+v), wtester: () => modal(`<div class="center"><span class="ic big">${ico('lupe', '#ffd23f')}</span><h2>Testausweis</h2><p>Als Testerin oder Tester versprichst du:</p></div><ul class="wprom"><li>Ich probiere wirklich alles aus, was auf der Liste steht.</li><li>Ich sage ehrlich, was nicht klappt.</li><li>Ich schreibe freundlich, auch wenn etwas nervt.</li></ul><div class="acts"><button class="btn sun" data-m="go">Versprochen!</button><button class="btn ghost sm" data-m="x">Doch nicht</button></div>`, { on: k => { if (k === 'go') wDo('werk/tester', {}, 'Deine Bewerbung ist unterwegs!'); } }),
  helpdone: v => { const t = WK.d.help.tasks.find(x => x.id === +v); modal(`<div class="center"><span class="ic big">${ico('helfer', '#ffd23f')}</span><h2>${esc(t.title)}</h2><p>Wirklich fertig? Dann bekommt ${esc(wAdults())} eine Nachricht zum Bestätigen.</p></div><div class="acts two"><button class="btn mint" data-m="go">Ja, erledigt!</button><button class="btn ghost" data-m="x">Noch nicht ganz</button></div>`, { on: k => { if (k === 'go') wDo('helfen', { id: t.id }, 'Super! Jetzt wird es noch bestätigt.'); } }); },
  helpback: v => { const t = WK.d.help.tasks.find(x => x.id === +v), o = WK.d.help.open.find(x => x.title === t.title); if (o) modal(`<h2>${esc(t.title)}</h2><p class="center">Wartet auf die Bestätigung von ${esc(wAdults())}.</p><div class="acts two"><button class="btn" data-m="x">Warten</button><button class="btn ghost" data-m="go">Zurücknehmen</button></div>`, { on: k => { if (k === 'go') wDo('helfen/zurueck', { id: o.id }); } }); },
  helpbox: () => { if (boxOpen() < 1) return; S.help.box = (S.help.box || 0) + 1; storeChest('silber', {}); S.gems += 1; SFX.unwrap(); toast('Eine Truhe liegt in deiner Schatzkammer, dazu ein Edelstein.'); save(); updTop(); rerender(); }
});
