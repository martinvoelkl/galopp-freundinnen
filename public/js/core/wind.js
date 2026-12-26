'use strict';
// ===================== Ausgeruht und mitgezogen: Hilfe für alle, die selten spielen =====================
// Niemand wird gebremst, es kommt nur etwas dazu:
// - Ausgeruht: Wer sein Pferd ausruhen lässt, bekommt Rennen mit doppelten Münzen, doppelter Erfahrung und Power-ups.
// - Mitgezogen: Wer weit hinter den besten Pferden der Freunde liegt, lernt schneller, bis der Abstand klein ist.
// - Familienturnier: Weniger Glück auf dem Pferd wird bei den Münzen ausgeglichen.
const WIND = { day: 4, per: 3, max: 12, mul: 2 }, DRAFT = { from: 4, step: .05, max: .5 };
const windN = () => feat('ruhe') ? S.wind || 0 : 0;
// Neuer Tag: Für je drei nicht genutzte volle Rennen gibt es ein ausgeruhtes Rennen, für einen ganzen Pausentag vier
function windEarn(rd, d) {
  if (!rd || !rd.d) return; S.wind = S.wind || 0; const days = Math.round((Date.parse(d + 'T12:00') - Date.parse(rd.d + 'T12:00')) / 864e5); if (!(days > 0)) return;
  S.wind = Math.min(WIND.max, S.wind + Math.floor(Math.max(0, FRESH[0] - rd.n) / WIND.per) + (days - 1) * WIND.day);
}
function windUse(total, lines) { if (!R.wind) return total; S.wind = Math.max(0, windN() - 1); if (total > 0) lines.push(['Ausgeruht: doppelte Münzen', total]); return total * WIND.mul; }
// Die Freundin oder der Freund mit dem am weitesten trainierten Pferd, wenn der Abstand groß genug ist
function draftBy() {
  if (!feat('zug')) return null; const my = bestLvl(); let f = null, top = my + DRAFT.from;
  for (const x of NET.friends || []) for (const h of (x.public && x.public.horses) || []) { const l = horseLvl(h); if (l > top) { top = l; f = x; } }
  return f ? { f, by: top - my, mul: Math.min(DRAFT.max, (top - my - DRAFT.from) * DRAFT.step) } : null;
}
const draftMul = () => { const d = draftBy(); return d ? 1 + d.mul : 1; };

// ---------- Familienturnier ----------
// Im Familienturnier zählen Münzen. Wer noch wenig Glück auf dem Pferd hat, bekommt den Unterschied ausgeglichen.
const TN_COIN = 2; const tourneyCoins = v => !feat('ruhe') ? v : v * Math.max(1, TN_COIN / Math.max(.5, R.P.coin || 1));

// ---------- Anzeige ----------
function windTick() {
  const n = windN(); if (!n || !S.tut.race || horseState().foal) return '';
  return `<div class="tick rtick wtick" style="--ec:#1c8f9c"><span class="ic">${ico('moon', '#ffe68a')}</span><span class="grow"><b>${esc(horseState().name)} ist ausgeruht!</b><small>${n === 1 ? 'Ein Rennen' : `${n} Rennen`} mit doppelten Münzen und doppelter Erfahrung.</small></span></div>`;
}
function windPre() {
  const n = windN(), d = draftBy(); let h = '';
  if (n && S.tut.race) h += `<div class="warn ok windb">${ico('moon', '#e0a300')}<span><b>Ausgeruht!</b> Doppelte Münzen und Erfahrung, dazu Schild, Magnet und eine Extra-Karotte. ${n > 1 ? `Reicht noch für ${n} Rennen.` : 'Für dieses Rennen.'}</span></div>`;
  if (d) h += `<div class="warn ok windb">${ico('wind', '#1c8f9c')}<span><b>${esc(d.f.name)} zieht dich mit:</b> ${esc(horseState().name)} lernt ${Math.round(d.mul * 100)} % schneller, bis ihr fast gleichauf seid.</span></div>`;
  return h;
}
