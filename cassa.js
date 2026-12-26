'use strict';

/* ═══════════════════════════════════════════════════════════════════════════
   CASSA — quanto cash dovrebbe esserci in cassaforte
     dovrebbe esserci = cash contato nell'ultimo controllo + entrate − uscite
   Gli incassi cash dei Pagamenti diventano movimenti da soli; spese, invii ad
   Anversa e versamenti si scrivono a mano. Si parte sempre dal contato: una
   differenza già trovata resta nel suo controllo e non si trascina.

   Movimento: { id, date, ts, amt (con segno), kind, note, k (entrata), st }
     st: '' si conta · 'q' da confermare · 'x' escluso (era già in cassaforte)
   Un controllo fa da partenza solo se ha «at», il momento in cui si è contato:
   quelli delle versioni precedenti non ce l'hanno, perché allora i movimenti
   non venivano registrati e il conto sarebbe sbagliato.
   ═══════════════════════════════════════════════════════════════════════════ */
const MV_OUT = ['exp', 'ant', 'bank', 'out'], MV_IN = ['in'];
const MV_ASK_DAYS = 30;   // un incasso su un'entrata più vecchia può essere storia: si chiede

Object.assign(I18N.it, {
  mv_now: 'Adesso dovrebbero esserci', mv_base: 'Contati il {d}', mv_paid: 'Incassi cash', mv_in: 'Altre entrate', mv_out: 'Uscite', mv_count: 'Conta adesso', mv_new: '+ Movimento',
  mv_start: '<strong>Per far partire il calcolo</strong> conta il cash in cassaforte e registra un controllo con la data di oggi. Da quel momento gli incassi cash si aggiungono da soli e tu segni solo le uscite.',
  mv_new_h: 'Nuovo movimento', mv_edit_h: 'Modifica movimento', mv_kind: 'Cosa è successo', mv_amt: 'Importo', mv_date: 'Data', mv_note: 'Note', mv_note_ph: 'es. corriere, cancelleria',
  mv_k_exp: 'Spesa pagata in cash', mv_k_ant: 'Inviato ad Anversa', mv_k_bank: 'Versato in banca', mv_k_out: 'Altra uscita', mv_k_in: 'Altra entrata', mv_k_pay: 'Incasso', mv_g_out: 'Esce dalla cassaforte', mv_g_in: 'Entra in cassaforte',
  mv_pre: 'È successo prima dell\'ultimo controllo di quel giorno', mv_pre_p: 'I soldi mancavano già quando hai contato: il conto di adesso non cambia.', mv_saved: 'Movimento salvato', mv_saved_old: 'Salvato. È prima dell\'ultimo controllo, quindi il conto di adesso non cambia', mv_deleted: 'Movimento eliminato', mv_del: 'Eliminare questo movimento?', mv_err: 'Scrivi data e importo',
  mv_list: 'Movimenti dall\'ultimo controllo', mv_none: 'Ancora nessun movimento.', mv_older: 'Movimenti precedenti ({n})', mv_off: 'Non contare', mv_on: 'Conta', mv_is_off: 'non contato',
  mv_ask_h: 'Incassi da confermare: {n}', mv_ask_p: 'Arrivano dall\'Excel, da entrate di oltre {d} giorni fa o da correzioni di pagamenti vecchi. Se quei soldi sono entrati in cassaforte dopo il {c}, vanno contati; se c\'erano già quando hai contato, no.', mv_yes: 'Conta', mv_no: 'C\'erano già', mv_yes_all: 'Contali tutti', mv_no_all: 'C\'erano già tutti', mv_all_conf: '{n} incassi, {v} in tutto: confermi «{w}»?',
  mv_exp_auto: 'Calcolato dall\'app: {v}.', mv_exp_use: 'Usa {v}', mv_exp_first: 'È il primo controllo: se non lo sai lascia vuoto e si parte dal cash reale.', mv_added: '{v} aggiunti al cash', mv_removed: '{v} tolti dal cash', mv_toask: '{v} cash: da confermare nella pagina Cash', mv_home: 'adesso dovrebbero esserci {v}',
  act_mv_new: 'ha registrato il movimento', act_mv_edit: 'ha modificato il movimento', act_mv_del: 'ha eliminato il movimento', act_mv_on: 'ha contato nel cash', act_mv_off: 'ha escluso dal cash',
});
Object.assign(I18N.en, {
  mv_now: 'There should be now', mv_base: 'Counted on {d}', mv_paid: 'Cash payments', mv_in: 'Other income', mv_out: 'Money out', mv_count: 'Count now', mv_new: '+ Movement',
  mv_start: '<strong>To start the calculation</strong> count the cash in the safe and record a check dated today. From then on cash payments are added by themselves and you only enter money going out.',
  mv_new_h: 'New movement', mv_edit_h: 'Edit movement', mv_kind: 'What happened', mv_amt: 'Amount', mv_date: 'Date', mv_note: 'Notes', mv_note_ph: 'e.g. courier, stationery',
  mv_k_exp: 'Expense paid in cash', mv_k_ant: 'Sent to Antwerp', mv_k_bank: 'Paid into the bank', mv_k_out: 'Other money out', mv_k_in: 'Other income', mv_k_pay: 'Payment', mv_g_out: 'Leaves the safe', mv_g_in: 'Enters the safe',
  mv_pre: 'It happened before the last check of that day', mv_pre_p: 'The money was already gone when you counted: the current figure does not change.', mv_saved: 'Movement saved', mv_saved_old: 'Saved. It is before the last check, so the current figure does not change', mv_deleted: 'Movement deleted', mv_del: 'Delete this movement?', mv_err: 'Enter date and amount',
  mv_list: 'Movements since the last check', mv_none: 'No movements yet.', mv_older: 'Earlier movements ({n})', mv_off: 'Do not count', mv_on: 'Count', mv_is_off: 'not counted',
  mv_ask_h: 'Payments to confirm: {n}', mv_ask_p: 'They come from Excel, from receptions over {d} days old or from corrections of old payments. If that money entered the safe after {c} it must be counted; if it was already there when you counted, it must not.', mv_yes: 'Count', mv_no: 'Already there', mv_yes_all: 'Count them all', mv_no_all: 'All already there', mv_all_conf: '{n} payments, {v} in total: confirm “{w}”?',
  mv_exp_auto: 'Worked out by the app: {v}.', mv_exp_use: 'Use {v}', mv_exp_first: 'This is the first check: if you don\'t know, leave it empty and the actual cash is the starting point.', mv_added: '{v} added to the cash', mv_removed: '{v} taken off the cash', mv_toask: '{v} cash: to confirm in the Cash page', mv_home: 'there should be {v} now',
  act_mv_new: 'recorded the movement', act_mv_edit: 'edited the movement', act_mv_del: 'deleted the movement', act_mv_on: 'counted in the cash', act_mv_off: 'excluded from the cash',
});

