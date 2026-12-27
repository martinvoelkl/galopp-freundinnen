'use strict';
// ===================== Verbindung zum Server =====================
const NET = {
  token: lsGet('gf-token', null), id: lsGet('gf-id', null), code: lsGet('gf-code', ''), rev: lsGet('gf-rev', 0),
  online: true, me: null, chatN: 0, tn: null, inbox: [],
  friends: [], friend: null, sel: lsGet('gf-friend', null), req: { in: [], out: [] }, max: 10, wk: null, raid: null, // friends = alle Freundinnen, friend = die gerade ausgewählte
  inboxN: 0, limits: {}, syncT: 0, syncing: false, weekT: 0
};
async function api(method, path, body) {
  const h = { 'Content-Type': 'application/json' }; if (NET.token) h.Authorization = 'Bearer ' + NET.token;
  let r;
  try { r = await fetch(path, { method, headers: h, body: body ? JSON.stringify(body) : undefined, cache: 'no-store' }); }
  catch (e) { NET.online = false; const err = new Error('Keine Verbindung zum Server – du spielst gerade offline.'); err.offline = true; throw err; }
  NET.online = true;
  let j = {}; try { j = await r.json(); } catch (e) { }
  if (!r.ok) { const e = new Error(j.error || ('Fehler ' + r.status)); e.status = r.status; throw e; }
  return j;
}
// ---------- Freundinnen ----------
// Jede hat eigene Punkte (xp), Bestzeiten (gh), Wochenzahlen (week), ungelesene Nachrichten (chatN) und ihr eigenes Abenteuer (raid).
const friendBy = id => NET.friends.find(f => f.id === id) || null;
const bestFriend = () => NET.friends.reduce((a, f) => !a || f.xp > a.xp ? f : a, null);
const friendWk = (f, k) => f && NET.wk && S && NET.wk.key === S.wk.week ? (f.week || {})[k] || 0 : 0;
const friendTimes = L => NET.friends.filter(f => f.gh[L] != null).map(f => ({ f, t: f.gh[L] })).sort((a, b) => a.t - b.t);
// Zeiten von Weihnachten 2026, also vor der neuen Werteskala. Sie stehen bei jeder Strecke unter den neuen Zeiten, und ihr Geist
// (Kennung „x:“ und Spielerin) kann weiter mitreiten. Für Platz und Sterne zählt beides nicht.
const XMAS_MAX = BASE_WORLDS * LPW, isX = gid => String(gid || '').startsWith('x:');
const xmasTimes = L => L < XMAS_MAX && NET.xmas ? NET.xmas.filter(x => x.L === L && friendBy(x.f)).map(x => ({ f: friendBy(x.f), t: x.time, g: 'x:' + x.f })).sort((a, b) => a.t - b.t) : [];
async function loadXmas() {
  const k = NET.friends.map(f => f.id).sort().join(); if (!NET.token || !k || NET.xmasK === k) return; NET.xmasK = k;
  try { NET.xmas = (await api('GET', '/api/xmas')).rows; if (G.mode === 'hub' && ['adv', 'friend'].includes(TAB) && !document.querySelector('.modal')) rerender(); } catch (e) { NET.xmasK = null; }
}
const friendNames = l => { const n = l.map(f => f.name); return n.length < 2 ? n.join('') : n.slice(0, -1).join(', ') + ' und ' + n[n.length - 1]; };
function setXp(id, x) { const f = friendBy(id); if (f && x && x.xp != null) f.xp = x.xp; }
function setChats(c) { if (c) NET.friends.forEach(f => { f.chatN = c[f.id] || 0; }); NET.chatN = NET.friends.reduce((a, f) => a + (f.chatN || 0), 0); }
function takeFriends(r) {
  if (!r || !Array.isArray(r.friends)) return;
  NET.friends = r.friends.map(f => { f.gh = {}; (f.ghosts || []).forEach(g => { f.gh[g.L] = g.time; }); return f; });
  NET.wk = r.week || null; NET.req = r.req || { in: [], out: [] }; NET.max = r.max || 10; setChats();
  const old = NET.friend && NET.friend.id; NET.friend = friendBy(old) || friendBy(NET.sel) || NET.friends[0] || null;
  if (NET.friend && (NET.friend.raid || NET.friend.id !== old)) NET.raid = NET.friend.raid;
  loadXmas();
}
function selectFriend(id) {
  const f = friendBy(id); if (!f || f === NET.friend) return false;
  NET.friend = f; NET.sel = id; lsSet('gf-friend', id); NET.raid = f.raid || null; NET.limits = {}; refreshLimits().then(() => { if (G.mode === 'hub' && TAB === 'friend' && !document.querySelector('.modal')) rerender(); }); refreshRaid(); return true;
}
function setLogin(id, token, code) { NET.id = id; NET.token = token; if (code) NET.code = code; lsSet('gf-id', id); lsSet('gf-token', token); if (code) lsSet('gf-code', code); }
function queueSync(delay) { clearTimeout(NET.syncT); NET.syncT = setTimeout(syncNow, delay == null ? 2500 : delay); }
async function syncNow() {
  if (!NET.token || !S || NET.syncing) return;
  NET.syncing = true;
  try {
    const r = await api('PUT', '/api/save', { save: S, rev: NET.rev, public: publicProfile() });
    if (r.conflict) {
      if (r.save && (r.save.updated || 0) > (S.updated || 0)) { S = normalizeSave(r.save); NET.rev = r.rev; lsSet('gf-save', S); lsSet('gf-rev', NET.rev); toast('Dein Spielstand wurde vom anderen Gerät übernommen.'); refreshView(); }
      else { NET.rev = r.rev; NET.syncing = false; return syncNow(); }
    } else { NET.rev = r.rev; lsSet('gf-rev', NET.rev); }
    if (S.wk && S.wk.week) api('PUT', '/api/week', { week: S.wk.week, counters: S.wk.prog }).catch(() => { });
  } catch (e) { if (e.status === 401) onLoggedOut(); }
  NET.syncing = false;
}
const quietly = () => { if (G.mode === 'hub' && !ST.mode && !document.querySelector('.modal')) rerender(); }; // auffrischen, ohne jemanden zu stören
async function pollInbox() {
  if (!NET.token) return;
  try {
    const r = await api('GET', '/api/inbox');
    const before = NET.inboxN; NET.inbox = r.items; NET.inboxN = r.items.length;
    const fs = r.fs || {}, idle = G.mode === 'hub' && !CHAT.open, news = NET.friends.filter(f => (r.chats || {})[f.id] > (f.chatN || 0)); for (const id in fs) setXp(id, { xp: fs[id] }); setChats(r.chats);
    if (news.length && idle) { SFX.mail(); toast(`Neue Nachricht von ${friendNames(news)}!`); }
    if (NET.inboxN > before && before >= 0 && G.mode === 'hub') SFX.mail();
    const ask = (r.req || []).filter(q => !NET.req.in.some(o => o.id === q.id)); NET.req.in = r.req || [];
    if (ask.length && G.mode === 'hub') { SFX.mail(); toast(`${ask[0].name} möchte mit dir befreundet sein!`); }
    if (Object.keys(fs).sort().join() !== NET.friends.map(f => f.id).sort().join()) refreshFriend().then(quietly); else if (ask.length) quietly();
    updTop();
  } catch (e) { }
}
async function refreshFriend() {
  if (!NET.token) return null;
  try {
    const r = await api('GET', '/api/friends'); takeFriends(r); checkFriendMilestones(); updTop(); return r;
  } catch (e) { return null; }
}
const forFriend = f => f ? '?f=' + encodeURIComponent(f.id) : '';
async function refreshLimits() { const f = NET.friend; try { const r = await api('GET', '/api/limits' + forFriend(f)); if (f === NET.friend || (NET.friend && r.f === NET.friend.id)) NET.limits = r.left; } catch (e) { } }
async function sendToFriend(type, payload, fid) {
  const id = fid || (NET.friend && NET.friend.id), r = await api('POST', '/api/send', { type, payload, f: id });
  setXp(id, r.friendship); if (NET.limits && NET.friend && NET.friend.id === id) NET.limits[type] = r.left;
  checkFriendMilestones(); return r;
}
async function uploadGhost(L, time, data) { if (!NET.token) return; try { await api('PUT', '/api/ghost', { L, time, data, g: 3 }); } catch (e) { } }
async function fetchGhost(L, gid) { if (!feat('geist')) return null; const xm = isX(gid), fid = xm ? gid.slice(2) : gid, f = friendBy(fid); if (!NET.token || !f || (!xm && f.gh[L] == null)) return null; try { const r = await api('GET', `/api/ghost?L=${L}${xm ? '' : '&g=3'}&f=${encodeURIComponent(fid)}`); return r.ghost ? Object.assign(r.ghost, { f: fid, xm }) : null; } catch (e) { return null; } }
function onLoggedOut() { toast('Dieses Gerät ist nicht mehr angemeldet.'); NET.token = null; lsDel('gf-token'); }

// ---------- Anrede ----------
// Jede Figur sagt selbst, ob Mädchen, Junge oder „einfach ich“ (avatar.sex). Ohne Angabe bleibt alles wie bisher weiblich.
const sexOf = f => ((f && f.public && f.public.avatar) || {}).sex || 'w', meSex = () => (S && S.player.avatar && S.player.avatar.sex) || 'w';
const allGirls = () => meSex() === 'w' && NET.friends.every(f => sexOf(f) === 'w');
const frT = (a, b) => allGirls() ? a : b; // Text für reine Mädchenrunden, sonst der allgemeine
const pf = (f, w, m, x) => ({ w, m, x: x == null ? (f ? f.name : w) : x })[sexOf(f)]; // Fürwort passend zu einer bestimmten Person
const pfE = (f, w, m, x) => esc(pf(f, w, m, x));
