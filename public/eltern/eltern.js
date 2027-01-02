'use strict';
// ===================== Elternbereich =====================
// Der Schlüssel steckt im Link (#…). Er bleibt in der Adresse stehen, damit die Seite auch vom Home-Bildschirm aus funktioniert.
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ls = { get: () => { try { return localStorage.getItem('gf-eltern') || ''; } catch (e) { return ''; } }, set: v => { try { localStorage.setItem('gf-eltern', v); } catch (e) { } } };
let KEY = location.hash.slice(1), D = null, TAB = 'kinder', LINK = null;
if (/^[\w-]{20,}$/.test(KEY)) ls.set(KEY); else { KEY = ls.get(); if (KEY) history.replaceState(null, '', '#' + KEY); }

const EVERY = { tag: 'einmal am Tag', woche: 'einmal pro Woche', immer: 'beliebig oft' };
const KIND = { strecke: 'Strecken', pferd: 'Pferde', mode: 'Mode und Ausrüstung', freunde: 'Freunde', spiel: 'Spielideen', fehler: 'Etwas klappt nicht' };
// Räume im Riesenhaus: Kürzel, Name, Vorschläge mit Sternen, Wörter zum automatischen Zuordnen
const ROOMS = [
  ['kinder', 'Kinderzimmer', [['Alte Spielsachen zum Verschenken aussuchen', 2], ['Kleiderschrank aussortieren', 2], ['Jemandem etwas vorlesen', 1], ['Extra-Runde Vokabeln geübt', 1]], /zimmer|spielsach|kleiderschrank|vorles|vokabel|lern|üben|geübt|geschwister|schwester|bruder/i],
  ['bad', 'Bad', [['Waschbecken putzen', 1], ['Handtücher wechseln', 1], ['Bad putzen', 3]], /\bbad|waschbecken|klo|toilette|dusche|wanne|handtuch|handtücher/i],
  ['wohn', 'Wohnzimmer', [['Staub wischen', 1], ['Pflanzen gießen', 1], ['Wohnzimmer staubsaugen', 2], ['Einen Spieleabend für alle vorbereiten', 2]], /wohnzimmer|staub|saugen|wischen|pflanze|gieß|sofa|spieleabend/i],
  ['kueche', 'Küche', [['Spülmaschine ausräumen', 1], ['Tisch decken und abräumen', 1], ['Beim Einkaufen helfen', 2], ['Für alle kochen oder backen', 3]], /küche|spül|tisch|kochen|koch|back|kuchen|einkauf|geschirr|essen|frühstück/i],
  ['wasch', 'Waschkeller', [['Wäsche zusammenlegen', 1], ['Wäsche aufhängen', 1], ['Betten frisch beziehen', 2]], /wäsche|waschmaschine|bügel|socken|keller|bett/i],
  ['garten', 'Garten und draußen', [['Müll und Papier rausbringen', 1], ['Laub rechen oder Schnee räumen', 2], ['Großeltern oder Nachbarn helfen', 2]], /garten|müll|papier|laub|schnee|rasen|auto|fahrrad|nachbar|oma|opa|großeltern|draußen|hof|hund|katze/i]
];
const roomName = r => (ROOMS.find(x => x[0] === r) || ROOMS[2])[1], guess = t => (ROOMS.slice(1).concat([ROOMS[0]]).find(x => x[3].test(t)) || [''])[0];
const nOpen = s => D.roomAt.filter(v => s >= v).length, chips = () => ROOMS.map(([k, n]) => [k, n]);
// Was die Bestätigung im Spiel bewirkt
function wirkt(k, o) { const s = (k.rooms || {})[o.room] || 0, a = nOpen(s), b = nOpen(s + o.stars); return b > a ? `öffnet ${b - a > 1 ? `die Rennen ${a + 1} bis ${b}` : 'Rennen ' + b}` : b >= D.roomAt.length ? 'dort ist schon alles offen' : (n => `danach ${n === 1 ? 'fehlt noch ein Stern' : `fehlen noch ${n} Sterne`} bis Rennen ${b + 1}`)(D.roomAt[b] - s - o.stars); }
const stars = n => `<span class="stars" aria-label="${n} von 3 Sternen">${'★'.repeat(n)}</span>`;
const huf = n => n ? `Aufwand ${n} von 3` : 'noch nicht geschätzt';
const num = v => v.toLocaleString('de-DE', { maximumFractionDigits: 1 });
function ago(t) { if (!t) return 'noch nie'; const m = Math.round((Date.now() - t) / 60000); return m < 2 ? 'gerade eben' : m < 60 ? `vor ${m} Minuten` : m < 1440 ? `vor ${Math.round(m / 60)} ${Math.round(m / 60) === 1 ? 'Stunde' : 'Stunden'}` : new Date(t).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'long' }); }

let toastT = 0; function toast(t) { const e = $('toast'); e.textContent = t; e.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { e.hidden = true; }, 3200); }
async function api(path, body) {
  let r; try { r = await fetch('/api/eltern' + path, { method: body ? 'POST' : 'GET', headers: Object.assign({ Authorization: 'Bearer ' + KEY }, body ? { 'Content-Type': 'application/json' } : {}), body: body ? JSON.stringify(body) : undefined }); } catch (e) { throw new Error('Gerade keine Verbindung zum Server.'); }
  const j = await r.json().catch(() => ({})); if (!r.ok) { const e = new Error(j.error || 'Das hat nicht geklappt.'); e.status = r.status; throw e; } return j;
}
async function send(path, body, msg) { try { const d = await api(path, body); D = d; if (d.link) LINK = d.link; draw(); if (msg) toast(msg); return d; } catch (e) { toast(e.message); return null; } }
async function load(first) {
  if (!KEY) return door(''); try { D = await api(''); if (first && D.me.admin && !D.kids.length) TAB = 'team'; draw(); } catch (e) { if (e.status === 401) door(e.message); else if (first) $('main').innerHTML = `<p class="leer">${esc(e.message)}</p>`; }
}
function door(msg) { $('tabs').hidden = true; $('who').textContent = ''; $('main').innerHTML = `<h2>Dein Eltern-Link</h2><p>${msg ? esc(msg) + ' ' : ''}Öffne den Link, den du von der Spielleitung bekommen hast. Oder füge ihn hier ein:</p><form class="box" data-f="key"><label>Eltern-Link<input name="k" autocomplete="off"></label><div class="btns"><button class="btn">Öffnen</button></div></form>`; }

