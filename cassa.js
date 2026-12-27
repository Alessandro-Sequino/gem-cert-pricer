'use strict';

/* ═══════════════════════════════════════════════════════════════════════════
   CASSA — quanto cash dovrebbe esserci in ufficio
     dovrebbe esserci = tutti gli incassi cash dei Pagamenti − cash ad Anversa
   Se si registrano altri movimenti (spese, banca, altre entrate) si sommano o
   si tolgono. Il cash ad Anversa lo scrive l'utente quando cambia: resta valido
   l'ultimo inserito.

   Movimento: { id, date, ts, amt (con segno), kind, note, by }
   Nei dati delle versioni precedenti ci sono anche kind «pay» (oggi si leggono i
   Pagamenti) e «ant» (oggi conta la cifra di Anversa): non entrano nel conto.
   ═══════════════════════════════════════════════════════════════════════════ */
const MV_OUT = ['exp', 'bank', 'out'], MV_IN = ['in'];

Object.assign(I18N.it, {
  mv_now: 'Adesso dovrebbero esserci', mv_paid: 'Cash incassato ({n} fatture)', mv_paid_1: 'Cash incassato (1 fattura)', mv_in: 'Altre entrate', mv_out: 'Uscite', mv_count: 'Conta adesso', mv_new: '+ Movimento',
  mv_start: '<strong>Nei Pagamenti non c\'è ancora nessun incasso cash.</strong> Quando ne registri uno, qui vedi quanto cash dovrebbe esserci.',
  mv_ant_upd: 'Aggiornato {w}', mv_ant_by: 'Aggiornato {w} da {n}', mv_ant_p: 'Quando ad Anversa la cifra cambia, scrivi qui quella nuova.', mv_ant_ok: 'Cash ad Anversa aggiornato', mv_ant_err: 'Scrivi una cifra valida',
  mv_new_h: 'Nuovo movimento', mv_edit_h: 'Modifica movimento', mv_kind: 'Cosa è successo', mv_amt: 'Importo', mv_date: 'Data', mv_note: 'Note', mv_note_ph: 'es. corriere, cancelleria',
  mv_k_exp: 'Spesa pagata in cash', mv_k_bank: 'Versato in banca', mv_k_out: 'Altra uscita', mv_k_in: 'Altra entrata', mv_g_out: 'Esce dalla cassaforte', mv_g_in: 'Entra in cassaforte',
  mv_saved: 'Movimento salvato', mv_deleted: 'Movimento eliminato', mv_del: 'Eliminare questo movimento?', mv_err: 'Scrivi data e importo', mv_list: 'Altri movimenti',
  mv_exp_auto: 'Calcolato dall\'app: {v}.', mv_exp_use: 'Usa {v}', mv_added: '{v} aggiunti al cash', mv_removed: '{v} tolti dal cash', mv_home: 'adesso dovrebbero esserci {v}',
  act_mv_new: 'ha registrato il movimento', act_mv_edit: 'ha modificato il movimento', act_mv_del: 'ha eliminato il movimento', act_mv_on: 'ha contato nel cash', act_mv_off: 'ha escluso dal cash', act_ant: 'ha aggiornato il cash ad Anversa',
});
Object.assign(I18N.en, {
  mv_now: 'There should be now', mv_paid: 'Cash received ({n} invoices)', mv_paid_1: 'Cash received (1 invoice)', mv_in: 'Other income', mv_out: 'Money out', mv_count: 'Count now', mv_new: '+ Movement',
  mv_start: '<strong>There are no cash payments in Payments yet.</strong> Once you record one, you will see here how much cash there should be.',
  mv_ant_upd: 'Updated {w}', mv_ant_by: 'Updated {w} by {n}', mv_ant_p: 'When the amount in Antwerp changes, enter the new one here.', mv_ant_ok: 'Cash in Antwerp updated', mv_ant_err: 'Enter a valid amount',
  mv_new_h: 'New movement', mv_edit_h: 'Edit movement', mv_kind: 'What happened', mv_amt: 'Amount', mv_date: 'Date', mv_note: 'Notes', mv_note_ph: 'e.g. courier, stationery',
  mv_k_exp: 'Expense paid in cash', mv_k_bank: 'Paid into the bank', mv_k_out: 'Other money out', mv_k_in: 'Other income', mv_g_out: 'Leaves the safe', mv_g_in: 'Enters the safe',
  mv_saved: 'Movement saved', mv_deleted: 'Movement deleted', mv_del: 'Delete this movement?', mv_err: 'Enter date and amount', mv_list: 'Other movements',
  mv_exp_auto: 'Worked out by the app: {v}.', mv_exp_use: 'Use {v}', mv_added: '{v} added to the cash', mv_removed: '{v} taken off the cash', mv_home: 'there should be {v} now',
  act_mv_new: 'recorded the movement', act_mv_edit: 'edited the movement', act_mv_del: 'deleted the movement', act_mv_on: 'counted in the cash', act_mv_off: 'excluded from the cash', act_ant: 'updated the cash in Antwerp',
});

