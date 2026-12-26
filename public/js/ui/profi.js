'use strict';
// ===================== Profi-Strecken: Hinweise vor und nach dem Rennen =====================
const profiWord = d => d >= 5 ? ['Klar im Vorteil', '#22a596'] : d >= 0 ? ['Gute Chancen', '#22a596'] : d >= -4 ? ['Wird eng', '#e08a00'] : d >= -9 ? ['Sehr schwer', '#d62f4b'] : ['Noch zu stark', '#d62f4b'];
function profiBar(p) { const top = Math.max(p.me, p.need) * 1.18, w = v => (clamp(v / top, .04, 1) * 100).toFixed(1); return `<div class="pbar" role="img" aria-label="Deine Renn-Stärke ${Math.round(p.me)}, empfohlen ${Math.round(p.need)}"><i style="width:${w(p.me)}%"></i><b style="left:${w(p.need)}%"></b></div>`; }
function profiPre(L) {
  if (!isProfi(L)) return ''; const p = profiInfo(L), [t, c] = profiWord(p.me - p.need), n = S.wall && S.wall.n[L] || 0, g = S.wall && S.wall.g[L], done = !!S.lv[L];
  return `<div class="card pcard"><div class="row"><b class="f grow">Profi-Strecke</b><span class="sc" style="background:${c}">${t}</span></div>${profiBar(p)}
    <div class="row small pnum"><span class="grow">Renn-Stärke: <b>${Math.round(p.me)}</b></span><span>empfohlen: <b>${Math.round(p.need)}</b></span></div>
    <p class="small" style="margin:6px 0 0">${done ? 'Diese Strecke hast du schon geschafft. Jetzt treten hier etwas schwächere Gegnerinnen an.' : isHaus(L) ? 'Die Gegnerinnen hier sind richtig stark. Nur Platz 1 zählt!' : 'Die Gegnerinnen hier sind richtig stark. Nur mit Platz 1 geht es weiter!'}${done || !n ? '' : ` ${n === 1 ? 'Ein Versuch' : `${n} Versuche`} bisher${g ? `, am knappsten fehlten ${sec1(g)}` : ''}.`}</p></div>`;
}
// Was macht das Pferd als Nächstes stärker? Das günstigste Training für Tempo oder Ausdauer
function profiNext() {
  const hs = horseState(), top = trainTop(), a = ['tempo', 'ausdauer'].filter(k => hs.tr[k] < top).map(k => ({ k, l: hs.tr[k] + 1, c: trainPrice(hs, k), v: trainPrice(hs, k) / (hs.tr[k] < 10 ? 1 : .5) })).sort((x, y) => x.v - y.v); return a[0] || null;
}
function profiAfter(tr) {
  const L = R.L, p = profiInfo(L), gap = Math.abs(R.gap || 0), x = profiNext(), lack = x ? x.c - S.coins : 0, d = p.need - p.me;
  return `<div class="card pcard"><p style="margin:0 0 2px"><b>${sec1(gap)} hinter ${esc(R.gapN)}.</b> ${tr.best ? 'So knapp warst du hier noch nie!' : tr.n === 1 ? 'Der erste Versuch auf dieser Strecke.' : `Versuch ${tr.n}${tr.g0 ? `, am knappsten waren ${sec1(tr.g0)}` : ''}.`}</p>
    ${profiBar(p)}<div class="row small pnum"><span class="grow">Renn-Stärke: <b>${Math.round(p.me)}</b></span><span>empfohlen: <b>${Math.round(p.need)}</b></span></div>
    <p class="small" style="margin:6px 0 0">${d <= 0 ? 'Stark genug bist du. Teile dir den Turbo gut ein und bleib nirgends hängen!' : x ? lack > 0 ? `Noch <b>${fmt(lack)} Münzen</b> bis ${STAT_N[x.k]} Stufe ${x.l}. Auch neue Ausrüstung, die Schmiede und große Rüstungen machen dich stärker.` : `Du hast genug Münzen für <b>${STAT_N[x.k]} Stufe ${x.l}</b>. Trainiere und versuch es noch einmal!` : 'Neue Ausrüstung, die Schmiede und große Rüstungen machen dich stärker.'}</p>
    ${x && lack <= 0 ? `<button class="btn sun wide sm" style="margin-top:8px" data-m="train">${ico(x.k)} Zum Training</button>` : ''}</div>`;
}
const goTrain = () => { SUB.shop = 't'; SUB.sel = null; setTab('shop'); $('main').scrollTop = 0; };
