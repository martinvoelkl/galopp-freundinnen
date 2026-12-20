'use strict';
// ===================== Hilfsfunktionen =====================
const $ = id => document.getElementById(id);
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const fmt = n => Math.round(n).toLocaleString('de-DE');
const now = () => Date.now();
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function pick(arr, r) { return arr[Math.floor((r || Math.random)() * arr.length)]; }
function lsGet(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
function lsDel(k) { try { localStorage.removeItem(k); } catch (e) { } }
function relTime(t) {
  const m = Math.round((now() - t) / 60000);
  if (m < 2) return 'gerade eben'; if (m < 60) return `vor ${m} Minuten`;
  const h = Math.round(m / 60); if (h < 24) return `vor ${h} Stunde${h > 1 ? 'n' : ''}`;
  const d = Math.round(h / 24); return `vor ${d} Tag${d > 1 ? 'en' : ''}`;
}
// ---------- Toast & Dialoge ----------
let toastT = 0;
function toast(msg) {
  document.querySelectorAll('.toast').forEach(t => t.remove());
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; $('app').appendChild(t);
  clearTimeout(toastT); toastT = setTimeout(() => t.remove(), 2600);
}
const MQ = [];
function modal(html, opts) {
  opts = opts || {};
  const m = document.createElement('div'); m.className = 'modal' + (opts.cls ? ' ' + opts.cls : '');
  m.innerHTML = `<div class="sheet">${html}</div>`;
  m.addEventListener('click', e => {
    if (e.target === m && opts.dismiss !== false) close();
    const b = e.target.closest('[data-m]'); if (b && !b.disabled) { audio(); const r = opts.on && opts.on(b.dataset.m, b, m); if (r !== false) close(); }
  });
  function close() { if (!m.isConnected && !MQ.includes(m)) return; const i = MQ.indexOf(m); if (i >= 0) MQ.splice(i, 1); m.remove(); opts.close && opts.close(); nextModal(); }
  m.close = close; m._opts = opts;
  fillIcons(m);
  if (document.querySelector('.modal') && !opts.now) { MQ.push(m); return m; }
  $('modals').appendChild(m); opts.open && opts.open(m);
  return m;
}
function nextModal() { if (document.querySelector('.modal')) return; const m = MQ.shift(); if (m) { $('modals').appendChild(m); m._opts.open && m._opts.open(m); } }
function closeModals() { MQ.length = 0; document.querySelectorAll('.modal').forEach(m => m.remove()); }
function fitCanvas(cv) {
  const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
  const w = Math.max(1, Math.round(r.width * d)), h = Math.max(1, Math.round(r.height * d));
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); return { c, w: r.width, h: r.height };
}