/* ─── Conto ────────────────────────────────────────────────────────────── */
const cashPaid = p => (p.pay === 'cash' ? p.rcv || 0 : 0);
const cashOf = e => sumOf(invoicesOf(e), cashPaid);
const mvList = () => OFFICE.moves.filter(m => m.kind !== 'pay' && m.kind !== 'ant').sort((a, b) => (a.date === b.date ? (a.ts < b.ts ? 1 : -1) : a.date < b.date ? 1 : -1));
// Ultima cifra inserita; senza, quella dell'ultimo controllo che ce l'ha
const antNow = () => OFFICE.ant?.v ?? cashSorted().find(c => c.ant !== null)?.ant ?? null;
function cashExpected(ant = antNow()) {
  const inv = ourEntries().flatMap(invoicesOf).filter(cashPaid), l = mvList();
  const paid = sumOf(inv, cashPaid), more = sumOf(l.filter(m => m.amt > 0), m => m.amt), out = sumOf(l.filter(m => m.amt < 0), m => m.amt);
  return { n: inv.length, paid, more, out, ant, total: round2(paid + more + out - (ant || 0)) };
}
function setAnt(v) {
  const from = antNow(); if (v === OFFICE.ant?.v) return;
  OFFICE.ant = normAnt({ v, upd: nowIso(), by: USER?.name || '' });
  logAct('cash', 'ant', { from: eur2(from), to: eur2(v) });
}
// Dopo una modifica a mano nei Pagamenti dice di quanto cambia il cash; quiet = tante righe insieme
function trackCash(e, before, quiet) {
  const d = round2(cashOf(e) - before);
  if (d && !quiet) toast(t(d > 0 ? 'mv_added' : 'mv_removed', { v: eur2(Math.abs(d)) }));
}

/* ─── Pagina ───────────────────────────────────────────────────────────── */
const mvText = m => `${t('mv_k_' + m.kind)} · ${eurDiff(m.amt)}${m.note ? ' · ' + m.note : ''} · ${fmtDay(m.date)}`;
const mvRow = m => `<div class="td-row" data-mid="${esc(m.id)}"><div class="td-main"><b>${esc(t('mv_k_' + m.kind))}</b><small>${[esc(fmtDay(m.date)), esc(m.note), esc(m.by)].filter(Boolean).join(' · ')}</small></div><b class="td-v num ${m.amt < 0 ? 'neg' : 'pos'}">${eurDiff(m.amt)}</b><div class="td-act"><button type="button" class="btn btn-sm" data-mv="edit">${t('edit_s')}</button></div></div>`;
function cashNowHTML() {
  const x = cashExpected(), l = mvList(), a = OFFICE.ant;
  const line = (label, v) => `<div><span>${label}</span><b class="num">${v}</b></div>`;
  // con un altro modulo aperto la cifra si legge soltanto: salvarla cancellerebbe quello che si sta scrivendo
  const ant = cashPanel ? line(t('c_ant'), x.ant === null ? '—' : eurDiff(-x.ant)) : `<form class="mv-ant" data-f="ant"><label for="ant-now">− ${t('c_ant')}</label><input class="text-in num" id="ant-now" name="ant" inputmode="decimal" autocomplete="off" placeholder="0,00" value="${x.ant === null ? '' : money(x.ant)}"><button class="btn btn-sm">${t('save')}</button><small>${a?.upd ? `${esc(t(a.by ? 'mv_ant_by' : 'mv_ant_upd', { w: ago(a.upd), n: a.by }))}. ` : ''}${t('mv_ant_p')}</small></form>`;
  return `${x.n ? '' : `<div class="notice mv-start"><p>${t('mv_start')}</p></div>`}<div class="panel mv-now"><div><span class="tile-l">${t('mv_now')}</span><b class="num big">${x.n ? eur2(x.total) : '—'}</b></div>
      <div class="mv-sum">${line(t(x.n === 1 ? 'mv_paid_1' : 'mv_paid', { n: intFmt(x.n) }), eur2(x.paid))}${x.more ? line(t('mv_in'), eurDiff(x.more)) : ''}${x.out ? line(t('mv_out'), eurDiff(x.out)) : ''}${ant}</div></div>
    ${l.length ? `<section class="panel"><h2 class="mv-h">${t('mv_list')}</h2><div class="td-rows mv-scroll">${l.map(mvRow).join('')}</div></section>` : ''}`;
}
function saveAnt(f) {
  const v = parseMoney(f.ant.value);
  if (!(v >= 0)) { toast(t('mv_ant_err'), true); f.ant.focus(); return; }
  setAnt(v); saveOffice(); renderCash(); toast(t('mv_ant_ok'));
}