/* ─── Conto ────────────────────────────────────────────────────────────── */
const afterCheck = (m, c) => m.date > c.date || (m.date === c.date && m.ts > c.at);
// Ultimo controllo da cui partire; upto = si ferma prima di quel controllo
const cashBase = (upto = null) => OFFICE.cash.filter(c => c.at && c.id !== upto?.id && (!upto || c.date < upto.date || (c.date === upto.date && c.at < upto.at)))
  .sort((a, b) => (a.date === b.date ? (a.at < b.at ? 1 : -1) : a.date < b.date ? 1 : -1))[0] || null;
const movesSince = (base, upto = null) => OFFICE.moves.filter(m => afterCheck(m, base) && (!upto || !afterCheck(m, upto)));
const sumMoves = (l, f = () => true) => round2(l.filter(m => !m.st && f(m)).reduce((s, m) => s + m.amt, 0));
function cashExpected(upto = null) {
  const base = cashBase(upto); if (!base) return null;
  const l = movesSince(base, upto);
  return { base, list: l, total: round2(base.real + sumMoves(l)), ant: base.ant === null ? null : round2(base.ant - sumMoves(l, m => m.kind === 'ant')) };
}
const mvAsk = () => { const b = cashBase(); return b ? movesSince(b).filter(m => m.st === 'q') : []; };

