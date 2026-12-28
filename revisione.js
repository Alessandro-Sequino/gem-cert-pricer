'use strict';

/* ═══════════════════════════════════════════════════════════════════════════
   REVISIONE — le incongruenze tra Excel e app, una per volta
   Si apre da «Confronta con Excel» (pagamenti.js). Ogni scelta si salva subito
   nell'app; ciò che invece va corretto nel file condiviso finisce in un elenco
   da copiare, perché l'app non modifica mai l'Excel.
   ═══════════════════════════════════════════════════════════════════════════ */
Object.assign(I18N.it, {
  rv_p: 'Guardale una per volta: vedi i dati dell\'Excel accanto a quelli dell\'app, scegli quelli giusti o li correggi a mano. Ogni scelta si salva subito.',
  rv_start: 'Esamina una per una · {n}', rv_resume: 'Riprendi · {n} da vedere', rv_redo: 'Rivedi le incongruenze', rv_open: 'Esamina', rv_again: '✓ Rivedi',
  rv_back: '← Torna al confronto', rv_pos: '{i} di {n}', rv_xrow: 'Riga {n}', rv_xrows: 'Righe {n}', rv_no_app: 'Non c\'è nell\'app', rv_no_xl: 'Non c\'è nell\'Excel', rv_right: 'Valore giusto', rv_use: 'Usa questo valore',
  rv_t_conf: 'Valori diversi', rv_t_nodoc: 'Manca il numero DOC', rv_t_miss: 'Non è nel Take-in', rv_t_held: 'Da valutare o scartata', rv_t_extra: 'Manca nell\'Excel', rv_t_twin: 'Riga ripetuta identica', rv_t_fill: 'Da compilare nell\'app',
  rv_h_conf: 'La stessa entrata ha dati diversi. Tocca il valore giusto, oppure scrivilo tu.', rv_h_nodoc: 'Nell\'Excel questa riga non ha il numero di documento. Scrivilo, oppure scegli una delle entrate simili.', rv_h_miss: 'Nessuna entrata ha questo DOC. Se il numero è sbagliato correggilo, altrimenti aggiungi l\'entrata.', rv_h_held: 'L\'entrata c\'è, ma non l\'hai ancora tenuta: finché è così non conta nei totali. Se non è vostra, salta.', rv_h_extra: 'Ha un importo nell\'app, ma nel file non c\'è. Se è giusta, la ritrovi in «Estrai per Excel» tra le righe nuove.', rv_h_twin: 'Nell\'Excel c\'è già una riga uguale a questa, quindi il totale del file la conta due volte.', rv_h_fill: 'L\'entrata è nell\'app senza questi dati: si riempiono con quelli dell\'Excel.',
  rv_diff_c: 'Cliente diverso: controlla che il DOC sia quello giusto.', rv_doc: 'Numero DOC', rv_guess: 'Entrate simili nell\'app', rv_day: 'Data',
  rv_b_xl: 'Giusto l\'Excel', rv_b_app: 'Giusta l\'app', rv_b_form: 'Salva i valori scritti', rv_b_fill: 'Compila e continua', rv_b_held: 'Tieni e continua', rv_b_add: 'Aggiungi e continua', rv_b_link: 'Abbina e continua', rv_b_extra: 'È giusta, continua', rv_b_twin: 'È un doppione', rv_b_both: 'No, sono due importi veri', rv_skip: 'Salta', rv_prev: '← Precedente',
  rv_err_doc: 'Scrivi il numero DOC, oppure premi Salta', rv_err_day: 'Scrivi la data e il cliente', rv_done_h: 'Hai finito', rv_done_p: '{a} sistemate, {b} saltate.', rv_done_x: 'Estrai per Excel',
  rv_fix: 'Da correggere nell\'Excel: {n}', rv_fix_p: 'L\'app non modifica il file condiviso: correggi tu queste righe.', rv_fix_copy: 'Copia elenco', rv_fix_copied: 'Elenco copiato', rv_fix_h: 'Correzioni per l\'Excel dei pagamenti',
  rv_fat: 'Fatture giuste', rv_fat_p: 'Partono da quelle dell\'Excel, se ci sono: correggile qui se serve, poi premi «Salva i valori scritti».', rv_n_doc: 'il DOC giusto è {d}', rv_n_twin: 'è ripetuta, da cancellare', rv_n_add: 'manca nel file, da aggiungere', rv_empty: 'vuoto',
});
Object.assign(I18N.en, {
  rv_p: 'Look at them one at a time: the Excel data sits next to the app\'s, and you choose the right one or correct it by hand. Each choice is saved at once.',
  rv_start: 'Review one by one · {n}', rv_resume: 'Resume · {n} to check', rv_redo: 'Review again', rv_open: 'Review', rv_again: '✓ Again',
  rv_back: '← Back to the comparison', rv_pos: '{i} of {n}', rv_xrow: 'Row {n}', rv_xrows: 'Rows {n}', rv_no_app: 'Not in the app', rv_no_xl: 'Not in Excel', rv_right: 'Right value', rv_use: 'Use this value',
  rv_t_conf: 'Different values', rv_t_nodoc: 'DOC number missing', rv_t_miss: 'Not in Take-in', rv_t_held: 'To review or discarded', rv_t_extra: 'Missing in Excel', rv_t_twin: 'Identical repeated row', rv_t_fill: 'To fill in',
  rv_h_conf: 'The same reception has different data. Tap the right value, or type it.', rv_h_nodoc: 'This Excel row has no document number. Type it, or choose one of the similar receptions.', rv_h_miss: 'No reception has this DOC. If the number is wrong correct it, otherwise add the reception.', rv_h_held: 'The reception is there but you have not kept it yet, so it does not count in the totals. If it is not yours, skip it.', rv_h_extra: 'It has an amount in the app but is not in the file. If it is right, you will find it in “Extract for Excel” among the new rows.', rv_h_twin: 'Excel already has a row identical to this one, so the file counts it twice.', rv_h_fill: 'The reception is in the app without this data: it is filled in from Excel.',
  rv_diff_c: 'Different client: check that the DOC is right.', rv_doc: 'DOC number', rv_guess: 'Similar receptions in the app', rv_day: 'Date',
  rv_b_xl: 'Excel is right', rv_b_app: 'The app is right', rv_b_form: 'Save the typed values', rv_b_fill: 'Fill in and continue', rv_b_held: 'Keep and continue', rv_b_add: 'Add and continue', rv_b_link: 'Match and continue', rv_b_extra: 'It is right, continue', rv_b_twin: 'It is a duplicate', rv_b_both: 'No, both amounts are real', rv_skip: 'Skip', rv_prev: '← Previous',
  rv_err_doc: 'Enter the DOC number, or press Skip', rv_err_day: 'Enter the date and the client', rv_done_h: 'All done', rv_done_p: '{a} settled, {b} skipped.', rv_done_x: 'Extract for Excel',
  rv_fix: 'To correct in Excel: {n}', rv_fix_p: 'The app never changes the shared file: please correct these rows.', rv_fix_copy: 'Copy list', rv_fix_copied: 'List copied', rv_fix_h: 'Corrections for the payments Excel',
  rv_fat: 'Right invoices', rv_fat_p: 'They start from the Excel ones, if any: correct them here if needed, then press “Save the typed values”.', rv_n_doc: 'the right DOC is {d}', rv_n_twin: 'is repeated, to be deleted', rv_n_add: 'missing in the file, to be added', rv_empty: 'empty',
});

