'use strict';
// ===================== Symbole =====================
function ico(k, a, b) {
  a = a || '#e8457a'; b = b || '#ffffff';
  const W = (s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" aria-hidden="true">${s}</svg>`;
  const P = {
    coin: `<circle cx="24" cy="24" r="20" fill="#f6b400"/><circle cx="24" cy="24" r="15.5" fill="#ffd23f"/><path d="M17 31V22a7 7 0 0 1 14 0v9" fill="none" stroke="#e09a00" stroke-width="4" stroke-linecap="round"/>`,
    gem: `<path d="M12 17l6-8h12l6 8-12 22z" fill="#3fd6c6"/><path d="M12 17h24L24 39z" fill="#22a596"/><path d="M18 9l-2 8h16l-2-8" fill="#8af0e4"/>`,
    heart: `<path d="M24 41S6 30 6 18a9 9 0 0 1 18-3 9 9 0 0 1 18 3c0 12-18 23-18 23z" fill="${a}"/><circle cx="15" cy="17" r="3" fill="#fff" opacity=".5"/>`,
    star: `<path d="M24 4l6 13 14 1.5-10.5 9.5 3 14L24 35l-12.5 7 3-14L4 18.5 18 17z" fill="${a}" stroke="#e09a00" stroke-width="2" stroke-linejoin="round"/>`,
    flag: `<path d="M12 6v38" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M14 8h24l-5 8 5 8H14z" fill="currentColor"/><path d="M14 8h8v8h-8zM22 16h8v8h-8z" fill="#3b1f4a" opacity=".35"/>`,
    brush: `<rect x="8" y="22" width="32" height="12" rx="5" fill="currentColor"/><path d="M12 34v6M17 34v7M22 34v6M27 34v7M32 34v6M37 34v5" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><path d="M16 22v-6a8 8 0 0 1 16 0v6" fill="none" stroke="currentColor" stroke-width="4"/>`,
    bag: `<path d="M9 16h30l-3 26H12z" fill="currentColor"/><path d="M17 16v-3a7 7 0 0 1 14 0v3" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="24" cy="28" r="4" fill="#3b1f4a" opacity=".35"/>`,
    park: `<path d="M6 22L24 8l18 14v20H6z" fill="currentColor"/><rect x="19" y="28" width="10" height="14" rx="2" fill="#3b1f4a" opacity=".4"/><path d="M4 23L24 7l20 16" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/>`,
    gear: `<circle cx="24" cy="24" r="7" fill="none" stroke="currentColor" stroke-width="5"/><path d="M24 4v8M24 36v8M4 24h8M36 24h8M10 10l6 6M32 32l6 6M38 10l-6 6M16 32l-6 6" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>`,
    pause: `<rect x="12" y="10" width="8" height="28" rx="3" fill="currentColor"/><rect x="28" y="10" width="8" height="28" rx="3" fill="currentColor"/>`,
    helm: `<path d="M8 30a16 16 0 0 1 32 0z" fill="${a}"/><path d="M38 30h8" stroke="${shade(a, -.3)}" stroke-width="4" stroke-linecap="round"/><path d="M14 22a12 12 0 0 1 10-8" stroke="${b}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/><rect x="8" y="29" width="32" height="4" rx="2" fill="${shade(a, -.25)}"/>`,
    jacke: `<path d="M17 8l7 4 7-4 11 7-4 9-5-3v21H15V21l-5 3-4-9z" fill="${a}"/><path d="M24 12v30" stroke="${b}" stroke-width="2.5"/><path d="M17 8l7 7 7-7" fill="none" stroke="${b}" stroke-width="2.5"/>`,
    hose: `<path d="M13 6h22l2 36h-9l-4-24-4 24h-9z" fill="${a}"/><rect x="13" y="6" width="22" height="5" fill="${b}"/>`,
    stiefel: `<path d="M14 5h13v26l13 4v8H12z" fill="${a}"/><rect x="12" y="39" width="28" height="4" fill="${shade(a, -.35)}"/><rect x="14" y="5" width="13" height="5" fill="${b}"/>`,
    hand: `<path d="M14 42V18a3 3 0 0 1 6 0v-6a3 3 0 0 1 6 0v4a3 3 0 0 1 6 0v6a3 3 0 0 1 6 0v12c0 6-4 8-8 8z" fill="${a}"/><rect x="13" y="36" width="20" height="6" rx="2" fill="${b}"/>`,
    acc: `<path d="M24 24L8 14v20zM24 24l16-10v20z" fill="${a}"/><circle cx="24" cy="24" r="5" fill="${b}"/>`,
    glasses: `<path d="M5 20h38" stroke="${b}" stroke-width="3"/><path d="M14 30s-9-5-9-10a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 5-9 10-9 10zM34 30s-9-5-9-10a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 5-9 10-9 10z" fill="${a}"/>`,
    flowersAcc: `<path d="M6 30q18-14 36 0" stroke="${b}" stroke-width="4" fill="none"/>${[10, 18, 26, 34, 40].map((x, i) => `<circle cx="${x}" cy="${26 - Math.sin(i / 4 * 3.1) * 6}" r="5" fill="${i % 2 ? a : '#fff3b0'}"/>`).join('')}`,
    clip: `<rect x="6" y="20" width="36" height="8" rx="4" fill="${b}" opacity=".7"/><path d="M24 10l3.5 8 8.5.7-6.5 5.6 2 8.4-7.5-4.6-7.5 4.6 2-8.4-6.5-5.6 8.5-.7z" fill="${a}"/>`,
    scarf: `<path d="M8 14q16 10 32 0v8q-16 10-32 0z" fill="${a}"/><path d="M28 20l2 22h8l-4-23z" fill="${b}"/>`,
    wings: `<path d="M24 26C14 6 2 12 6 22s14 8 18 4zM24 26c10-20 22-14 18-4s-14 8-18 4z" fill="${a}"/><path d="M24 26c-6 6-14 14-8 16s8-10 8-16zM24 26c6 6 14 14 8 16s-8-10-8-16z" fill="${b}"/>`,
    tiara: `<path d="M6 34l4-16 8 9 6-15 6 15 8-9 4 16z" fill="${b}"/><circle cx="24" cy="14" r="4" fill="#ff8fd1"/><rect x="6" y="33" width="36" height="5" rx="2" fill="${a}"/>`,
    bracelet: `<ellipse cx="24" cy="26" rx="17" ry="10" fill="none" stroke="${a}" stroke-width="6"/><ellipse cx="24" cy="26" rx="17" ry="10" fill="none" stroke="${b}" stroke-width="2" stroke-dasharray="4 5"/><path d="M24 12s-6-4-6-7a3 3 0 0 1 6-1 3 3 0 0 1 6 1c0 3-6 7-6 7z" fill="${a}"/>`,
    sattel: `<path d="M6 24q8-6 18-4t18-4q2 10-6 16H12q-8-2-6-8z" fill="${a}"/><path d="M14 30l-2 12M14 42h6" stroke="${b}" stroke-width="3" stroke-linecap="round"/><path d="M8 22q2-6 6-6M40 16q-2 4 0 8" stroke="${shade(a, -.3)}" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    trense: `<path d="M16 6l4 34M32 6l-4 34" stroke="${a}" stroke-width="4" stroke-linecap="round"/><path d="M15 10h18M20 30h8M19 38h10" stroke="${b}" stroke-width="4" stroke-linecap="round"/><circle cx="18" cy="40" r="4" fill="none" stroke="#9a9aa5" stroke-width="3"/><circle cx="30" cy="40" r="4" fill="none" stroke="#9a9aa5" stroke-width="3"/>`,
    pad: `<path d="M8 12h32v20q-16 12-32 0z" fill="${a}"/><path d="M11 15h26v16q-13 9-26 0z" fill="none" stroke="${b}" stroke-width="2.5" stroke-dasharray="3 3"/>`,
    wraps: `<rect x="10" y="6" width="10" height="36" rx="5" fill="${a}"/><rect x="28" y="6" width="10" height="36" rx="5" fill="${a}"/><path d="M10 14l10-4M10 22l10-4M10 30l10-4M28 14l10-4M28 22l10-4M28 30l10-4" stroke="${b}" stroke-width="2"/>`,
    shoe: `<path d="M12 8v18a12 12 0 0 0 24 0V8" fill="none" stroke="${a}" stroke-width="8" stroke-linecap="round"/><circle cx="12" cy="18" r="1.8" fill="${b}"/><circle cx="36" cy="18" r="1.8" fill="${b}"/><circle cx="15" cy="30" r="1.8" fill="${b}"/><circle cx="33" cy="30" r="1.8" fill="${b}"/>`,
    mane: `<path d="M24 4c-4 8 4 12 0 20s4 12 0 18" stroke="${shade(a === '#ffffff' ? '#e6d2a0' : a, -.1)}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M14 22q10 4 20 0" stroke="${b}" stroke-width="4" stroke-linecap="round"/><circle cx="24" cy="23" r="4" fill="${a}"/>`,
    none: `<circle cx="24" cy="24" r="14" fill="none" stroke="#c9b3c9" stroke-width="4"/><path d="M14 34l20-20" stroke="#c9b3c9" stroke-width="4"/>`,
    tempo: `<path d="M27 4L9 27h13l-3 17 20-25H26z" fill="${STAT_C.tempo}"/>`,
    ausdauer: `<rect x="6" y="14" width="32" height="20" rx="5" fill="none" stroke="${STAT_C.ausdauer}" stroke-width="4"/><rect x="40" y="20" width="4" height="8" rx="1" fill="${STAT_C.ausdauer}"/><rect x="11" y="19" width="16" height="10" rx="2" fill="${STAT_C.ausdauer}"/>`,
    sprung: `<path d="M6 40q18-40 36 0" fill="none" stroke="${STAT_C.sprung}" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 8"/><path d="M36 30l6 10-11 1" fill="none" stroke="${STAT_C.sprung}" stroke-width="4" stroke-linejoin="round"/><rect x="20" y="32" width="8" height="10" fill="${STAT_C.sprung}"/>`,
    glueck: `<g fill="#3cc46b"><circle cx="17" cy="17" r="8"/><circle cx="31" cy="17" r="8"/><circle cx="17" cy="31" r="8"/><circle cx="31" cy="31" r="8"/></g><path d="M24 26q4 10 2 18" stroke="#2a8a4a" stroke-width="3" fill="none"/>`,
    schutz: `<path d="M24 4l16 6v12c0 10-7 18-16 22C15 40 8 32 8 22V10z" fill="${STAT_C.schutz}"/><path d="M17 23l5 5 9-10" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`,
    magnet: `<path d="M12 8v16a12 12 0 0 0 24 0V8" fill="none" stroke="#e8457a" stroke-width="9"/><path d="M12 8v6M36 8v6" stroke="#dfe6ee" stroke-width="9"/>`,
    double: `<path d="M24 4l6 13 14 1.5-10.5 9.5 3 14L24 35l-12.5 7 3-14L4 18.5 18 17z" fill="#ffd23f"/><text x="24" y="29" text-anchor="middle" font-size="13" font-weight="900" fill="#b36b00" font-family="sans-serif">x2</text>`,
    shield: `<path d="M24 4l16 6v12c0 10-7 18-16 22C15 40 8 32 8 22V10z" fill="#7fd4ff"/><path d="M24 9l11 4v9c0 7-5 13-11 16z" fill="#fff" opacity=".55"/>`,
    carrot: `<path d="M30 16L8 42c-2 2 0 3 2 2l26-20z" fill="#ff8a2a"/><path d="M14 36l4 2M19 30l4 2M24 24l4 2" stroke="#d8641a" stroke-width="2"/><path d="M32 16c2-8 8-10 10-10-1 4-3 8-8 10 6 0 8 2 8 4-4 1-8 0-10-4" fill="#3cc46b"/>`,
    apple: `<path d="M24 14c-10-6-18 2-16 12s8 16 16 14c8 2 14-4 16-14s-6-18-16-12z" fill="#e63946"/><path d="M24 14c0-4 2-8 6-9" stroke="#6b3f22" stroke-width="3" fill="none"/><ellipse cx="30" cy="9" rx="5" ry="3" fill="#3cc46b"/>`,
    hay: `<rect x="6" y="18" width="36" height="22" rx="6" fill="#e9c46a"/><path d="M10 24h28M10 30h28M10 36h28" stroke="#c9a040" stroke-width="2"/><path d="M14 18v22M34 18v22" stroke="#b5651d" stroke-width="3"/>`,
    oats: `<path d="M8 22h32l-4 20H12z" fill="#c58f5a"/><ellipse cx="24" cy="22" rx="16" ry="6" fill="#f1dc9a"/>${[16, 22, 28, 32].map(x => `<ellipse cx="${x}" cy="21" rx="2" ry="1.2" fill="#c9a040"/>`).join('')}`,
    treats: `<path d="M12 14h24l-2 28H14z" fill="#ff8fbf"/><circle cx="20" cy="26" r="3" fill="#fff"/><circle cx="28" cy="32" r="3" fill="#fff"/><path d="M12 14l4-6h16l4 6" fill="#ffd1e3"/>`,
    bucket: `<path d="M10 16h28l-4 26H14z" fill="#5aa9e6"/><ellipse cx="24" cy="16" rx="14" ry="4" fill="#bfe6ff"/><path d="M10 16q14-16 28 0" stroke="#5b5b68" stroke-width="2.5" fill="none"/>`,
    drop: `<path d="M24 5C18 16 12 22 12 30a12 12 0 0 0 24 0c0-8-6-14-12-25z" fill="#3d8bd9"/><ellipse cx="19" cy="30" rx="3" ry="5" fill="#fff" opacity=".5"/>`,
    hoof: `<path d="M10 14h28l4 22a4 4 0 0 1-4 4H10a4 4 0 0 1-4-4z" fill="#6b5a4a"/><path d="M12 36q12-10 24 0" fill="none" stroke="#c0c6cf" stroke-width="4"/>`,
    picture: `<rect x="6" y="8" width="36" height="32" rx="3" fill="#fff" stroke="#c58f5a" stroke-width="4"/><circle cx="16" cy="18" r="4" fill="#ffd23f"/><path d="M10 36l10-12 6 6 6-8 8 14z" fill="#3cc46b"/>`,
    muffin: `<path d="M12 26h24l-4 16H16z" fill="#ff8fbf"/><path d="M10 26a14 12 0 0 1 28 0z" fill="#8a5530"/><circle cx="18" cy="20" r="1.5" fill="#fff"/><circle cx="26" cy="17" r="1.5" fill="#ffd23f"/><circle cx="30" cy="22" r="1.5" fill="#7fdcc4"/><circle cx="24" cy="12" r="3" fill="#e63946"/>`,
    cup: `<path d="M12 12h24l-4 30H16z" fill="#ff6b8a"/><path d="M28 12l6-8" stroke="#22a596" stroke-width="3"/><ellipse cx="24" cy="12" rx="12" ry="3" fill="#ffd1e3"/>`,
    ties: `<circle cx="16" cy="18" r="8" fill="none" stroke="#ff6fa8" stroke-width="4"/><circle cx="32" cy="18" r="8" fill="none" stroke="#7b61ff" stroke-width="4"/><circle cx="24" cy="32" r="8" fill="none" stroke="#22a596" stroke-width="4"/>`,
    flowers: `<path d="M24 26v16M18 42l6-10 6 10" stroke="#3cc46b" stroke-width="3" fill="none"/>${[[24, 14, '#ff6fa8'], [14, 20, '#ffd23f'], [34, 20, '#c58cff'], [18, 28, '#ff9f43'], [30, 28, '#ff6fa8']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="6" fill="${c}"/><circle cx="${x}" cy="${y}" r="2" fill="#fff"/>`).join('')}`,
    book: `<path d="M8 10h14a4 4 0 0 1 4 4v28a4 4 0 0 0-4-4H8zM40 10H28a4 4 0 0 0-4 4v28a4 4 0 0 1 4-4h12z" fill="#7b61ff"/><path d="M12 18h8M12 24h8M30 18h6" stroke="#fff" stroke-width="2"/>`,
    book2: `<rect x="10" y="6" width="28" height="36" rx="3" fill="#e8457a"/><rect x="10" y="6" width="6" height="36" fill="#b92d5c"/><path d="M22 20q6-8 10 0" stroke="#fff" stroke-width="3" fill="none"/><circle cx="27" cy="24" r="3" fill="#fff"/>`,
    pens: `<path d="M12 40l6-30 4 1-6 30zM22 41l2-31h4l-2 31zM32 40l-4-30 4-1 6 30z" fill="#ff6fa8"/><path d="M22 41l2-31h4l-2 31z" fill="#7b61ff"/><path d="M32 40l-4-30 4-1 6 30z" fill="#22a596"/><circle cx="14" cy="8" r="2" fill="#ffd23f"/><circle cx="36" cy="8" r="2" fill="#ffd23f"/>`,
    plush: `<ellipse cx="22" cy="30" rx="13" ry="10" fill="#ffd1e3"/><path d="M28 24l8-12 6 4-4 12z" fill="#ffd1e3"/><circle cx="39" cy="16" r="1.5" fill="#3b1f4a"/><path d="M32 10l-2-6 5 4z" fill="#ff8fbf"/><path d="M30 12q-6 4-4 12" stroke="#c58cff" stroke-width="4" fill="none"/><rect x="12" y="36" width="5" height="8" rx="2" fill="#ffd1e3"/><rect x="25" y="36" width="5" height="8" rx="2" fill="#ffd1e3"/>`,
    ticket: `<path d="M6 14h36v7a3 3 0 0 0 0 6v7H6v-7a3 3 0 0 0 0-6z" fill="#ffd23f"/><path d="M30 14v20" stroke="#e09a00" stroke-width="2" stroke-dasharray="3 3"/><path d="M14 20l2 4 4 .5-3 3 .8 4-3.8-2-3.8 2 .8-4-3-3 4-.5z" fill="#e8457a"/>`,
    necklace: `<path d="M8 6q16 30 32 0" stroke="#ffd23f" stroke-width="3" fill="none"/><path d="M18 26v8a6 6 0 0 0 12 0v-8" stroke="#dfe6ee" stroke-width="5" fill="none" stroke-linecap="round"/>`,
    clover: `<g fill="#3cc46b"><circle cx="17" cy="17" r="8"/><circle cx="31" cy="17" r="8"/><circle cx="17" cy="31" r="8"/><circle cx="31" cy="31" r="8"/></g><path d="M24 26q4 10 2 18" stroke="#2a8a4a" stroke-width="3" fill="none"/>`,
    horseshoe: `<path d="M12 8v18a12 12 0 0 0 24 0V8" fill="none" stroke="#ffc53d" stroke-width="8" stroke-linecap="round"/><circle cx="12" cy="18" r="1.8" fill="#fff"/><circle cx="36" cy="18" r="1.8" fill="#fff"/><circle cx="15" cy="30" r="1.8" fill="#fff"/><circle cx="33" cy="30" r="1.8" fill="#fff"/>`,
    crown: `<path d="M6 36l3-20 9 9 6-14 6 14 9-9 3 20z" fill="#ffd23f"/><rect x="6" y="35" width="36" height="6" rx="2" fill="#e09a00"/><circle cx="24" cy="24" r="3" fill="#ff6fa8"/>`,
    rainbow: `<path d="M4 38a20 20 0 0 1 40 0" fill="none" stroke="#ff6b9a" stroke-width="4"/><path d="M8 38a16 16 0 0 1 32 0" fill="none" stroke="#ffb34d" stroke-width="4"/><path d="M12 38a12 12 0 0 1 24 0" fill="none" stroke="#7be07b" stroke-width="4"/><path d="M16 38a8 8 0 0 1 16 0" fill="none" stroke="#6bd3ff" stroke-width="4"/>`,
    trophy: `<path d="M14 6h20v12a10 10 0 0 1-20 0z" fill="#ffc53d"/><path d="M14 10H7q0 10 9 11M34 10h7q0 10-9 11" fill="none" stroke="#e09a00" stroke-width="3"/><rect x="21" y="27" width="6" height="8" fill="#e09a00"/><rect x="14" y="35" width="20" height="6" rx="2" fill="#8a5530"/>`,
    medal: `<path d="M14 4h8l4 14h-8zM34 4h-8l-4 14h8z" fill="${a}"/><circle cx="24" cy="30" r="12" fill="#ffc53d"/><circle cx="24" cy="30" r="8" fill="#ffe066"/><path d="M24 24l2 4.5 5 .5-3.7 3.3 1 4.9-4.3-2.5-4.3 2.5 1-4.9-3.7-3.3 5-.5z" fill="#e09a00"/>`,
    goals: `<circle cx="24" cy="24" r="18" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="24" cy="24" r="10" fill="none" stroke="currentColor" stroke-width="4"/><circle cx="24" cy="24" r="3.5" fill="currentColor"/>`,
    mail: `<rect x="5" y="11" width="38" height="27" rx="4" fill="currentColor"/><path d="M7 14l17 13 17-13" fill="none" stroke="#3b1f4a" stroke-width="3" opacity=".45"/>`,
    letter: `<rect x="6" y="10" width="36" height="28" rx="3" fill="#fff6e8" stroke="#e8457a" stroke-width="2.5"/><path d="M8 12l16 13 16-13" fill="none" stroke="#e8457a" stroke-width="2.5"/><path d="M24 34s-5-3-5-6a2.6 2.6 0 0 1 5-1 2.6 2.6 0 0 1 5 1c0 3-5 6-5 6z" fill="#ff5fa2"/>`,
    wish: `<rect x="10" y="5" width="28" height="38" rx="3" fill="#fff6e8" stroke="#7b61ff" stroke-width="2.5"/><path d="M16 15h16M16 23h16M16 31h10" stroke="#7b61ff" stroke-width="2.5" stroke-linecap="round"/><path d="M36 30l2 4.5 5 .5-3.7 3.3 1 4.9-4.3-2.5-4.3 2.5 1-4.9-3.7-3.3 5-.5z" fill="#ffd23f"/>`,
    visit: `<path d="M6 22L24 8l18 14v20H6z" fill="#ffd1e3"/><path d="M4 23L24 7l20 16" fill="none" stroke="#e8457a" stroke-width="4" stroke-linejoin="round"/><path d="M24 38s-8-5-8-10a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 5-8 10-8 10z" fill="#ff5fa2"/>`,
    ghost: `<path d="M8 36q8-20 22-18l6-8 4 2-3 8q6 6 4 16" fill="#b8a8e8" opacity=".7"/><circle cx="20" cy="14" r="5" fill="#d8c8f8"/><path d="M6 40h36" stroke="#7b61ff" stroke-width="2" stroke-dasharray="3 4"/>`,
    calendar: `<rect x="6" y="9" width="36" height="32" rx="4" fill="#fff6e8" stroke="#c0392b" stroke-width="3"/><rect x="6" y="9" width="36" height="9" rx="3" fill="#c0392b"/><path d="M15 5v8M33 5v8" stroke="#3b1f4a" stroke-width="3" stroke-linecap="round"/><text x="24" y="35" text-anchor="middle" font-size="14" font-weight="900" fill="#c0392b" font-family="sans-serif">24</text>`,
    foal: `<path d="M10 38q4-14 16-13l5-7 4 2-2 7q5 5 3 11" fill="#e6b45a"/><circle cx="18" cy="14" r="2" fill="none"/><path d="M12 38v-6M30 38v-6" stroke="#e6b45a" stroke-width="3"/><path d="M24 13s-4-3-4-6a2 2 0 0 1 4-1 2 2 0 0 1 4 1c0 3-4 6-4 6z" fill="#ff5fa2"/>`,
    sparkle: `<path d="M24 4q2 16 18 20-16 2-18 20-2-18-18-20 16-4 18-20z" fill="#ffd23f"/><path d="M38 6q1 5 5 6-4 1-5 6-1-5-5-6 4-1 5-6z" fill="#ff8fbf"/>`,
    link: `<circle cx="16" cy="18" r="7" fill="#ff8fbf"/><circle cx="32" cy="18" r="7" fill="#7fdcc4"/><path d="M4 40q12-16 24 0M20 40q12-16 24 0" fill="#ffd1e3" opacity=".9"/>`,
    pencil: `<path d="M10 38l4-12 18-18 8 8-18 18z" fill="#ffc53d"/><path d="M10 38l4-12 8 8z" fill="#f6d2b8"/><path d="M32 8l8 8" stroke="#e8457a" stroke-width="5"/>`,
    back: `<path d="M28 10L14 24l14 14" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
    moon: `<path d="M30 6a16 16 0 1 0 12 26A18 18 0 0 1 30 6z" fill="#ffe066"/>`,
    egg: `<ellipse cx="24" cy="26" rx="13" ry="17" fill="#c9a7f0"/><path d="M12 22q6-4 12 0t12 0M11 30q7-4 13 0t13 0" stroke="#ffe066" stroke-width="3" fill="none"/>`,
    sound: `<path d="M6 18h8l10-8v28l-10-8H6z" fill="currentColor"/><path d="M30 16q6 8 0 16M35 11q11 13 0 26" stroke="currentColor" stroke-width="3.5" fill="none" stroke-linecap="round"/>`,
    house: `<path d="M8 22L24 9l16 13v18H8z" fill="#fff4e9"/><path d="M5 23L24 7l19 16" fill="none" stroke="${a}" stroke-width="6" stroke-linejoin="round"/><rect x="19" y="28" width="10" height="12" rx="2" fill="${a}"/>`,
    lock: `<rect x="10" y="22" width="28" height="20" rx="5" fill="#86698f"/><path d="M16 22v-6a8 8 0 0 1 16 0v6" stroke="#86698f" stroke-width="5" fill="none"/>`,
    gift: `<rect x="8" y="20" width="32" height="22" rx="3" fill="#e8457a"/><rect x="6" y="14" width="36" height="8" rx="2" fill="#ff6fa8"/><rect x="21" y="14" width="6" height="28" fill="#ffd23f"/><path d="M24 14c-4-8-12-8-10-2 1 3 10 2 10 2zM24 14c4-8 12-8 10-2-1 3-10 2-10 2z" fill="#ffd23f"/>`,
    chat: `<path d="M6 10h36v22H20l-8 8v-8H6z" fill="#7b61ff"/><circle cx="16" cy="21" r="2.5" fill="#fff"/><circle cx="24" cy="21" r="2.5" fill="#fff"/><circle cx="32" cy="21" r="2.5" fill="#fff"/>`,
    ride: `<path d="M8 36q8-20 22-18l6-8 4 2-3 8q6 6 4 16" fill="#cf8d3e"/><circle cx="20" cy="14" r="5" fill="#f8d6c0"/>`,
    train: `<path d="M6 40q10-26 18-14t18-14" stroke="#22a596" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="42" cy="12" r="5" fill="#ffd23f"/>`
  };
  return W(P[k] || P.none);
}
// Symbol für ein Ausrüstungsteil
function itemIco(it) {
  let k = it.slot;
  if (it.fx === 'none') k = 'none';
  else if (it.slot === 'acc') k = { bow: 'acc', glasses: 'glasses', flowers: 'flowersAcc', clip: 'clip', scarf: 'scarf', wings: 'wings', tiara: 'tiara', bracelet: 'bracelet', cape: 'scarf', catears: 'acc' }[it.fx] || 'acc';
  let a = it.c1, b = it.c2;
  if (it.fx === 'rainbow') { a = '#ff6b9a'; }
  let s = ico(k, a, b);
  if (it.fx === 'glitter' || it.fx === 'stars' || it.fx === 'fairy') s = s.replace('</svg>', '<g fill="#fff">' + [[10, 10], [38, 12], [40, 36]].map(([x, y]) => `<path d="M${x} ${y - 4}l1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2z" stroke="#ffd23f" stroke-width=".6"/>`).join('') + '</g></svg>');
  if (it.fx === 'rainbow') s = s.replace('</svg>', '<path d="M6 44q18-14 36 0" fill="none" stroke="#ffd23f" stroke-width="2.5"/><path d="M6 46q18-14 36 0" fill="none" stroke="#6bd3ff" stroke-width="2.5"/></svg>');
  return s;
}
function fillIcons(root) { (root || document).querySelectorAll('[data-ico]').forEach(el => { el.outerHTML = ico(el.dataset.ico, el.dataset.a, el.dataset.b); }); }
const IMGC = {};
function icoImg(k, a, b) { const key = k + (a || '') + (b || ''); if (!IMGC[key]) { const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(ico(k, a, b)); IMGC[key] = i; } return IMGC[key]; }

