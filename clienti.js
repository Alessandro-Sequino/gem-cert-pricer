'use strict';

/* ═══════════════════════════════════════════════════════════════════════════
   SCHEDE CLIENTI — tutto ciò che si sa di un cliente in una pagina sola
   Unisce entrate e pagamenti (Take-in), listino e link (Clienti), note prezzi,
   preventivi e contatti. Un cliente si riconosce dal nome (custKey): se nel
   listino è scritto in modo diverso, lo si collega a mano dalla scheda.
   ═══════════════════════════════════════════════════════════════════════════ */
Object.assign(I18N.it, {
  title_cliente: 'Clienti · Italy Office', cs_eyebrow: 'Clienti', cs_h1: 'Schede clienti', cs_intro: 'Apri un cliente per vedere entrate, pagamenti, copie, prezzi e contatti.', cs_tab: 'Schede clienti', cs_tab_rates: 'Listini e link',
  cs_all: 'Tutti', cs_due: 'Da incassare', cs_in: 'In ufficio', cs_nocopy: 'Senza la mia copia', cs_noamt: 'Senza importo', cs_noreg: 'Out da registrare', cs_f_all: 'Tutte', cs_show: 'Mostra', cs_copies: 'Copie mancanti', cs_last: 'Ultima entrata', cs_empty: 'Nessun cliente. Compaiono qui appena carichi il Take-in o crei un listino.', cs_gone: 'Non trovo questo cliente.', cs_back: '← Tutti i clienti',
  cs_contacts: 'Contatti e note', cs_phone: 'Telefono', cs_mail: 'Email', cs_ref: 'Referente', cs_addr: 'Indirizzo', cs_vat: 'Partita IVA', cs_note: 'Note', cs_add: 'Aggiungi contatti', cs_no_contacts: 'Nessun contatto salvato.', cs_from_rate: 'dal listino', cs_saved: 'Scheda salvata',
  cs_prices: 'Prezzi e accordi', cs_rate: 'Listino', cs_rate_none: 'Nessun listino collegato', cs_rate_open: 'Apri listino', cs_rate_custom: '{n} prezzi su misura', cs_link: 'Collega a un listino', cs_note_add: 'Aggiungi nota', cs_quotes: 'Preventivi', cs_no_quotes: 'Nessun preventivo.',
  cs_entries: 'Entrate e pagamenti', cs_no_entries: 'Nessuna entrata nel Take-in per questo cliente.', cs_by_m: 'Mese per mese', cs_by_t: 'Per tipo', cs_log: 'Attività recenti', cs_wa_due: 'Invia elenco da pagare', cs_since: 'Cliente dal {a} · ultima entrata {b}', cs_card: 'Apri scheda cliente',
});
Object.assign(I18N.en, {
  title_cliente: 'Clients · Italy Office', cs_eyebrow: 'Clients', cs_h1: 'Client cards', cs_intro: 'Open a client to see receptions, payments, copies, prices and contacts.', cs_tab: 'Client cards', cs_tab_rates: 'Price lists and links',
  cs_all: 'All', cs_due: 'To be received', cs_in: 'In the office', cs_nocopy: 'Without my copy', cs_noamt: 'Without amount', cs_noreg: 'Out to register', cs_f_all: 'All', cs_show: 'Show', cs_copies: 'Missing copies', cs_last: 'Last reception', cs_empty: 'No clients. They appear here as soon as you load the Take-in or create a price list.', cs_gone: 'I can\'t find this client.', cs_back: '← All clients',
  cs_contacts: 'Contacts and notes', cs_phone: 'Phone', cs_mail: 'Email', cs_ref: 'Contact person', cs_addr: 'Address', cs_vat: 'VAT number', cs_note: 'Notes', cs_add: 'Add contacts', cs_no_contacts: 'No contacts saved.', cs_from_rate: 'from the price list', cs_saved: 'Card saved',
  cs_prices: 'Prices and agreements', cs_rate: 'Price list', cs_rate_none: 'No price list linked', cs_rate_open: 'Open price list', cs_rate_custom: '{n} custom prices', cs_link: 'Link to a price list', cs_note_add: 'Add note', cs_quotes: 'Quotes', cs_no_quotes: 'No quotes.',
  cs_entries: 'Receptions and payments', cs_no_entries: 'No receptions in Take-in for this client.', cs_by_m: 'Month by month', cs_by_t: 'By type', cs_log: 'Recent activity', cs_wa_due: 'Send list to pay', cs_since: 'Client since {a} · last reception {b}', cs_card: 'Open client card',
});