/* ─── Elenco delle incongruenze ────────────────────────────────────────── */
const srcOf = r => r.src || [r];
const issueId = r => (r.i === undefined ? 'e' + r.k : 'x' + srcOf(r)[0].i);
function reviewList(p) {
  const L = { conf: p.conf.map(([e, r]) => ({ e, r })), nodoc: p.nodoc.map(r => ({ r })), miss: p.miss.map(r => ({ r })), held: p.held.map(([e, r]) => ({ e, r })), extra: p.extra.map(e => ({ e })), twin: p.twin.map(r => ({ r, e: findEntry(r.doc, r.day) })), fill: p.fill.map(([e, r]) => ({ e, r })) };
  return Object.entries(L).flatMap(([type, l]) => l.map(x => ({ type, id: issueId(x.r || x.e), own: x.r ? srcOf(x.r) : [], doc: x.r?.doc || 0, ...x })));
}
function openReview(id) {
  if (!needAdmin() || !fill.rows) return;
  const list = reviewList(fillPlan()), i = id ? list.findIndex(x => x.id === id) : list.findIndex(x => !fill.seen.has(x.id));
  fill.rev = { list, i: Math.max(0, i) };
  if (location.hash === '#/pagamenti/compila/uno') renderReview(); else location.hash = '#/pagamenti/compila/uno';
}
const fixes = () => [...fill.seen.values()].flatMap(s => s.notes || []);
function fixesHTML() {
  const l = fixes();
  return l.length ? `<section class="panel rv-fix"><h2>${t('rv_fix', { n: intFmt(l.length) })}</h2><p class="hint">${t('rv_fix_p')}</p><ul>${l.map(x => `<li>${esc(x)}</li>`).join('')}</ul><button type="button" class="btn btn-sm" data-rv="copyfix">${t('rv_fix_copy')}</button></section>` : '';
}

