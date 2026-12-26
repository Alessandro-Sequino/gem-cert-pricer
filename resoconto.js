'use strict';

/* ═══════════════════════════════════════════════════════════════════════════
   RESOCONTO DEL CLIENTE — il foglio da consegnare o inviare
   Entrate del periodo, fatture saldate e fatture in sospeso con i totali, nello
   stesso formato usato in ufficio: file Excel oppure stampa / PDF.
   È destinato al cliente: note prezzi, stati e note interne non ci entrano.
   Un acconto compare in tutte e due le tabelle (parte pagata e parte che manca),
   così saldato + in sospeso è sempre uguale al fatturato.
   ═══════════════════════════════════════════════════════════════════════════ */
Object.assign(I18N.it, {
  rp_btn: 'Resoconto', rp_h: 'Resoconto', rp_p: 'Il foglio da dare al cliente: entrate, fatture saldate e fatture in sospeso. Le note interne non compaiono.', rp_back: '← Torna alla scheda', rp_period: 'Periodo', rp_all: 'Tutto', rp_year: 'Quest\'anno', rp_custom: 'Date a scelta',
  rp_xlsx: 'Scarica Excel', rp_print: 'Stampa / PDF', rp_none: 'Nessuna entrata con un importo in questo periodo.', rp_miss: '{n} entrate non hanno ancora un importo, quindi non compaiono.', rp_miss1: '1 entrata non ha ancora un importo, quindi non compare.', rp_title: 'Resoconto al {d}',
  rp_date: 'Data Ricezione', rp_doc: 'Documento', rp_cust: 'Cliente', rp_no: 'Fattura No', rp_type: 'Tipo Report', rp_qty: 'Quantità', rp_amt: 'Valore fattura', rp_pay: 'Tipologia pagamento', rp_rcv: 'Pagamento ricevuto', rp_sum: 'Ammontare',
  rp_ok: 'Fatture saldate', rp_due: 'Fatture in sospeso', rp_t_ok: 'Totale saldato', rp_t_due: 'Totale in sospeso', rp_part: 'acconto', rp_wire: 'bonifico', rp_cash: 'cash',
});
Object.assign(I18N.en, {
  rp_btn: 'Statement', rp_h: 'Statement', rp_p: 'The sheet for the client: receptions, settled invoices and open invoices. Internal notes are left out.', rp_back: '← Back to the card', rp_period: 'Period', rp_all: 'Everything', rp_year: 'This year', rp_custom: 'Custom dates',
  rp_xlsx: 'Download Excel', rp_print: 'Print / PDF', rp_none: 'No receptions with an amount in this period.', rp_miss: '{n} receptions have no amount yet, so they are left out.', rp_miss1: '1 reception has no amount yet, so it is left out.', rp_title: 'Statement as of {d}',
  rp_date: 'Date received', rp_doc: 'Document', rp_cust: 'Client', rp_no: 'Invoice No', rp_type: 'Report type', rp_qty: 'Quantity', rp_amt: 'Invoice value', rp_pay: 'Payment method', rp_rcv: 'Payment received', rp_sum: 'Amount',
  rp_ok: 'Settled invoices', rp_due: 'Open invoices', rp_t_ok: 'Total settled', rp_t_due: 'Total open', rp_part: 'part payment', rp_wire: 'wire', rp_cash: 'cash',
});

const rp = { kind: 'all', from: '', to: '' };
const RP_COLS = ['date', 'doc', 'cust', 'no', 'type', 'qty', 'amt', 'pay', 'rcv'];
function reportData(key) {
  const y = localDay().slice(0, 4), [a, b] = rp.kind === 'year' ? [y + '-01-01', y + '-12-31'] : rp.kind === 'custom' ? [rp.from, rp.to] : ['', '9999'];
  const all = custEntries(key).filter(e => e.ts.slice(0, 10) >= a && e.ts.slice(0, 10) <= b).sort(byDate), list = splitAll(all).filter(e => e.amt !== null);
  const name = e => e.no || 'Doc ' + e.doc, paid = e => round2(e.amt - dueOf(e));
  const ok = list.filter(e => dueOf(e) === 0 || paid(e) > 0).map(e => [name(e) + (dueOf(e) ? ` (${t('rp_part')})` : ''), paid(e)]), due = list.filter(e => dueOf(e) > 0).map(e => [name(e), dueOf(e)]);
  const sum = l => round2(l.reduce((s, x) => s + x[1], 0));
  return { name: custData(key).name, list, miss: all.filter(e => e.amt === null).length, ok, due, tOk: sum(ok), tDue: sum(due), years: new Set(list.map(e => e.ts.slice(0, 4))).size > 1 };
}