// ---------- Fenster für Formulare ----------
let onSheet = null; function sheet(html, ok) { onSheet = ok; $('sheet').innerHTML = `<form>${html}</form>`; $('sheet').hidden = false; const i = $('sheet').querySelector('input,textarea'); if (i && !i.value) i.focus(); }
function shut() { $('sheet').hidden = true; $('sheet').innerHTML = ''; onSheet = null; }
const pick = (name, opts, v) => `<div class="pick" data-p="${name}">${opts.map(([k, t]) => `<button type="button" data-v="${esc(k)}" class="${String(k) === String(v) ? 'on' : ''}">${t}</button>`).join('')}</div>`;
const picked = (f, name) => { const e = f.querySelector(`[data-p="${name}"] .on`); return e ? e.dataset.v : ''; };
const STAR3 = [[1, '★ Kleine Hilfe'], [2, '★★ Richtig Arbeit'], [3, '★★★ Große Sache']], HUF3 = [[1, '1 · klein'], [2, '2 · mittel'], [3, '3 · groß']];

// ---------- Kinder ----------
function hint(t) {
  if (/\b(note|schulaufgabe|schularbeit|klassenarbeit|ex|zeugnis|eins|einser|referat)\b/i.test(t)) return 'Bei Noten helfen Sterne kaum, das zeigen Studien. Besser wirkt ein Stern für die Anstrengung davor, zum Beispiel „Vokabeln geübt“.';
  if (/(katze|hund|hamster|hase|kaninchen|meerschwein|tier|vogel|fisch).*(fütter|futter)|(fütter|futter).*(katze|hund|hamster|hase|kaninchen|meerschwein|tier|vogel|fisch)/i.test(t)) return 'Tiere brauchen ihr Futter auch an Tagen ohne Stern. Das ist als feste Aufgabe ohne Belohnung besser aufgehoben.';
  if (/(eigenes|mein|dein) zimmer|zimmer aufräumen|zähne|hausaufgaben/i.test(t)) return 'Das gehört oft einfach dazu. Sterne wirken am besten für Hilfe, die über das Übliche hinausgeht.'; return '';
}
function viewKinder() {
  const open = D.kids.flatMap(k => k.open.map(o => Object.assign({ kid: k }, o)));
  if (!D.kids.length) return `<div class="box"><h3>Noch kein Kind zugeordnet</h3><p class="soft">${D.me.admin ? 'Unter „Team“ kannst du dir und anderen Erwachsenen Kinder zuordnen.' : 'Die Spielleitung kann dir ein Kind zuordnen.'}</p></div>`;
  return `<h2>Zum Bestätigen</h2>${open.length ? open.map(o => `<div class="box"><div class="row"><div class="grow"><b>${esc(o.kid.name)}: ${esc(o.title)}</b><div class="soft">${stars(o.stars)} · ${roomName(o.room)}, ${wirkt(o.kid, o)}<br>gemeldet ${ago(o.created)}</div></div></div><div class="btns"><button class="btn ok" data-a="ja" data-id="${o.id}">Stimmt, danke!</button><button class="btn hell" data-a="nein" data-id="${o.id}" data-t="${esc(o.title)}">Noch nicht ganz</button></div></div>`).join('') : '<p class="leer">Gerade ist alles bestätigt.</p>'}
    ${D.kids.map(k => `<h2>${esc(k.name)}</h2><div class="box"><div class="row"><div class="grow"><b>${k.stars} ${k.stars === 1 ? 'Helferstern' : 'Helfersterne'}</b></div><button class="btn sm" data-a="lob" data-kid="${k.id}">Überraschungsstern</button></div><p class="soft" style="margin:10px 0 0">Jeder Raum im Riesenhaus hat fünf Rennen. Sie öffnen sich nur, wenn du oder eine andere Vertrauensperson etwas bestätigt.</p><div class="raeume">${ROOMS.map(([r, n]) => { const s = (k.rooms || {})[r] || 0, o = nOpen(s); return `<div class="${o ? 'an' : ''}"><b>${n}</b><span class="pips">${D.roomAt.map((v, i) => `<i class="${i < o ? 'on' : ''}"></i>`).join('')}</span><small>${o < D.roomAt.length ? `+${D.roomAt[o] - s} ★ für Rennen ${o + 1}` : 'alles offen'}</small></div>`; }).join('')}</div></div>
      <div class="box"><h3>Aufgaben</h3>${k.tasks.length ? `<ul class="list">${k.tasks.map(t => `<li><div class="grow"><b>${esc(t.title)}</b><span class="soft">${stars(t.stars)} · ${roomName(t.room)} · ${EVERY[t.every]}</span></div><button class="btn hell sm" data-a="edit" data-kid="${k.id}" data-id="${t.id}">Ändern</button></li>`).join('')}</ul>` : '<p class="soft">Noch keine. Zwei oder drei reichen für den Anfang.</p>'}<div class="btns"><button class="btn" data-a="neu" data-kid="${k.id}">Aufgabe hinzufügen</button></div></div>
      ${k.last.length ? `<details class="box"><summary><b>Zuletzt</b></summary><ul class="list">${k.last.map(l => `<li><div class="grow"><b>${esc(l.title)}</b><span class="soft">${l.status === 'ja' ? stars(l.stars) : 'noch nicht ganz'} · ${esc(l.by)}, ${ago(l.done)}${l.note ? ` · „${esc(l.note)}“` : ''}</span></div></li>`).join('')}</ul></details>` : ''}`).join('')}
    <details class="tipp"><summary>Was sich bewährt hat</summary><ul><li><b>Extra-Hilfe statt Selbstverständliches.</b> Das eigene Zimmer und das Futter für die Tiere laufen besser ohne Sterne.</li><li><b>Anstrengung statt Noten.</b> Eine Eins hat man nicht ganz in der Hand, das Üben davor schon.</li><li><b>Überraschen wirkt.</b> Ein Stern hinterher, mit einem Satz wofür, ist oft mehr wert als einer, der vorher versprochen war.</li><li><b>Kein Druckmittel.</b> Sterne lassen sich absichtlich nicht abziehen, und spielen darf man auch ohne sie.</li></ul></details>`;
}
function taskForm(kid, t) {
  const k = D.kids.find(x => x.id === kid); t = t || { title: '', stars: 1, every: 'tag', room: '' };
  sheet(`<h2>${t.id ? 'Aufgabe ändern' : 'Neue Aufgabe'}</h2><p class="soft">für ${esc(k.name)}</p><label>Was ist zu tun?<input name="title" maxlength="60" value="${esc(t.title)}" autocomplete="off"></label><div id="hint"></div>
    <label>In welchem Raum?<small>Dort öffnen sich im Spiel die Rennen.</small></label>${pick('room', chips(), t.room)}<div id="sug"></div>
    <label>Wie viele Sterne?</label>${pick('stars', STAR3, t.stars)}<label>Wie oft gibt es dafür Sterne?</label>${pick('every', Object.entries(EVERY), t.every)}
    <div class="btns"><button class="btn ok">Speichern</button><button type="button" class="btn hell" data-a="zu">Abbrechen</button>${t.id ? '<button type="button" class="btn rot" data-a="taskweg">Aufgabe löschen</button>' : ''}</div>`,
    f => send('/aufgabe', { kid, id: t.id, title: f.title.value, stars: +picked(f, 'stars'), every: picked(f, 'every'), room: picked(f, 'room') || guess(f.title.value) }, 'Gespeichert.'));
  $('sheet').dataset.kid = kid; $('sheet').dataset.id = t.id || ''; if (!t.id) sugs('');
}
// Vorschläge passend zum gewählten Raum, sonst einer aus jedem
function sugs(r) { const e = $('sug'), k = D.kids.find(x => x.id === $('sheet').dataset.kid); if (!e || $('sheet').dataset.id) return; const L = (r ? ROOMS.find(x => x[0] === r)[2] : ROOMS.map(x => x[2][0])).filter(i => !k.tasks.some(x => x.title === i[0])); e.innerHTML = L.length ? `<label>Vorschläge</label>${pick('sug', L.map(i => [i[0], i[0]]), '')}` : ''; }
function setRoom(r) { document.querySelectorAll('#sheet [data-p=room] button').forEach(b => b.classList.toggle('on', b.dataset.v === r)); }