/* ─── Una incongruenza ─────────────────────────────────────────────────── */
const RV_LAB = { no: 'p_inv', amt: 'p_amt', pay: 'p_method', rcv: 'p_got' };
const rvText = (k, v) => (!hasVal(v) ? '—' : k === 'pay' ? t('p_' + v) : k === 'no' ? v : eur2(v));
const rowNums = l => t(l.length > 1 ? 'rv_xrows' : 'rv_xrow', { n: l.map(x => x.n).join(', ') });

// Entrate che potrebbero corrispondere a una riga senza DOC o con il DOC sbagliato
function guessEntries(x) {
  const r = mergeRows(x.own), key = custKey(r.cust), taken = new Set(fill.rows.map(y => y.doc)), D = String(r.doc || '');
  const near = d => { const s = String(d); if (!D || s.length !== D.length) return false; const bad = [...s].map((c, i) => (c === D[i] ? -1 : i)).filter(i => i >= 0); return bad.length === 1 || (bad.length === 2 && s[bad[0]] === D[bad[1]] && s[bad[1]] === D[bad[0]]); };
  const out = [];
  for (const e of TAKEIN.values()) {
    if (!e.doc || taken.has(e.doc) || tiClass(e.who) === 'skip') continue;
    const c = custKey(e.cust), gap = r.day ? Math.abs(Date.parse(r.day) - Date.parse(e.ts.slice(0, 10))) / 864e5 : 99;
    const same = c && key && (c === key || (Math.min(c.length, key.length) > 3 && (c.includes(key) || key.includes(c))));
    const s = (same ? 3 : 0) + (gap < 1 ? 2 : gap <= 7 ? 1 : 0) + (r.no && r.no === e.no ? 4 : 0) + (r.amt !== null && r.amt === e.amt ? 2 : 0) + (r.qty && r.qty === e.rep ? 1 : 0) + (near(e.doc) ? 3 : 0);
    if (s >= 4) out.push([s, gap, e]);
  }
  return out.sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, 4).map(o => o[2]);
}
// Cambia il documento a cui è abbinata la riga; altre righe dello stesso DOC si sommano
function pairDoc(x, doc) {
  const rows = [];
  for (const y of [...fill.rows.filter(y => y.doc === doc && !x.own.includes(y)), ...x.own]) if (y.both || !rows.some(z => sameRow(z, y))) rows.push(y);
  rows.sort((a, b) => a.i - b.i);
  x.doc = doc; x.r = doc ? mergeRows(rows) : mergeRows(x.own); x.e = doc ? findEntry(doc, x.r.day) : undefined;
}
// Differenze vere: tutti e due hanno un valore, ma non lo stesso
function clashes(x) {
  if (!x.e || !x.r) return [];
  const l = PAY_KEYS.filter(k => hasVal(x.r[k]) && hasVal(x.e[k]) && x.r[k] !== x.e[k]);
  return !l.length && x.r.fat && hasVal(x.e.amt) && fatSig(x.r.fat) !== fatSig(x.e.fat) ? ['fat'] : l;
}
// Più fatture sulla stessa entrata: una riga da correggere per ognuna
const fatRow = p => `<div class="fe-l"><input class="text-in" data-fe="no" value="${esc(p.no)}" placeholder="${esc(t('p_inv_ph'))}" maxlength="90" autocomplete="off" aria-label="${esc(t('p_inv'))}"><input class="text-in num" data-fe="amt" inputmode="decimal" value="${money(p.amt)}" placeholder="0,00" autocomplete="off" aria-label="${esc(t('p_amt'))}">
    <select class="text-in" data-fe="pay" aria-label="${esc(t('p_method'))}">${opts([['', '—'], ['wire', t('p_wire')], ['cash', t('p_cash')]], p.pay)}</select><input class="text-in num" data-fe="rcv" inputmode="decimal" value="${money(p.rcv)}" placeholder="—" autocomplete="off" aria-label="${esc(t('p_got'))}"><button type="button" class="pf-x" data-fe-del data-rep="${p.rep ?? ''}" title="${esc(t('p_del_inv'))}" aria-label="${esc(t('p_del_inv'))}">×</button></div>`;
