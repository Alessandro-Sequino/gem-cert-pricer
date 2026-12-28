'use strict';

/* ═══════════════════════════════════════════════════════════════════════════
   PAGAMENTI, ESTRAZIONE PER L'EXCEL CONDIVISO, NOTE PREZZI, STATISTICHE
   Fattura, importo, metodo e incassato si aggiungono alle entrate del Take-in
   (takein.js): data, documento, cliente, tipo e quantità arrivano già da lì.
   «exp» ricorda com'era la riga quando è stata riportata nel file condiviso:
   se oggi è diversa, la riga è da riportare di nuovo.
   ═══════════════════════════════════════════════════════════════════════════ */
const LATE_DAYS = 30;   // oltre questi giorni una fattura non incassata è evidenziata
const OFF_MAX = 5;     // fino a questi euro mancanti si può scegliere «Ignora» (resto, monete)
const TYPE_CODES = { 'Jewelry': 'JWLRY', 'Lab Grown Jewelry': 'JWLRY LG', 'Natural Diamond': 'ND', 'Colored Stone': 'CS', 'Others': 'OTHER' };
const XL_HEAD = ['DATE', 'DOC', 'CUST', 'TYPE', 'QTY', 'inv', 'amnt', 'paid', 'rcvd'];

Object.assign(I18N.it, {
  nav_pay: 'Pagamenti', nav_stats: 'Statistiche', nav_prices: 'Note prezzi', area_payments: 'Pagamenti', area_prices: 'Note prezzi',
  title_pagamenti: 'Pagamenti · Italy Office', title_statistiche: 'Statistiche · Italy Office', title_prezzi: 'Note prezzi · Italy Office',
  pay_eyebrow: 'Fatture', pay_h1: 'Pagamenti', pay_intro: 'Fattura, importo e incasso di ogni entrata tenuta nel Take-in.',
  pay_none: 'Prima carica le entrate dalla sezione Take-in.', pay_to_ti: 'Vai al Take-in', pay_extract: 'Estrai per Excel', pay_fill: 'Confronta con Excel',
  p_all: 'Tutte', p_noamt: 'Senza importo', p_open: 'Da incassare', p_late: 'Da incassare da oltre {n} giorni', p_paid: 'Incassate', p_state: 'Situazione', p_any_m: 'Tutti i metodi', p_method: 'Metodo', p_nom: 'Metodo non indicato', p_mix: 'Misto', p_type: 'Tipo', p_add: '+ Fattura', p_add_t: 'Aggiungi un\'altra fattura a questa entrata', p_del_inv: 'Togli questa fattura', p_del_ask: 'Togliere la fattura {n} da questa entrata?', p_invs: '{n} fatture', p_tot: 'Totale', p_wire: 'Bonifico', p_cash: 'Cash', p_any_k: 'Reception, Re-Entry e altro',
  p_billed: 'Fatturato', p_got: 'Incassato', p_due: 'Da incassare', p_inv: 'Fattura', p_inv_ph: 'n. fattura', p_amt: 'Importo', p_full: '✓ Tutto', p_off: 'Ignorata la differenza', p_off_do: 'Ignora {v}', p_off_t: 'La fattura risulta saldata anche se mancano pochi spiccioli', p_off_on: '{v} ignorati · Annulla', p_off_x: '{v} ignorati', p_full_t: 'Segna incassato l\'intero importo', p_qty: '{n} report', p_note: 'Nota prezzi', p_late_chip: 'in ritardo', p_nocopy: 'Manca la mia copia',
  act_pay: 'ha aggiornato il pagamento di', act_pay_fill: 'ha compilato i pagamenti da Excel', act_pay_exp: 'ha segnato come riportate nell\'Excel condiviso',
  x_h: 'Estrai per Excel', x_p: 'Stesse colonne del file condiviso: {c}.', x_new: 'Righe nuove', x_chg: 'Righe modificate', x_all: 'Tutto il periodo', x_what: 'Cosa estrarre', x_from: 'Dal', x_to: 'Al', x_inv: 'Solo le entrate con numero di fattura',
  x_new_p: 'Mai riportate nel file condiviso: incollale in fondo.', x_chg_p: 'Già riportate, poi cambiate qui: aggiorna le righe con lo stesso DOC.', x_all_p: 'Tutte le entrate del periodo scelto.',
  x_copy: 'Copia righe', x_dl: 'Scarica Excel', x_mark: 'Segna come riportate', x_marked: '{n} righe segnate come riportate', x_mark_p: 'Dopo averle incollate nel file condiviso, premi qui: la prossima volta vedrai solo le novità.', x_none: 'Nessuna riga da estrarre.', x_copied: '{n} righe copiate: ora incollale in Excel', x_dec: 'Decimali quando copi', x_dot: 'Punto (231.25)', x_comma: 'Virgola (231,25)', x_rows: '{n} righe', x_more: 'Anteprima delle prime {n} righe.', x_codes: 'Sigle della colonna TYPE', x_file: 'pagamenti',
  y_h: 'Confronta con Excel', y_p: 'Carica il file condiviso, oppure copia le righe (meglio con l\'intestazione) e incollale qui. L\'app le abbina con il numero di documento, mostra ogni differenza e compila i pagamenti. Non cambia nulla finché non premi il pulsante in fondo o non esamini le righe una per una.', y_file: 'Scegli file .xlsx', y_ph: 'DATE  DOC  CUST  TYPE  QTY  inv  amnt  paid  rcvd', y_conf: 'Usa i valori dell\'Excel per le {n} entrate con valori diversi', y_add: 'Aggiungi {n} entrate che non sono nel Take-in', y_keep: 'Tieni le {n} entrate da valutare presenti nel file',
  y_cmp: 'Confronto dei totali', y_xl: 'Excel', y_app: 'App', y_n: 'Righe con importo', y_bym: 'Confronto mese per mese', y_nodate: 'Senza data', y_why: 'Da dove nasce la differenza', y_line: 'riga {n} dell\'Excel', y_equal: 'Nessuna differenza: Excel e app coincidono.',
  y_s_fill: 'Da compilare nell\'app: {n}', y_s_fill_p: 'Sono nel Take-in ma senza importo: si riempiono con i dati dell\'Excel.', y_s_miss: 'Non sono nel Take-in: {n}', y_s_miss_p: 'Il documento non è nei file caricati: periodo non scaricato, oppure entrata registrata da un nome che hai scartato.', y_s_held: 'Da valutare o scartate: {n}', y_s_held_p: 'Sono nel Take-in ma non le hai ancora tenute, quindi non contano nei totali.', y_s_conf: 'Valori diversi: {n}', y_s_conf_p: 'La stessa entrata ha dati diversi nell\'Excel e nell\'app.', y_s_nodoc: 'Righe senza numero DOC: {n}', y_s_nodoc_p: 'L\'app non può abbinarle: scrivi il DOC nell\'Excel e ricarica il file.', y_s_twin: 'Righe ripetute identiche: {n}', y_s_twin_p: 'Stesso documento, fattura e importi: l\'Excel le somma due volte, l\'app una.', y_s_multi: 'Documenti con più fatture: {n}', y_s_multi_p: 'Nell\'app stanno nella stessa entrata, ma ogni fattura tiene il suo importo e il suo metodo.', y_s_split: 'Fatture da separare: {n}', y_s_split_p: 'Le versioni precedenti non tenevano separate le fatture dello stesso DOC: salvavano solo l\'ultima, oppure la somma con un metodo solo. Qui l\'app contiene ancora quei valori, quindi si possono sistemare insieme. Le entrate che hai corretto diversamente non sono in questo elenco.', y_split: 'Separa le fatture di {n} entrate', y_split_ask: 'Sistemare {n} entrate con le fatture dell\'Excel?\n\nFatturato nell\'app: {a} → {b}', y_split_ok: '{n} entrate sistemate', y_invs: 'Fatture', y_il: 'Copie già stampate: {n}', y_il_p: 'Sono le entrate con la colonna «IL received» compilata nell\'Excel, anche con 0. «Mia copia» non è ancora segnata su {k}.', y_il_rm: 'Togli il segno alle altre {n} entrate: lo aveva messo l\'app da sola insieme al numero di fattura', y_il_b: 'Segna «Mia copia» come nell\'Excel', y_il_ask: 'Segnare «Mia copia» su {n} entrate?', y_il_ask_rm: 'Il segno automatico verrà tolto da altre {n}. Quelle segnate a mano restano.', y_il_done: '✓ Tutte hanno già «Mia copia».', y_il_ok: 'Copie aggiornate', y_il_miss: '{n} documenti con la colonna compilata non sono tra le entrate tenute.', y_il_part: 'compilata solo per una parte delle fatture', y_s_extra: 'Nell\'app ma non nell\'Excel: {n}', y_s_extra_p: 'Hanno un importo nell\'app ma il documento non c\'è nel file.', y_go: 'Compila {n} entrate', y_done: '{n} entrate compilate', y_bad: 'Non trovo le colonne DOC, inv, amnt, paid e rcvd.', y_badm: '{n} righe con un metodo di pagamento che non riconosco: lo lascio vuoto.',
  pr_eyebrow: 'Clienti', pr_h1: 'Note prezzi', pr_intro: 'Accordi e prezzi personalizzati, cliente per cliente. La nota compare anche nei Pagamenti.', pr_add: '+ Nuova nota', pr_cust: 'Cliente', pr_cust_ph: 'Inizia a scrivere il nome', pr_note: 'Accordo sul prezzo', pr_note_ph: 'es. JIR a 60 €, sopra i 10 pezzi 55 €', pr_saved: 'Nota salvata', pr_deleted: 'Nota eliminata', pr_del: 'Eliminare la nota di {name}?', pr_err: 'Scrivi il cliente e la nota', pr_search: 'Cerca cliente o nota…', pr_empty: 'Nessuna nota. Aggiungi il primo accordo.', pr_none: 'Nessuna nota trovata.', pr_upd: 'Aggiornata {when}', pr_upd_by: 'Aggiornata {when} da {who}', pr_ro: 'Solo l\'amministratore può modificare le note.', pr_exists: 'Questo cliente ha già una nota: modificala lì.',
  act_price_new: 'ha aggiunto la nota prezzi di', act_price_edit: 'ha modificato la nota prezzi di', act_price_del: 'ha eliminato la nota prezzi di',
  st_eyebrow: 'Fine periodo', st_h1: 'Statistiche', st_intro: 'Calcolate sulla data di entrata, con le entrate tenute nel Take-in.', st_month: 'Mese', st_quarter: 'Trimestre', st_year: 'Anno', st_custom: 'Date a scelta', st_all: 'Tutto', st_sum: 'Riepilogo', st_custs: 'Clienti', st_paid: 'Pagato', st_missing: 'manca', st_miss_c: 'Manca da pagare', st_settled: 'saldato', st_sort: 'Ordina per', st_find: 'Cerca cliente…', st_noamt: 'senza importo', st_status: 'Situazione', st_copy: 'Copia elenco da pagare', st_copied: 'Elenco copiato', st_copy_h: 'Fatture da pagare · {c}', st_no_note: 'Nessuna nota prezzi.', st_total_due: 'Totale da pagare', st_kind: 'Periodo', st_prev: 'Periodo precedente', st_next: 'Periodo successivo', st_q: '{q}° trimestre {y}', st_was: 'prima: {v}', st_none: 'Nessuna entrata in questo periodo.', st_miss: '{n} entrate su {t} non hanno ancora un importo: gli importi qui sotto sono parziali.', st_miss_b: 'Completa importi', st_method: 'Per metodo di pagamento', st_trend: 'Andamento mensile', st_type: 'Per tipo', st_cust: 'Per cliente', st_who: 'Per persona', st_others: 'Altri {n} clienti', st_measure: 'Mostra le barre per', st_total: 'Totale', st_name: 'Voce', st_mth: 'Mese',
});
Object.assign(I18N.en, {
  nav_pay: 'Payments', nav_stats: 'Statistics', nav_prices: 'Price notes', area_payments: 'Payments', area_prices: 'Price notes',
  title_pagamenti: 'Payments · Italy Office', title_statistiche: 'Statistics · Italy Office', title_prezzi: 'Price notes · Italy Office',
  pay_eyebrow: 'Invoices', pay_h1: 'Payments', pay_intro: 'Invoice, amount and payment of each reception kept in Take-in.',
  pay_none: 'First load the receptions from the Take-in section.', pay_to_ti: 'Go to Take-in', pay_extract: 'Extract for Excel', pay_fill: 'Compare with Excel',
  p_all: 'All', p_noamt: 'Without amount', p_open: 'To be received', p_late: 'To be received for over {n} days', p_paid: 'Received', p_state: 'Situation', p_any_m: 'All methods', p_method: 'Method', p_nom: 'Method not set', p_mix: 'Mixed', p_type: 'Type', p_add: '+ Invoice', p_add_t: 'Add another invoice to this reception', p_del_inv: 'Remove this invoice', p_del_ask: 'Remove invoice {n} from this reception?', p_invs: '{n} invoices', p_tot: 'Total', p_wire: 'Wire', p_cash: 'Cash', p_any_k: 'Reception, Re-Entry and other',
  p_billed: 'Invoiced', p_got: 'Received', p_due: 'To be received', p_inv: 'Invoice', p_inv_ph: 'invoice no.', p_amt: 'Amount', p_full: '✓ In full', p_off: 'Difference ignored', p_off_do: 'Ignore {v}', p_off_t: 'The invoice counts as settled even if some small change is missing', p_off_on: '{v} ignored · Undo', p_off_x: '{v} ignored', p_full_t: 'Mark the whole amount as received', p_qty: '{n} reports', p_note: 'Price note', p_late_chip: 'late', p_nocopy: 'My copy missing',
  act_pay: 'updated the payment of', act_pay_fill: 'filled in payments from Excel', act_pay_exp: 'marked as copied to the shared Excel',
  x_h: 'Extract for Excel', x_p: 'Same columns as the shared file: {c}.', x_new: 'New rows', x_chg: 'Changed rows', x_all: 'Whole period', x_what: 'What to extract', x_from: 'From', x_to: 'To', x_inv: 'Only receptions with an invoice number',
  x_new_p: 'Never copied to the shared file: paste them at the bottom.', x_chg_p: 'Already copied, then changed here: update the rows with the same DOC.', x_all_p: 'All receptions of the chosen period.',
  x_copy: 'Copy rows', x_dl: 'Download Excel', x_mark: 'Mark as copied', x_marked: '{n} rows marked as copied', x_mark_p: 'After pasting them into the shared file, press here: next time you will only see what is new.', x_none: 'No rows to extract.', x_copied: '{n} rows copied: now paste them into Excel', x_dec: 'Decimals when copying', x_dot: 'Point (231.25)', x_comma: 'Comma (231,25)', x_rows: '{n} rows', x_more: 'Preview of the first {n} rows.', x_codes: 'Codes of the TYPE column', x_file: 'payments',
  y_h: 'Compare with Excel', y_p: 'Load the shared file, or copy the rows (ideally with the header) and paste them here. The app matches them by document number, shows every difference and fills in the payments. Nothing changes until you press the button at the bottom or review the rows one by one.', y_file: 'Choose .xlsx file', y_ph: 'DATE  DOC  CUST  TYPE  QTY  inv  amnt  paid  rcvd', y_conf: 'Use the Excel values for the {n} receptions with different values', y_add: 'Add {n} receptions that are not in Take-in', y_keep: 'Keep the {n} receptions to review that are in the file',
  y_cmp: 'Totals compared', y_xl: 'Excel', y_app: 'App', y_n: 'Rows with amount', y_bym: 'Month by month', y_nodate: 'No date', y_why: 'Where the difference comes from', y_line: 'Excel row {n}', y_equal: 'No differences: Excel and app match.',
  y_s_fill: 'To fill in: {n}', y_s_fill_p: 'They are in Take-in without an amount: they are filled with the Excel data.', y_s_miss: 'Not in Take-in: {n}', y_s_miss_p: 'The document is not in the loaded files: period not downloaded, or registered by a name you discarded.', y_s_held: 'To review or discarded: {n}', y_s_held_p: 'They are in Take-in but you have not kept them yet, so they do not count in the totals.', y_s_conf: 'Different values: {n}', y_s_conf_p: 'The same reception has different data in Excel and in the app.', y_s_nodoc: 'Rows without DOC number: {n}', y_s_nodoc_p: 'The app cannot match them: write the DOC in Excel and load the file again.', y_s_twin: 'Identical repeated rows: {n}', y_s_twin_p: 'Same document, invoice and amounts: Excel counts them twice, the app once.', y_s_multi: 'Documents with several invoices: {n}', y_s_multi_p: 'In the app they are in the same reception, but each invoice keeps its own amount and method.', y_s_split: 'Invoices to separate: {n}', y_s_split_p: 'Earlier versions did not keep the invoices of the same DOC apart: they saved only the last one, or the sum with a single method. Here the app still holds those values, so they can be fixed together. Receptions you corrected differently are not in this list.', y_split: 'Separate the invoices of {n} receptions', y_split_ask: 'Fix {n} receptions with the Excel invoices?\n\nInvoiced in the app: {a} → {b}', y_split_ok: '{n} receptions fixed', y_invs: 'Invoices', y_il: 'Copies already printed: {n}', y_il_p: 'These are the receptions with the “IL received” column filled in Excel, even with 0. “My copy” is still missing on {k}.', y_il_rm: 'Remove the mark from the other {n} receptions: the app had set it by itself together with the invoice number', y_il_b: 'Mark “My copy” as in Excel', y_il_ask: 'Mark “My copy” on {n} receptions?', y_il_ask_rm: 'The automatic mark will be removed from {n} others. Those marked by hand stay.', y_il_done: '✓ They all have “My copy” already.', y_il_ok: 'Copies updated', y_il_miss: '{n} documents with the column filled in are not among the kept receptions.', y_il_part: 'filled in for only some of the invoices', y_s_extra: 'In the app but not in Excel: {n}', y_s_extra_p: 'They have an amount in the app but the document is not in the file.', y_go: 'Fill in {n} receptions', y_done: '{n} receptions filled in', y_bad: 'I can\'t find the columns DOC, inv, amnt, paid and rcvd.', y_badm: '{n} rows with an unknown payment method: left empty.',
  pr_eyebrow: 'Clients', pr_h1: 'Price notes', pr_intro: 'Agreements and custom prices, client by client. The note also appears in Payments.', pr_add: '+ New note', pr_cust: 'Client', pr_cust_ph: 'Start typing the name', pr_note: 'Price agreement', pr_note_ph: 'e.g. JIR at 60 €, above 10 pieces 55 €', pr_saved: 'Note saved', pr_deleted: 'Note deleted', pr_del: 'Delete the note of {name}?', pr_err: 'Enter the client and the note', pr_search: 'Search client or note…', pr_empty: 'No notes. Add the first agreement.', pr_none: 'No notes found.', pr_upd: 'Updated {when}', pr_upd_by: 'Updated {when} by {who}', pr_ro: 'Only the administrator can edit the notes.', pr_exists: 'This client already has a note: edit it there.',
  act_price_new: 'added the price note of', act_price_edit: 'edited the price note of', act_price_del: 'deleted the price note of',
  st_eyebrow: 'End of period', st_h1: 'Statistics', st_intro: 'Based on the reception date, with the receptions kept in Take-in.', st_month: 'Month', st_quarter: 'Quarter', st_year: 'Year', st_custom: 'Custom dates', st_all: 'Everything', st_sum: 'Summary', st_custs: 'Clients', st_paid: 'Paid', st_missing: 'missing', st_miss_c: 'Still to pay', st_settled: 'settled', st_sort: 'Sort by', st_find: 'Search client…', st_noamt: 'no amount', st_status: 'Situation', st_copy: 'Copy list to pay', st_copied: 'List copied', st_copy_h: 'Invoices to pay · {c}', st_no_note: 'No price note.', st_total_due: 'Total to pay', st_kind: 'Period', st_prev: 'Previous period', st_next: 'Next period', st_q: 'Q{q} {y}', st_was: 'before: {v}', st_none: 'No receptions in this period.', st_miss: '{n} receptions out of {t} have no amount yet: the amounts below are partial.', st_miss_b: 'Complete amounts', st_method: 'By payment method', st_trend: 'Monthly trend', st_type: 'By type', st_cust: 'By client', st_who: 'By person', st_others: '{n} other clients', st_measure: 'Show bars for', st_total: 'Total', st_name: 'Item', st_mth: 'Month',
});