const cs = { q: '', f: 'all', key: '', show: 'all', max: TI_PAGE, edit: false };
const custHref = key => '#/cliente/' + encodeURIComponent(key);
const custLink = name => { const k = custKey(name || ''); return k ? `<a class="cust-link" href="${custHref(k)}">${esc(name)}</a>` : esc(name || '—'); };

/* ─── Chi sono i clienti ───────────────────────────────────────────────── */
// senza la forma societaria: «Rossi» nel listino è «ROSSI S.R.L.» nel Take-in
const bareKey = k => k.replace(/ (srls?|spa|snc|sas|s r l s?|s p a|s n c|s a s)$/, '');
const NO_RATE = '-';   // scelta esplicita: nessun listino
function rateFor(key) {
  const id = OFFICE.cards[key]?.rate;
  if (id === NO_RATE) return null;
  const by = f => { const l = RATES.clients.filter(f); return l.length === 1 ? l[0] : null; };
  return RATES.clients.find(c => c.id === id) || by(c => custKey(c.name) === key) || by(c => bareKey(custKey(c.name)) === bareKey(key)) || null;
}
function allCusts() {
  const m = new Map(), used = new Set(), put = (key, name) => { if (key && !m.has(key)) m.set(key, { key, name, list: [], rate: rateFor(key) }); return m.get(key); };
  for (const e of ourEntries().sort(byDate)) { const c = put(custKey(e.cust), e.cust); if (c) { c.list.push(e); c.name = e.cust; } }
  m.forEach(c => { if (c.rate) used.add(c.rate.id); });
  RATES.clients.forEach(c => { if (!used.has(c.id)) put(custKey(c.name), c.name); });
  Object.values(OFFICE.prices).forEach(p => put(custKey(p.cust), p.cust));
  RATES.quotes.forEach(q => { const k = custKey(q.client); if (k && ![...m.values()].some(c => c.rate && custKey(c.rate.name) === k)) put(k, q.client); });
  return [...m.values()];
}
const CS_SHOW = { all: () => true, due: P_STATES.open, in: e => !e.out, noreg: e => e.out && !e.reg, nocopy: P_STATES.nocopy, noamt: P_STATES.noamt };

