'use strict';
// ===================== Verbindung zum Server =====================
const NET = {
  token: lsGet('gf-token', null), id: lsGet('gf-id', null), code: lsGet('gf-code', ''), rev: lsGet('gf-rev', 0),
  online: true, me: null, friend: null, chatN: 0, tn: null, friendship: { xp: 0 }, fdata: null, inbox: [], inboxN: 0, limits: {}, ghosts: {}, syncT: 0, syncing: false, weekT: 0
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
async function pollInbox() {
  if (!NET.token) return;
  try {
    const r = await api('GET', '/api/inbox');
    const before = NET.inboxN; NET.inbox = r.items; NET.inboxN = r.items.length; NET.friendship = r.friendship || NET.friendship;
    const cb = NET.chatN || 0; NET.chatN = r.chatN || 0; if (NET.chatN > cb && G.mode === 'hub' && !CHAT.open) { SFX.mail(); toast(`Neue Nachricht von ${NET.friend ? NET.friend.name : 'deiner Freundin'}!`); }
    if (NET.inboxN > before && before >= 0 && G.mode === 'hub') SFX.mail();
    if (!NET.friend && r.items.some(i => i.type === 'linked')) refreshFriend().then(() => { if (G.mode === 'hub' && !ST.mode && !document.querySelector('.modal')) rerender(); });
    updTop();
  } catch (e) { }
}
async function refreshFriend() {
  if (!NET.token) return null;
  try {
    const r = await api('GET', '/api/friend');
    NET.fdata = r; NET.friend = r.friend; if (r.friendship) NET.friendship = r.friendship;
    NET.ghosts = {}; (r.ghosts || []).forEach(g => NET.ghosts[g.L] = g.time);
    checkFriendMilestones(); return r;
  } catch (e) { return null; }
}
async function refreshLimits() { try { const r = await api('GET', '/api/limits'); NET.limits = r.left; } catch (e) { } }
async function sendToFriend(type, payload) {
  const r = await api('POST', '/api/send', { type, payload });
  NET.friendship = r.friendship || NET.friendship; if (NET.limits) NET.limits[type] = r.left;
  checkFriendMilestones(); return r;
}
async function uploadGhost(L, time, data) { if (!NET.token) return; try { await api('PUT', '/api/ghost', { L, time, data }); } catch (e) { } }
async function fetchGhost(L) { if (!NET.token || !NET.friend || NET.ghosts[L] == null) return null; try { const r = await api('GET', '/api/ghost?L=' + L); return r.ghost; } catch (e) { return null; } }
function onLoggedOut() { toast('Dieses Gerät ist nicht mehr angemeldet.'); NET.token = null; lsDel('gf-token'); }
