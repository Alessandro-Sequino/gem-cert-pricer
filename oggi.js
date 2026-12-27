'use strict';

/* ═══════════════════════════════════════════════════════════════════════════
   DA FARE OGGI — le cose in sospeso di tutto il gestionale, in una pagina sola
   Non ha dati suoi: legge entrate, pagamenti e inventario, e ogni pulsante
   segna lo stesso stato che si vede nelle altre pagine. La riga segnata resta
   al suo posto fino alla prossima apertura, così un tocco sbagliato si annulla.
   ═══════════════════════════════════════════════════════════════════════════ */
const REMIND_DAYS = 7;   // dopo un sollecito il cliente torna in elenco dopo questi giorni
const TD_FIRST = 5;      // righe mostrate per sezione prima di «Mostra tutte»

Object.assign(I18N.it, {
  nav_today: 'Da fare oggi', nav_today_h: 'Da fare<span class="long"> oggi</span>', title_oggi: 'Da fare oggi · Italy Office', td_h1: 'Da fare oggi', td_intro: 'Tutto ciò che è rimasto in sospeso, dal più vecchio. Segna qui quello che fai: si aggiorna anche nelle altre pagine.',
  td_reg: 'Out da registrare', td_reg_p: 'Sono uscite, ma l\'out non è ancora a sistema.', td_late: 'Fatture in ritardo', td_late_p: 'Clienti con fatture non incassate da oltre {n} giorni.', td_copy: 'Mie copie da stampare', td_copy_p: 'La fattura c\'è, la tua copia non ancora.', td_stock: 'Scorte da ordinare', td_stock_p: 'Materiali critici o da mettere nella prossima spedizione.',
  td_none: 'Niente in sospeso', td_all_h: 'Tutto fatto', td_all: 'Non c\'è nulla in sospeso.', td_more: 'Mostra tutte ({n})', td_less: 'Mostra meno',
  td_b_reg: 'Registrato', td_b_copy: 'Stampata', td_b_order: 'Ordinato', td_b_rem: 'Sollecitato', td_undo: 'Annulla', td_send: 'Invia su WhatsApp', td_copyl: 'Copia elenco', td_days: 'da {n} giorni', td_inv_n: '{n} fatture', td_inv_1: '1 fattura', td_rem: '{n} clienti già sollecitati negli ultimi {d} giorni: tornano qui se non pagano.', td_rem_1: '1 cliente già sollecitato negli ultimi {d} giorni: torna qui se non paga.', cs_rem: 'Ultimo sollecito', act_remind: 'ha sollecitato', act_remind_x: 'ha annullato il sollecito a',
});
Object.assign(I18N.en, {
  nav_today: 'To do today', nav_today_h: 'To do<span class="long"> today</span>', title_oggi: 'To do today · Italy Office', td_h1: 'To do today', td_intro: 'Everything still pending, oldest first. Mark here what you do: the other pages are updated too.',
  td_reg: 'Out to register', td_reg_p: 'They have left, but the out is not in the system yet.', td_late: 'Late invoices', td_late_p: 'Clients with invoices unpaid for over {n} days.', td_copy: 'My copies to print', td_copy_p: 'The invoice is there, your copy is not yet.', td_stock: 'Supplies to order', td_stock_p: 'Critical items or items for the next shipment.',
  td_none: 'Nothing pending', td_all_h: 'All done', td_all: 'Nothing is pending.', td_more: 'Show all ({n})', td_less: 'Show less',
  td_b_reg: 'Registered', td_b_copy: 'Printed', td_b_order: 'Ordered', td_b_rem: 'Reminded', td_undo: 'Undo', td_send: 'Send on WhatsApp', td_copyl: 'Copy list', td_days: 'for {n} days', td_inv_n: '{n} invoices', td_inv_1: '1 invoice', td_rem: '{n} clients already reminded in the last {d} days: they come back here if they do not pay.', td_rem_1: '1 client already reminded in the last {d} days: they come back here if they do not pay.', cs_rem: 'Last reminder', act_remind: 'reminded', act_remind_x: 'cancelled the reminder to',
});