/* ─── Elenco ───────────────────────────────────────────────────────────── */
const csTabs = on => `<div class="ti-tabs"><a href="#/cliente" aria-selected="${on === 'cards'}">${t('cs_tab')}</a><a href="#/clienti" aria-selected="${on === 'rates'}">${t('cs_tab_rates')}</a></div>`;
function renderCust(parts = []) {
  const box = $('#cliente-root'), key = parts[0] || '';
  $('#view-cliente .page-head').hidden = !!key;
  if (key && parts[1] === 'resoconto' && custEntries(key).length) { if (key !== cs.key) Object.assign(cs, { key, show: 'all', max: TI_PAGE, edit: false }); renderReport(key); return; }
  if (key) { if (key !== cs.key) Object.assign(cs, { key, show: 'all', max: TI_PAGE, edit: false }); box.innerHTML = custSheet(key); return; }
  cs.key = '';
  const sel = (id, list, cur, label) => `<select class="text-in" data-cs="${id}" aria-label="${esc(label)}">${opts(list, cur)}</select>`;
  box.innerHTML = `${csTabs('cards')}<div class="inv-filters"><input type="search" class="text-in" id="cs-q" value="${esc(cs.q)}" placeholder="${esc(t('search_client'))}" aria-label="${esc(t('search_client'))}" autocomplete="off">${fltBtn()}
      ${sel('f', ['all', 'due', 'in', 'nocopy', 'noamt'].map(k => [k, t('cs_' + k)]), cs.f, t('cs_show'))}</div>
    ${ordBar('cust')}<div id="cs-list">${custCards()}</div>`;
}
const csCount = k => c => c.list.filter(CS_SHOW[k]).length;
regOrder('cust', 'last', { last: ['cs_last', c => c.list[c.list.length - 1]?.ts || '', -1, 'ord_date'], name: ['ti_cust', c => c.name.trim(), 1, 'ord_txt'], n: ['ti_n', c => c.list.length, -1], in: ['cs_in', csCount('in'), -1], due: ['p_due', c => sumOf(c.list, dueOf), -1], nocopy: ['cs_copies', csCount('nocopy'), -1] }, () => { $('#cs-list').innerHTML = custCards(); }, (a, b) => a.name.localeCompare(b.name, locale()));
function custCards() {
  const q = custKey(cs.q), all = allCusts();
  const l = ordSort('cust', all.filter(c => (!q || c.key.includes(q) || custKey(c.rate?.name || '').includes(q)) && (cs.f === 'all' || c.list.some(CS_SHOW[cs.f]))));
  if (!l.length) return `<p class="clients-empty">${t(all.length ? 'no_match' : 'cs_empty')}</p>`;
  const n = (c, k) => { const x = c.list.filter(CS_SHOW[k]).length; return x ? intFmt(x) : '—'; };
  return `<section class="panel st-card st-full"><div class="st-scroll"><table class="cs-t"><thead><tr>${ordTh('cust', 'name', `${t('ti_cust')} · ${intFmt(l.length)}`)}${['n', 'in', 'due', 'nocopy', 'last'].map(k => ordTh('cust', k, t(ORD.cust.keys[k][0]), 'r')).join('')}</tr></thead><tbody>${l.map(c => { const d = sumOf(c.list, dueOf); return `<tr><th scope="row"><a href="${custHref(c.key)}">${esc(c.name.trim() || '—')}</a></th><td class="r">${intFmt(c.list.length)}</td><td class="r">${n(c, 'in')}</td><td class="r ${d ? 'st-due' : ''}">${d ? eur2(d) : '—'}</td><td class="r">${n(c, 'nocopy')}</td><td class="r">${c.list.length ? esc(tiWhen(c.list[c.list.length - 1])) : '—'}</td></tr>`; }).join('')}</tbody></table></div></section>`;
}