/* ─── Regole comuni ────────────────────────────────────────────────────── */
const ourEntries = () => [...TAKEIN.values()].filter(isOurs);
// il gestionale segna i gioielli lab-grown come «Jewelry»: li distingue solo il programma
const typeKey = e => (e.item === 'Jewelry' && /lab.?grown/i.test(e.prog || '') ? 'Lab Grown Jewelry' : e.item);
const codeOf = k => OFFICE.typeCodes[k] ?? TYPE_CODES[k] ?? k.toUpperCase();
const typeCode = e => codeOf(typeKey(e));
/* Un'entrata può avere più fatture, ognuna con il suo importo e il suo metodo: stanno in
   e.fat (null se la fattura è una sola). no, amt, pay e rcv dell'entrata sono il riepilogo. */
const FAT_KEYS = ['no', 'amt', 'pay', 'rcv'];
const newInv = (p = {}) => ({ no: p.no || '', amt: p.amt ?? null, pay: p.pay || '', rcv: p.rcv ?? null, rep: p.rep ?? null, off: p.off ?? null });
const invoicesOf = e => e.fat || [newInv({ no: e.no, amt: e.amt, pay: e.pay, rcv: e.rcv, off: e.off })];
const emptyInv = p => !p.no && p.amt === null && p.rcv === null;
function fatTotals(l) {
  const add = k => (l.some(p => p[k] !== null) ? sumOf(l, p => p[k]) : null), m = [...new Set(l.map(p => p.pay).filter(Boolean))];
  return { no: [...new Set(l.map(p => p.no).filter(Boolean))].join(' + ').slice(0, 90), amt: add('amt'), pay: m.length > 1 ? 'mix' : m[0] || '', rcv: add('rcv') };
}
// Riallinea il riepilogo; una fattura sola torna un'entrata normale
function syncFat(e) {
  if (e.fat?.length === 1) { const { no, amt, pay, rcv, off } = e.fat[0]; Object.assign(e, { no, amt, pay, rcv, off, fat: null }); }
  if (!e.fat?.length) { e.fat = null; return; }
  Object.assign(e, fatTotals(e.fat), { off: null });
}
const fatPack = l => (l ? JSON.stringify(l.map(p => [p.no, p.amt, p.pay, p.rcv, p.rep, p.off])) : '');
function fatUnpack(s) {
  try {
    const n = v => (typeof v === 'number' && Number.isFinite(v) ? v : null), l = JSON.parse(s || 'null');
    return Array.isArray(l) && l.length > 1 ? l.filter(Array.isArray).map(a => newInv({ no: String(a[0] ?? '').slice(0, 90), amt: n(a[1]), pay: ['wire', 'cash'].includes(a[2]) ? a[2] : '', rcv: n(a[3]), rep: n(a[4]), off: n(a[5]) })) : null;
  } catch (x) { return null; }
}
const fatSig = l => (l ? JSON.stringify(l.map(p => FAT_KEYS.map(k => p[k]))) : '');
// Una riga per fattura, come nell'Excel. I report non attribuiti vanno sulla prima fattura che non li indica
function splitEntry(e) {
  if (!e.fat) return [e];
  const l = e.fat.filter(p => !emptyInv(p)); let left = Math.max(0, e.rep - sumOf(l, p => p.rep));
  return l.map(p => { const rep = p.rep ?? left; if (p.rep === null) left = 0; return { ...e, no: p.no, amt: p.amt, pay: p.pay, rcv: p.rcv, off: p.off, rep, fat: null }; });
}
const splitAll = l => l.flatMap(splitEntry);
const invText = p => [p.no, p.amt !== null && eur2(p.amt), p.pay && t('p_' + p.pay), p.rcv !== null && `${t('p_got').toLowerCase()} ${eur2(p.rcv)}`, isOff(p) && t('p_off_x', { v: eur2(p.off) })].filter(Boolean).join(' · ') || '—';
/* off = differenza che l'utente ha scelto di ignorare. Vale solo finché manca proprio quella
   cifra: se importo o incassato cambiano, la fattura torna da incassare. */