const fatEditor = l => `<div class="fe"><span class="fld-l">${t('rv_fat')}</span><p class="hint">${t('rv_fat_p')}</p><div class="fe-l fe-h" aria-hidden="true">${PAY_KEYS.map(k => `<span>${t(RV_LAB[k])}</span>`).join('')}<span></span></div><div class="fe-rows">${l.map(fatRow).join('')}</div><button type="button" class="linkish" data-fe-add>${t('p_add')}</button></div>`;
// Fatture scritte nel modulo; null se un numero non è valido
function readFat(box) {
  const out = [];
  for (const l of $$('.fe-rows .fe-l', box)) {
    const f = k => $(`[data-fe="${k}"]`, l), p = newInv({ no: f('no').value.trim(), pay: f('pay').value, rep: $('[data-fe-del]', l).dataset.rep === '' ? null : Number($('[data-fe-del]', l).dataset.rep) });
    for (const k of ['amt', 'rcv']) {
      const raw = f(k).value.trim(); p[k] = raw === '' ? null : parseMoney(raw);
      if (Number.isNaN(p[k]) || p[k] < 0) { toast(t('bad_num'), true); f(k).focus(); return null; }
    }
    if (!emptyInv(p)) out.push(p);
  }
  return out.length ? out : [newInv()];
}