/* ─── Scheda ───────────────────────────────────────────────────────────── */
const custEntries = key => ourEntries().filter(e => custKey(e.cust) === key).sort((a, b) => byDate(b, a));
function custData(key) {
  const list = custEntries(key), rate = rateFor(key), own = OFFICE.cards[key] || {}, note = priceNote(key);
  const quotes = RATES.quotes.filter(q => { const k = custKey(q.client); return k && (k === key || (rate && k === custKey(rate.name))); }).sort((a, b) => b.n - a.n);
  const name = list[0]?.cust || (rate && custKey(rate.name) === key ? rate.name : '') || note?.cust || quotes[0]?.client || '';
  return { key, list, rate, own, note, quotes, name: name.trim(), phone: own.phone || rate?.phone || '' };
}
function custTiles(l) {
  const tile = (k, v, c = '') => `<div class="tile sm ${c}"><span class="tile-l">${t(k)}</span><b class="num">${v}</b></div>`, due = sumOf(l, dueOf);
  return tile('ti_n', intFmt(l.length)) + tile('ti_rep', intFmt(sumOf(l, e => e.rep))) + tile('p_billed', eur2(sumOf(l, e => e.amt))) + tile('st_paid', eur2(sumOf(l, e => e.rcv))) + tile('st_miss_c', eur2(due), due ? 'is-crit' : '');
}
const custSeg = l => Object.entries(CS_SHOW).map(([k, f]) => [k, l.filter(f).length]).filter(([k, n]) => k === 'all' || n || k === cs.show).map(([k, n]) => `<button type="button" data-cs-show="${k}" aria-pressed="${cs.show === k}">${t(k === 'all' ? 'cs_f_all' : 'cs_' + k)} · ${intFmt(n)}</button>`).join('');
const { cust: _c, ...CSPAY_ORD } = PAY_ORD;
regOrder('cspay', 'date', CSPAY_ORD, () => { $('#cs-rows').innerHTML = custRowsHTML(custEntries(cs.key)); }, newest);
function custRowsHTML(all) {
  const l = ordSort('cspay', all.filter(CS_SHOW[cs.show])), rest = l.length - cs.max;
  if (!l.length) return `<p class="clients-empty">${t(all.length ? 'ti_none' : 'cs_no_entries')}</p>`;
  return `<div class="ti-wrap"><table class="ti pay cs-pay"><thead><tr>${['doc', 'type', 'no', 'amt', 'pay', 'rcv', ''].map(k => ordTh('cspay', k, t(k ? PAY_ORD[k][0] : 'ti_state'))).join('')}</tr></thead><tbody>${l.slice(0, cs.max).map(e => payRow(e, true)).join('')}</tbody></table></div>
    ${rest > 0 ? `<div class="empty-act"><button type="button" class="btn" data-csa="more">${t('ti_more', { n: Math.min(rest, TI_PAGE) })}</button></div>` : ''}`;
}
function contactsHTML(d) {
  const { own, rate } = d;
  if (cs.edit) {
    const inp = (k, x = '') => fieldHTML(t('cs_' + k), `<input class="text-in" name="${k}" maxlength="${CARD_FIELDS[k]}" value="${esc(own[k] || '')}" autocomplete="off" ${x}>`);
    return `<form class="panel form" data-f="card" data-keep><div class="panel-title">${t('cs_contacts')}</div><div class="form-grid">${inp('phone', `inputmode="tel" placeholder="${esc(rate?.phone || '')}"`)}${inp('mail', 'inputmode="email"')}${inp('ref')}${inp('vat')}${fieldHTML(t('cs_addr'), `<input class="text-in" name="addr" maxlength="${CARD_FIELDS.addr}" value="${esc(own.addr || '')}" autocomplete="off">`, '', 'wide')}${fieldHTML(t('cs_note'), `<textarea class="text-in" name="note" rows="3" maxlength="${CARD_FIELDS.note}">${esc(own.note || '')}</textarea>`, '', 'wide')}</div>
      <div class="form-act"><button class="btn btn-gold">${t('save')}</button><button type="button" class="btn" data-csa="close">${t('cancel')}</button></div></form>`;
  }
  const row = (k, v, html = esc(v)) => (v ? `<div><dt>${t('cs_' + k)}</dt><dd>${html}</dd></div>` : '');
  const tel = d.phone && `<a href="tel:${esc(d.phone.replace(/[^\d+]/g, ''))}">${esc(d.phone)}</a>${own.phone ? '' : ` <small>${t('cs_from_rate')}</small>`}`;
  const rows = row('phone', d.phone, tel) + row('mail', own.mail, `<a href="mailto:${esc(encodeURIComponent(own.mail || ''))}">${esc(own.mail || '')}</a>`) + row('ref', own.ref) + row('addr', own.addr) + row('vat', own.vat) + row('note', own.note) + row('rem', own.rem && fmtDay(own.rem));
  return `<div class="panel"><div class="panel-title">${t('cs_contacts')}</div>${rows ? `<dl class="cs-dl">${rows}</dl>` : `<p class="hint">${t('cs_no_contacts')}</p>`}<div class="form-act"><button type="button" class="btn btn-sm" data-csa="edit">${t(rows ? 'edit_s' : 'cs_add')}</button></div></div>`;
}
function pricesHTML({ key, rate, note, quotes }) {
  const n = rate ? overrideCount(rate) : 0, others = RATES.clients.slice().sort((a, b) => a.name.localeCompare(b.name, locale()));
  return `<div class="panel"><div class="panel-title">${t('cs_prices')}</div><dl class="cs-dl">
      <div><dt>${t('cs_rate')}</dt><dd>${rate ? `<span class="tier-chip">${TIERS[rate.tier]}</span> ${TIER_GROUPS.filter(g => g.key in (rate.tiers || {})).map(g => `<span class="cat-chip">${esc(t('grp_s_' + g.key))} ${TIERS[rate.tiers[g.key]]}</span>`).join(' ')} ${n ? `<span class="custom-chip">${esc(t('cs_rate_custom', { n }))}</span>` : ''} <a href="#/clienti/${encodeURIComponent(rate.id)}">${t('cs_rate_open')}</a>${rate.note ? `<small class="blk">${esc(rate.note)}</small>` : ''}` : t('cs_rate_none')}
        ${others.length ? `<select class="text-in cs-rate" data-cs-rate aria-label="${esc(t('cs_link'))}">${opts([[NO_RATE, t('cs_rate_none')], ...others.map(c => [c.id, c.name])], rate?.id || NO_RATE)}</select>` : ''}</dd></div>
      <div><dt>${t('p_note')}</dt><dd class="pre">${note ? esc(note.note) : t('st_no_note')}${isAdmin() ? ` <button type="button" class="linkish" data-csa="note">${t(note ? 'edit_s' : 'cs_note_add')}</button>` : ''}</dd></div>
      <div><dt>${t('cs_quotes')}</dt><dd>${quotes.length ? quotes.slice(0, 8).map(q => `<a class="cs-q" href="#/preventivo" data-cs-quote="${esc(q.id)}">${esc(t('q_n_date', { n: q.n, date: fmtDate(q.date) }))} · ${fmtEur(quoteTotal(q, q.tier))}</a>`).join('') : t('cs_no_quotes')}</dd></div></dl></div>`;
}
// Pulsanti in alto: l'elenco da pagare c'è solo se manca qualcosa
function custActions({ key, list, phone }) {
  const due = list.some(P_STATES.open), tel = normPhone(phone);
  return `${list.length ? `<a class="btn btn-sm" href="${custHref(key)}/resoconto">${t('rp_btn')}</a>` : ''}${tel ? `<a class="btn btn-sm" href="https://wa.me/${tel}" target="_blank" rel="noopener">WhatsApp</a>` : ''}${due ? `<button type="button" class="btn btn-sm" data-csa="copy">${t('st_copy')}</button>${tel ? `<button type="button" class="btn btn-sm btn-gold" data-csa="wa">${t('cs_wa_due')}</button>` : ''}` : ''}`;
}
function custSums(l) {
  const group = f => { const g = new Map(); l.forEach(e => { const k = f(e); if (!g.has(k)) g.set(k, []); g.get(k).push(e); }); return [...g]; };
  const table = (title, first, rows) => `<section class="panel st-card"><h2>${t(title)}</h2><div class="st-scroll"><table class="cs-sum"><thead><tr><th scope="col">${t(first)}</th>${['ti_n', 'ti_rep', 'p_billed', 'st_paid', 'st_miss_c'].map(k => `<th scope="col" class="r">${t(k)}</th>`).join('')}</tr></thead><tbody>${rows.map(([n, x]) => { const m = sumOf(x, dueOf); return `<tr><th scope="row">${esc(n)}</th><td class="r">${intFmt(x.length)}</td><td class="r">${intFmt(sumOf(x, e => e.rep))}</td><td class="r">${eur2(sumOf(x, e => e.amt))}</td><td class="r">${eur2(sumOf(x, e => e.rcv))}</td><td class="r ${m ? 'st-due' : ''}">${m ? eur2(m) : '—'}</td></tr>`; }).join('')}</tbody></table></div></section>`;
  return table('cs_by_m', 'st_mth', group(tiMonth).map(([m, x]) => [monthName(m), x])) + table('cs_by_t', 'st_name', group(typeCode).sort((a, b) => b[1].length - a[1].length));
}
function custSheet(key) {
  const d = custData(key), l = d.list;
  if (!d.name && !Object.keys(d.own).length) return `<a class="back-link" href="#/cliente">${t('cs_back')}</a><p class="clients-empty">${t('cs_gone')}</p>`;
  const mine = USER?.admin && d.name ? logList().filter(e => custKey(e.what || '').includes(key) && e.area !== 'users').slice(0, 8) : [];
  return `<a class="back-link" href="#/cliente">${t('cs_back')}</a><div class="cs-head"><div><h1 class="form-h st-name">${esc(d.name || key)}</h1>${l.length ? `<p class="hint">${esc(t('cs_since', { a: tiWhen(l[l.length - 1]), b: tiWhen(l[0]) }))}</p>` : ''}</div>
      <div class="actions" id="cs-actions">${custActions(d)}</div></div>
    ${l.length ? `<div class="tiles cs-tiles" id="cs-tiles">${custTiles(l)}</div>` : ''}
    <div class="cs-two">${contactsHTML(d)}${pricesHTML(d)}</div>
    <h2 class="cs-h2">${t('cs_entries')}</h2>${l.length ? `<div class="st-bar"><div class="seg" id="cs-seg" role="group" aria-label="${esc(t('cs_show'))}">${custSeg(l)}</div></div>` : ''}${l.length > 1 ? ordBar('cspay') : ''}<div id="cs-rows">${custRowsHTML(l)}</div>
    ${l.length ? `<div class="st-grid cs-sums" id="cs-sums">${custSums(l)}</div>` : ''}
    ${mine.length ? `<div class="panel recent"><div class="panel-title">${t('cs_log')}</div>${mine.map(logRow).join('')}</div>` : ''}`;
}