/* ─── Pagina e stampa ──────────────────────────────────────────────────── */
// La data porta l'anno solo se il resoconto ne copre più di uno
const rpDay = (e, years) => new Date(e.ts).toLocaleDateString(locale(), { day: 'numeric', month: 'short', ...(years ? { year: '2-digit' } : {}) });
function reportHTML(d) {
  const small = (l, tot, lab, cls) => `<div class="rp-box ${cls}"><h3>${t(cls === 'ok' ? 'rp_ok' : 'rp_due')}</h3><table><thead><tr><th>${t('rp_no')}</th><th>${t('rp_sum')}</th></tr></thead><tbody>${l.map(([n, v]) => `<tr><td>${esc(n)}</td><td>${eur2(v)}</td></tr>`).join('')}</tbody><tfoot><tr><td>${t(lab)}</td><td>${eur2(tot)}</td></tr></tfoot></table></div>`;
  return `<div class="rp"><table class="rp-main"><thead><tr>${RP_COLS.map(k => `<th>${t('rp_' + k)}</th>`).join('')}</tr></thead><tbody>${d.list.map(e => `<tr><td>${esc(rpDay(e, d.years))}</td><td>${e.doc || ''}</td><td>${esc(e.cust)}</td><td>${esc(e.no)}</td><td>${esc(typeCode(e))}</td><td>${intFmt(e.rep)}</td><td>${eur2(e.amt)}</td><td>${e.pay ? t('rp_' + e.pay) : ''}</td><td class="${dueOf(e) ? 'due' : 'ok'}">${eur2(e.rcv || 0)}</td></tr>`).join('')}</tbody></table>
    <div class="rp-two">${small(d.ok, d.tOk, 'rp_t_ok', 'ok')}${small(d.due, d.tDue, 'rp_t_due', 'due')}</div></div>`;
}
function renderReport(key) {
  const box = $('#cliente-root'), d = reportData(key);
  document.body.classList.add('print-quote');   // anche Ctrl+P stampa solo il foglio
  if (!rp.from) { const n = localDay(); Object.assign(rp, { from: n.slice(0, 5) + '01-01', to: n }); }
  const has = d.list.length > 0;
  box.innerHTML = `<a class="back-link" href="${custHref(key)}">${t('rp_back')}</a><h1 class="form-h">${t('rp_h')} · ${esc(d.name)}</h1><p class="hint">${t('rp_p')}</p>
    <div class="st-bar rp-bar"><div class="seg" role="group" aria-label="${esc(t('rp_period'))}">${['all', 'year', 'custom'].map(k => `<button type="button" data-rp="${k}" aria-pressed="${rp.kind === k}">${t('rp_' + k)}</button>`).join('')}</div>
      ${rp.kind === 'custom' ? `<div class="st-dates"><input type="date" class="text-in" data-rpd="from" value="${rp.from}" aria-label="${esc(t('x_from'))}"><span>–</span><input type="date" class="text-in" data-rpd="to" value="${rp.to}" aria-label="${esc(t('x_to'))}"></div>` : ''}</div>
    ${has ? `<div class="tool-row"><button type="button" class="btn btn-gold" data-rpa="xlsx">${t('rp_xlsx')}</button><button type="button" class="btn" data-rpa="print">${t('rp_print')}</button></div>` : ''}
    ${d.miss ? `<p class="hint warn">${t(d.miss === 1 ? 'rp_miss1' : 'rp_miss', { n: intFmt(d.miss) })}</p>` : ''}
    ${has ? `<div class="panel rp-prev">${reportHTML(d)}</div>` : `<p class="clients-empty">${t('rp_none')}</p>`}`;
  const shop = RATES.shop?.name;
  $('#print-sheet').innerHTML = has ? `<div class="rp-page"><div class="ps-head"><div>${shop ? `<div class="ps-shop">${esc(shop)}</div>` : ''}<h1>${esc(d.name)}</h1></div><div class="ps-meta">${esc(t('rp_title', { d: fmtDay(localDay()) }))}</div></div>${reportHTML(d)}</div>` : '';
}