/* ─── Cosa è in sospeso ────────────────────────────────────────────────── */
const lastRemind = key => OFFICE.cards[key]?.rem || '';
const remindedLately = key => { const d = lastRemind(key); return !!d && daysSince(d + 'T12:00:00') < REMIND_DAYS; };
function todoData() {
  const ours = ourEntries().sort(byDate), late = new Map();
  ours.filter(isLate).forEach(e => { const k = custKey(e.cust); if (!late.has(k)) late.set(k, []); late.get(k).push(e); });
  const all = [...late].map(([key, list]) => ({ key, list }));
  return {
    msg: msgTodo(), reg: ours.filter(CS_SHOW.noreg), late: all.filter(c => !remindedLately(c.key)), copy: ours.filter(P_STATES.nocopy),
    stock: OFFICE.items.filter(i => ['crit', 'next'].includes(effPrio(i))).sort((a, b) => P_ORDER.indexOf(effPrio(a)) - P_ORDER.indexOf(effPrio(b)) || a.name.localeCompare(b.name, locale())),
    reminded: all.filter(c => remindedLately(c.key)).length,
  };
}
const TD_SECS = ['msg', 'late', 'reg', 'copy', 'stock'];
const todoCount = (d = todoData()) => TD_SECS.reduce((n, k) => n + d[k].length, 0);
function updateTodoCount() {
  const el = $('#nav-todo-count'); if (!el || isPublic()) return;
  const show = (x, n) => { x.hidden = !n; x.textContent = n > 99 ? '99+' : n; };
  show(el, todoCount()); show($('#nav-msg-count'), msgTodo().length);
}

/* ─── Pagina ───────────────────────────────────────────────────────────── */
const td = { open: new Set(), data: null };
const tdFirst = x => (x.list ? x.list[0] : x);
regOrder('oggi', 'date', { date: ['ord_date', x => tdFirst(x).ts, 1, 'ord_date'], cust: ['ti_cust', x => tdFirst(x).cust.trim(), 1, 'ord_txt'], amt: ['p_amt', x => (x.list ? sumOf(x.list, dueOf) : x.amt), -1] }, () => renderToday());
function renderToday() {
  td.data = todoData();
  for (const k of ['late', 'reg', 'copy']) td.data[k] = ordSort('oggi', td.data[k]);
  $('#oggi-root').innerHTML = todoCount(td.data) || td.data.reminded ? ordBar('oggi') + TD_SECS.map(k => `<section class="panel td-sec" data-sec="${k}">${todoSecHTML(k)}</section>`).join('')
    : `<div class="panel empty-state"><h2>${t('td_all_h')}</h2><p>${t('td_all')}</p></div>`;
}
const TD_ROW = { msg: m => msgRow(m, msgBtn(m, 'data-td="msg"')), reg: e => todoEntry(e, 'reg'), copy: e => todoEntry(e, 'inv'), late: c => todoLate(c), stock: i => todoItem(i) };
const TD_DONE = { msg: m => !!m.done, reg: e => !!e.reg, copy: e => !!e.inv, late: c => remindedLately(c.key), stock: i => !!i.ordered };
function todoSecHTML(k) {
  const l = td.data[k], on = td.open.has(k), left = l.filter(x => !TD_DONE[k](x)).length, rem = td.data.reminded;
  return `<div class="td-head"><h2>${t('td_' + k)} <span class="td-n${left ? '' : ' ok'}">${left ? intFmt(left) : '✓'}</span></h2>${k === 'stock' && l.length ? `<a class="btn btn-sm" href="#/inventario/ordine" data-td="order">${t('inv_order')}</a>` : ''}</div>
    <p class="hint">${l.length ? t(`td_${k}_p`, { n: LATE_DAYS }) : t('td_none')}</p>
    <div class="td-rows">${(on ? l : l.slice(0, TD_FIRST)).map(TD_ROW[k]).join('')}</div>
    ${l.length > TD_FIRST ? `<button type="button" class="linkish td-more" data-td="more">${on ? t('td_less') : t('td_more', { n: intFmt(l.length) })}</button>` : ''}
    ${k === 'late' && rem ? `<p class="hint">${t(rem === 1 ? 'td_rem_1' : 'td_rem', { n: rem, d: REMIND_DAYS })}</p>` : ''}`;
}
// Il pulsante fa e disfa: la riga segnata resta visibile finché non si riapre la pagina
const tdBtn = (attr, done, label) => `<button type="button" class="btn btn-sm${done ? '' : ' btn-gold'}" ${attr}>${done ? t('td_undo') : '✓ ' + t(label)}</button>`;
const tdRow = (k, done, main, sub, right, acts) => `<div class="td-row${done ? ' is-done' : ''}" data-k="${esc(k)}"><div class="td-main"><b>${main}</b><small>${sub}</small></div>${right ? `<b class="td-v num">${right}</b>` : ''}<div class="td-act">${acts}</div></div>`;
function todoEntry(e, f) {
  const age = daysSince(e.ts);
  return tdRow(e.k, !!e[f], custLink(e.cust), [e.doc ? 'Doc ' + e.doc : t('ti_no_doc'), f === 'inv' && esc(e.no), esc(tiWhen(e)), `${esc(typeCode(e))} · ${esc(t('p_qty', { n: e.rep }))}`, age > 0 && t('td_days', { n: age })].filter(Boolean).join(' · '), f === 'inv' && e.amt !== null ? eur2(e.amt) : '', tdBtn(`data-fl="${f}"`, !!e[f], f === 'inv' ? 'td_b_copy' : 'td_b_reg'));
}
function todoLate({ key, list }) {
  const done = remindedLately(key), last = lastRemind(key), n = list.length;
  return tdRow(key, done, custLink(list[0].cust), [n === 1 ? t('td_inv_1') : t('td_inv_n', { n }), t('td_days', { n: daysSince(list[0].ts) }), last && `${t('cs_rem').toLowerCase()} ${esc(fmtDay(last))}`].filter(Boolean).join(' · '), eur2(sumOf(list, dueOf)),
    `${normPhone(custData(key).phone) ? `<button type="button" class="btn btn-sm" data-td="wa">${t('td_send')}</button>` : `<button type="button" class="btn btn-sm" data-td="copy">${t('td_copyl')}</button>`}${tdBtn('data-td="rem"', done, 'td_b_rem')}`);
}
function todoItem(i) {
  const p = effPrio(i);
  return tdRow(i.id, !!i.ordered, `<a class="cust-link" href="#/inventario/m/${encodeURIComponent(i.id)}">${esc(i.name)}</a>`, [esc(t('ord_left', { q: stockText(i) })), i.oqty && esc(`${t('f_oqty').toLowerCase()}: ${i.oqty}`), t('org_' + i.origin + '_s')].filter(Boolean).join(' · '), `<span class="prio p-${p}">${t('prio_' + p)}</span>`, tdBtn('data-td="ordered"', !!i.ordered, 'td_b_order'));
}