/* ─── Incassi cash dai Pagamenti ───────────────────────────────────────── */
const cashOf = e => sumOf(invoicesOf(e), p => (p.pay === 'cash' ? p.rcv : 0));
// Dopo ogni modifica a metodo o incassato. ask = la data vera dell'incasso non si conosce.
// Una correzione annulla prima i movimenti di quell'entrata successivi al controllo; se non
// bastano, il resto riguarda soldi già contati: si chiede, invece di cambiare il conto da soli.
function trackCash(e, before, ask) {
  let d = round2(cashOf(e) - before); const base = cashBase(); if (!d || !base) return;
  const live = () => OFFICE.moves.filter(m => m.k === e.k && afterCheck(m, base)), day = localDay(), was = cashExpected().total;
  for (const m of live().filter(x => x.amt * d < 0).sort((x, y) => (y.st ? 1 : 0) - (x.st ? 1 : 0))) {
    const cut = Math.min(Math.abs(d), Math.abs(m.amt)) * Math.sign(d);
    m.amt = round2(m.amt + cut); d = round2(d - cut);
  }
  if (d) {
    const st = ask || d < 0 || daysSince(e.ts) > MV_ASK_DAYS ? 'q' : '', same = live().find(m => m.amt && m.st === st && (st || m.date === day));
    if (same) same.amt = round2(same.amt + d);
    else OFFICE.moves.push(normMove({ date: day, ts: nowIso(), amt: d, kind: 'pay', k: e.k, note: tiLabel(e), st, by: USER?.name || '' }));
  }
  OFFICE.moves = OFFICE.moves.filter(m => m.amt);
  if (ask) return;
  const diff = round2(cashExpected().total - was);
  toast(diff ? t(diff > 0 ? 'mv_added' : 'mv_removed', { v: eur2(Math.abs(diff)) }) : t('mv_toask', { v: eurDiff(d) }));
}