/* ─── File Excel ───────────────────────────────────────────────────────── */
const RP_WIDTH = { D: 21.3, E: 18, F: 43, G: 26, H: 18, I: 18.3, J: 20.3, K: 28, L: 27 };
const RP_EUR = '_-* #,##0.00\\ [$€-410]_-;\\-* #,##0.00\\ [$€-410]_-;_-* "-"??\\ [$€-410]_-;_-@_-';
function reportXlsx(d) {
  const S = xlsxStyles(), W = 'FFFFFFFF', G = 'FF00B050', R = 'FFFF0000', B = 'FF5B9BD5', LIGHT = 'FFDDEBF7', day = d.years ? 'd\\-mmm\\-yy' : 'd\\-mmm';
  const cells = [], put = (c, r, v, st, f = '') => cells.push([r, c, v, S.id({ center: true, ...st }), f]);
  RP_COLS.forEach((k, i) => put('DEFGHIJKL'[i], 4, t('rp_' + k), { sz: 14, b: true, color: W, fill: B }));
  let r = 5;
  d.list.forEach((e, i) => {
    const s = { sz: 12, fill: i % 2 ? '' : LIGHT }, due = dueOf(e) > 0;
    put('D', r, xlsxDay(e.ts.slice(0, 10)), { ...s, fmt: day }); put('E', r, e.doc || '', s); put('F', r, e.cust, s); put('G', r, e.no, s); put('H', r, typeCode(e), s); put('I', r, e.rep, s);
    put('J', r, e.amt, { ...s, fmt: RP_EUR }); put('K', r, e.pay ? t('rp_' + e.pay) : '', s); put('L', r, e.rcv || 0, { ...s, fmt: RP_EUR, color: due ? R : G }); r++;
  });
  const top = r + 1, list = (c1, c2, l, tot, title, lab, color) => {
    put(c1, top, t(title), { sz: 14, b: true, color, center: false });
    put(c1, top + 2, t('rp_no'), { sz: 12, b: true, color: W, fill: B }); put(c2, top + 2, t('rp_sum'), { sz: 12, b: true, color: W, fill: B });
    let q = top + 3; l.forEach(([n, v], i) => { const s = { sz: 12, fill: i % 2 ? '' : LIGHT }; put(c1, q, n, s); put(c2, q, v, { ...s, fmt: RP_EUR }); q++; });
    put(c1, q, t(lab), { sz: 12, b: true, color, line: true }); put(c2, q, tot, { sz: 12, b: true, color, fmt: RP_EUR, line: true }, l.length ? `SUM(${c2}${top + 3}:${c2}${q - 1})` : '');
    return q;
  };
  const last = Math.max(list('D', 'E', d.ok, d.tOk, 'rp_ok', 'rp_t_ok', G), list('G', 'H', d.due, d.tDue, 'rp_due', 'rp_t_due', R));
  return xlsxFile(t('rp_h'), S.xml(), `<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><dimension ref="D4:L${last}"/><sheetViews><sheetView showGridLines="0" workbookViewId="0"/></sheetViews>${xlsxCols(RP_WIDTH)}<sheetData>${xlsxRows(cells)}</sheetData><pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="landscape" fitToHeight="0"/>`);
}
// Windows non accetta alcuni caratteri nei nomi dei file
const fileName = s => s.replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').replace(/[. ]+$/, '').trim().slice(0, 120) || 'cliente';

function bindReport() {
  const box = $('#cliente-root'); let title = '';
  box.addEventListener('click', e => {
    const k = e.target.closest('[data-rp]'); if (k) { rp.kind = k.dataset.rp; renderReport(cs.key); return; }
    const a = e.target.closest('[data-rpa]'); if (!a) return;
    const d = reportData(cs.key);
    if (a.dataset.rpa === 'xlsx') saveBlob(reportXlsx(d), fileName(d.name) + '.xlsx');
    else { title = document.title; document.title = fileName(d.name); window.print(); }   // il titolo diventa il nome del PDF
  });
  window.addEventListener('afterprint', () => { if (title) { document.title = title; title = ''; } });
  box.addEventListener('change', e => { const f = e.target.dataset.rpd; if (f && isDay(e.target.value)) { rp[f] = e.target.value; if (rp.from > rp.to) rp[f === 'from' ? 'to' : 'from'] = e.target.value; renderReport(cs.key); } });
}
