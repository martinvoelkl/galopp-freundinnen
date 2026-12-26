'use strict';
// ===================== Live zusammen reiten: Verbindung =====================
// Eine WebSocket-Verbindung zum eigenen Server (server/live.js). Sie steht nur, solange das Spiel offen ist,
// zeigt, ob die Freundin gerade da ist, und trägt im Rennen die Positionen hin und her.
const LIVE = { ws: null, on: false, pres: {}, room: null, run: null, off: 0, rtt: 0, best: 1e9, wait: 0, tries: 0, never: 0, blocked: false, taken: false, busy: null, invSeen: '', helloAt: 0, pingT: 0 };
// Welche Freundin ist gemeint? Am Treffpunkt die von dort, sonst die gerade ausgewählte
const liveF = () => (LIVE.room && friendBy(LIVE.room.f)) || NET.friend, presOf = id => LIVE.pres[id] || { on: false, busy: false };
Object.defineProperty(LIVE, 'fr', { get: () => presOf((liveF() || {}).id) });
const liveNow = () => performance.now() + LIVE.off; // Serverzeit: beide Handys starten danach im selben Augenblick
const liveWanted = () => !!(feat('live') && NET.token && S && !LIVE.taken && !CFG.sleeping && G.mode !== 'title' && G.mode !== 'onboard' && (!document.hidden || LIVE.run));
function liveSend(o) { if (LIVE.ws && LIVE.on) { try { LIVE.ws.send(JSON.stringify(o)); return true; } catch (e) { } } return false; }
function livePing() { LIVE.pingT = performance.now(); liveSend({ t: 'ping', c: Math.round(performance.now() * 10) / 10 }); }
function liveConnect() {
  if (LIVE.ws || !('WebSocket' in window)) return;
  let ws; try { ws = new WebSocket(location.origin.replace(/^http/, 'ws') + '/live'); } catch (e) { LIVE.never++; return; }
  LIVE.ws = ws; LIVE.helloAt = performance.now(); let opened = false;
  ws.onopen = () => { opened = true; ws.send(JSON.stringify({ t: 'hello', token: NET.token, v: APP_VERSION, busy: LIVE.busy === true })); };
  ws.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (err) { return; } try { liveMsg(m); } catch (err) { console.error(err); } };
  ws.onclose = () => {
    if (LIVE.ws !== ws) return; LIVE.ws = null; const was = LIVE.on; LIVE.on = false; LIVE.pres = {}; LIVE.tries++;
    // Der Server antwortet, aber die Live-Verbindung kommt nie zustande: dann lässt sie der Reverse-Proxy nicht durch
    if (!opened) { LIVE.never++; if (LIVE.never >= 3 && NET.online) LIVE.blocked = true; }
    LIVE.wait = performance.now() + (LIVE.run && !LIVE.run.res ? 700 : Math.min(20000, 1000 * 2 ** Math.min(5, LIVE.tries)));
    if (was) liveUi();
  };
}
function liveDrop() { const ws = LIVE.ws; LIVE.ws = null; LIVE.on = false; LIVE.pres = {}; if (ws) { ws.onclose = null; try { ws.close(); } catch (e) { } } }
function liveMsg(m) {
  switch (m.t) {
    case 'hi': LIVE.on = true; LIVE.tries = 0; LIVE.never = 0; LIVE.blocked = false; LIVE.best = 1e9; if (!LIVE.off) LIVE.off = m.now - performance.now(); LIVE.pres = m.fr || {}; for (let i = 0; i < 4; i++) setTimeout(livePing, i * 180); liveUi(); break;
    case 'pong': { // Uhren abgleichen: die schnellste Antwort ist die genaueste
      const n = performance.now(), rtt = n - m.c; LIVE.rtt = LIVE.rtt ? LIVE.rtt * .7 + rtt * .3 : rtt; if (rtt <= LIVE.best + 2) { LIVE.best = Math.min(LIVE.best, rtt); LIVE.off = m.s + rtt / 2 - n; } else LIVE.best += .6; break;
    }
    case 'pres': { const was = presOf(m.f).on; LIVE.pres[m.f] = { on: m.on, busy: m.busy }; if (m.on && !was) liveHello(m.f); if (m.on && !friendBy(m.f)) refreshFriend().then(quietly); else liveUi(); break; }
    case 'post': pollInbox(); break; // gerade ist eine Anfrage gekommen
    case 'room': liveRoom(m); break;
    case 'err': if (m.auth) { liveDrop(); LIVE.wait = performance.now() + 60000; } else toast(m.msg); break;
    case 'taken': LIVE.taken = true; liveDrop(); if (LIVE.run && !LIVE.run.res) liveAbort('Du spielst jetzt auf einem anderen Gerät.'); break;
    case 's': case 'ev': case 'ffin': case 'gone': case 'end': liveRace(m); break;
  }
}
// Läuft ständig nebenher: Verbindung halten, „reitet gerade“ melden, Einladungen zeigen
function liveTick() {
  const want = liveWanted(), n = performance.now();
  if (!want && LIVE.ws && !LIVE.room) liveDrop();
  else if (want && !LIVE.ws && n > LIVE.wait) liveConnect();
  else if (LIVE.ws && !LIVE.on && n - LIVE.helloAt > 9000) { const ws = LIVE.ws; try { ws.close(); } catch (e) { } if (LIVE.ws === ws && ws.onclose) ws.onclose(); }
  if (LIVE.on) {
    if (n - LIVE.pingT > (LIVE.run ? 2500 : 12000)) livePing();
    const b = G.mode === 'race' && !R.live && !R.done; if (b !== LIVE.busy) { LIVE.busy = b; liveSend({ t: 'busy', on: b }); }
  }
  // Rennen von außen beendet (Ruhezeit, anderer Tab): auch der Freundin Bescheid geben
  if (LIVE.run && G.mode !== 'race') { liveOver(); liveSend({ t: 'leave' }); LIVE.room = null; }
  liveInvite();
}