/* ─── Pagina ───────────────────────────────────────────────────────────── */
const mvText = m => `${t('mv_k_' + m.kind)} · ${eurDiff(m.amt)}${m.note ? ' · ' + m.note : ''} · ${fmtDay(m.date)}`;
const mvSort = l => l.slice().sort((a, b) => (a.date === b.date ? (a.ts < b.ts ? 1 : -1) : a.date < b.date ? 1 : -1));
function mvRow(m) {
  const act = m.kind === 'pay' ? `<button type="button" class="btn btn-sm" data-mv="${m.st ? 'on' : 'off'}">${t(m.st ? 'mv_on' : 'mv_off')}</button>` : `<button type="button" class="btn btn-sm" data-mv="edit">${t('edit_s')}</button>`;
  return `<div class="td-row${m.st ? ' mv-off' : ''}" data-mid="${esc(m.id)}"><div class="td-main"><b>${esc(m.kind === 'pay' ? m.note : t('mv_k_' + m.kind))}</b><small>${[esc(fmtDay(m.date)), m.kind === 'pay' ? t('mv_k_pay') : esc(m.note), esc(m.by), m.st && t('mv_is_off')].filter(Boolean).join(' · ')}</small></div><b class="td-v num ${m.amt < 0 ? 'neg' : 'pos'}">${eurDiff(m.amt)}</b><div class="td-act">${act}</div></div>`;
}
function cashNowHTML() {
  const x = cashExpected();
  if (!x) return `<div class="notice mv-start"><p>${t('mv_start')}</p></div>`;
  const { base, list } = x, ask = mvSort(list.filter(m => m.st === 'q')), rows = mvSort(list.filter(m => m.st !== 'q')), old = mvSort(OFFICE.moves.filter(m => !afterCheck(m, base) && m.st !== 'q'));
  const line = (k, v, vars) => `<div><span>${t(k, vars)}</span><b class="num">${v}</b></div>`;
  const pay = sumMoves(list, m => m.kind === 'pay'), more = sumMoves(list, m => m.kind === 'in'), out = sumMoves(list, m => MV_OUT.includes(m.kind));
  return `<div class="panel mv-now"><div><span class="tile-l">${t('mv_now')}</span><b class="num big">${eur2(x.total)}</b></div>
      <div class="mv-sum">${line('mv_base', eur2(base.real), { d: esc(fmtDay(base.date)) })}${line('mv_paid', eurDiff(pay))}${more ? line('mv_in', eurDiff(more)) : ''}${line('mv_out', eurDiff(out))}</div></div>
    ${ask.length ? `<section class="panel mv-ask"><h2>${t('mv_ask_h', { n: intFmt(ask.length) })}</h2><p class="hint">${esc(t('mv_ask_p', { d: MV_ASK_DAYS, c: fmtDay(base.date) }))}</p>
      ${ask.length > 1 ? `<div class="form-act"><button type="button" class="btn btn-sm" data-mv="yesall">${t('mv_yes_all')}</button><button type="button" class="btn btn-sm" data-mv="noall">${t('mv_no_all')}</button></div>` : ''}
      <div class="td-rows mv-scroll">${ask.map(m => `<div class="td-row" data-mid="${esc(m.id)}"><div class="td-main"><b>${esc(m.note)}</b><small>${esc(fmtDay(m.date))}</small></div><b class="td-v num">${eurDiff(m.amt)}</b><div class="td-act"><button type="button" class="btn btn-sm" data-mv="on">${t('mv_yes')}</button><button type="button" class="btn btn-sm" data-mv="off">${t('mv_no')}</button></div></div>`).join('')}</div></section>` : ''}
    <section class="panel"><h2 class="mv-h">${t('mv_list')}</h2>${rows.length ? `<div class="td-rows mv-scroll">${rows.map(mvRow).join('')}</div>` : `<p class="hint">${t('mv_none')}</p>`}
      ${old.length ? `<details class="ti-bulk"><summary>${t('mv_older', { n: intFmt(old.length) })}</summary><div class="td-rows mv-scroll">${old.slice(0, 300).map(mvRow).join('')}</div></details>` : ''}</section>`;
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
    <label class="check" id="mv-pre" hidden><input type="checkbox" name="pre"><span>${t('mv_pre')}<small class="blk">${t('mv_pre_p')}</small></span></label>
    <div class="form-act"><button class="btn btn-gold">${t('save')}</button><button type="button" class="btn" data-ca="close">${t('cancel')}</button>${m ? `<button type="button" class="btn btn-ghost-danger" data-mv="del">${t('del')}</button>` : ''}</div></form>`;
}
// Nel giorno del controllo la data non basta a sapere se è successo prima o dopo
function syncMoveForm(first = false) {
  const f = $('form[data-f="move"]'); if (!f) return;
  const b = cashBase(), m = mvEditing(), on = !!b && f.date.value === b.date;
  $('#mv-pre').hidden = !on;
  if (first && m) f.pre.checked = !!b && m.date === b.date && !afterCheck(m, b);
}
function saveMove(f) {
  const old = mvEditing(), v = parseMoney(f.amt.value), day = f.date.value, base = cashBase();
  if (!isDay(day) || day > localDay() || !(v > 0)) { toast(t('mv_err'), true); return; }
  const same = base && day === base.date, was = old && mvText(old);
  const ts = same && f.pre.checked ? new Date(Date.parse(base.at) - 1000).toISOString() : old && (!same || old.ts > base.at) ? old.ts : nowIso();
  const rec = normMove({ id: old?.id, date: day, ts, amt: MV_OUT.includes(f.kind.value) ? -v : v, kind: f.kind.value, note: f.note.value.trim(), by: old?.by || USER?.name || '' });
  if (old) Object.assign(old, rec); else OFFICE.moves.push(rec);
  saveOffice(); logAct('cash', old ? 'mv_edit' : 'mv_new', { what: mvText(rec), ...(old ? { from: was } : {}) });
  clearDirty(); cashPanel = ''; renderCash(); toast(t(base && !afterCheck(rec, base) ? 'mv_saved_old' : 'mv_saved'));
}
function mvAct(act, el) {
  const m = OFFICE.moves.find(x => x.id === el.closest('[data-mid]')?.dataset.mid);
  if (act === 'edit') { cashAction('mv:' + m.id, el); return; }
  if (act === 'del') {
    const x = mvEditing(); if (!confirm(t('mv_del'))) return;
    OFFICE.moves = OFFICE.moves.filter(y => y !== x); saveOffice(); logAct('cash', 'mv_del', { what: mvText(x) });
    clearDirty(); cashPanel = ''; renderCash(); toast(t('mv_deleted')); return;
  }
  if (act === 'use') { const f = $('form[data-f="cash"]'); f.exp.value = el.dataset.v; f.setAttribute('data-dirty', ''); updateCashDiff(); return; }
  const all = act === 'yesall' || act === 'noall', on = act === 'on' || act === 'yesall', l = all ? mvAsk() : [m];
  if (all && !confirm(t('mv_all_conf', { n: intFmt(l.length), v: eur2(round2(l.reduce((s, x) => s + x.amt, 0))), w: t(on ? 'mv_yes_all' : 'mv_no_all') }))) return;
  l.forEach(x => { x.st = on ? '' : 'x'; });
  saveOffice(); logAct('cash', on ? 'mv_on' : 'mv_off', { what: all ? t('n_rows', { n: l.length }) : mvText(m) });
  const y = scrollY; renderCash(); window.scrollTo({ top: y, behavior: 'instant' });
}

/* ─── «Cash che dovrebbe esserci» nel controllo ────────────────────────── */
// Il valore calcolato segue la data scelta finché non lo si cambia a mano
function syncCashExp(first = false) {
  const f = $('form[data-f="cash"]'); if (!f) return;
  const c = OFFICE.cash.find(x => x.id === f.dataset.id), hint = $('#exp-hint');
  const x = isDay(f.date.value) ? cashExpected({ id: c?.id, date: f.date.value, at: c?.at || nowIso() }) : null, v = x ? money(x.total) : '';
  if (!c && !f.dataset.own) f.exp.value = v;
  if (!c && !f.dataset.ownAnt && x && x.ant !== null) f.ant.value = money(x.ant);
  hint.innerHTML = !x ? (c || cashBase() ? '' : t('mv_exp_first')) : `${esc(t('mv_exp_auto', { v: eur2(x.total) }))}${parseMoney(f.exp.value) === x.total ? '' : ` <button type="button" class="linkish" data-mv="use" data-v="${esc(v)}">${esc(t('mv_exp_use', { v: eur2(x.total) }))}</button>`}`;
  if (!first) updateCashDiff();
}
function bindMoves() {
  const box = $('#cash-root');
  box.addEventListener('click', e => { const a = e.target.closest('[data-mv]'); if (a) { mvAct(a.dataset.mv, a); syncCashExp(); } });
  box.addEventListener('input', e => { const f = e.target.closest('form[data-f="cash"]'); if (f && e.target.name === 'exp') { f.dataset.own = '1'; syncCashExp(); } if (f && e.target.name === 'ant') f.dataset.ownAnt = '1'; });
  box.addEventListener('change', e => { if (e.target.name === 'date') { syncMoveForm(); syncCashExp(); } });
}
