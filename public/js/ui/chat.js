'use strict';
// ===================== 2.1: Eigene Nachrichten zwischen den Freundinnen =====================
// Jede Freundschaft hat ihren eigenen Verlauf, den nur die beiden sehen. Er liegt auf eurem eigenen Server.
const CHAT = { open: false, f: null, // f = Freundin, mit der gerade geschrieben wird
  msgs: [], friendRead: 0, timer: 0, more: false, busy: false, m: null };
const CHAT_MAXLEN = 300;
function chatDay(t) {
  const d = new Date(t), k = d.toLocaleDateString('sv-SE'), td = new Date(), y = new Date(td.getTime() - 864e5);
  if (k === td.toLocaleDateString('sv-SE')) return 'Heute';
  if (k === y.toLocaleDateString('sv-SE')) return 'Gestern';
  return d.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' });
}
function chatListHtml() {
  if (!CHAT.msgs.length) return `<div class="cempty"><span class="ic big">${ico('chat')}</span><p>Noch keine Nachrichten. Schreib ${esc(CHAT.f.name)} doch etwas Nettes!</p></div>`;
  let h = CHAT.more ? '<button class="btn ghost sm cmore">Ältere Nachrichten</button>' : '', day = '';
  const lastMine = [...CHAT.msgs].reverse().find(m => m.me);
  CHAT.msgs.forEach(m => {
    const dd = chatDay(m.t); if (dd !== day) { day = dd; h += `<div class="cday"><span>${esc(dd)}</span></div>`; }
    const txt = esc(m.text).replace(/\n/g, '<br>');
    h += `<div class="cm ${m.me ? 'me' : 'her'}${m.stk && !txt ? ' only' : ''}">${m.stk ? `<span class="cstk">${ico(m.stk, '#ff5fa2')}</span>` : ''}${txt ? `<span class="ct">${txt}</span>` : ''}<i>${new Date(m.t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}${m === lastMine && CHAT.friendRead >= m.id ? ' · gelesen' : ''}</i></div>`;
  });
  return h;
}
function chatRender(keepPos) {
  const m = CHAT.m; if (!m) return; const L = m.querySelector('.clist'), atEnd = L.scrollHeight - L.scrollTop - L.clientHeight < 80, old = L.scrollHeight;
  L.innerHTML = chatListHtml();
  if (keepPos === 'top') L.scrollTop = L.scrollHeight - old; else if (atEnd || keepPos === 'end') L.scrollTop = L.scrollHeight;
}
function chatAdd(list) { const ids = new Set(CHAT.msgs.map(x => x.id)); list.forEach(x => { if (!ids.has(x.id)) CHAT.msgs.push(x); }); CHAT.msgs.sort((a, b) => a.id - b.id); }
async function chatPoll(first) {
  if (!CHAT.open || CHAT.busy || document.hidden) return;
  CHAT.busy = true; const id = CHAT.f.id;
  try {
    const last = CHAT.msgs.length ? CHAT.msgs[CHAT.msgs.length - 1].id : 0;
    const r = await api('GET', '/api/chat' + forFriend(CHAT.f) + (first || !last ? '' : '&after=' + last)); if (id !== CHAT.f.id) { CHAT.busy = false; return; }
    const before = CHAT.msgs.length, fr = CHAT.friendRead;
    if (first) { CHAT.msgs = r.msgs; CHAT.more = !!r.more; } else chatAdd(r.msgs);
    CHAT.friendRead = r.friendRead || 0;
    if (first || CHAT.msgs.length !== before || fr !== CHAT.friendRead) chatRender(first ? 'end' : null);
    if (!first && CHAT.msgs.length > before && CHAT.msgs[CHAT.msgs.length - 1].me === false) SFX.pop();
    chatMarkRead();
  } catch (e) { if (first) { CHAT.m.querySelector('.clist').innerHTML = `<p class="muted center small">${esc(e.message)}</p>`; } }
  CHAT.busy = false;
}
function chatMarkRead() {
  const lastHer = [...CHAT.msgs].reverse().find(m => !m.me); if (!lastHer || (CHAT.readId || 0) >= lastHer.id) { const f = friendBy(CHAT.f.id); if (f && f.chatN) { f.chatN = 0; setChats(); updTop(); } return; }
  CHAT.readId = lastHer.id;
  api('POST', '/api/chat/read', { id: lastHer.id, f: CHAT.f.id }).then(r => { setChats(r.chats); updTop(); }).catch(() => { });
}
async function chatSend(text, stk) {
  text = (text || '').replace(/\n{3,}/g, '\n\n').trim();
  if (!text && !stk) return false;
  if ([...text].length > CHAT_MAXLEN) { toast(`Höchstens ${CHAT_MAXLEN} Zeichen.`); return false; }
  try {
    const r = await api('POST', '/api/chat', { text, stk: stk || null, f: CHAT.f.id });
    chatAdd([r.msg]); setXp(r.f, r.friendship); chatRender('end'); SFX.mail();
    track('chat'); S.mis.prog.letters = (S.mis.prog.letters || 0) + 1;
    chron('chat1', `Erste eigene Nachricht an ${CHAT.f.name}`, 'chat'); checkFriendMilestones(); checkBadges(); save();
    return true;
  } catch (e) { toast(e.message); return false; }
}
function openChat(fid) {
  if (!NET.token) return toast('Ohne Verbindung zum Server geht das gerade nicht.');
  if (!NET.friend) return toast('Verbinde dich zuerst mit deiner Freundin.');
  if (CFG.chat === false) return toast('Nachrichten sind auf diesem Server ausgeschaltet.');
  CHAT.f = friendBy(fid) || NET.friend; const f = CHAT.f.name; CHAT.open = true; CHAT.busy = false; CHAT.msgs = []; CHAT.friendRead = 0; CHAT.readId = 0;
  modal(`<div class="chead"><canvas class="chav" width="104" height="104"></canvas><div class="grow"><b class="f">${esc(f)}</b><span class="muted small">Nur ihr zwei könnt das lesen.</span></div><button class="icb cclose" data-m="x" aria-label="Schließen">${ico('back')}</button></div>
    <div class="clist"><p class="muted center small">Nachrichten werden geladen …</p></div>
    <div class="cpick cq" hidden><b class="small">Bausteine – tippen zum Einfügen</b><div class="lpick">${LETTER.lines.map((x, i) => `<button class="chip" data-q="${i}">${esc(x)}</button>`).join('')}</div></div>
    <div class="cpick cs" hidden><b class="small">Sticker – tippen zum Schicken</b><div class="lpick">${LETTER.stickers.map(s => `<button class="chip" data-s="${s}" aria-label="Sticker">${ico(s, '#ff5fa2')}</button>`).join('')}</div></div>
    <div class="cbar"><button class="icb cbq" aria-label="Bausteine">${ico('book')}</button><button class="icb cbs" aria-label="Sticker">${ico('heart', '#ff5fa2')}</button>
      <textarea class="cin" rows="1" maxlength="${CHAT_MAXLEN}" enterkeyhint="send" placeholder="Nachricht an ${esc(f)}" aria-label="Nachricht"></textarea>
      <button class="icb csend" aria-label="Senden">${ico('send', '#e8457a')}</button></div>
    <div class="ccount muted small"></div>`, {
    cls: 'chatm', now: true, dismiss: false,
    open: m => {
      CHAT.m = m;
      const av = m.querySelector('.chav').getContext('2d'); drawGirl(av, 52, 56, .95, friendLook(CHAT.f), { t: 1 });
      const inp = m.querySelector('.cin'), cnt = m.querySelector('.ccount'), q = m.querySelector('.cq'), sp = m.querySelector('.cs');
      const grow = () => { inp.style.height = 'auto'; inp.style.height = Math.min(120, inp.scrollHeight) + 'px'; const n = [...inp.value].length; cnt.textContent = n > CHAT_MAXLEN - 60 ? `${n} / ${CHAT_MAXLEN}` : ''; };
      const send = async () => { const v = inp.value; if (!v.trim()) return; inp.disabled = true; const ok = await chatSend(v); inp.disabled = false; if (ok) { inp.value = ''; grow(); q.hidden = true; } inp.focus(); };
      inp.addEventListener('input', grow);
      inp.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); send(); } });
      m.addEventListener('click', e => {
        const t = e.target;
        if (t.closest('.csend')) return send();
        if (t.closest('.cbq')) { q.hidden = !q.hidden; sp.hidden = true; return; }
        if (t.closest('.cbs')) { sp.hidden = !sp.hidden; q.hidden = true; return; }
        const qb = t.closest('[data-q]'); if (qb) { const s = LETTER.lines[+qb.dataset.q]; inp.value = (inp.value.trim() ? inp.value.trimEnd() + ' ' : '') + s; grow(); inp.focus(); return; }
        const sb = t.closest('[data-s]'); if (sb) { sp.hidden = true; chatSend('', sb.dataset.s); return; }
        if (t.closest('.cmore')) { const first = CHAT.msgs[0]; if (!first) return; api('GET', '/api/chat' + forFriend(CHAT.f) + '&before=' + first.id).then(r => { chatAdd(r.msgs); CHAT.more = r.msgs.length >= 60; chatRender('top'); }).catch(err => toast(err.message)); }
      });
      // iPhone: Tastatur verkleinert den sichtbaren Bereich – das Fenster passt sich an
      const vv = window.visualViewport;
      CHAT.fit = () => { if (!vv || !m.isConnected) return; m.style.top = vv.offsetTop + 'px'; m.style.height = vv.height + 'px'; m.style.bottom = 'auto'; const L = m.querySelector('.clist'); L.scrollTop = L.scrollHeight; };
      if (vv) { vv.addEventListener('resize', CHAT.fit); vv.addEventListener('scroll', CHAT.fit); }
      chatPoll(true); clearInterval(CHAT.timer); CHAT.timer = setInterval(() => chatPoll(false), 4000);
    },
    close: () => { CHAT.open = false; CHAT.m = null; clearInterval(CHAT.timer); const vv = window.visualViewport; if (vv && CHAT.fit) { vv.removeEventListener('resize', CHAT.fit); vv.removeEventListener('scroll', CHAT.fit); } updTop(); if (G.mode === 'hub' && TAB === 'friend') rerender(); }
  });
}
Object.assign(ACT_EXTRA, { fchat: () => openChat() });
