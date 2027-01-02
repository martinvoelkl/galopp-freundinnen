'use strict';
// ===================== Meldungen: Fehler, Feedback, Fragen an die Entwickler =====================
// Wie die User Story hat jede Meldung einen festen Satzbau. So steht alles drin, was man zum Antworten braucht.
const MTYPE = {
  idee: { n: 'Idee', d: 'Du wünschst dir etwas Neues. Darüber wird abgestimmt.', ico: 'birne', c: '#ffc53d' },
  fehler: { n: 'Fehler', d: 'Etwas klappt nicht. Er wird repariert, ohne Abstimmung.', ico: 'hammer', c: '#e0588a', h: 'Fehler melden', story: 'Erzähl so, dass man es nachmachen kann:',
    f: [['a', 'Als ich …', 160, 'im Turmrennen zweimal gesprungen bin'], ['b', 'ist Folgendes passiert:', 400, 'Mein Pferd ist im Zaun stecken geblieben.'], ['c', 'Eigentlich sollte …', 300, 'es über den Zaun springen.']], lv: ['Wie schlimm ist es?', ['Stört ein bisschen', 'Nervt sehr', 'Ich komme nicht weiter'], 1] },
  feedback: { n: 'Feedback', d: 'Du sagst, wie du etwas findest, das es schon gibt.', ico: 'heart', c: '#ff5fa2', h: 'Dein Feedback', story: 'Lob zählt genauso wie Kritik:',
    f: [['a', 'Ich finde …', 160, 'das Riesenhaus richtig toll'], ['b', 'weil …', 400, 'jeder Raum anders aussieht'], ['c', 'Noch besser wäre … (freiwillig)', 300, 'ein Raum für die Katzen']], lv: ['Dein Gefühl dazu', ['Nervt', 'Geht so', 'Super'], 3] },
  frage: { n: 'Frage an die Entwickler', d: 'Du möchtest etwas wissen oder etwas sagen.', ico: 'feder', c: '#3a6ad0', h: 'An die Entwickler', story: 'Die Antwort kommt per Post:',
    f: [['a', 'Es geht um …', 160, 'die Fohlen'], ['b', 'Meine Frage oder Nachricht:', 400, 'Wie lange dauert es, bis ein Fohlen groß ist?'], ['c', 'Das ist mir wichtig, weil … (freiwillig)', 300, 'ich es beim Rennen dabeihaben will']] }
};
const deviceInfo = () => { const u = navigator.userAgent; return `${/iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) ? 'iPad' : /Android/.test(u) ? 'Android' : 'Computer'} · ${innerWidth}×${innerHeight}`; };