function renderReview() {
  const box = $('#pagamenti-root'), R = fill.rev;
  if (!R || !isAdmin()) { location.replace('#/pagamenti/compila'); return; }
  $('#view-pagamenti .page-head').hidden = true;
  const x = R.list[R.i];
  if (!x) { box.innerHTML = reviewEndHTML(); return; }
  if (x.r && x.doc && x.type !== 'twin') pairDoc(x, x.doc);   // una riga abbinata prima può essersi aggiunta a questo DOC
  const { r, e, type } = x, bad = clashes(x), ask = type === 'nodoc' || type === 'miss', isNew = ask && !e, seen = fill.seen.get(x.id);
  const many = !!(r?.fat || e?.fat) && type !== 'twin', start = k => (r && hasVal(r[k]) && !bad.includes(k) ? r[k] : e ? e[k] : r[k]);
  const val = (k, v) => (!hasVal(v) ? '' : k === 'no' ? v : money(v));
  const side = (from, src, k) => `<button type="button" class="rv-v" data-rv-use="${from}" data-k="${k}" title="${esc(t('rv_use'))}"${src ? '' : ' disabled'}><small>${t(from === 'xl' ? 'y_xl' : 'y_app')}</small>${esc(src ? rvText(k, src[k]) : '—')}</button>`;
  const field = k => `<div class="rv-f${bad.includes(k) ? ' is-diff' : ''}"><span class="rv-l">${t(RV_LAB[k])}</span>${side('xl', r, k)}${side('app', e, k)}
      ${k === 'pay' ? `<select class="text-in" name="pay" aria-label="${esc(t('p_method'))}">${opts([['', '—'], ['wire', t('p_wire')], ['cash', t('p_cash')]], start(k) || '')}</select>` : `<input class="text-in${k === 'no' ? '' : ' num'}" name="${k}" value="${esc(val(k, start(k)))}"${k === 'no' ? ' maxlength="90"' : ' inputmode="decimal"'} autocomplete="off" aria-label="${esc(t(RV_LAB[k]))}">`}</div>`;
  const who = (title, sub, lines, off) => `<div class="rv-side${off ? ' off' : ''}"><small>${title}</small><b>${esc(sub)}</b>${lines.filter(Boolean).map(l => `<span>${esc(l)}</span>`).join('')}</div>`;
  const xl = r ? who(`${t('y_xl')} · ${rowNums(srcOf(r))}`, r.cust || '—', [r.day && fmtDay(r.day), r.doc && 'Doc ' + r.doc, [r.type, r.qty && t('p_qty', { n: srcOf(r).map(y => y.qty).filter(Boolean).join(' + ') })].filter(Boolean).join(' · '), ...(r.fat || []).map(invText)]) : who(t('y_xl'), t('rv_no_xl'), [], true);
  const app = e ? who(t('y_app'), e.cust || '—', [tiWhen(e), e.doc ? 'Doc ' + e.doc : t('ti_no_doc'), `${typeCode(e)} · ${t('p_qty', { n: e.rep })}`, `${t('ti_who')}: ${cap(e.who)}`, ...(many ? invoicesOf(e).filter(p => !emptyInv(p)).map(invText) : [])]) : who(t('y_app'), t('rv_no_app'), [], true);
  const wrongC = e && r && r.cust && custKey(e.cust) !== custKey(r.cust), near = ask ? guessEntries(x) : [];
  const b = (act, label, cls = '') => `<button type="button" class="btn ${cls}" data-rv="${act}">${t(label)}</button>`;
  const main = type === 'twin' ? b('twin', 'rv_b_twin', 'btn-gold') + b('both', 'rv_b_both')
    : bad.length ? b('xl', 'rv_b_xl') + b('app', 'rv_b_app') + `<button class="btn">${t('rv_b_form')}</button>`
    : `<button class="btn btn-gold">${t({ conf: 'rv_b_form', extra: 'rv_b_extra', fill: 'rv_b_fill', held: 'rv_b_held' }[type] || (isNew ? 'rv_b_add' : 'rv_b_link'))}</button>`;
  box.innerHTML = `<a class="back-link" href="#/pagamenti/compila">${t('rv_back')}</a>
    <form class="panel form rv" data-f="review" data-keep><div class="rv-top"><span>${t('rv_pos', { i: intFmt(R.i + 1), n: intFmt(R.list.length) })}${seen?.st === 'ok' ? ' · ✓' : ''}</span><i style="--p:${((R.i + 1) / R.list.length * 100).toFixed(1)}%"></i></div>
    <h1 class="form-h">${t('rv_t_' + type)}</h1><p class="hint">${t('rv_h_' + type)}</p>
    <div class="rv-sides">${xl}${app}</div>${wrongC ? `<p class="hint warn">${t('rv_diff_c')}</p>` : ''}
    ${ask ? `<div class="form-grid">${fieldHTML(t('rv_doc'), `<input class="text-in" name="doc" inputmode="numeric" maxlength="12" value="${x.doc || ''}" autocomplete="off">`)}${isNew ? fieldHTML(t('rv_day'), `<input class="text-in" type="date" name="day" value="${r.day || ''}">`) + fieldHTML(t('ti_cust'), `<input class="text-in" name="cust" maxlength="120" value="${esc(r.cust)}" autocomplete="off">`, '', 'wide') : ''}</div>
      ${near.length ? `<div class="rv-near"><span class="fld-l">${t('rv_guess')}</span>${near.map(g => `<button type="button" class="btn btn-sm" data-rv-doc="${g.doc}" aria-pressed="${g.doc === x.doc}"><b>${g.doc}</b> ${esc(g.cust)} · ${esc(tiWhen(g))} · ${esc(t('p_qty', { n: g.rep }))}</button>`).join('')}</div>` : ''}` : ''}
    ${many ? `<div class="rv-grid is-cmp"><div class="rv-f rv-h" aria-hidden="true"><span></span><span>${t('y_xl')}</span><span>${t('y_app')}</span></div>${PAY_KEYS.map(k => `<div class="rv-f${bad.includes(k) ? ' is-diff' : ''}"><span class="rv-l">${t(RV_LAB[k])}</span>${[r, e].map(o => `<b>${esc(o ? rvText(k, o[k]) : '—')}</b>`).join('')}</div>`).join('')}</div>${fatEditor(r?.fat || invoicesOf(e))}` : type === 'twin' ? `<div class="rv-grid is-ro">${PAY_KEYS.map(k => `<div class="rv-f"><span class="rv-l">${t(RV_LAB[k])}</span><b>${esc(rvText(k, r[k]))}</b></div>`).join('')}</div>` : `<div class="rv-grid"><div class="rv-f rv-h" aria-hidden="true"><span></span><span>${t('y_xl')}</span><span>${t('y_app')}</span><span>${t('rv_right')}</span></div>${PAY_KEYS.map(field).join('')}</div>`}
    <div class="form-act">${main}</div>
    <div class="rv-nav">${R.i ? b('prev', 'rv_prev', 'btn-sm') : '<span></span>'}${b('skip', 'rv_skip', 'btn-sm')}</div></form>`;
}
function reviewEndHTML() {
  const st = fill.rev.list.map(x => fill.seen.get(x.id)?.st), n = s => intFmt(st.filter(y => y === s).length);
  return `<a class="back-link" href="#/pagamenti/compila">${t('rv_back')}</a><div class="panel form"><h1 class="form-h">${t('rv_done_h')}</h1><p>${t('rv_done_p', { a: n('ok'), b: n('skip') })}</p>
    <div class="form-act"><a class="btn btn-gold" href="#/pagamenti/compila">${t('rv_back')}</a><a class="btn" href="#/pagamenti/estrai">${t('rv_done_x')}</a><button type="button" class="btn" data-rv="prev">${t('rv_prev')}</button></div></div>${fixesHTML()}`;
}
function stepReview(d) {
  fill.rev.i = Math.max(0, fill.rev.i + d); clearDirty(); renderReview();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

/* ─── Scelte ───────────────────────────────────────────────────────────── */
// how: 'xl' = valori dell'Excel, 'app' = valori dell'app, 'form' = quelli scritti nel modulo
function settle(how) {
  const x = fill.rev.list[fill.rev.i], f = $('form[data-f="review"]'); if (!x || !needAdmin()) return;
  const r = x.r, v = { fat: how === 'app' ? x.e.fat : how === 'xl' && r.fat ? r.fat.map(newInv) : null }, box = how === 'form' && $('.fe', f);
  if (box) { v.fat = readFat(box); if (!v.fat) return; }
  else for (const k of PAY_KEYS) {
    if (how === 'form') {
      const raw = f[k].value.trim();
      v[k] = k === 'no' || k === 'pay' ? raw : raw === '' ? null : parseMoney(raw);
      if (Number.isNaN(v[k]) || v[k] < 0) { toast(t('bad_num'), true); f[k].focus(); return; }
    } else v[k] = how === 'xl' && hasVal(r[k]) ? r[k] : x.e[k];
  }
  const notes = [], where = r && `${rowNums(srcOf(r))} · ${r.cust || '—'}`;
  if (x.type === 'nodoc' || x.type === 'miss') {
    if (!x.doc) { toast(t('rv_err_doc'), true); f.doc.focus(); return; }
    if (!x.e) {
      const day = f.day.value, cust = clean(f.cust.value, 120);
      if (!isDay(day) || !cust) { toast(t('rv_err_day'), true); return; }
      x.e = entryFromExcel({ ...r, doc: x.doc, day, cust });
    }
    const wrong = x.own.filter(y => y.doc !== x.doc);
    if (wrong.length) { notes.push(`${rowNums(wrong)} · ${r.cust || '—'}: ${t('rv_n_doc', { d: x.doc })}`); wrong.forEach(y => { y.doc = x.doc; }); }
  }
  const e = x.e, from = payText(e);
  if (!isOurs(e)) { keepHeld(e); logAct('takein', 'ti_keep', { what: tiLabel(e) }); }
  const was = cashOf(e);
  if (v.fat) keepOff(v.fat, invoicesOf(e));
  Object.assign(e, v); if (!e.fat && e.pay === 'mix') e.pay = '';
  syncFat(e); trackCash(e, was, true);
  if (r) {
    // ciò che resta diverso dal file ricompare in «Estrai per Excel» tra le righe modificate
    e.exp = expSig({ ...e, no: r.no || '', amt: r.amt, pay: r.pay || '', rcv: r.rcv, fat: r.fat || null });
    const ch = PAY_KEYS.filter(k => (hasVal(r[k]) ? r[k] : '') !== (hasVal(e[k]) ? e[k] : '')).map(k => `${t(RV_LAB[k])} ${hasVal(r[k]) ? rvText(k, r[k]) : t('rv_empty')} → ${hasVal(e[k]) ? rvText(k, e[k]) : t('rv_empty')}`);
    if (!ch.length && fatSig(r.fat) !== fatSig(e.fat)) ch.push(`${t('y_invs')} ${payText({ ...r, fat: r.fat || null })} → ${payText(e)}`);
    if (ch.length) notes.push(`${where} · Doc ${e.doc}: ${ch.join(', ')}`);
  } else { e.exp = ''; if (hasVal(e.amt)) notes.push(`${tiLabel(e)} · ${tiWhen(e)}: ${t('rv_n_add')}`); }
  saveTakein();
  if (payText(e) !== from) logAct('payments', 'pay', { what: tiLabel(e), from, to: payText(e) });
  fill.seen.set(x.id, { st: 'ok', notes });
  stepReview(1);
}
function reviewAct(act) {
  const R = fill.rev, x = R?.list[R.i];
  switch (act) {
    case 'copyfix': copyText([t('rv_fix_h'), '', ...fixes().map(l => '• ' + l)].join('\n'), t('rv_fix_copied')); break;
    case 'prev': stepReview(-1); break;
    case 'skip': if (fill.seen.get(x.id)?.st !== 'ok') fill.seen.set(x.id, { st: 'skip' }); stepReview(1); break;
    case 'twin': fill.seen.set(x.id, { st: 'ok', notes: [`${rowNums([x.r])} · ${x.r.cust || '—'} · Doc ${x.r.doc}: ${t('rv_n_twin')}`] }); stepReview(1); break;
    // due incassi uguali ma veri: la riga torna a contare e l'importo dell'app diventa la somma
    case 'both': x.own.forEach(y => { y.both = true; }); pairDoc(x, x.r.doc); x.type = !x.e ? 'miss' : isOurs(x.e) ? 'conf' : 'held'; renderReview(); break;
    case 'xl': case 'app': settle(act); break;
  }
}
function bindReview(box) {
  box.addEventListener('click', e => {
    const o = e.target.closest('[data-rv-open]'); if (o) { openReview(o.dataset.rvOpen); return; }
    const a = e.target.closest('[data-rv]'); if (a) { reviewAct(a.dataset.rv); return; }
    const x = fill.rev?.list[fill.rev.i];
    const d = e.target.closest('[data-rv-doc]'); if (d) { pairDoc(x, Number(d.dataset.rvDoc)); renderReview(); return; }
    if (e.target.closest('[data-fe-add]')) { const l = $('.fe-rows', box); l.insertAdjacentHTML('beforeend', fatRow(newInv())); $('[data-fe="no"]', l.lastElementChild).focus(); return; }
    const del = e.target.closest('[data-fe-del]'); if (del) { del.closest('form').setAttribute('data-dirty', ''); del.closest('.fe-l').remove(); return; }
    const u = e.target.closest('[data-rv-use]');
    if (u) { const k = u.dataset.k, v = (u.dataset.rvUse === 'xl' ? x.r : x.e)[k], i = u.closest('form')[k]; i.value = !hasVal(v) ? '' : k === 'no' || k === 'pay' ? v : money(v); }
  });
  box.addEventListener('change', e => {
    if (e.target.name !== 'doc' || !e.target.closest('.rv')) return;
    pairDoc(fill.rev.list[fill.rev.i], Number(e.target.value.replace(/\D/g, '')) || 0); renderReview();
  });
  // Invio nel numero DOC cerca l'entrata, non salva
  box.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.name === 'doc') { e.preventDefault(); e.target.blur(); } });
}