const leftOf = p => (p.amt === null ? 0 : Math.max(0, round2(p.amt - (p.rcv || 0))));
const isOff = p => p.off > 0 && p.off === leftOf(p);
const canOff = p => p.rcv > 0 && leftOf(p) > 0 && leftOf(p) <= OFF_MAX;
const keepOff = (l, was) => l.forEach(p => { p.off ??= was.find(o => sameRow(o, p))?.off ?? null; });
const dueOf = e => (e.fat ? sumOf(e.fat, dueOf) : isOff(e) ? 0 : leftOf(e));
const isLate = e => dueOf(e) > 0 && daysSince(e.ts) > LATE_DAYS;
const P_STATES = { all: () => true, noamt: e => e.amt === null, open: e => dueOf(e) > 0, late: isLate, paid: e => e.amt !== null && dueOf(e) === 0, off: e => invoicesOf(e).some(isOff), nocopy: e => e.no !== '' && !e.inv };
// «S.R.L.», «srl» e «S.r.l» sono lo stesso cliente
const custKey = n => n.toLowerCase().replace(/[.'’]/g, '').replace(/[^a-z0-9à-ÿ]+/g, ' ').trim();
const priceNote = cust => { const k = custKey(cust); return Object.values(OFFICE.prices).find(p => custKey(p.cust) === k); };
const byDate = (a, b) => (a.ts < b.ts ? -1 : a.ts > b.ts ? 1 : a.doc - b.doc);
const sumOf = (l, f) => round2(l.reduce((s, e) => s + (f(e) || 0), 0));
const monthName = (m, long = true) => cap(new Date(m + '-15T12:00:00').toLocaleDateString(locale(), { month: long ? 'long' : 'short', year: 'numeric' }));

const expSig = e => hash36([e.doc, e.ts.slice(0, 10), e.cust, typeCode(e), e.rep, e.no, e.amt, e.pay, e.rcv, ...(e.fat ? [fatSig(e.fat)] : [])].join('|'));
const payText = e => invoicesOf(e).map(invText).join(' + ');

/* ═══ Pagamenti ═══ */
const pay = { q: '', month: '', state: 'all', pay: '', kind: '', max: TI_PAGE };
const money = v => (v === null ? '' : v.toLocaleString(locale(), { minimumFractionDigits: 2, useGrouping: 'always' }));

const payMatch = p => !pay.pay || p.pay === (pay.pay === 'none' ? '' : pay.pay);
function payFiltered() {
  const q = pay.q.trim().toLowerCase();
  return ourEntries().filter(e => P_STATES[pay.state](e) && (!pay.month || tiMonth(e) === pay.month) && (!pay.kind || tiKind(e) === pay.kind)
    && (!pay.pay || invoicesOf(e).some(payMatch)) && (!q || `${e.doc} ${e.cust} ${e.no} ${e.memo}`.toLowerCase().includes(q)))
    .sort((a, b) => byDate(b, a));
}
function renderPay(parts = []) {
  const box = $('#pagamenti-root');
  if (!TAKEIN.size) { box.innerHTML = `<div class="panel empty-state"><p>${t('pay_none')}</p><div class="empty-act"><a class="btn btn-gold" href="#/takein">${t('pay_to_ti')}</a></div></div>`; return; }
  if (['estrai', 'compila'].includes(parts[0]) && !isAdmin()) { location.replace('#/pagamenti'); return; }
  $('#view-pagamenti .page-head').hidden = !!parts[0] && parts[0] !== 's';
  if (parts[0] === 'estrai') { box.innerHTML = extractHTML(); return; }
  if (parts[0] === 'compila') { if (parts[1] === 'uno') { renderReview(); return; } box.innerHTML = fillHTML(); fillSum(); return; }
  if (parts[0] === 's' && P_STATES[parts[1]]) Object.assign(pay, { state: parts[1], q: '', month: '', pay: '', kind: '' });
  const months = uniq(ourEntries(), tiMonth).reverse();
  const sel = (k, list) => `<select class="text-in" data-pf="${k}" aria-label="${esc(t({ month: 'ti_month', state: 'p_state', pay: 'p_method', kind: 'ti_kind' }[k]))}">${opts(list, pay[k])}</select>`;
  box.innerHTML = `${copyNoticeHTML()}${isAdmin() ? `<div class="tool-row"><a class="btn btn-gold" href="#/pagamenti/estrai">${t('pay_extract')}</a><a class="btn" href="#/pagamenti/compila">${t('pay_fill')}</a></div>` : ''}
    <div class="inv-filters"><input type="search" class="text-in" id="pay-q" value="${esc(pay.q)}" placeholder="${esc(t('ti_search'))}" aria-label="${esc(t('ti_search'))}" autocomplete="off">${fltBtn()}
      ${sel('state', Object.keys(P_STATES).map(k => [k, t('p_' + k, { n: LATE_DAYS })]))}${sel('month', [['', t('ti_all_months')], ...months.map(m => [m, monthName(m)])])}
      ${sel('pay', [['', t('p_any_m')], ['wire', t('p_wire')], ['cash', t('p_cash')], ['none', t('p_nom')]])}${sel('kind', [['', t('p_any_k')], ...['reception', 'reentry', 'other'].map(k => [k, t('ti_' + k)])])}</div>
    ${ordBar('pay')}<div id="pay-list">${payListHTML()}</div>`;
}
const PAY_ORD = { date: ['ord_date', e => e.ts, -1, 'ord_date'], doc: ['ti_doc', e => e.doc || null, -1], cust: ['ti_cust', e => e.cust.trim(), 1, 'ord_txt'], type: ['p_type', e => typeCode(e), 1, 'ord_txt'], no: ['p_inv', e => e.no, 1, 'ord_txt'], amt: ['p_amt', e => e.amt, -1], pay: ['p_method', e => e.pay && t('p_' + e.pay), 1, 'ord_txt'], rcv: ['p_got', e => e.rcv, -1], due: ['p_due', e => (e.amt === null ? null : dueOf(e)), -1] };
const newest = (a, b) => byDate(b, a);
regOrder('pay', 'date', PAY_ORD, () => { pay.max = TI_PAGE; $('#pay-list').innerHTML = payListHTML(); }, newest);
function payTiles(list) {
  const tile = (k, v, c = '') => `<div class="tile sm ${c}"><span class="tile-l">${t(k)}</span><b class="num">${v}</b></div>`;
  // con il filtro per metodo contano solo le fatture pagate in quel modo
  const n = list.length; if (pay.pay) list = splitAll(list).filter(payMatch);
  const due = sumOf(list, dueOf);
  return tile('ti_n', intFmt(n)) + tile('p_billed', eur2(sumOf(list, e => e.amt))) + tile('p_got', eur2(sumOf(list, e => e.rcv))) + tile('p_due', eur2(due), due ? 'is-next' : '');
}
function payListHTML() {
  const list = ordSort('pay', payFiltered());
  if (!list.length) return `<p class="clients-empty">${t('ti_none')}</p>`;
  const rest = list.length - pay.max;
  return `<div class="tiles four" id="pay-tiles">${payTiles(list)}</div>
    <div class="ti-wrap"><table class="ti pay"><thead><tr>${['doc', 'cust', 'no', 'amt', 'pay', 'rcv'].map(k => ordTh('pay', k, t(PAY_ORD[k][0]))).join('')}</tr></thead><tbody>${list.slice(0, pay.max).map(e => payRow(e)).join('')}</tbody></table></div>
    ${rest > 0 ? `<div class="empty-act"><button type="button" class="btn" data-pa="more">${t('ti_more', { n: Math.min(rest, TI_PAGE) })}</button></div>` : ''}`;
}
const fatSumText = e => `${t('p_tot')}: ${e.amt === null ? '—' : eur2(e.amt)} · ${t('p_got').toLowerCase()} ${eur2(e.rcv || 0)}`;
const offText = p => t(isOff(p) ? 'p_off_on' : 'p_off_do', { v: eur2(leftOf(p)) });
const offBtn = (p, x = '') => `<button type="button" class="linkish p-off" data-pa="off"${x} title="${esc(t('p_off_t'))}"${isOff(p) || canOff(p) ? '' : ' hidden'}>${offText(p)}</button>`;
// card: la riga è nella scheda del cliente, dove il nome è già nel titolo
function payRow(e, card = false) {
  const n = !card && priceNote(e.cust), lab = k => `${esc(t(k))} ${e.doc || ''}`;
  const seg = (p, x = '') => ['wire', 'cash'].map(m => `<button type="button" data-pm="${m}"${x} aria-pressed="${p.pay === m}">${t('p_' + m)}</button>`).join('');
  const add = `<button type="button" class="linkish p-add" data-pa="addinv" title="${esc(t('p_add_t'))}">${t('p_add')}</button>`;
  const line = (p, i) => { const x = ` data-fi="${i}"`, l = k => `${lab(k)} · ${i + 1}`; return `<div class="pf-l"${x}><input class="text-in" data-pi="no"${x} value="${esc(p.no)}" placeholder="${esc(t('p_inv_ph'))}" maxlength="90" autocomplete="off" aria-label="${l('p_inv')}">
      <input class="text-in num" data-pi="amt"${x} inputmode="decimal" value="${money(p.amt)}" placeholder="0,00" autocomplete="off" aria-label="${l('p_amt')}"><div class="p-seg" role="group" aria-label="${l('p_method')}">${seg(p, x)}</div>
      <div class="pf-r"><input class="text-in num ${dueOf(p) === 0 && p.rcv !== null ? 'ok' : ''}" data-pi="rcv"${x} inputmode="decimal" value="${money(p.rcv)}" placeholder="—" autocomplete="off" aria-label="${l('p_got')}"><button type="button" class="btn btn-sm" data-pa="full"${x} title="${esc(t('p_full_t'))}"${dueOf(p) > 0 ? '' : ' hidden'}>${t('p_full')}</button>${offBtn(p, x)}</div>
      <button type="button" class="pf-x" data-pa="delinv"${x} title="${esc(t('p_del_inv'))}" aria-label="${esc(t('p_del_inv'))} ${esc(p.no)}">×</button></div>`; };
  return `<tr data-k="${esc(e.k)}" class="${isLate(e) ? 'is-late' : ''}"><th scope="row">${e.doc || `<small>${t('ti_no_doc')}</small>`}<small>${esc(tiWhen(e))}</small></th>
    <td class="ti-c">${card ? '' : `<b>${custLink(e.cust)}</b>`}<small>${esc(typeCode(e))} · ${esc(t('p_qty', { n: e.rep }))}${tiKind(e) === 'reception' ? '' : ` · ${esc(e.kind)}`} <span class="late-tag">${t('p_late_chip')}</span></small>${n ? `<small class="p-note" title="${esc(n.note)}"><b>${t('p_note')}:</b> ${esc(n.note)}</small>` : ''}</td>
    ${e.fat ? `<td class="p-fat" colspan="4">${e.fat.map(line).join('')}<div class="pf-f"><b class="pf-t">${fatSumText(e)}</b>${add}${card ? '' : copyChip(e)}</div></td>` : `<td class="p-i" data-l="${esc(t('p_inv'))}"><input class="text-in" data-pi="no" value="${esc(e.no)}" placeholder="${esc(t('p_inv_ph'))}" maxlength="90" autocomplete="off" aria-label="${lab('p_inv')}">${card ? '' : copyChip(e)}${e.no ? add : ''}</td>
    <td class="p-a" data-l="${esc(t('p_amt'))}"><input class="text-in num" data-pi="amt" inputmode="decimal" value="${money(e.amt)}" placeholder="0,00" autocomplete="off" aria-label="${lab('p_amt')}"></td>
    <td class="p-m" data-l="${esc(t('p_method'))}"><div class="p-seg" role="group" aria-label="${lab('p_method')}">${seg(e)}</div></td>
    <td class="p-r" data-l="${esc(t('p_got'))}"><div><input class="text-in num ${dueOf(e) === 0 && e.rcv !== null ? 'ok' : ''}" data-pi="rcv" inputmode="decimal" value="${money(e.rcv)}" placeholder="—" autocomplete="off" aria-label="${lab('p_got')}"><button type="button" class="btn btn-sm" data-pa="full" title="${esc(t('p_full_t'))}"${dueOf(e) > 0 ? '' : ' hidden'}>${t('p_full')}</button></div>${offBtn(e)}</td>`}${card ? `<td class="ti-w">${tiFlagsHTML(e)}</td>` : ''}</tr>`;
}
// Ritocca la riga senza ricrearla: chi compila col tasto Tab non perde il punto
function patchPay(row, e) {
  row.classList.toggle('is-late', isLate(e));
  (e.fat ? $$('.pf-l', row) : [row]).forEach((box, i) => {
    const p = e.fat ? e.fat[i] : e;
    for (const k of ['amt', 'rcv']) $(`[data-pi="${k}"]`, box).value = money(p[k]);
    $('[data-pi="no"]', box).value = p.no;
    $('[data-pi="rcv"]', box).classList.toggle('ok', dueOf(p) === 0 && p.rcv !== null);
    $('[data-pa="full"]', box).hidden = dueOf(p) === 0;
    const o = $('[data-pa="off"]', box); o.hidden = !isOff(p) && !canOff(p); o.textContent = offText(p);
    $$('[data-pm]', box).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pm === p.pay)));
  });
  if (e.fat) $('.pf-t', row).textContent = fatSumText(e);
  const tl = $('#pay-tiles'); if (tl) tl.innerHTML = payTiles(payFiltered());
}
// i: quale fattura cambia, se l'entrata ne ha più di una
function setPay(e, patch, i) {
  const from = payText(e), was = cashOf(e);
  Object.assign(e.fat && i !== undefined ? e.fat[i] : e, patch); syncFat(e);
  trackCash(e, was, false);
  saveTakein();
  logLater('pay:' + e.k, 'payments', 'pay', () => tiLabel(e), from, () => payText(e));
}

