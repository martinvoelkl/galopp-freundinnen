'use strict';
// Alle Funktionen mit Ticketnummer und Version. Was einen Schlüssel (key) hat, kann die Spielleitung ausschalten:
// Es verschwindet dann im Spiel, Spielstände und Daten bleiben unberührt und sind nach dem Einschalten wieder da.
const LIST = require('./features.json');
const { meta } = require('./db');
const KEYS = LIST.filter(f => f.key).map(f => f.key);
function getOff(db) { try { const l = JSON.parse(meta(db, 'features_off') || '[]'); return Array.isArray(l) ? l.filter(k => KEYS.includes(k)) : []; } catch (e) { return []; } }
// x: Schlüssel, „GF-31“ oder 31
function find(x) { const s = String(x || '').trim().toLowerCase(), n = +s.replace(/^gf-?/, ''); return LIST.find(f => (f.key && f.key === s) || f.id === n) || null; }
function setOff(db, key, on) { if (!KEYS.includes(key)) return false; const l = new Set(getOff(db)); if (on) l.delete(key); else l.add(key); meta(db, 'features_off', JSON.stringify([...l])); return true; }
module.exports = { LIST, KEYS, getOff, setOff, find };