function bindToday() {
  const box = $('#oggi-root');
  const was = new Map();   // sollecito precedente, per annullare senza perderlo
  box.addEventListener('click', e => {
    const a = e.target.closest('[data-td], [data-fl]'); if (!a) return;
    const sec = a.closest('[data-sec]'), k = sec.dataset.sec, row = a.closest('.td-row'), x = row && td.data[k].find(y => (y.k || y.key || y.id) === row.dataset.k);
    const paint = () => { const list = row.parentElement, i = [...list.children].indexOf(row); row.outerHTML = TD_ROW[k](x); list.children[i].querySelector('.td-act .btn:last-child').focus({ preventScroll: true }); };
    if (a.dataset.fl) toggleFlag(x, a.dataset.fl, row, TD_ROW[k]);
    switch (a.dataset.td) {
      case 'more': if (!td.open.delete(k)) td.open.add(k); sec.innerHTML = todoSecHTML(k); return;
      case 'order': ordOrigin = ''; return;   // la lista mostra anche i fornitori locali
      case 'wa': window.open(waLink(custData(x.key).phone, clientDueText(x.key)), '_blank', 'noopener'); return;
      case 'copy': copyText(clientDueText(x.key), t('st_copied')); return;
      case 'rem': {
        const done = remindedLately(x.key);
        if (!done) was.set(x.key, lastRemind(x.key));
        patchCard(x.key, { rem: done ? was.get(x.key) || '' : localDay() });
        logAct('clients', done ? 'remind_x' : 'remind', { what: x.list[0].cust }); paint(); break;
      }
      case 'msg': toggleMsg(x); paint(); break;
      case 'ordered': x.ordered = x.ordered ? null : localDay(); saveOffice(); logAct('inventory', x.ordered ? 'ordered' : 'order_undo', { what: x.name }); paint(); break;
    }
    const left = td.data[k].filter(y => !TD_DONE[k](y)).length, n = $('.td-n', sec);
    n.textContent = left ? intFmt(left) : '✓'; n.classList.toggle('ok', !left);
  });
}