/* ─── Movimento scritto a mano ─────────────────────────────────────────── */
const mvEditing = () => OFFICE.moves.find(m => 'mv:' + m.id === cashPanel);
function moveFormHTML() {
  const m = mvEditing(), kinds = (g, l) => `<optgroup label="${esc(t(g))}">${l.map(k => `<option value="${k}"${m?.kind === k ? ' selected' : ''}>${esc(t('mv_k_' + k))}</option>`).join('')}</optgroup>`;
  return `<form class="panel form" data-f="move" data-keep><h2 class="form-h">${t(m ? 'mv_edit_h' : 'mv_new_h')}</h2><div class="form-grid">
    ${fieldHTML(t('mv_kind'), `<select class="text-in" name="kind">${kinds('mv_g_out', MV_OUT)}${kinds('mv_g_in', MV_IN)}</select>`)}
    ${fieldHTML(t('mv_amt'), `<input class="text-in num" name="amt" inputmode="decimal" autocomplete="off" placeholder="0,00" value="${m ? money(Math.abs(m.amt)) : ''}">`)}
    ${fieldHTML(t('mv_date'), `<input class="text-in" type="date" name="date" max="${localDay()}" value="${m ? m.date : localDay()}">`)}
    ${fieldHTML(t('mv_note'), `<input class="text-in" name="note" maxlength="200" autocomplete="off" placeholder="${esc(t('mv_note_ph'))}" value="${esc(m?.note || '')}">`)}</div>
    <div class="form-act"><button class="btn btn-gold">${t('save')}</button><button type="button" class="btn" data-ca="close">${t('cancel')}</button>${m ? `<button type="button" class="btn btn-ghost-danger" data-mv="del">${t('del')}</button>` : ''}</div></form>`;
}
function saveMove(f) {
  const old = mvEditing(), v = parseMoney(f.amt.value), day = f.date.value;
  if (!isDay(day) || day > localDay() || !(v > 0)) { toast(t('mv_err'), true); return; }
  const was = old && mvText(old);
  const rec = normMove({ id: old?.id, date: day, ts: old?.ts, amt: MV_OUT.includes(f.kind.value) ? -v : v, kind: f.kind.value, note: f.note.value.trim(), by: old?.by || USER?.name || '' });
  if (old) Object.assign(old, rec); else OFFICE.moves.push(rec);
  saveOffice(); logAct('cash', old ? 'mv_edit' : 'mv_new', { what: mvText(rec), ...(old ? { from: was } : {}) });
  clearDirty(); cashPanel = ''; renderCash(); toast(t('mv_saved'));
}
function mvAct(act, el) {
  if (act === 'edit') { cashAction('mv:' + el.closest('[data-mid]').dataset.mid, el); return; }
  if (act === 'del') {
    const x = mvEditing(); if (!confirm(t('mv_del'))) return;
    OFFICE.moves = OFFICE.moves.filter(y => y !== x); saveOffice(); logAct('cash', 'mv_del', { what: mvText(x) });
    clearDirty(); cashPanel = ''; renderCash(); toast(t('mv_deleted')); return;
  }
  if (act === 'use') { const f = $('form[data-f="cash"]'); f.exp.value = el.dataset.v; f.setAttribute('data-dirty', ''); updateCashDiff(); }
}

/* ─── «Cash che dovrebbe esserci» nel controllo ────────────────────────── */
// Il valore calcolato segue il cash ad Anversa scritto nel modulo finché non lo si cambia a mano
function syncCashExp() {
  const f = $('form[data-f="cash"]'); if (!f) return;
  const raw = f.ant.value.trim(), ant = raw === '' ? null : parseMoney(raw), x = Number.isNaN(ant) ? null : cashExpected(ant), v = x?.n ? money(x.total) : '';
  if (!f.dataset.id && !f.dataset.own) f.exp.value = v;
  // un controllo vecchio non si confronta con gli incassi di adesso
  $('#exp-hint').innerHTML = !v || (f.dataset.id && f.date.value !== localDay()) ? '' : `${esc(t('mv_exp_auto', { v: eur2(x.total) }))}${parseMoney(f.exp.value) === x.total ? '' : ` <button type="button" class="linkish" data-mv="use" data-v="${esc(v)}">${esc(t('mv_exp_use', { v: eur2(x.total) }))}</button>`}`;
}
function bindMoves() {
  const box = $('#cash-root');
  box.addEventListener('click', e => { const a = e.target.closest('[data-mv]'); if (a) { mvAct(a.dataset.mv, a); syncCashExp(); } });
  box.addEventListener('input', e => { const f = e.target.closest('form[data-f="cash"]'); if (!f) return; if (e.target.name === 'exp') f.dataset.own = '1'; syncCashExp(); updateCashDiff(); });
}