/* ═══ Estrazione per l'Excel condiviso ═══ */
const xt = { what: 'new', from: '', to: '', inv: true };
function extractRows(what = xt.what) {
  return ourEntries().filter(e => (!xt.inv || e.no) && (what === 'new' ? !e.exp : what === 'chg' ? e.exp && e.exp !== expSig(e) : (!xt.from || e.ts.slice(0, 10) >= xt.from) && (!xt.to || e.ts.slice(0, 10) <= xt.to))).sort(byDate);
}
const xlCells = e => [e.ts.slice(0, 10), e.doc, e.cust, typeCode(e), e.rep, e.no, e.amt, e.pay, e.rcv];
function extractHTML() {
  if (!xt.from) { const d = localDay(); xt.from = d.slice(0, 8) + '01'; xt.to = d; }
  const rows = splitAll(extractRows()), n = k => intFmt(splitAll(extractRows(k)).length), items = uniq(ourEntries(), typeKey);
  const view = v => (v === null ? '' : typeof v === 'number' ? money(v) : esc(v));
  return `<a class="back-link" href="#/pagamenti">${t('back')}</a><div class="panel form"><h1 class="form-h">${t('x_h')}</h1><p class="hint">${esc(t('x_p', { c: XL_HEAD.join(', ') }))}</p>
    <div class="seg x-what" role="group" aria-label="${esc(t('x_what'))}">${['new', 'chg', 'all'].map(k => `<button type="button" data-xw="${k}" aria-pressed="${xt.what === k}">${t('x_' + k)}${k === 'all' ? '' : ` · ${n(k)}`}</button>`).join('')}</div>
    <p class="hint">${t(`x_${xt.what}_p`)}</p>
    ${xt.what === 'all' ? `<div class="form-grid">${fieldHTML(t('x_from'), `<input type="date" class="text-in" data-xf="from" value="${xt.from}">`)}${fieldHTML(t('x_to'), `<input type="date" class="text-in" data-xf="to" value="${xt.to}">`)}</div>` : ''}
    <label class="check"><input type="checkbox" data-xf="inv"${xt.inv ? ' checked' : ''}><span>${t('x_inv')}</span></label>
    ${rows.length ? `<div class="form-act"><button type="button" class="btn btn-gold" data-pa="copy">${t('x_copy')}</button><button type="button" class="btn" data-pa="xlsx">${t('x_dl')}</button><button type="button" class="btn" data-pa="mark">${t('x_mark')}</button></div><p class="hint">${t('x_mark_p')}</p>
      <p class="x-n"><b>${t('x_rows', { n: intFmt(rows.length) })}</b>${rows.length > 50 ? ' · ' + t('x_more', { n: 50 }) : ''}</p>
      <div class="x-prev"><table><thead><tr>${XL_HEAD.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.slice(0, 50).map(e => { const c = xlCells(e); return `<tr><td>${esc(fmtDay(c[0]))}</td><td>${c[1]}</td><td>${esc(c[2])}</td><td>${esc(c[3])}</td><td class="r">${c[4]}</td><td>${esc(c[5])}</td><td class="r">${view(c[6])}</td><td>${esc(c[7])}</td><td class="r">${view(c[8])}</td></tr>`; }).join('')}</tbody></table></div>` : `<p class="clients-empty">${t('x_none')}</p>`}
    <details class="ti-bulk"><summary>${t('x_codes')}</summary><div class="ti-names">${items.map(i => `<label class="ti-name"><span>${esc(i)}</span><input class="text-in" data-xc="${esc(i)}" maxlength="12" value="${esc(codeOf(i))}"></label>`).join('')}</div>
      <label class="ti-name x-dec"><span>${t('x_dec')}</span><select class="text-in" data-xd>${opts([['.', t('x_dot')], [',', t('x_comma')]], loc.get('gcp3_dec') || '.')}</select></label></details></div>`;
}
function extractTsv(rows) {
  const dec = loc.get('gcp3_dec') || '.', num = v => (v === null ? '' : String(v).replace('.', dec));
  // un testo che comincia con = + - @ verrebbe letto da Excel come formula
  const txt = v => String(v).replace(/[\t\r\n]+/g, ' ').replace(/^[=+\-@]+/, '');
  return rows.map(e => { const c = xlCells(e); const [y, m, d] = c[0].split('-'); return [`${d}/${m}/${y}`, c[1] || '', txt(c[2]), txt(c[3]), c[4], txt(c[5]), num(c[6]), c[7], num(c[8])].join('\t'); }).join('\r\n');
}