/* ─── Modifiche ────────────────────────────────────────────────────────── */
function patchCard(key, patch) {
  const c = normCards({ x: { ...OFFICE.cards[key], ...patch } }).x;
  if (c) OFFICE.cards[key] = c; else delete OFFICE.cards[key];
  saveOffice();
}
function setCard(key, patch) {
  patchCard(key, patch); logAct('clients', 'client_edit', { what: custData(key).name || key });
}
function saveCard(f) {
  setCard(cs.key, Object.fromEntries(['phone', 'mail', 'ref', 'addr', 'vat', 'note'].map(k => [k, f.elements[k].value.trim()])));
  cs.edit = false; clearDirty(); renderCust([cs.key]); toast(t('cs_saved'));
}
function bindCusts() {
  const box = $('#cliente-root'), list = () => { $('#cs-list').innerHTML = custCards(); };
  // le righe restano al loro posto anche se escono dal filtro: si aggiorna ciò che sta intorno
  bindPayRows(box, e => payRow(e, true), () => { const d = custData(cs.key), l = d.list; $('#cs-actions').innerHTML = custActions(d); $('#cs-tiles').innerHTML = custTiles(l); $('#cs-seg').innerHTML = custSeg(l); $('#cs-sums').innerHTML = custSums(l); });
  box.addEventListener('input', e => { if (e.target.id === 'cs-q') { cs.q = e.target.value; list(); } });
  box.addEventListener('change', e => {
    const el = e.target;
    if (el.dataset.cs) { cs[el.dataset.cs] = el.value; list(); }
    if (el.matches('[data-cs-rate]')) { setCard(cs.key, { rate: el.value }); renderCust([cs.key]); }
  });
  box.addEventListener('click', e => {
    const s = e.target.closest('[data-cs-show]');
    if (s) { const l = custEntries(cs.key); cs.show = s.dataset.csShow; cs.max = TI_PAGE; $('#cs-seg').innerHTML = custSeg(l); $('#cs-rows').innerHTML = custRowsHTML(l); return; }
    const q = e.target.closest('[data-cs-quote]');
    if (q) { const x = RATES.quotes.find(y => y.id === q.dataset.csQuote); if (!x || (x.id !== QUOTE.id && !canReplaceQuote())) { e.preventDefault(); return; } QUOTE = normQuote(JSON.parse(JSON.stringify(x))); saveQuote(false); return; }
    const a = e.target.closest('[data-csa]'); if (!a) return;
    const d = custData(cs.key);
    switch (a.dataset.csa) {
      case 'more': cs.max += TI_PAGE; $('#cs-rows').innerHTML = custRowsHTML(d.list); break;
      case 'edit': cs.edit = true; renderCust([cs.key]); $('form[data-f="card"] [name="phone"]').focus(); break;
      case 'close': cs.edit = false; clearDirty(); renderCust([cs.key]); break;
      case 'copy': copyText(clientDueText(cs.key), t('st_copied')); break;
      case 'wa': window.open(waLink(d.phone, clientDueText(cs.key)), '_blank', 'noopener'); break;
      case 'note': prc.edit = d.note ? d.note.id : 'new'; prc.cust = d.note ? '' : d.name; location.hash = '#/prezzi'; break;
    }
  });
}