function wTicket() {
  const m = modal(`<h2>Neues Ticket</h2><p class="center muted" style="margin:0">Was möchtest du loswerden?</p><div class="wtypes">${Object.entries(MTYPE).map(([k, t]) => `<button data-m="${k}"><span class="ic">${ico(t.ico, t.c)}</span><span><b>${t.n}</b><small>${t.d}</small></span></button>`).join('')}</div>
    <div class="acts"><button class="btn ghost sm" data-m="x">Abbrechen</button></div>`, { on: k => { if (k === 'idee') setTimeout(wNew, 0); else if (MTYPE[k]) setTimeout(() => wReport(k), 0); } });
  return m;
}
function wReport(type) {
  const t = MTYPE[type];
  modal(`<h2>${t.h}</h2><p class="center muted" style="margin:0">${t.story}</p>${t.f.map(([k, l, mx, ph]) => `<label class="fl">${l}<textarea class="field" id="wm-${k}" rows="2" maxlength="${mx}" placeholder="${ph}"></textarea></label>`).join('')}
    ${t.lv ? `<div class="fl">${t.lv[0]}</div><div class="wkinds">${t.lv[1].map((n, x) => `<button class="chip ${x + 1 === t.lv[2] ? 'on' : ''}" data-m="lv" data-v="${x + 1}">${n}</button>`).join('')}</div>` : ''}
    <p class="muted small" style="margin:8px 0 0">${type === 'fehler' ? 'Dein Gerät und die Version werden mitgeschickt. Wird der Fehler bestätigt, hast du im nächsten Monat eine Stimme mehr (einmal pro Monat).' : 'Das liest nur die Spielleitung.'} Antwort innerhalb von ${WK.d.rules.answer} Tagen.</p>
    <div class="acts"><button class="btn sun" data-m="go">Abschicken</button><button class="btn ghost sm" data-m="x">Abbrechen</button></div>`, { cls: 'wide', dismiss: false, on: (k, b, m) => {
    if (k === 'lv') { m.querySelectorAll('.wkinds .chip').forEach(e => e.classList.toggle('on', e === b)); return false; } if (k !== 'go') return;
    const v = n => m.querySelector('#wm-' + n).value.trim(), need = type === 'fehler' ? ['a', 'b', 'c'] : ['a', 'b']; if (need.some(n => !v(n))) { toast('Füll den Satz noch zu Ende aus.'); return false; }
    const on = m.querySelector('.wkinds .on');
    return wSend(m, b, 'werk/meldung', { type, a: v('a'), b: v('b'), c: v('c'), level: on ? +on.dataset.v : 0, info: deviceInfo() }, 'Danke! Das ist bei der Spielleitung.');
  } });
}
const mSatz = r => r.type === 'fehler' ? `<b>Als ich</b> ${esc(r.a)}, <b>ist Folgendes passiert:</b> ${esc(r.b)} <b>Eigentlich sollte</b> ${esc(r.c)}` : r.type === 'feedback' ? `<b>Ich finde</b> ${esc(r.a)}, <b>weil</b> ${esc(r.b)}${r.c ? ` <b>Noch besser wäre</b> ${esc(r.c)}` : ''}` : `<b>Es geht um</b> ${esc(r.a)}: ${esc(r.b)}${r.c ? ` <b>Das ist mir wichtig, weil</b> ${esc(r.c)}` : ''}`;
const mStand = r => r.status === 'neu' ? (r.due && r.due.late ? 'Antwort dauert etwas länger' : `Antwort bis ${r.due ? r.due.date : ''}`) : r.status === 'bekannt' ? 'wird repariert' : r.status === 'zu' ? 'beantwortet' : r.type === 'fehler' ? 'repariert' : r.type === 'frage' ? 'beantwortet' : 'gelesen';
const mCard = (r, known) => `<div class="card wrep2 wstory"><span class="wtag">${MTYPE[r.type].n}</span><span class="wtag ${r.status === 'neu' ? 'due' : 'ok'}">${mStand(r)}</span>${r.same ? `<span class="wtag my">${r.same} × „Habe ich auch“</span>` : ''}<p>${mSatz(r)}</p>${r.reply ? `<p class="small"><b>Spielleitung:</b> ${esc(r.reply)}</p>` : ''}${known && !r.mine ? `<p class="small muted">von ${esc(r.by)}</p>${r.me ? '<span class="wtag my">Das hast du auch gemeldet</span>' : `<button class="btn sm ghost wsame" data-a="wauch" data-v="${r.id}">Habe ich auch</button>`}` : ''}</div>`;
// Unter dem Board: bekannte Fehler für alle, darunter die eigenen Meldungen
function reportsHtml(d) {
  const L = d.reports || [], known = L.filter(r => r.type === 'fehler' && r.status === 'bekannt'), mine = L.filter(r => (r.mine || r.me) && !known.includes(r)).slice(0, 8);
  return `${known.length ? `<h3 class="sub">Bekannte Fehler</h3>${known.map(r => mCard(r, true)).join('')}` : ''}${mine.length ? `<h3 class="sub">Deine Meldungen</h3>${mine.map(r => mCard(r)).join('')}` : ''}`;
}

// ---------- Nur Beta: Neu zum Testen ----------
const URTEIL = [[3, 'Gefällt mir'], [2, 'Geht so'], [1, 'Gefällt mir nicht']];
function testenHtml(d) {
  const L = d.testen || []; if (!L.length) return '';
  return `<h3 class="sub">Neu zum Testen <small>${L.filter(f => f.level).length} von ${L.length} bewertet</small></h3>${L.map(f => `<div class="card wrep2"><b class="f">${esc(f.n)}</b><p class="muted">${esc(f.d)}</p><div class="wkinds">${URTEIL.map(([v, n]) => `<button class="chip ${f.level === v ? 'on' : ''}" aria-pressed="${f.level === v}" data-a="wurteil" data-v="${f.id}:${v}">${n}</button>`).join('')}</div>${f.text ? `<p class="small"><b>Dein Satz:</b> ${esc(f.text)}</p>` : ''}${f.level ? `<button class="btn sm ghost wsame" data-a="wsatz" data-v="${f.id}">${f.text ? 'Satz ändern' : 'Satz dazu schreiben'}</button>` : ''}</div>`).join('')}`;
}
function wSatz(id) {
  const f = (WK.d.testen || []).find(o => o.id === id); if (!f) return;
  modal(`<h2>${esc(f.n)}</h2><p class="center muted" style="margin:0">Was ist gut daran? Was sollte anders sein?</p><label class="fl">Dein Satz<textarea class="field" id="wm-satz" rows="3" maxlength="300">${esc(f.text)}</textarea></label>
    <div class="acts"><button class="btn sun" data-m="go">Speichern</button><button class="btn ghost sm" data-m="x">Abbrechen</button></div>`, { cls: 'wide', dismiss: false, on: (k, b, m) => { if (k !== 'go') return; return wSend(m, b, 'werk/urteil', { id, text: m.querySelector('#wm-satz').value.trim() }, 'Gespeichert. Danke!'); } });
}