/* File .xlsx minimo: zip senza compressione, date e numeri veri */
const CRC = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = b => { let c = 0xFFFFFFFF; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function zipStore(files) {
  const enc = new TextEncoder(), out = [], dir = []; let at = 0;
  for (const [name, text] of Object.entries(files)) {
    const n = enc.encode(name), d = enc.encode(text), h = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(12, 0x21, true); h.setUint32(14, crc32(d), true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, n.length, true);
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(14, 0x21, true); c.setUint32(16, crc32(d), true); c.setUint32(20, d.length, true); c.setUint32(24, d.length, true); c.setUint16(28, n.length, true); c.setUint32(42, at, true);
    out.push(h.buffer, n, d); dir.push(c.buffer, n); at += 30 + n.length + d.length;
  }
  const size = dir.reduce((s, x) => s + x.byteLength, 0), e = new DataView(new ArrayBuffer(22)), k = Object.keys(files).length;
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, k, true); e.setUint16(10, k, true); e.setUint32(12, size, true); e.setUint32(16, at, true);
  return new Blob([...out, ...dir, e.buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}
const XLSX_NS = 'http://schemas.openxmlformats.org/';
const xlsxDay = d => Math.round(Date.parse(d + 'T00:00:00Z') / 864e5) + 25569;
const xlsxText = v => esc(String(v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ''));
// Un foglio solo: styles e sheet sono l'XML completo degli stili e il contenuto di <worksheet>
function xlsxFile(name, styles, sheet) {
  const H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', NS = XLSX_NS;
  return zipStore({
    '[Content_Types].xml': `${H}<Types xmlns="${NS}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
    '_rels/.rels': `${H}<Relationships xmlns="${NS}package/2006/relationships"><Relationship Id="rId1" Type="${NS}officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    'xl/workbook.xml': `${H}<workbook xmlns="${NS}spreadsheetml/2006/main" xmlns:r="${NS}officeDocument/2006/relationships"><sheets><sheet name="${xlsxText(name)}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    'xl/_rels/workbook.xml.rels': `${H}<Relationships xmlns="${NS}package/2006/relationships"><Relationship Id="rId1" Type="${NS}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${NS}officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    'xl/styles.xml': H + styles,
    'xl/worksheets/sheet1.xml': `${H}<worksheet xmlns="${NS}spreadsheetml/2006/main">${sheet}</worksheet>`,
  });
}
// Stili richiesti a parole ({ sz, b, color, fill, fmt, center, line }) e numerati una volta sola
function xlsxStyles() {
  const fonts = ['<font><sz val="11"/><name val="Calibri"/></font>'], fills = ['<fill><patternFill patternType="none"/></fill>', '<fill><patternFill patternType="gray125"/></fill>'], fmts = [], xfs = ['<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>'];
  const add = (l, x) => { const i = l.indexOf(x); return i >= 0 ? i : l.push(x) - 1; };
  return {
    id: s => {
      const f = add(fonts, `<font>${s.b ? '<b/>' : ''}<sz val="${s.sz || 11}"/>${s.color ? `<color rgb="${s.color}"/>` : ''}<name val="Calibri"/></font>`), p = s.fill ? add(fills, `<fill><patternFill patternType="solid"><fgColor rgb="${s.fill}"/><bgColor indexed="64"/></patternFill></fill>`) : 0, n = s.fmt ? 164 + add(fmts, s.fmt) : 0;
      return add(xfs, `<xf numFmtId="${n}" fontId="${f}" fillId="${p}" borderId="${s.line ? 1 : 0}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment${s.center ? ' horizontal="center"' : ''} vertical="center"/></xf>`);
    },
    xml: () => `<styleSheet xmlns="${XLSX_NS}spreadsheetml/2006/main">${fmts.length ? `<numFmts count="${fmts.length}">${fmts.map((c, i) => `<numFmt numFmtId="${164 + i}" formatCode="${xlsxText(c)}"/>`).join('')}</numFmts>` : ''}<fonts count="${fonts.length}">${fonts.join('')}</fonts><fills count="${fills.length}">${fills.join('')}</fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top style="thin"><color auto="1"/></top><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="${xfs.length}">${xfs.join('')}</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
  };
}
const xlsxCols = w => `<cols>${Object.entries(w).map(([c, v]) => { const n = c.charCodeAt(0) - 64; return `<col min="${n}" max="${n}" width="${v}" customWidth="1"/>`; }).join('')}</cols>`;
// cells: [riga, colonna (una lettera), valore, stile, formula]
function xlsxRows(cells) {
  const rows = new Map();
  cells.slice().sort((a, b) => a[0] - b[0] || (a[1] < b[1] ? -1 : 1)).forEach(([r, c, v, s, f]) => {
    if (!rows.has(r)) rows.set(r, []);
    rows.get(r).push(typeof v === 'number' ? `<c r="${c}${r}" s="${s}">${f ? `<f>${f}</f>` : ''}<v>${v}</v></c>` : v === '' ? `<c r="${c}${r}" s="${s}"/>` : `<c r="${c}${r}" t="inlineStr" s="${s}"><is><t xml:space="preserve">${xlsxText(v)}</t></is></c>`);
  });
  return [...rows].map(([r, l]) => `<row r="${r}">${l.join('')}</row>`).join('');
}
function xlsxBlob(rows) {
  const x = xlsxText, C = 'ABCDEFGHI', NS = XLSX_NS;
  const s = (c, r, v, st = 0) => (v === '' ? '' : `<c r="${c}${r}" t="inlineStr" s="${st}"><is><t xml:space="preserve">${x(v)}</t></is></c>`), n = (c, r, v, st) => (v === null ? '' : `<c r="${c}${r}" s="${st}"><v>${v}</v></c>`);
  const body = rows.map((e, i) => { const c = xlCells(e), r = i + 2; return `<row r="${r}">${n('A', r, xlsxDay(c[0]), 2)}${n('B', r, c[1] || null, 0)}${s('C', r, c[2])}${s('D', r, c[3])}${n('E', r, c[4], 0)}${s('F', r, c[5])}${n('G', r, c[6], 0)}${s('H', r, c[7], 4)}${n('I', r, c[8], 3)}</row>`; }).join('');
  const last = rows.length + 1, w = [10, 11, 44, 10, 7, 19, 11, 9, 11];
  return xlsxFile('Dati', `<styleSheet xmlns="${NS}spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="d\\-mmm"/></numFmts><fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font><font><sz val="11"/><color rgb="FF00A650"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="5"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="center"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`, `<dimension ref="A1:I${last}"/><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${w.map((v, i) => `<col min="${i + 1}" max="${i + 1}" width="${v}" customWidth="1"/>`).join('')}</cols><sheetData><row r="1">${XL_HEAD.map((h, i) => s(C[i], 1, h, 1)).join('')}</row>${body}</sheetData><autoFilter ref="A1:I${last}"/>`);
}
function saveBlob(blob, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/* ═══ Confronto con l'Excel condiviso e compilazione ═══
   Nessuna riga del file sparisce in silenzio: ciò che non si può compilare
   viene elencato con il motivo e l'importo, così i totali si riconciliano. */
const WHO_XL = 'excel';   // entrate aggiunte dal file condiviso perché assenti nel Take-in
// seen: incongruenze già esaminate una per una; rev: elenco aperto in revisione (revisione.js)
const newFill = () => ({ rows: null, file: '', badm: 0, conf: false, rm: true, keep: true, add: true, seen: new Map(), rev: null });
let fill = newFill();
const FILL_COLS = { doc: ['doc', 'doc #', 'doc#'], date: ['date'], cust: ['cust', 'customer', 'client'], type: ['type'], qty: ['qty'], no: ['inv', 'invoice'], amt: ['amnt', 'amt', 'amount'], pay: ['paid'], rcv: ['rcvd', 'rcv', 'received'], il: ['il received', 'il rcvd', 'il rcv'] };
function fillHTML() {
  return `<a class="back-link" href="#/pagamenti">${t('back')}</a><form class="panel form" data-f="payfill" data-keep><h1 class="form-h">${t('y_h')}</h1><p class="hint">${t('y_p')}</p>
    <div class="tool-row"><button type="button" class="btn btn-gold" data-pa="pickfill">${t('y_file')}</button>${fill.file ? `<span class="rv-file">${esc(fill.file)}</span>` : ''}</div>
    <textarea class="text-in" name="txt" rows="4" placeholder="${esc(t('y_ph'))}" aria-label="${esc(t('y_h'))}"></textarea><div id="fill-sum"></div></form>`;
}
// grid: righe di celle (testo). typed = numeri già in formato macchina (file .xlsx)
function parseFill(grid, typed) {
  const norm = v => String(v ?? '').trim().toLowerCase();
  let map = null, start = 0;
  for (let i = 0; i < Math.min(grid.length, 15) && !map; i++) {
    const m = {}; (grid[i] || []).forEach((v, c) => { for (const [k, names] of Object.entries(FILL_COLS)) if (!(k in m) && names.includes(norm(v))) m[k] = c; });
    if ('doc' in m && 'amt' in m) { map = m; start = i + 1; }
  }
  if (!map) { if (typed) return null; map = { date: 0, doc: 1, cust: 2, type: 3, qty: 4, no: 5, amt: 6, pay: 7, rcv: 8 }; }
  const num = v => { const x = String(v ?? '').trim(); if (!x) return null; const n = typed && Number.isFinite(Number(x)) ? round2(Number(x)) : parseMoney(x); return Number.isNaN(n) ? null : n; };
  const out = []; let badm = 0;
  grid.slice(start).forEach((r, i) => {
    if (!r) return;
    const g = k => (map[k] === undefined ? '' : r[map[k]] ?? ''), dm = norm(g('doc')).match(/^(\d{4,})(?:\D.*)?$/), cust = clean(g('cust'), 120), amt = num(g('amt'));
    // senza documento conta solo se è una vera riga (cliente e importo), non un totale
    if (!dm && (amt === null || !cust || /^tot/i.test(cust))) return;
    const p = norm(g('pay')), m = /wire|bonif|bank/.test(p) ? 'wire' : /cash|contant/.test(p) ? 'cash' : '';
    if (p && !m) badm++;
    out.push({ n: r.n || start + i + 1, doc: dm ? Number(dm[1]) : 0, day: tiDate(g('date'))?.slice(0, 10) || parseDay(g('date')), cust, type: clean(g('type'), 20).toUpperCase(), qty: num(g('qty')) || 0, no: clean(g('no'), 40), amt, pay: m, rcv: num(g('rcv')), il: clean(g('il'), 40) !== '' });
  });
  out.forEach((r, i) => { r.i = i; });
  return out.length ? { rows: out, badm } : null;
}
const PAY_KEYS = ['no', 'amt', 'pay', 'rcv'], hasVal = v => v !== '' && v !== null && v !== undefined;
const sameRow = (a, b) => a.no === b.no && a.amt === b.amt && a.rcv === b.rcv;
// più fatture sullo stesso documento: si sommano, e si ricorda da quali righe arrivano
function mergeRows(l) {
  if (l.length === 1) return l[0];
  const fat = l.map(x => newInv({ no: x.no, amt: x.amt, pay: x.pay, rcv: x.rcv, rep: x.qty || null })).filter(p => !emptyInv(p));
  return { ...l[0], ...fatTotals(fat), fat: fat.length > 1 ? fat : null, src: l };
}
/* Valori lasciati dalle versioni precedenti quando un DOC ha più fatture: solo l'ultima
   riga (la prima versione le sovrascriveva), oppure la somma con il metodo della prima. */
function oldMerge(e, r) {
  if (!r.fat || e.fat || (e.exp && e.exp !== expSig(e))) return false;   // firma diversa: l'utente ha già scelto un altro valore
  const is = v => PAY_KEYS.every(k => (hasVal(v[k]) ? v[k] : '') === (hasVal(e[k]) ? e[k] : '')), val = (l, k) => l.map(x => x[k]).find(hasVal);
  const back = r.src.slice().reverse(), last = Object.fromEntries(PAY_KEYS.map(k => [k, val(back, k)]));
  return is(last) || is({ ...r, pay: val(r.src, 'pay') }) || is(r);
}
// Copia nell'entrata i valori del file; ks = quali
function applyRow(e, r, ks) {
  const was = cashOf(e), old = invoicesOf(e);
  if (r.fat) { e.fat = r.fat.map(newInv); keepOff(e.fat, old); }
  else if (ks.length) { ks.forEach(k => { e[k] = r[k]; }); e.fat = null; if (e.pay === 'mix') e.pay = ''; }
  syncFat(e); trackCash(e, was, true);
}
const sameAsFile = (e, r) => !!e.fat === !!r.fat && fatSig(e.fat) === fatSig(r.fat) && PAY_KEYS.every(k => (hasVal(r[k]) ? r[k] : k === 'no' || k === 'pay' ? '' : null) === e[k]);
// Reception e Re-Entry possono avere lo stesso numero: decide la data
function findEntry(doc, day) {
  const c = [TAKEIN.get('d' + doc), TAKEIN.get('d' + doc + 'r')].filter(Boolean);
  return c.length > 1 && day ? c.find(x => x.ts.startsWith(day)) || c[0] : c[0];
}
function fillPlan() {
  const p = { fill: [], conf: [], same: [], miss: [], held: [], nodoc: [], twin: [], multi: [], split: [], extra: [], rows: fill.rows || [] }, docs = new Map(), used = new Set();
  for (const r of p.rows) {
    if (!r.doc) { p.nodoc.push(r); continue; }
    if (!docs.has(r.doc)) docs.set(r.doc, []);
    const l = docs.get(r.doc);
    if (!r.both && l.some(x => sameRow(x, r))) p.twin.push(r); else l.push(r);   // riga ripetuta identica
  }
  for (const [doc, l] of docs) {
    const r = mergeRows(l), e = findEntry(doc, r.day);
    if (l.length > 1) p.multi.push(r);
    if (!e) { p.miss.push(r); continue; }
    used.add(e.k);
    if (!isOurs(e)) { p.held.push([e, r]); continue; }
    const ks = PAY_KEYS.filter(k => hasVal(r[k]) && r[k] !== e[k]);
    if (oldMerge(e, r)) { p.split.push([e, r, ks]); continue; }
    if (!ks.length && r.fat && fatSig(r.fat) !== fatSig(e.fat)) ks.push('fat');
    if (!ks.length) p.same.push([e, r, ks]); else if (ks.some(k => k === 'fat' || hasVal(e[k]))) p.conf.push([e, r, ks]); else p.fill.push([e, r, ks]);
  }
  p.extra = ourEntries().filter(e => e.amt !== null && !used.has(e.k)).sort(byDate);
  p.addable = p.miss.filter(r => r.day);
  return p;
}
// Ciò che il pulsante in fondo compila in blocco: mai le righe già esaminate (o saltate) una per una
function batchOf(p) {
  const f = (l, r) => l.filter(x => !fill.seen.has(issueId(r(x)))), b = { fill: f(p.fill, x => x[1]), conf: f(p.conf, x => x[1]), held: f(p.held, x => x[1]), add: f(p.addable, x => x) };
  return { ...b, n: b.fill.length + (fill.conf ? b.conf.length : 0) + (fill.keep ? b.held.length : 0) + (fill.add ? b.add.length : 0) };
}
const rowLine = (r, why = '', id = '') => `<div${fill.seen.has(id) ? ' class="rv-seen"' : ''}><span>${r.doc || '—'} · ${esc(r.cust || '')}${r.day ? ` <small>${esc(fmtDay(r.day))}</small>` : ''}${why ? `<small class="blk">${why}</small>` : ''}</span><span class="num">${esc(r.no || '')} <b>${eur2(r.amt)}</b>${id ? `<button type="button" class="btn btn-sm" data-rv-open="${esc(id)}">${t(fill.seen.get(id)?.st === 'ok' ? 'rv_again' : 'rv_open')}</button>` : ''}</span></div>`;
function fillSum() {
  const box = $('#fill-sum'); if (!box) return;
  if (!fill.rows) { box.innerHTML = $('[name="txt"]').value.trim() ? `<p class="hint warn">${t('y_bad')}</p>` : ''; return; }
  const p = fillPlan(), issues = reviewList(p), ids = new Set(issues.map(x => x.id)), left = issues.filter(x => !fill.seen.has(x.id)).length, app = splitAll(ourEntries()).filter(e => e.amt !== null), xl = p.rows.filter(r => r.amt !== null);
  const B = batchOf(p), n = B.n;
  const cmp = (label, a, b, fm) => `<tr><th scope="row">${label}</th><td class="r">${fm(a)}</td><td class="r">${fm(b)}</td><td class="r ${Math.abs(a - b) < .005 ? '' : 'st-due'}">${Math.abs(a - b) < .005 ? '✓' : (a > b ? '+' : '−') + fm(Math.abs(round2(a - b)))}</td></tr>`;
  const sec = (key, list, lines, cls = '') => (list.length ? `<details class="ti-bulk y-sec ${cls}"><summary>${t(key, { n: intFmt(list.length) })}${lines.sum === undefined ? '' : ` · ${eur2(lines.sum)}`}</summary><p class="hint">${t(key + '_p')}</p><div class="bulk-g">${lines.html}</div></details>` : '');
  const S = (list, f = x => x, why) => ({ sum: sumOf(list, x => f(x).amt), html: list.slice(0, 300).map(x => rowLine(f(x), why ? why(x) : '', ids.has(issueId(f(x))) ? issueId(f(x)) : '')).join('') });
  const diff = ([e, r, ks]) => ks.map(k => k === 'fat' ? `${t('y_invs')}: ${t('y_xl')} <b>${esc(payText(r))}</b>, ${t('y_app')} <b>${esc(payText(e))}</b>` : `${t({ no: 'p_inv', amt: 'p_amt', pay: 'p_method', rcv: 'p_got' }[k])}: ${t('y_xl')} <b>${esc(k === 'pay' ? t('p_' + r[k]) : k === 'no' ? r[k] : eur2(r[k]))}</b>, ${t('y_app')} <b>${esc(!hasVal(e[k]) ? '—' : k === 'pay' ? t('p_' + e[k]) : k === 'no' ? e[k] : eur2(e[k]))}</b>`).join(' · ');
  // confronto per mese: mostra dove nasce la differenza
  const months = new Map(), slot = m => { if (!months.has(m)) months.set(m, [0, 0, 0, 0]); return months.get(m); };
  xl.forEach(r => { const e = r.doc && (TAKEIN.get('d' + r.doc) || TAKEIN.get('d' + r.doc + 'r')), s = slot((r.day || e?.ts || '').slice(0, 7)); s[0]++; s[1] += r.amt; });
  app.forEach(e => { const s = slot(tiMonth(e)); s[2]++; s[3] += e.amt; });
  const mrows = [...months].sort((a, b) => (a[0] < b[0] ? 1 : -1)).map(([m, [a, b, c, d]]) => `<tr><th scope="row">${m ? esc(monthName(m)) : t('y_nodate')}</th><td class="r">${intFmt(a)}</td><td class="r">${intFmt(c)}</td><td class="r">${eur2(round2(b))}</td><td class="r">${eur2(round2(d))}</td><td class="r ${Math.abs(b - d) < .005 && a === c ? '' : 'st-due'}">${Math.abs(b - d) < .005 && a === c ? '✓' : eurDiff(round2(b - d))}</td></tr>`).join('');
  const check = (id, on, key, k) => `<label class="check"><input type="checkbox" data-fc="${id}"${on ? ' checked' : ''}><span>${t(key, { n: intFmt(k) })}</span></label>`;
  box.innerHTML = `<section class="st-card y-cmp"><h2>${t('y_cmp')}</h2><div class="st-scroll"><table><thead><tr><th></th><th class="r">${t('y_xl')}</th><th class="r">${t('y_app')}</th><th class="r">${t('c_diff')}</th></tr></thead><tbody>
      ${cmp(t('y_n'), xl.length, app.length, intFmt)}${cmp(t('p_billed'), sumOf(xl, r => r.amt), sumOf(app, e => e.amt), eur2)}${cmp(t('p_got'), sumOf(p.rows, r => r.rcv), sumOf(ourEntries(), e => e.rcv), eur2)}</tbody></table></div>
      <details class="ti-bulk"><summary>${t('y_bym')}</summary><div class="st-scroll"><table><thead><tr><th>${t('st_mth')}</th><th class="r">${t('y_n')} ${t('y_xl')}</th><th class="r">${t('y_n')} ${t('y_app')}</th><th class="r">${t('y_xl')}</th><th class="r">${t('y_app')}</th><th class="r">${t('c_diff')}</th></tr></thead><tbody>${mrows}</tbody></table></div></details></section>
    <h2 class="y-why">${t('y_why')}</h2>
    ${issues.length ? `<div class="notice rv-start"><p>${t('rv_p')}</p><button type="button" class="btn btn-gold" data-rv-open="">${left ? t(left < issues.length ? 'rv_resume' : 'rv_start', { n: intFmt(left) }) : t('rv_redo')}</button></div>` : ''}
    ${fixesHTML()}
    ${p.split.length ? `<div class="notice y-split"><p><b>${t('y_s_split', { n: intFmt(p.split.length) })}</b> · ${t('y_s_split_p')}</p><details class="ti-bulk"><summary>${t('p_invs', { n: intFmt(sumOf(p.split, x => x[1].fat.length)) })}</summary><div class="bulk-g">${p.split.map(([e, r]) => rowLine(r, `${t('y_app')} <b>${esc(payText(e))}</b> → ${t('y_xl')} <b>${esc(payText(r))}</b>`)).join('')}</div></details><button type="button" class="btn btn-gold" data-pa="split">${t('y_split', { n: intFmt(p.split.length) })}</button></div>` : ''}
    ${ilHTML()}
    ${sec('y_s_fill', p.fill, S(p.fill, x => x[1]))}${sec('y_s_miss', p.miss, S(p.miss))}${sec('y_s_held', p.held, S(p.held, x => x[1], x => esc(cap(x[0].who))))}${sec('y_s_conf', p.conf, { html: p.conf.slice(0, 300).map(x => rowLine(x[1], diff(x), issueId(x[1]))).join('') })}
    ${sec('y_s_nodoc', p.nodoc, S(p.nodoc, x => x, x => t('y_line', { n: x.n })))}${sec('y_s_twin', p.twin, S(p.twin, x => x, x => t('y_line', { n: x.n })))}${sec('y_s_multi', p.multi, S(p.multi))}${sec('y_s_extra', p.extra, S(p.extra, e => ({ ...e, day: e.ts.slice(0, 10) })))}
    ${p.fill.length + p.miss.length + p.held.length + p.conf.length + p.nodoc.length + p.twin.length + p.extra.length + p.split.length ? '' : `<p class="hint">${t('y_equal')}</p>`}
    ${fill.badm ? `<p class="hint warn">${t('y_badm', { n: fill.badm })}</p>` : ''}
    <div class="y-opts">${B.add.length ? check('add', fill.add, 'y_add', B.add.length) : ''}${B.held.length ? check('keep', fill.keep, 'y_keep', B.held.length) : ''}${B.conf.length ? check('conf', fill.conf, 'y_conf', B.conf.length) : ''}</div>
    <div class="form-act"><button class="btn btn-gold"${n || p.same.length ? '' : ' disabled'}>${n ? t('y_go', { n: intFmt(n) }) : t('save')}</button><a class="btn" href="#/pagamenti">${t('cancel')}</a></div>`;
}
// Entrata presente solo nel file condiviso
function entryFromExcel(r) {
  const item = Object.keys(TYPE_CODES).find(k => codeOf(k).toUpperCase() === r.type) || r.type || 'Others', lab = item === 'Lab Grown Jewelry';
  const e = { doc: r.doc, ts: r.day + 'T00:00', who: WHO_XL, kind: 'Reception', prog: lab ? item : '', item: lab ? 'Jewelry' : item, cust: r.cust, memo: '', rep: r.qty, st: r.qty, pk: 0, wt: 0, com: '', ...tiMine() };
  e.k = tiKey(e); TAKEIN.set(e.k, e); OFFICE.tiNames[WHO_XL] = 'own';
  return e;
}
function keepHeld(e) { e.dec = 'k'; if (tiClass(e.who) !== 'review') OFFICE.tiNames[e.who] = 'review'; }
function saveFill() {
  if (!fill.rows || !needAdmin()) return;
  const p = fillPlan(), B = batchOf(p), todo = [...B.fill, ...(fill.conf ? B.conf : [])];
  if (fill.keep) for (const [e, r] of B.held) { keepHeld(e); todo.push([e, r, PAY_KEYS.filter(k => hasVal(r[k]))]); }
  if (fill.add) for (const r of B.add) todo.push([entryFromExcel(r), r, PAY_KEYS.filter(k => hasVal(r[k]))]);
  for (const [e, r, ks] of todo) applyRow(e, r, ks);
  // righe identiche al file: sono già riportate, non vanno proposte di nuovo
  for (const [e, r] of [...todo, ...p.same]) if (sameAsFile(e, r)) e.exp = expSig(e);
  saveTakein(); logAct('payments', 'pay_fill', { what: t('ti_n_rows', { n: todo.length }) });
  fill = newFill(); clearDirty(); toast(t('y_done', { n: intFmt(todo.length) })); location.hash = '#/pagamenti';
}
// Entrate con «IL received» compilata: la copia fisica è già stampata
function ilPlan() {
  const docs = new Map(), list = new Map(); let miss = 0;
  for (const r of fill.rows || []) if (r.doc) { if (!docs.has(r.doc)) docs.set(r.doc, []); docs.get(r.doc).push(r); }
  for (const [doc, l] of docs) {
    if (!l.some(r => r.il)) continue;
    const e = findEntry(doc, l[0].day);
    if (e && isOurs(e)) list.set(e.k, [e, l[0], l.some(r => !r.il)]); else miss++;
  }
  return { list: [...list.values()], miss, add: [...list.values()].map(x => x[0]).filter(e => !e.inv), rm: autoCopies().filter(e => !list.has(e.k)) };
}
function ilHTML() {
  const { list, miss, add, rm } = ilPlan(); if (!list.length && !miss) return '';
  return `<div class="notice y-split"><p><b>${t('y_il', { n: intFmt(list.length) })}</b> · ${add.length || rm.length ? t('y_il_p', { k: intFmt(add.length) }) : t('y_il_done')}</p>${miss ? `<p class="hint warn">${t('y_il_miss', { n: intFmt(miss) })}</p>` : ''}
    <details class="ti-bulk"><summary>${t('ti_n_rows', { n: intFmt(list.length) })}</summary><div class="bulk-g">${list.map(([e, r, part]) => rowLine({ ...r, amt: e.amt, no: e.no }, part ? t('y_il_part') : '')).join('')}</div></details>
    ${rm.length ? `<label class="check"><input type="checkbox" data-fc="rm"${fill.rm ? ' checked' : ''}><span>${t('y_il_rm', { n: intFmt(rm.length) })}</span></label>` : ''}
    ${add.length || rm.length ? `<button type="button" class="btn btn-gold" data-pa="ilcopy">${t('y_il_b')}</button>` : ''}</div>`;
}
function markCopies() {
  if (!fill.rows || !needAdmin()) return;
  const { list, add, rm } = ilPlan(), off = fill.rm ? rm : [];
  if (!confirm(t('y_il_ask', { n: intFmt(list.length) }) + (off.length ? '\n\n' + t('y_il_ask_rm', { n: intFmt(off.length) }) : ''))) return;
  add.forEach(e => { e.inv = '1'; }); off.forEach(e => { e.inv = ''; });
  if (add.length) logAct('takein', 'ti_flag', { what: t('ti_n_rows', { n: add.length }), to: t('ti_inv_on') });
  if (off.length) logAct('takein', 'ti_flag', { what: t('ti_n_rows', { n: off.length }), to: `${t('ti_inv')}: —` });
  OFFICE.copyOk = true;   // la scelta sui segni automatici è fatta: non va riproposta
  saveTakein(); toast(t('y_il_ok')); fillSum();
}
// Sistema insieme le entrate rimaste come le lasciavano le versioni precedenti
function splitOld() {
  if (!fill.rows || !needAdmin()) return;
  const l = fillPlan().split, n = intFmt(l.length), tot = () => sumOf(ourEntries(), e => e.amt);
  if (!l.length || !confirm(t('y_split_ask', { n, a: eur2(tot()), b: eur2(round2(tot() + sumOf(l, ([e, r]) => (r.amt || 0) - (e.amt || 0)))) }))) return;
  for (const [e, r, ks] of l) { const from = payText(e); applyRow(e, r, ks); e.exp = expSig(e); logAct('payments', 'pay', { what: tiLabel(e), from, to: payText(e) }); }
  saveTakein(); toast(t('y_split_ok', { n })); fillSum();
}
async function loadFill(file) {
  try {
    const zip = await unzip(await file.arrayBuffer()), shared = [...(await zip.text('xl/sharedStrings.xml')).matchAll(/<(?:\w+:)?si>([\s\S]*?)<\/(?:\w+:)?si>/g)].map(m => texts(m[1]));
    const ci = c => [...c].reduce((n, x) => n * 26 + x.charCodeAt(0) - 64, 0) - 1, all = []; let badm = 0;
    for (const name of zip.names.filter(n => /^xl\/worksheets\/[^/]+\.xml$/.test(n))) {
      const g = sheetRows(await zip.text(name), shared).map(r => { const a = []; for (const [c, v] of Object.entries(r)) a[ci(c)] = v; a.n = r.n; return a; }), p = parseFill(g, true);
      if (p) { all.push(...p.rows); badm += p.badm; }
    }
    if (!all.length) throw new Error(t('y_bad'));
    all.forEach((r, i) => { r.i = i; });   // più fogli possono avere lo stesso numero di riga
    fill = { ...newFill(), rows: all, file: file.name, badm };
    const h = $('#pagamenti-root .rv-file'); if (h) h.textContent = file.name; else $('#pagamenti-root .tool-row').insertAdjacentHTML('beforeend', `<span class="rv-file">${esc(file.name)}</span>`);
  } catch (e) { fill = newFill(); toast(e.constructor === Error ? e.message : t('y_bad'), true); }
  fillSum();
}

/* ═══ Note prezzi ═══ */
const prc = { q: '', edit: null, cust: '' };   // cust: nome già scritto quando la nota nasce dalla scheda cliente
function renderPrices() {
  const box = $('#prezzi-root'), adm = isAdmin(), all = Object.values(OFFICE.prices).sort((a, b) => a.cust.localeCompare(b.cust, locale()));
  const cur = prc.edit && prc.edit !== 'new' ? OFFICE.prices[prc.edit] : null; if (prc.edit && prc.edit !== 'new' && !cur) prc.edit = null;
  const form = prc.edit && adm ? `<form class="panel form pr-form" data-f="price" data-keep>${fieldHTML(t('pr_cust'), `<input class="text-in" name="cust" list="pr-custs" maxlength="120" value="${esc(cur?.cust || prc.cust)}" placeholder="${esc(t('pr_cust_ph'))}" autocomplete="off">`)}
      <datalist id="pr-custs">${[...new Map([...ourEntries().map(e => e.cust), ...RATES.clients.map(c => c.name)].filter(Boolean).map(n => [custKey(n), n])).values()].sort().map(n => `<option value="${esc(n)}">`).join('')}</datalist>
      ${fieldHTML(t('pr_note'), `<textarea class="text-in" name="note" rows="4" maxlength="2000" placeholder="${esc(t('pr_note_ph'))}">${esc(cur?.note || '')}</textarea>`)}
      <div class="form-act"><button class="btn btn-gold">${t('save')}</button><button type="button" class="btn" data-pra="close">${t('cancel')}</button>${cur ? `<button type="button" class="btn btn-ghost-danger" data-pra="del">${t('del')}</button>` : ''}</div></form>` : adm ? `<div class="tool-row"><button type="button" class="btn btn-gold" data-pra="new">${t('pr_add')}</button></div>` : `<p class="hint">${t('pr_ro')}</p>`;
  box.innerHTML = `${form}${all.length > 4 ? `<div class="inv-filters"><input type="search" class="text-in" id="pr-q" value="${esc(prc.q)}" placeholder="${esc(t('pr_search'))}" aria-label="${esc(t('pr_search'))}" autocomplete="off"></div>` : ''}${all.length > 1 ? ordBar('prices') : ''}<div id="pr-list">${all.length ? priceListHTML(all) : `<p class="clients-empty">${t('pr_empty')}</p>`}</div>`;
}
regOrder('prices', 'name', { name: ['pr_cust', p => p.cust, 1, 'ord_txt'], upd: ['ord_upd', p => p.upd, -1, 'ord_date'] }, () => { $('#pr-list').innerHTML = priceListHTML(); });
function priceListHTML(all = Object.values(OFFICE.prices).sort((a, b) => a.cust.localeCompare(b.cust, locale()))) {
  const q = prc.q.trim().toLowerCase(), l = all.filter(p => !q || `${p.cust} ${p.note}`.toLowerCase().includes(q));
  return ordSort('prices', l).map(p => `<article class="panel pr-card" data-id="${esc(p.id)}"><div><h2>${custLink(p.cust)}</h2><p>${esc(p.note)}</p><small>${esc(p.by ? t('pr_upd_by', { when: ago(p.upd), who: p.by }) : t('pr_upd', { when: ago(p.upd) }))}</small></div>${isAdmin() ? `<button type="button" class="btn btn-sm" data-pra="edit">${t('edit_s')}</button>` : ''}</article>`).join('') || `<p class="clients-empty">${t('pr_none')}</p>`;
}
function savePrice(f) {
  if (!needAdmin()) return;
  const cust = f.cust.value.trim().replace(/\s+/g, ' '), note = f.note.value.trim(), old = OFFICE.prices[prc.edit];
  if (!cust || !note) { toast(t('pr_err'), true); return; }
  const twin = priceNote(cust); if (twin && twin !== old) { toast(t('pr_exists'), true); return; }
  const id = old?.id || 'p' + newId();
  OFFICE.prices[id] = { id, cust, note, by: USER?.name || '', upd: nowIso() };
  saveOffice(); logAct('prices', old ? 'price_edit' : 'price_new', { what: cust, ...(old ? { from: old.note } : {}), to: note });
  prc.edit = null; prc.cust = ''; clearDirty(); renderPrices(); toast(t('pr_saved'));
}

/* ═══ Statistiche ═══ */
const sta = { kind: 'month', at: '', from: '', to: '', by: 'amt', tab: 'sum', q: '' };
const lastDay = (y, m) => localDay(new Date(y, m, 0, 12));   // m: 1–12
function statRange(shift = 0) {
  const [y, m] = sta.at.split('-').map(Number), p2 = n => String(n).padStart(2, '0');
  if (sta.kind === 'all') { const d = ourEntries().map(e => e.ts.slice(0, 10)).sort(); return shift || !d.length ? ['0000-00-00', '0000-00-00'] : [d[0], d[d.length - 1]]; }
  if (sta.kind === 'custom') {
    if (!shift) return [sta.from, sta.to];
    const len = Math.round((Date.parse(sta.to) - Date.parse(sta.from)) / 864e5) + 1, mv = d => new Date(Date.parse(d) - len * 864e5).toISOString().slice(0, 10);
    return [mv(sta.from), mv(sta.to)];
  }
  const size = { month: 1, quarter: 3, year: 12 }[sta.kind], first = Math.floor((m - 1) / size) * size + 1;
  const d = new Date(y, first - 1 + shift * size, 1, 12), a = d.getFullYear(), b = d.getMonth() + 1, z = new Date(a, b - 1 + size - 1, 1, 12);
  return [`${a}-${p2(b)}-01`, lastDay(z.getFullYear(), z.getMonth() + 1)];
}
const inRange = ([a, b]) => ourEntries().filter(e => e.ts.slice(0, 10) >= a && e.ts.slice(0, 10) <= b);
const ST_MEASURE = { amt: [l => sumOf(l, e => e.amt), eur2, 'p_billed'], rcv: [l => sumOf(l, e => e.rcv), eur2, 'p_got'], n: [l => new Set(l.map(e => e.k)).size, intFmt, 'ti_n'], rep: [l => sumOf([...new Map(l.map(e => [e.k, TAKEIN.get(e.k)])).values()], e => e.rep), intFmt, 'ti_rep'] };

function renderStats(parts = []) {
  const box = $('#statistiche-root');
  if (!isAdmin()) { if (USER) location.replace('#/'); return; }
  sta.tab = parts[0] === 'clienti' ? 'cust' : 'sum';
  const today = localDay(); if (!sta.at) Object.assign(sta, { at: today.slice(0, 7), from: today.slice(0, 8) + '01', to: today });
  const range = statRange(), list = inRange(range), prev = inRange(statRange(-1)), [y, m] = range[0].split('-').map(Number);
  const label = sta.kind === 'month' ? monthName(range[0].slice(0, 7)) : sta.kind === 'quarter' ? t('st_q', { q: Math.ceil(m / 3), y }) : String(y);
  const head = `<div class="ti-tabs"><a href="#/statistiche" aria-selected="${sta.tab === 'sum'}">${t('st_sum')}</a><a href="#/statistiche/clienti" aria-selected="${sta.tab === 'cust'}">${t('st_custs')}</a></div><div class="st-bar"><div class="seg" role="group" aria-label="${esc(t('st_kind'))}">${['month', 'quarter', 'year', 'all', 'custom'].map(k => `<button type="button" data-sk="${k}" aria-pressed="${sta.kind === k}">${t('st_' + k)}</button>`).join('')}</div>
    ${sta.kind === 'custom' ? `<div class="st-dates"><input type="date" class="text-in" data-sd="from" value="${sta.from}" aria-label="${esc(t('x_from'))}"><span>–</span><input type="date" class="text-in" data-sd="to" value="${sta.to}" aria-label="${esc(t('x_to'))}"></div>`
    : sta.kind === 'all' ? '' : `<div class="st-nav"><button type="button" class="btn btn-sm" data-ss="-1" aria-label="${esc(t('st_prev'))}">←</button><b>${esc(label)}</b><button type="button" class="btn btn-sm" data-ss="1" aria-label="${esc(t('st_next'))}">→</button></div>`}
    ${sta.tab === 'cust' ? '' : `<label class="st-by"><span>${t('st_measure')}</span><select class="text-in" data-sb>${opts(Object.keys(ST_MEASURE).map(k => [k, t(ST_MEASURE[k][2])]), sta.by)}</select></label>`}</div>`;
  if (!TAKEIN.size) { box.innerHTML = `<div class="panel empty-state"><p>${t('pay_none')}</p><div class="empty-act"><a class="btn btn-gold" href="#/takein">${t('pay_to_ti')}</a></div></div>`; return; }
  const tile = (k, f, fm) => `<div class="tile sm"><span class="tile-l">${t(k)}</span><b class="num">${fm(f(list))}</b><small>${prev.length ? esc(t('st_was', { v: fm(f(prev)) })) : '&nbsp;'}</small></div>`;
  const miss = list.filter(e => e.amt === null).length;
  if (!list.length) { box.innerHTML = head + `<p class="clients-empty">${t('st_none')}</p>`; return; }
  if (sta.tab === 'cust') { box.innerHTML = head + custTableHTML(list); return; }
  const group = (f, name = x => x, src = list) => { const g = new Map(); src.forEach(e => { const k = f(e); if (!g.has(k)) g.set(k, []); g.get(k).push(e); }); const v = ST_MEASURE[sta.by][0]; return [...g].map(([k, l]) => [name(k), l]).sort((a, b) => v(b[1]) - v(a[1]) || b[1].length - a[1].length); };
  const names = custNames(list);
  let custs = group(e => custKey(e.cust), k => names.get(k) || '—');
  if (custs.length > 16) { const rest = custs.slice(15); custs = [...custs.slice(0, 15), [t('st_others', { n: rest.length }), rest.flatMap(x => x[1]), true]]; }
  // andamento: i mesi del periodo, o gli ultimi sei se il periodo è un mese solo
  const last = range[1].slice(0, 7), months = []; let c = range[0].slice(0, 7); if (c === last) { const d = new Date(+last.slice(0, 4), +last.slice(5) - 6, 1, 12); c = localDay(d).slice(0, 7); }
  while (c <= last && months.length < 36) { months.push(c); const d = new Date(+c.slice(0, 4), +c.slice(5), 1, 12); c = localDay(d).slice(0, 7); }
  const all = ourEntries(), firstM = all.map(tiMonth).sort()[0], trend = months.filter(x => x >= firstM && x <= today.slice(0, 7)).map(x => [monthName(x, false), all.filter(e => tiMonth(e) === x && (range[0].slice(0, 7) === last || (e.ts.slice(0, 10) >= range[0] && e.ts.slice(0, 10) <= range[1])))]);
  box.innerHTML = `${head}<div class="tiles">${tile('ti_n', l => l.length, intFmt)}${tile('ti_rep', l => sumOf(l, e => e.rep), intFmt)}${tile('p_billed', l => sumOf(l, e => e.amt), eur2)}${tile('p_got', l => sumOf(l, e => e.rcv), eur2)}${tile('p_due', l => sumOf(l, dueOf), eur2)}</div>
    ${miss ? `<div class="notice st-miss"><p>${t('st_miss', { n: intFmt(miss), t: intFmt(list.length) })}</p><a class="btn btn-sm" href="#/pagamenti/s/noamt">${t('st_miss_b')}</a></div>` : ''}
    <div class="st-grid">${statTable('st_method', group(e => e.pay, k => t(k ? 'p_' + k : 'p_nom'), splitAll(list)), true)}${statTable('st_trend', trend, false, 'st_mth')}${statTable('st_type', group(typeCode))}${statTable('st_who', group(e => cap(e.who)))}${statTable('st_cust', custs, true, 'ti_cust', true)}</div>`;
}
// Tabella con barra: i numeri sono scritti accanto, la barra serve solo a confrontarli
const stRow = k => [ST_MEASURE[k][2], r => ST_MEASURE[k][0](r[1]), -1];
for (const x of ['st_method', 'st_trend', 'st_type', 'st_who', 'st_cust']) regOrder(x, '', { name: ['st_name', r => (x === 'st_trend' ? r.at : r[0]), 1, 'ord_txt'], n: stRow('n'), rep: stRow('rep'), amt: stRow('amt'), rcv: stRow('rcv') }, () => route());
function statTable(title, rows, total = false, first = 'st_name', link = false) {
  rows.forEach((r, i) => { r.at = i; });
  rows = [...ordSort(title, rows.filter(r => !r[2])), ...rows.filter(r => r[2])];
  const [f, fm, lab] = ST_MEASURE[sta.by], max = Math.max(...rows.filter(r => !r[2]).map(r => f(r[1])), 0), cols = ['n', 'rep', 'amt', 'rcv'];
  const cells = l => cols.map(k => `<td class="r${k === sta.by ? ' on' : ''}">${ST_MEASURE[k][1](ST_MEASURE[k][0](l))}</td>`).join('');
  return `<section class="panel st-card"><h2>${t(title)}</h2><div class="st-scroll"><table><thead><tr>${ordTh(title, 'name', t(first))}${cols.map(k => ordTh(title, k, t(ST_MEASURE[k][2]), 'r')).join('')}</tr></thead><tbody>
    ${rows.map(([n, l, rest]) => `<tr title="${esc(`${n} · ${t(lab)}: ${fm(f(l))}`)}"><th scope="row">${link && !rest ? custLink(n) : esc(n)}${rest ? '' : `<span class="bar"><i style="width:${max > 0 ? Math.max(f(l) > 0 ? 1.5 : 0, f(l) / max * 100).toFixed(1) : 0}%"></i></span>`}</th>${cells(l)}</tr>`).join('')}</tbody>${total ? `<tfoot><tr><th scope="row">${t('st_total')}</th>${cells(rows.flatMap(r => r[1]))}</tr></tfoot>` : ''}</table></div></section>`;
}

/* Clienti: cosa hanno fatto, cosa hanno pagato e cosa manca (la scheda di ognuno è in clienti.js).
   Lo stesso cliente può essere scritto con spazi, punti o maiuscole diverse. */
const custNames = list => new Map(list.map(e => [custKey(e.cust), e.cust]));
function custRows(list) {
  const g = new Map(), names = custNames(list), q = custKey(sta.q);
  list.forEach(e => { const k = custKey(e.cust); if (!g.has(k)) g.set(k, []); g.get(k).push(e); });
  return ordSort('stc', [...g].filter(([k]) => !q || k.includes(q)).map(([k, l]) => [k, names.get(k) || '—', l]));
}
regOrder('stc', 'due', { name: ['ti_cust', r => r[1].trim(), 1, 'ord_txt'], n: ['ti_n', r => r[2].length, -1], rep: ['ti_rep', r => sumOf(r[2], e => e.rep), -1], amt: ['p_billed', r => sumOf(r[2], e => e.amt), -1], rcv: ['st_paid', r => sumOf(r[2], e => e.rcv), -1], due: ['st_miss_c', r => sumOf(r[2], dueOf), -1] }, () => { $('#st-custs').innerHTML = custListHTML(inRange(statRange())); }, (a, b) => a[1].localeCompare(b[1], locale()));
const custTableHTML = list => `<div class="inv-filters"><input type="search" class="text-in" id="st-q" value="${esc(sta.q)}" placeholder="${esc(t('st_find'))}" aria-label="${esc(t('st_find'))}" autocomplete="off"></div>${ordBar('stc')}<div id="st-custs">${custListHTML(list)}</div>`;
function custListHTML(list) {
  const rows = custRows(list), all = rows.flatMap(r => r[2]);
  if (!rows.length) return `<p class="clients-empty">${t('ti_none')}</p>`;
  const cells = l => { const d = sumOf(l, dueOf), no = l.filter(e => e.amt === null).length; return `<td class="r">${intFmt(l.length)}</td><td class="r">${intFmt(sumOf(l, e => e.rep))}</td><td class="r">${eur2(sumOf(l, e => e.amt))}${no ? `<small>${no} ${t('st_noamt')}</small>` : ''}</td><td class="r">${eur2(sumOf(l, e => e.rcv))}</td><td class="r ${d ? 'st-due' : ''}">${eur2(d)}</td>`; };
  return `<section class="panel st-card st-full"><div class="st-scroll"><table><thead><tr>${['name', 'n', 'rep', 'amt', 'rcv', 'due'].map(k => ordTh('stc', k, t(ORD.stc.keys[k][0]), k === 'name' ? '' : 'r')).join('')}</tr></thead><tbody>${rows.map(([k, n, l]) => `<tr><th scope="row">${custLink(n)}</th>${cells(l)}</tr>`).join('')}</tbody><tfoot><tr><th scope="row">${t('st_total')} · ${intFmt(rows.length)}</th>${cells(all)}</tr></tfoot></table></div></section>`;
}
function clientDueText(key) {
  const l = splitAll(ourEntries().filter(e => custKey(e.cust) === key).sort(byDate)).filter(e => dueOf(e) > 0);
  return [t('st_copy_h', { c: l[0].cust }), '', ...l.map(e => `• ${e.no || 'Doc ' + e.doc} · ${tiWhen(e)} · ${eur2(dueOf(e))}`), '', `${t('st_total_due')}: ${eur2(sumOf(l, dueOf))}`].join('\n');
}

/* ═══ Eventi ═══ */
const invIndex = el => (el.dataset.fi === undefined ? undefined : Number(el.dataset.fi));
function bindPayRows(box, rowHTML, after = () => {}) {
  const entry = el => TAKEIN.get(el.closest('tr[data-k]')?.dataset.k);
  box.addEventListener('click', e => {
    const m = e.target.closest('[data-pm]'), full = e.target.closest('[data-pa="full"]'), off = e.target.closest('[data-pa="off"]'), fl = e.target.closest('[data-fl]'), inv = e.target.closest('[data-pa="addinv"], [data-pa="delinv"]'), el = m || full || off || fl || inv; if (!el) return;
    const x = entry(el), row = el.closest('tr'), i = invIndex(el), p = i === undefined ? x : x?.fat?.[i]; if (!x || !p) return;
    if (fl) toggleFlag(x, fl.dataset.fl, row, rowHTML);
    else if (inv) {
      const more = inv.dataset.pa === 'addinv';
      if (!more && !emptyInv(p) && !confirm(t('p_del_ask', { n: p.no || i + 1 }))) return;
      setPay(x, { fat: more ? [...invoicesOf(x), newInv()] : x.fat.filter((y, j) => j !== i) });
      const list = row.parentElement; row.outerHTML = rowHTML(x);
      const now = [...list.children].find(r => r.dataset.k === x.k); $$('[data-pi="no"]', now).pop().focus({ preventScroll: true });
      const tl = $('#pay-tiles'); if (tl) tl.innerHTML = payTiles(payFiltered());
    } else { setPay(x, m ? { pay: p.pay === m.dataset.pm ? '' : m.dataset.pm } : off ? { off: isOff(p) ? null : leftOf(p) } : { rcv: p.amt }, i); patchPay(row, x); }
    after();
  });
  box.addEventListener('change', e => {
    const el = e.target; if (!el.dataset.pi) return;
    const x = entry(el), row = el.closest('tr'), k = el.dataset.pi, raw = el.value.trim(), v = k === 'no' ? raw : raw === '' ? null : parseMoney(raw);
    if (Number.isNaN(v) || v < 0) { toast(t('bad_num'), true); patchPay(row, x); return; }
    setPay(x, { [k]: v }, invIndex(el)); patchPay(row, x); after();
  });
  box.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.pi) e.target.blur(); });
}
function bindPayments() {
  const box = $('#pagamenti-root'), file = $('#pay-file');
  bindPayRows(box, payRow);
  bindReview(box);
  file.addEventListener('change', () => { const f = file.files[0]; file.value = ''; if (f) loadFill(f); });
  box.addEventListener('click', e => {
    const w = e.target.closest('[data-xw]'); if (w) { xt.what = w.dataset.xw; box.innerHTML = extractHTML(); return; }
    const a = e.target.closest('[data-pa]'); if (!a) return;
    const list = ['copy', 'xlsx', 'mark'].includes(a.dataset.pa) ? extractRows() : [], rows = splitAll(list);
    switch (a.dataset.pa) {
      case 'more': pay.max += TI_PAGE; $('#pay-list').innerHTML = payListHTML(); break;
      case 'pickfill': file.click(); break;
      case 'split': splitOld(); break;
      case 'ilcopy': markCopies(); break;
      case 'copy': copyText(extractTsv(rows), t('x_copied', { n: intFmt(rows.length) })); break;
      case 'xlsx': saveBlob(xlsxBlob(rows), `${t('x_file')}-${localDay()}.xlsx`); break;
      case 'mark': list.forEach(x => { x.exp = expSig(x); }); saveTakein(); logAct('payments', 'pay_exp', { what: t('x_rows', { n: rows.length }) }); box.innerHTML = extractHTML(); toast(t('x_marked', { n: intFmt(rows.length) })); break;
    }
  });
  box.addEventListener('input', e => {
    if (e.target.id === 'pay-q') { pay.q = e.target.value; pay.max = TI_PAGE; $('#pay-list').innerHTML = payListHTML(); }
    if (e.target.name === 'txt') { const p = parseFill(e.target.value.split(/\r?\n/).map(l => l.split('\t')), false); fill = { ...newFill(), rows: p?.rows || null, badm: p?.badm || 0 }; fillSum(); }
  });
  box.addEventListener('change', e => {
    const el = e.target;
    if (el.dataset.pf) { pay[el.dataset.pf] = el.value; pay.max = TI_PAGE; $('#pay-list').innerHTML = payListHTML(); }
    if (el.dataset.fc) { fill[el.dataset.fc] = el.checked; const go = $('#fill-sum .form-act .btn-gold'), p = fillPlan(), { n } = batchOf(p); go.textContent = n ? t('y_go', { n: intFmt(n) }) : t('save'); go.disabled = !n && !p.same.length; }
    if (el.dataset.xf) { xt[el.dataset.xf] = el.type === 'checkbox' ? el.checked : el.value; box.innerHTML = extractHTML(); }
    if (el.matches('[data-xd]')) loc.set('gcp3_dec', el.value);
    if (el.dataset.xc !== undefined) { const v = el.value.trim(); if (v) OFFICE.typeCodes[el.dataset.xc] = v; else delete OFFICE.typeCodes[el.dataset.xc]; saveOffice(); el.value = codeOf(el.dataset.xc); }
  });

  const pr = $('#prezzi-root');
  pr.addEventListener('input', e => { if (e.target.id === 'pr-q') { prc.q = e.target.value; $('#pr-list').innerHTML = priceListHTML(); } });
  pr.addEventListener('click', e => {
    const a = e.target.closest('[data-pra]'); if (!a || !needAdmin()) return;
    const act = a.dataset.pra;
    if (act === 'del') { const p = OFFICE.prices[prc.edit]; if (!confirm(t('pr_del', { name: p.cust }))) return; delete OFFICE.prices[p.id]; saveOffice(); logAct('prices', 'price_del', { what: p.cust, from: p.note }); toast(t('pr_deleted')); } else if (formDirty() && !confirm(t('confirm_leave'))) return;
    clearDirty(); prc.cust = ''; prc.edit = act === 'new' ? 'new' : act === 'edit' ? a.closest('[data-id]').dataset.id : null; renderPrices();
    if (prc.edit) { const f = $('.pr-form'); f.scrollIntoView({ block: 'nearest' }); (prc.edit === 'new' ? f.cust : f.note).focus(); }
  });

  const st = $('#statistiche-root');
  st.addEventListener('click', e => {
    const k = e.target.closest('[data-sk]'), s = e.target.closest('[data-ss]');
    if (k) { sta.kind = k.dataset.sk; route(); }
    if (s) { sta.at = statRange(Number(s.dataset.ss))[0].slice(0, 7); route(); }
  });
  const custs = () => { $('#st-custs').innerHTML = custListHTML(inRange(statRange())); };
  st.addEventListener('input', e => { if (e.target.id === 'st-q') { sta.q = e.target.value; custs(); } });
  st.addEventListener('change', e => { if (e.target.matches('[data-sb]')) { sta.by = e.target.value; for (const x of ['st_method', 'st_type', 'st_who', 'st_cust']) delete ordState[x]; loc.set(KEY_ORD, JSON.stringify(ordState)); route(); } if (e.target.dataset.sd && isDay(e.target.value)) { sta[e.target.dataset.sd] = e.target.value; if (sta.from > sta.to) sta[e.target.dataset.sd === 'from' ? 'to' : 'from'] = e.target.value; route(); } });
}