// ---------- Werkstatt (nur Spielleitung) ----------
const SPALTE = [['neu', 'Neu eingereicht', 'Lies die Idee, schätze den Aufwand und gib sie innerhalb von 7 Tagen frei oder antworte mit einem Grund. Jede angenommene Idee bringt dem Kind im nächsten Monat eine Stimme mehr.'], ['idee', 'Auf dem Board', 'Die Kinder stimmen ab. Punkte sind Stimmen geteilt durch Aufwand. Am Monatsende rückt die Idee mit den meisten Punkten von selbst in die Vorbereitung.'], ['auftrag', 'In Vorbereitung', 'Die Kinder bringen Einfälle ein, füllen den Topf und schreiben Aufträge. Wer mindestens einen angenommenen Einfall hat, bekommt im nächsten Monat eine Stimme mehr.'], ['bau', 'In Arbeit', ''], ['test', 'Im Test', ''], ['fertig', 'Fertig', ''], ['spaeter', 'Gerade nicht', '']];
const teil = (p, cls, kopf) => `<div class="auftrag ${cls || ''}">${kopf || ''}<b>Was wird gebaut?</b><p>${esc(p.was)}</p>${p.wie ? `<b>Wie sieht es aus?</b><p>${esc(p.wie)}</p>` : ''}<b>Fertig ist es, wenn …</b><p>${esc(p.fertig)}</p></div>`;
const einfaelle = i => { const l = i.notes || []; return l.length ? `<h4>Einfälle der Kinder</h4>${l.map(n => `<div class="auftrag ${n.status === 'ja' ? 'win' : ''}"><b>${esc(n.by)}${n.status === 'ja' ? ' · angenommen' : n.status === 'nein' ? ' · nicht angenommen' : ''}</b><p>${esc(n.text)}</p>${n.reply ? `<p class="soft">Deine Antwort: ${esc(n.reply)}</p>` : ''}${n.status === 'ja' ? '' : `<div class="btns"><button class="btn sm ok" data-a="einfallja" data-id="${n.id}">Annehmen</button>${n.status === 'offen' ? `<button class="btn sm hell" data-a="einfallnein" data-id="${n.id}">Passt noch nicht</button>` : ''}</div>`}</div>`).join('')}` : ''; };
const storyText = i => i.story ? `Als ${i.story.who} möchte ich ${i.story.want}, wenn ich ${i.story.wenn}, damit ${i.why}` : i.why;
const repo = r => `<div class="auftrag ${r.verdict === 'ok' ? 'win' : ''}"><b>${esc(r.by)}, Runde ${r.round}: ${r.verdict === 'ok' ? 'Kann ins Spiel' : 'Bitte überarbeiten'}</b><p>Gefällt: ${esc(r.good)}</p>${r.bad ? `<p>Besser machen: ${esc(r.bad)}</p>` : ''}${r.steps.some(s => s !== 'ja') ? `<p class="soft">${r.steps.map((s, i) => s === 'ja' ? '' : `Schritt ${i + 1}: ${s === 'nein' ? 'klappt nicht' : 'nicht getestet'}`).filter(Boolean).join(' · ')}</p>` : ''}</div>`;
function ideaBox(i, rank) {
  const b = (a, t, c) => `<button class="btn sm ${c || 'hell'}" data-a="${a}" data-id="${i.id}">${t}</button>`, best = (i.prompts || [])[0]; let h = '', act = '';
  if (i.status === 'neu') act = b('frei', 'Schätzen und freigeben', 'ok') + b('spaeter', 'Gerade nicht') + b('ideeweg', 'Löschen', 'rot');
  if (i.status === 'idee') { h = `<span class="tag">${i.votes} ${i.votes === 1 ? 'Stimme' : 'Stimmen'}</span><span class="tag">${huf(i.effort)}</span><span class="tag ${rank === 0 && i.votes ? 'gut' : ''}">${num(i.votes / i.effort)} ${i.votes === i.effort ? 'Punkt' : 'Punkte'}</span>`; act = b('vor', 'Als Nächstes vorbereiten', 'ok') + b('frei', 'Aufwand ändern') + b('spaeter', 'Gerade nicht'); }
  if (i.status === 'auftrag') { h = `<div class="bar"><i style="width:${Math.min(100, i.pot.n / i.pot.goal * 100)}%"></i></div><p class="soft">${i.pot.n} von ${i.pot.goal} Bausteinen${i.pot.who.length ? ': ' + i.pot.who.map(w => `${esc(w.name)} ${w.n}`).join(', ') : ''}</p>${i.prompts.length ? i.prompts.map(p => teil(p, p.pick ? 'win' : '', `<div class="row"><div class="grow"><b>${esc(p.by)}${p.pick ? ' · ausgewählt' : ''}</b><span class="soft">${p.score.n ? `${num(p.score.all)} von 3 Sternen aus ${p.score.n} ${p.score.n === 1 ? 'Bewertung' : 'Bewertungen'}` : 'noch nicht bewertet'}</span></div>${p.pick ? '' : `<button class="btn sm hell" data-a="wahl" data-id="${p.id}">Diesen nehmen</button>`}</div>`)).join('') : '<p class="soft">Noch kein Auftrag geschrieben.</p>'}`; act = b('bau', 'Jetzt bauen', 'ok') + b('kopie', 'Auftrag kopieren') + b('spaeter', 'Gerade nicht'); }
  if (i.status === 'bau') { h = (i.round > 1 ? `<span class="tag neu">Runde ${i.round}</span>` : '') + (i.win ? teil(i.win, 'win', `<b>Auftrag von ${esc(i.win.by)}</b>`) : '') + (i.reports || []).filter(r => r.round === i.round - 1).map(repo).join(''); act = b('test', 'Zum Testen freigeben', 'ok') + b('kopie', 'Auftrag kopieren') + b('fertig', 'Ohne Test fertig'); }
  if (i.status === 'test') { const t = i.tests || { ok: 0, neu: 0 }; h = `<span class="tag gut">${t.ok} × kann ins Spiel</span><span class="tag neu">${t.neu} × überarbeiten</span><ol class="soft">${i.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>${(i.reports || []).filter(r => r.round === i.round).map(repo).join('')}`; act = b('fertig', 'Ist im Spiel', 'ok') + b('nochmal', 'Neue Runde') + b('test', 'Testschritte ändern'); }
  if (i.status === 'fertig') h = `${i.version ? `<span class="tag gut">Version ${esc(i.version)}</span>` : ''}<span class="soft">${ago(i.updated)}</span>`;
  if (i.status === 'spaeter') { h = `<p class="soft">Grund: ${esc(i.note)}</p>`; act = b('frei', 'Doch aufs Board') + b('ideeweg', 'Löschen', 'rot'); }
  if (i.status !== 'neu') h += einfaelle(i);
  return `<div class="box"><span class="tag">${KIND[i.kind] || 'Idee'}</span><h3>${esc(i.title)} <span class="soft">Nr. ${i.id}</span></h3><p style="margin:4px 0 8px">${esc(storyText(i))} <span class="soft">(${esc(i.by)})</span></p>${i.due && i.status !== 'idee' ? `<span class="tag ${i.due.late ? 'neu' : ''}">${i.due.late ? 'überfällig seit' : 'fällig bis'} ${i.due.date}</span>` : ''}${h}${act ? `<div class="btns">${act}</div>` : ''}</div>`;
}
function viewWerk() {
  const pts = i => i.votes / (i.effort || 1), S = s => D.ideas.filter(i => i.status === s).sort((a, b) => s === 'idee' ? pts(b) - pts(a) || b.votes - a.votes : s === 'fertig' ? b.updated - a.updated : a.id - b.id);
  const r = D.round, runde = r ? `<div class="box"><h3>Abstimmung im ${r.name}: ${r.left === 1 ? 'letzter Tag' : `noch ${r.left} Tage`}</h3><div class="bar"><i style="width:${Math.round((r.days - r.left + 1) / r.days * 100)}%"></i></div><p class="soft">Takt: am 1. Update und Gewinner nach Vorbereiten, bis 14. vorbereiten, bis 21. bauen, bis Monatsende testen.</p><p class="soft">Endet am ${r.end} um Mitternacht.${r.won ? ` Im ${r.won.month} hat „${esc(r.won.title)}“ gewonnen.` : ''}</p></div>` : '';
  return runde + (D.ideas.length ? '' : '<div class="box"><h3>Noch keine Ideen</h3><p class="soft">Die Kinder reichen sie im Spiel ein, unter „Ziele“ und „Ideenwerkstatt“.</p></div>') + SPALTE.map(([s, n, t]) => { const l = S(s); return l.length ? `<h2>${n}</h2>${t ? `<p class="soft" style="margin:-4px 0 10px">${t}</p>` : ''}${l.map(ideaBox).join('')}` : ''; }).join('');
}
const idea = id => D.ideas.find(i => i.id === +id);
// Fertiger Text zum Weitergeben an die KI, die das Spiel baut
function auftragText(i) {
  const w = i.win || (i.prompts || [])[0], rest = (i.prompts || []).filter(p => !p.pick && p !== w), rep = (i.reports || []).filter(r => r.round >= i.round - 1), Z = [];
  Z.push(`Baue im Spiel „Galopp-Freundinnen“ diese Idee der Kinder ein: ${i.title} (Idee Nr. ${i.id})`, '', i.story ? `User Story: ${storyText(i)}` : `Warum sie sich das wünschen: ${i.why}`); if (w) Z.push('', `Der gewählte Auftrag (von ${w.by}):`, `Was wird gebaut? ${w.was}`, ...(w.wie ? [`Wie sieht es aus? ${w.wie}`] : []), `Fertig ist es, wenn: ${w.fertig}`);
  const ein = (i.notes || []).filter(n => n.status === 'ja'); if (ein.length) Z.push('', 'Angenommene Einfälle aus dem Ticket, bitte alle berücksichtigen:', ...ein.map(n => `- ${n.text} (${n.by})`));
  if (rest.length) Z.push('', 'Weitere Gedanken aus den anderen Aufträgen, soweit sie dazu passen:', ...rest.map(p => `- ${p.was}${p.wie ? ' ' + p.wie : ''}`)); if (rep.length) Z.push('', 'Rückmeldungen aus dem letzten Test:', ...rep.map(r => `- ${r.by} (${r.verdict === 'ok' ? 'passt' : 'überarbeiten'}): ${r.good}${r.bad ? ' Besser machen: ' + r.bad : ''}`));
  Z.push('', 'Wichtig: Es kommt nur etwas dazu, niemand verliert Spielstand oder Inhalte. Veröffentliche es zuerst als Beta-Version und schlage drei bis fünf Testschritte vor, die Kinder verstehen.'); return Z.join('\n');
}
async function copy(t, msg) { let ok = false; try { await navigator.clipboard.writeText(t); ok = true; } catch (e) { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;top:0;left:0;opacity:0'; document.body.appendChild(a); a.select(); a.setSelectionRange(0, 99999); try { ok = document.execCommand('copy'); } catch (e2) { } a.remove(); } toast(ok ? msg : 'Kopieren geht hier nicht. Halte den Text gedrückt und wähle „Kopieren“.'); return ok; }

// ---------- Meldungen: Fehler, Feedback, Fragen (nur Spielleitung) ----------
const MNAME = { fehler: 'Fehler', feedback: 'Feedback', frage: 'Frage' }, MSTAT = { neu: 'neu', bekannt: 'wird repariert', erledigt: 'erledigt', zu: 'beantwortet' };
const SCHLIMM = ['', 'stört ein bisschen', 'nervt sehr', 'kommt nicht weiter'], LAUNE = ['', 'nervt', 'geht so', 'super'];
const LAUNE_T = ['', 'gefällt nicht', 'geht so', 'gefällt'];
const satz = m => m.type === 'fehler' ? `Als ich ${m.a}, ist Folgendes passiert: ${m.b} Eigentlich sollte ${m.c}` : m.type === 'feedback' ? `Ich finde ${m.a}, weil ${m.b}${m.c ? ` Noch besser wäre ${m.c}` : ''}` : `Es geht um ${m.a}: ${m.b}${m.c ? ` Das ist mir wichtig, weil ${m.c}` : ''}`;
function reportBox(m) {
  const b = (a, t, c) => `<button class="btn sm ${c || 'hell'}" data-a="${a}" data-id="${m.id}">${t}</button>`; let act = '';
  if (m.type === 'fehler') act = m.status === 'neu' ? b('mbekannt', 'Bestätigen', 'ok') + b('mfertig', 'Schon repariert') + b('mzu', 'Kein Fehler') + b('mkopie', 'Für die KI kopieren') : m.status === 'bekannt' ? b('mfertig', 'Ist repariert', 'ok') + b('mkopie', 'Für die KI kopieren') + b('mzu', 'Doch kein Fehler') : '';
  else if (m.status === 'neu') act = b('mfertig', m.type === 'frage' ? 'Antworten' : 'Gelesen', 'ok');
  return `<div class="box"><span class="tag">${MNAME[m.type]}</span><span class="tag ${m.status === 'neu' ? 'neu' : 'gut'}">${MSTAT[m.status]}</span>${m.level ? `<span class="tag">${m.type === 'fehler' ? SCHLIMM[m.level] : LAUNE[m.level]}</span>` : ''}<p style="margin:8px 0">${esc(satz(m))}</p><p class="soft">${esc(m.by)}, ${ago(m.created)}${m.same ? ` · ${m.same} × „Habe ich auch“` : ''}${m.due ? ` · Antwort bis ${m.due.date}` : ''}<br>${esc(m.info)}</p>${m.reply ? `<p class="soft">Deine Antwort: ${esc(m.reply)}</p>` : ''}${act ? `<div class="btns">${act}</div>` : ''}</div>`;
}
function viewMeldungen() {
  const L = D.reports || [], S = (n, f) => { const l = L.filter(f); return l.length ? `<h2>${n}</h2>${l.map(reportBox).join('')}` : ''; };
  const U = D.urteile || [], urteil = f => { const z = v => f.list.filter(r => r.level === v).length; return `<div class="box"><h3>${esc(f.n)}</h3>${f.list.length ? `<span class="tag gut">${z(3)} × gefällt</span><span class="tag">${z(2)} × geht so</span><span class="tag neu">${z(1)} × gefällt nicht</span>${f.list.map(r => `<p class="soft"><b>${esc(r.by)}:</b> ${LAUNE_T[r.level]}${r.text ? `. „${esc(r.text)}“` : ''}${r.version === D.version ? '' : ` (in ${esc(r.version)})`}</p>`).join('')}` : '<p class="soft">Noch nicht bewertet</p>'}</div>`; };
  const test = U.length ? `<h2>Neu zum Testen</h2>${U.map(urteil).join('')}` : '';
  return test + (L.length ? S('Neu', m => m.status === 'neu') + S('Wird repariert', m => m.status === 'bekannt') + S('Erledigt', m => m.status === 'erledigt' || m.status === 'zu') : '<div class="box"><h3>Noch keine Meldungen</h3><p class="soft">Die Kinder melden im Spiel Fehler, Feedback und Fragen, unter „Ziele“, „Ideenwerkstatt“, „Neues Ticket“.</p></div>');
}
const report = id => D.reports.find(m => m.id === +id);
const bugText = m => [`Behebe diesen Fehler im Spiel „Galopp-Freundinnen“ (Meldung Nr. ${m.id} von ${m.by}):`, '', satz(m), '', `Wie schlimm: ${SCHLIMM[m.level]}`, `Gemeldet mit: ${m.info}`, m.same ? `Betrifft noch ${m.same} weitere.` : '', '', 'Wichtig: Niemand verliert Spielstand oder Inhalte. Veröffentliche es zuerst als Beta-Version und schlage Testschritte vor, die Kinder verstehen.'].filter((x, i, l) => x || l[i - 1]).join('\n');
const answer = (id, status, title, text, lbl, btn, need) => note(title, text, lbl, '', btn, v => send('/meldung', { id: +id, status, reply: v }, 'Ist per Post unterwegs!'), need);

// ---------- Team (nur Spielleitung) ----------
function viewTeam() {
  const kn = id => (D.players.find(p => p.id === id) || {}).name || '?', ask = D.players.filter(p => p.tester === 'frage');
  return `${LINK ? `<div class="box"><h3>Link für ${esc(LINK.name)}</h3><p class="soft">Den gibt es nur jetzt zu sehen. Wer ihn hat, kann für die zugeordneten Kinder bestätigen. Schick ihn also nur an die richtige Person.</p><div class="code">${esc(location.origin + LINK.path)}</div><div class="btns"><button class="btn ok" data-a="linkkopie">Link kopieren</button><button class="btn hell" data-a="linkweg">Fertig</button></div></div>` : ''}
    <h2>Erwachsene</h2>${D.adults.map(a => `<div class="box"><div class="row top"><div class="grow"><h3>${esc(a.name)}</h3><p class="soft" style="margin:4px 0 8px">${a.admin ? 'Spielleitung · ' : ''}zuletzt da: ${ago(a.seen)}</p>${a.kids.length ? a.kids.map(k => `<span class="tag">${esc(kn(k))}</span>`).join('') : '<span class="soft">Noch kein Kind zugeordnet</span>'}</div></div><div class="btns"><button class="btn sm hell" data-a="person" data-id="${a.id}">Kinder und Name</button><button class="btn sm hell" data-a="neulink" data-id="${a.id}">Neuer Link</button>${a.id === D.me.id ? '' : `<button class="btn sm rot" data-a="personweg" data-id="${a.id}">Entfernen</button>`}</div></div>`).join('')}<div class="btns"><button class="btn" data-a="person">Erwachsene Person hinzufügen</button></div>
    <h2>Testerinnen und Tester</h2>${ask.length ? `<p class="soft">Neue Bewerbung: ${ask.map(p => esc(p.name)).join(', ')}</p>` : ''}<div class="box">${D.players.length ? `<ul class="list">${D.players.map(p => `<li><div class="grow"><b>${esc(p.name)}</b><span class="soft">${p.tester === 'ja' ? 'hat einen Testausweis' : p.tester === 'frage' ? 'möchte testen' : 'testet nicht'}</span></div><button class="btn sm ${p.tester === 'frage' ? 'ok' : 'hell'}" data-a="tester" data-id="${p.id}" data-an="${p.tester === 'ja' ? '' : 1}">${p.tester === 'ja' ? 'Ausweis zurück' : 'Ausweis geben'}</button></li>`).join('')}</ul>` : '<p class="soft">Noch keine Kinder angemeldet.</p>'}</div>
    <p class="soft">${D.betaUrl ? `Die Beta läuft unter <a href="${esc(D.betaUrl)}" target="_blank" rel="noopener">${esc(D.betaUrl)}</a>.` : 'Es ist noch keine Beta eingerichtet. Wie das geht, steht im Admin-Handbuch.'}</p>`;
}
// ---------- Versionen und Schalter (nur Spielleitung) ----------
function viewVersionen() {
  const V = [...new Set(D.features.map(f => f.v))].reverse(), off = D.features.filter(f => f.key && !f.on);
  return `<h2>Versionen und Tickets</h2><p class="soft">Gerade läuft Version ${esc(D.version)}. Bewährt sich etwas nicht, schaltest du es hier aus. Spielstände bleiben dabei erhalten. Alles ohne Schalter lässt sich nur mit einer neuen Version zurückbauen. Dafür reicht die Ticketnummer.</p>
    ${off.length ? `<div class="warn">Ausgeschaltet: ${off.map(f => `<b>${esc(f.n)}</b>`).join(', ')}</div>` : ''}
    ${V.map((v, i) => `<details class="box" ${i ? '' : 'open'}><summary><b>Version ${esc(v)}</b> <span class="soft">${D.features.filter(f => f.v === v).length === 1 ? 'ein Ticket' : D.features.filter(f => f.v === v).length + ' Tickets'}</span></summary><ul class="list">${D.features.filter(f => f.v === v).map(f => `<li><div class="grow"><b>${esc(f.n)} <span class="tag">GF-${f.id}</span></b><span class="soft">${esc(f.d)}</span></div>${f.key ? `<button class="btn sm ${f.on ? 'hell' : 'ok'}" data-a="schalter" data-id="${f.key}">${f.on ? 'Ausschalten' : 'Einschalten'}</button>` : ''}</li>`).join('')}</ul></details>`).join('')}`;
}
function personForm(id) {
  const a = D.adults.find(x => x.id === id) || { name: '', kids: [] };
  sheet(`<h2>${id ? esc(a.name) : 'Neue Person'}</h2><label>Name, wie die Kinder ihn kennen<input name="name" maxlength="24" value="${esc(a.name)}" autocomplete="off" placeholder="zum Beispiel Mama oder Caro"></label><label>Bestätigt Aufgaben für</label><div class="pick" data-multi>${D.players.map(p => `<button type="button" data-v="${p.id}" class="${a.kids.includes(p.id) ? 'on' : ''}">${esc(p.name)}</button>`).join('') || '<span class="soft">Noch keine Kinder angemeldet.</span>'}</div><div class="btns"><button class="btn ok">Speichern</button><button type="button" class="btn hell" data-a="zu">Abbrechen</button></div>`,
    f => send('/person', { id, name: f.name.value, kids: [...f.querySelectorAll('[data-multi] .on')].map(e => e.dataset.v) }, id ? 'Gespeichert.' : 'Angelegt. Jetzt den Link weitergeben.').then(r => { if (r && !id) scrollTo(0, 0); return r; }));
}

let drawn = ''; function draw() {
  if (!D) return; const open = D.kids.reduce((a, k) => a + k.open.length, 0), T = [['kinder', 'Kinder', open]]; if (D.me.admin) T.push(['werk', 'Werkstatt', D.ideas.filter(i => i.status === 'neu').length + D.ideas.reduce((a, i) => a + (i.notes || []).filter(n => n.status === 'offen').length, 0)], ['post', 'Post', (D.reports || []).filter(m => m.status === 'neu').length], ['team', 'Team', D.players.filter(p => p.tester === 'frage').length], ['versionen', 'Versionen', 0]);
  $('who').textContent = `Hallo ${D.me.name}!`; const n = $('tabs'); n.hidden = T.length < 2; n.innerHTML = T.map(([k, t, c]) => `<button data-a="tab" data-id="${k}" class="${TAB === k ? 'on' : ''}">${t}${c ? `<em>${c}</em>` : ''}</button>`).join(''); document.title = (open ? `(${open}) ` : '') + 'Galopp für Eltern';
  const same = drawn === TAB, det = [...document.querySelectorAll('#main details')].map(e => e.open); drawn = TAB; $('main').innerHTML = (TAB === 'werk' ? viewWerk() : TAB === 'post' ? viewMeldungen() : TAB === 'team' ? viewTeam() : TAB === 'versionen' ? viewVersionen() : viewKinder()) + `<p class="soft" style="margin-top:30px">Galopp-Freundinnen ${esc(D.version || '')}. Tipp: Leg dir diese Seite auf den Home-Bildschirm.</p>`; if (same) [...document.querySelectorAll('#main details')].forEach((e, i) => { e.open = !!det[i]; }); // aufgeklappt bleibt aufgeklappt
}
const note = (title, text, lbl, val, btn, go, need) => sheet(`<h2>${title}</h2>${text ? `<p class="soft">${text}</p>` : ''}<label>${lbl}<textarea name="n" maxlength="400">${esc(val || '')}</textarea></label><div class="btns"><button class="btn ok">${btn}</button><button type="button" class="btn hell" data-a="zu">Abbrechen</button></div>`, f => { const v = f.n.value.trim(); if (need && !v) { toast(need); return null; } return go(v); });
const ask = (title, text, btn, go) => sheet(`<h2>${title}</h2><p>${text}</p><div class="btns"><button class="btn">${btn}</button><button type="button" class="btn hell" data-a="zu">Abbrechen</button></div>`, go);
const DO = {
  tab: id => { TAB = id; draw(); scrollTo(0, 0); }, zu: shut,
  mbekannt: id => answer(id, 'bekannt', 'Fehler bestätigen', 'Alle Kinder sehen ihn dann unter „Bekannte Fehler“.', 'Nachricht dazu (freiwillig)', 'Bestätigen'),
  mzu: id => answer(id, 'zu', 'Kein Fehler', 'Erkläre kurz, warum das so sein soll.', 'Deine Antwort', 'Abschicken', 'Schreib kurz dazu, warum.'),
  mfertig: id => { const m = report(id); answer(id, 'erledigt', m.type === 'frage' ? 'Antworten' : m.type === 'fehler' ? 'Repariert' : 'Gelesen', esc(satz(m)), m.type === 'frage' ? 'Deine Antwort' : 'Nachricht dazu (freiwillig)', 'Abschicken', m.type === 'frage' ? 'Eine Frage braucht eine Antwort.' : ''); },
  mkopie: id => copy(bugText(report(id)), 'Kopiert. Jetzt in den Chat einfügen.'),
  ja: id => send('/haken', { id: +id, ok: true }, 'Bestätigt! Der Stern ist per Post unterwegs.'),
  nein: (id, e) => note('Noch nicht ganz', `„${esc(e.dataset.t)}“ kann danach gleich noch einmal gemeldet werden.`, 'Was fehlt noch? (freiwillig)', '', 'Zurückgeben', v => send('/haken', { id: +id, ok: false, note: v.slice(0, 160) }, 'Zurückgegeben.')),
  lob: (id, e) => { const k = D.kids.find(x => x.id === e.dataset.kid); sheet(`<h2>Überraschungsstern</h2><p class="soft">für ${esc(k.name)}</p><label>Wofür?<small>Ein konkreter Satz ist das eigentliche Geschenk.</small><input name="t" maxlength="120" autocomplete="off" placeholder="Du hast heute von allein den Tisch gedeckt"></label><label>Für welchen Raum?</label>${pick('room', chips(), '')}<label>Wie viele?</label>${pick('stars', [[1, '★'], [2, '★★'], [3, '★★★']], 1)}<div class="btns"><button class="btn ok">Verschenken</button><button type="button" class="btn hell" data-a="zu">Abbrechen</button></div>`, f => send('/lob', { kid: k.id, text: f.t.value, stars: +picked(f, 'stars'), room: picked(f, 'room') || guess(f.t.value) }, 'Ist per Post unterwegs!')); },
  neu: (id, e) => taskForm(e.dataset.kid), edit: (id, e) => taskForm(e.dataset.kid, D.kids.find(k => k.id === e.dataset.kid).tasks.find(t => t.id === +id)),
  taskweg: () => { const s = $('sheet').dataset; send('/aufgabe', { kid: s.kid, id: +s.id, weg: 1 }, 'Aufgabe gelöscht. Verdiente Sterne bleiben.').then(r => { if (r) shut(); }); },
  frei: id => { const i = idea(id); sheet(`<h2>${esc(i.title)}</h2><p class="soft">${esc(i.why)}</p>${i.status === 'neu' ? `<label>Name auf dem Board<input name="t" maxlength="60" value="${esc(i.title)}"></label>` : ''}<label>Wie viel Aufwand ist das?</label>${pick('e', HUF3, i.effort || 1)}<label>Nachricht dazu (freiwillig)<input name="n" maxlength="400" value="${esc(i.status === 'spaeter' ? '' : i.note)}" autocomplete="off"></label><div class="btns"><button class="btn ok">${i.status === 'idee' ? 'Speichern' : 'Aufs Board'}</button><button type="button" class="btn hell" data-a="zu">Abbrechen</button></div>`, f => send('/idee', Object.assign({ id: i.id, status: 'idee', effort: +picked(f, 'e'), note: f.n.value }, f.t ? { title: f.t.value } : {}), i.status === 'idee' ? 'Gespeichert.' : 'Ist auf dem Board!')); },
  spaeter: id => note('Gerade nicht', 'Alle sehen den Grund. Ein ehrlicher Satz reicht. Bausteine und Münzen aus dem Topf gehen zurück.', 'Warum gerade nicht?', '', 'Zurückstellen', v => send('/idee', { id: +id, status: 'spaeter', note: v }, 'Zurückgestellt.'), 'Schreib einen kurzen Grund dazu.'),
  ideeweg: id => ask('Idee löschen?', `„${esc(idea(id).title)}“ ist danach weg, auch für das Kind, das sie eingereicht hat. Meist ist „Gerade nicht“ mit einem Grund freundlicher.`, 'Löschen', () => send('/idee', { id: +id, weg: 1 }, 'Gelöscht.')),
  vor: id => ask('Als Nächstes vorbereiten?', `Für „${esc(idea(id).title)}“ schreiben die Kinder jetzt Aufträge und füllen den Topf. Alle bekommen Post.`, 'Los', () => send('/idee', { id: +id, status: 'auftrag' }, 'Die Vorbereitung läuft.')),
  einfallja: id => send('/einfall', { id: +id, ok: true }, 'Angenommen und ins Ticket geschrieben.'),
  einfallnein: id => note('Passt noch nicht', 'Das Kind bekommt deine Antwort per Post und kann einen neuen Einfall schreiben.', 'Warum passt er noch nicht?', '', 'Antworten', v => send('/einfall', { id: +id, ok: false, reply: v.slice(0, 160) }, 'Antwort ist unterwegs.'), 'Schreib einen kurzen Grund dazu.'),
  wahl: id => send('/auftrag', { id: +id }, 'Ausgewählt.'),
  bau: id => { const i = idea(id), w = i.prompts.find(p => p.pick), miss = [i.pot.n < i.pot.goal && 'Der Topf ist noch nicht voll.', !w && (i.prompts.length ? 'Es ist noch kein Auftrag ausgewählt.' : 'Es gibt noch keinen Auftrag.')].filter(Boolean); ask('Jetzt bauen?', `${miss.length ? miss.join(' ') + ' Du kannst trotzdem starten.' : 'Topf voll, Auftrag gewählt: Es kann losgehen.'} Den Auftrag für die KI kannst du danach kopieren.`, 'Jetzt bauen', () => send('/idee', { id: i.id, status: 'bau' }, 'Ist in Arbeit.')); },
  kopie: id => copy(auftragText(idea(id)), 'Auftrag kopiert. Jetzt bei Claude einfügen.'),
  test: id => { const i = idea(id); note(i.status === 'test' ? 'Testschritte ändern' : 'Zum Testen freigeben', 'Alle mit Testausweis bekommen Post. Die Beta sollte also schon laufen.', 'Was soll geprüft werden? Ein Schritt pro Zeile.', i.steps.join('\n'), i.status === 'test' ? 'Speichern' : 'Freigeben', v => send('/idee', { id: i.id, status: 'test', steps: v.split('\n').map(s => s.trim()).filter(Boolean) }, i.status === 'test' ? 'Gespeichert.' : 'Der Test läuft.'), 'Trag mindestens einen Schritt ein.'); },
  nochmal: id => note('Neue Runde', 'Die Rückmeldungen kommen in den nächsten Auftrag.', 'Nachricht an das Testteam (freiwillig)', '', 'Überarbeiten', v => send('/idee', { id: +id, status: 'bau', note: v }, 'Neue Runde gestartet.')),
  fertig: id => sheet(`<h2>Ist im Spiel</h2><p class="soft">Alle bekommen Post, und das ganze Team wird genannt.</p><label>Ab welcher Version?<input name="v" maxlength="20" autocomplete="off" placeholder="zum Beispiel 3.3.0"></label><div class="btns"><button class="btn ok">Fertig melden</button><button type="button" class="btn hell" data-a="zu">Abbrechen</button></div>`, f => send('/idee', { id: +id, status: 'fertig', version: f.v.value, note: '' }, 'Gefeiert!')),
  schalter: id => { const f = D.features.find(x => x.key === id); if (!f.on) return send('/funktion', { key: id, on: true }, `${f.n} ist wieder an.`); ask(`${esc(f.n)} ausschalten?`, `${esc(f.aus)} Das gilt für alle Kinder, sobald ihr Handy die App neu öffnet. Sag ihnen am besten vorher, warum.`, 'Ausschalten', () => send('/funktion', { key: id, on: false }, `${f.n} ist aus.`)); },
  person: id => personForm(id || ''), neulink: id => ask('Neuer Link?', 'Der bisherige Link dieser Person funktioniert danach nicht mehr.', 'Neuen Link erstellen', () => send('/person', { id, link: 1 }).then(r => { if (r && id === D.me.id && r.link) { KEY = r.link.path.split('#')[1]; ls.set(KEY); history.replaceState(null, '', '#' + KEY); } scrollTo(0, 0); return r; })),
  personweg: id => ask('Person entfernen?', `${esc(D.adults.find(a => a.id === id).name)} kann danach nichts mehr bestätigen. Verdiente Sterne bleiben.`, 'Entfernen', () => send('/person', { id, weg: 1 }, 'Entfernt.')),
  tester: (id, e) => send('/tester', { kid: id, an: !!e.dataset.an }, e.dataset.an ? 'Der Testausweis ist unterwegs.' : 'Ausweis zurückgenommen.'),
  linkkopie: () => copy(location.origin + LINK.path, 'Link kopiert.'), linkweg: () => { LINK = null; draw(); }
};
document.addEventListener('click', e => {
  if (e.target === $('sheet')) return; const p = e.target.closest('.pick button');
  if (p) { const box = p.parentElement; if (box.hasAttribute('data-multi')) p.classList.toggle('on'); else box.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === p)); if (box.dataset.p === 'room') { box.dataset.hand = 1; sugs(p.dataset.v); } if (box.dataset.p === 'sug') { const f = p.closest('form'), r = ROOMS.find(x => x[2].some(i => i[0] === p.dataset.v)), s = r[2].find(i => i[0] === p.dataset.v); f.title.value = s[0]; setRoom(r[0]); f.querySelectorAll('[data-p=stars] button').forEach(b => b.classList.toggle('on', +b.dataset.v === s[1])); $('hint').innerHTML = ''; } return; }
  const b = e.target.closest('[data-a]'); if (b && DO[b.dataset.a]) { e.preventDefault(); DO[b.dataset.a](b.dataset.id, b); }
});
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target; if (f.dataset.f === 'key') { KEY = f.k.value.trim().split('#').pop(); if (KEY) { ls.set(KEY); history.replaceState(null, '', '#' + KEY); load(true); } return; }
  if (!onSheet) return; const b = f.querySelector('.btn:not([type=button])'); b.disabled = true; const r = await onSheet(f); b.disabled = false; if (r) shut();
});
document.addEventListener('input', e => { const rp = document.querySelector('#sheet [data-p=room]'); if (rp && !rp.dataset.hand && (e.target.name === 'title' || e.target.name === 't')) setRoom(guess(e.target.value)); if (e.target.name === 'title' && $('hint')) { const t = hint(e.target.value); $('hint').innerHTML = t ? `<p class="warn">${esc(t)}</p>` : ''; } });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('sheet').hidden) shut(); });
window.addEventListener('hashchange', () => { const k = location.hash.slice(1); if (k && k !== KEY) { KEY = k; ls.set(k); load(true); } });
const idle = () => !document.hidden && $('sheet').hidden && !/INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || '');
document.addEventListener('visibilitychange', () => { if (idle()) load(); }); setInterval(() => { if (idle() && D) load(); }, 30000);
load(true);
