'use strict';

/* ═══════════════════════════════════════════════════════════════════════════
   TAKE-IN — entrate esportate in Excel dal gestionale dell'azienda
   Il file contiene anche le entrate dell'altra sede. Si legge sul dispositivo:
   le righe di chi non interessa si scartano subito e non vengono mai salvate.
   Ogni nome in «Received By» è: own (nostro), review (da valutare) o skip.
   Un'entrata si riconosce dal «Doc #»: ricaricare un file più recente aggiunge
   le nuove e aggiorna le altre, senza perdere le scelte e gli stati già messi.
   Un Re-Entry con lo stesso numero di una Reception è un'entrata a sé.
   ═══════════════════════════════════════════════════════════════════════════ */
const STORE_TAKEIN = 'gcp3_takein';
const TI_TABS = ['reception', 'reentry', 'other', 'review'];
const TI_PAGE = 100;

let TAKEIN = new Map();   // chiave → entrata

Object.assign(I18N.it, {
  nav_ti: 'Take-in', title_takein: 'Take-in · Italy Office', area_takein: 'Take-in',
  ti_eyebrow: 'Entrate', ti_h1: 'Take-in', ti_intro: 'Le entrate della nostra sede, prese dall\'Excel «Take-In Details».',
  ti_load: '⬆ Carica Excel', ti_reception: 'Reception', ti_reentry: 'Re-Entry', ti_other: 'Altro', ti_review: 'Da valutare',
  ti_empty_h: 'Nessuna entrata caricata', ti_empty: 'Scarica l\'Excel «Take-In Details» e caricalo qui: l\'app tiene solo le entrate della nostra sede.',
  ti_reading: 'Leggo il file…', ti_bad: 'Non riconosco questo file: serve l\'Excel «Take-In Details» (.xlsx).', ti_old: 'Questo browser è troppo vecchio per leggere i file Excel: aggiornalo.',
  ti_prev_h: 'Controlla prima di caricare', ti_prev_p: '{n} righe lette, dal {a} al {b}.', ti_names: 'Chi tenere', ti_names_p: 'Scegli per ogni nome. L\'app ricorda la scelta per i prossimi file. Le righe scartate non vengono salvate: se cambi idea, ricarica il file.',
  ti_own: 'Nostro', ti_rev: 'Da valutare', ti_skip: 'Scarta', ti_new_name: 'nome nuovo',
  ti_sum: '<b>{own}</b> nostre · <b>{rev}</b> da valutare · {skip} scartate', ti_diff: '{a} nuove, {u} aggiornate, {s} già presenti e uguali.', ti_bad_rows: '{n} righe senza una data leggibile, saltate.',
  ti_gone: 'Togli anche {n} entrate dello stesso periodo che non sono più nel file', ti_gone_p: 'Spunta solo se hai scaricato il periodo completo, senza altri filtri.',
  ti_go: 'Carica {n} entrate', ti_go0: 'Salva', ti_done: 'File caricato: {a} nuove, {u} aggiornate',
  ti_search: 'Cerca doc, cliente, memo…', ti_all_who: 'Tutti', ti_who: 'Ricevuto da', ti_all_months: 'Tutto il periodo', ti_month: 'Mese', ti_all_kind: 'Tutti i tipi', ti_kind: 'Tipo', ti_all_prog: 'Tutti i programmi', ti_prog: 'Programma',
  ti_n: 'Entrate', ti_rep: 'Report', ti_st: 'Pietre', ti_wt: 'Carati', ti_date: 'Data', ti_doc: 'Doc', ti_cust: 'Cliente', ti_item: 'Articolo', ti_no_doc: 'senza n.', ti_memo: 'Memo', ti_pk: 'Pacchetti',
  ti_none: 'Nessuna entrata con questi filtri.', ti_more: 'Mostra altre {n}',
  ti_st_todo: 'Da decidere', ti_st_keep: 'Tenute', ti_st_drop: 'Scartate', ti_state: 'Stato', ti_keep: 'Tieni', ti_drop: 'Scarta', ti_undo: 'Ripensaci', ti_kept: 'tenuta', ti_drop_all: 'Scarta tutte le {n} mostrate', ti_drop_conf: 'Scartare tutte le {n} entrate mostrate con questi filtri? Restano recuperabili in «Scartate».',
  ti_review_p: 'Entrate di {who}. Quelle che tieni compaiono insieme alle nostre in Reception, Re-Entry o Altro.', ti_review_ro: 'Solo l\'amministratore può decidere quali tenere.', ti_names_ro: 'Solo l\'amministratore può cambiare queste scelte.', ti_review_none: 'Non hai indicato nessun nome da valutare: lo scegli quando carichi un file.',
  ti_in: 'In ufficio', ti_out: 'Fuori', ti_reg: 'Out a sistema', ti_inv: 'Mia copia', ti_reg_on: 'Out registrato', ti_inv_on: 'Mia copia stampata', ti_b_all: 'Tutto concluso',
  ti_fl_all: 'Tutti gli stati', ti_fl_in: 'In ufficio', ti_fl_noreg: 'Fuori, out da registrare', ti_fl_noinv: 'Manca la mia copia', ti_fl_done: 'Concluse',
  ti_bulk: 'Aggiorna insieme le {n} mostrate', ti_bulk_conf: 'Segnare «{w}» su {n} entrate? Vale per tutte quelle che rispettano i filtri attivi.', ti_undo_p: 'Hai aggiornato {n} entrate insieme.', ti_undo_b: 'Annulla modifica',
  ti_dup: '{n} doppioni nel file, contati una volta sola.', act_ti_flag: 'ha aggiornato lo stato di', act_ti_unbulk: 'ha annullato l\'aggiornamento di',
  cp_p: '<strong>{n} entrate</strong> hanno il segno «Mia copia» perché prima l\'app lo metteva da sola quando scrivevi il numero di fattura. Ora lo metti solo tu. Quelle che risultano toccate a mano non sono comprese.', cp_clear: 'Togli il segno a queste {n}', cp_keep: 'Lascia com\'è', cp_conf: 'Togliere il segno «Mia copia» a {n} entrate? Poi lo rimetti solo dove la copia ce l\'hai davvero.', cp_done: 'Segno tolto a {n} entrate', cp_t: 'Copia fisica della fattura per te, non quella data al cliente',
  ti_last: 'Ultimo file caricato {when} da {who} · entrate fino al {d}',
  act_ti_import: 'ha caricato', act_ti_keep: 'ha tenuto', act_ti_drop: 'ha scartato', act_ti_undo: 'ha rimesso da valutare', ti_n_rows: '{n} entrate',
});
Object.assign(I18N.en, {
  nav_ti: 'Take-in', title_takein: 'Take-in · Italy Office', area_takein: 'Take-in',
  ti_eyebrow: 'Receptions', ti_h1: 'Take-in', ti_intro: 'Our office\'s receptions, taken from the “Take-In Details” Excel file.',
  ti_load: '⬆ Load Excel', ti_reception: 'Reception', ti_reentry: 'Re-Entry', ti_other: 'Other', ti_review: 'To review',
  ti_empty_h: 'No receptions loaded', ti_empty: 'Download the “Take-In Details” Excel file and load it here: the app keeps only our office\'s receptions.',
  ti_reading: 'Reading the file…', ti_bad: 'File not recognised: the “Take-In Details” Excel file (.xlsx) is needed.', ti_old: 'This browser is too old to read Excel files: please update it.',
  ti_prev_h: 'Check before loading', ti_prev_p: '{n} rows read, from {a} to {b}.', ti_names: 'Who to keep', ti_names_p: 'Choose for each name. The app remembers it for the next files. Discarded rows are not saved: if you change your mind, load the file again.',
  ti_own: 'Ours', ti_rev: 'To review', ti_skip: 'Discard', ti_new_name: 'new name',
  ti_sum: '<b>{own}</b> ours · <b>{rev}</b> to review · {skip} discarded', ti_diff: '{a} new, {u} updated, {s} already there and unchanged.', ti_bad_rows: '{n} rows without a readable date, skipped.',
  ti_gone: 'Also remove {n} receptions of the same period that are no longer in the file', ti_gone_p: 'Tick only if you downloaded the whole period with no other filters.',
  ti_go: 'Load {n} receptions', ti_go0: 'Save', ti_done: 'File loaded: {a} new, {u} updated',
  ti_search: 'Search doc, client, memo…', ti_all_who: 'Everyone', ti_who: 'Received by', ti_all_months: 'Whole period', ti_month: 'Month', ti_all_kind: 'All types', ti_kind: 'Type', ti_all_prog: 'All programs', ti_prog: 'Program',
  ti_n: 'Receptions', ti_rep: 'Reports', ti_st: 'Stones', ti_wt: 'Carats', ti_date: 'Date', ti_doc: 'Doc', ti_cust: 'Client', ti_item: 'Item', ti_no_doc: 'no number', ti_memo: 'Memo', ti_pk: 'Packets',
  ti_none: 'No receptions match these filters.', ti_more: 'Show {n} more',
  ti_st_todo: 'To decide', ti_st_keep: 'Kept', ti_st_drop: 'Discarded', ti_state: 'Status', ti_keep: 'Keep', ti_drop: 'Discard', ti_undo: 'Undo', ti_kept: 'kept', ti_drop_all: 'Discard all {n} shown', ti_drop_conf: 'Discard all {n} receptions shown with these filters? You can recover them under “Discarded”.',
  ti_review_p: 'Receptions by {who}. The ones you keep appear with ours in Reception, Re-Entry or Other.', ti_review_ro: 'Only the administrator can decide which ones to keep.', ti_names_ro: 'Only the administrator can change these choices.', ti_review_none: 'No name is set to be reviewed: choose it when you load a file.',
  ti_in: 'In the office', ti_out: 'Out', ti_reg: 'Out in system', ti_inv: 'My copy', ti_reg_on: 'Out registered', ti_inv_on: 'My copy printed', ti_b_all: 'All completed',
  ti_fl_all: 'All statuses', ti_fl_in: 'In the office', ti_fl_noreg: 'Out, to be registered', ti_fl_noinv: 'My copy missing', ti_fl_done: 'Completed',
  ti_bulk: 'Update all {n} shown together', ti_bulk_conf: 'Mark “{w}” on {n} receptions? This applies to all those matching the active filters.', ti_undo_p: 'You updated {n} receptions together.', ti_undo_b: 'Undo change',
  ti_dup: '{n} duplicates in the file, counted once.', act_ti_flag: 'updated the status of', act_ti_unbulk: 'undid the update of',
  cp_p: '<strong>{n} receptions</strong> are marked “My copy” because the app used to set it by itself when you typed the invoice number. From now on only you set it. The ones you marked by hand are not included.', cp_clear: 'Remove the mark from these {n}', cp_keep: 'Leave as is', cp_conf: 'Remove the “My copy” mark from {n} receptions? Then set it again only where you really have the copy.', cp_done: 'Mark removed from {n} receptions', cp_t: 'Printed copy of the invoice for yourself, not the one given to the client',
  ti_last: 'Last file loaded {when} by {who} · receptions up to {d}',
  act_ti_import: 'loaded', act_ti_keep: 'kept', act_ti_drop: 'discarded', act_ti_undo: 'put back for review', ti_n_rows: '{n} receptions',
});

/* ─── Lettura del file .xlsx (zip + XML), senza librerie ───────────────── */
async function unzip(buf) {
  if (typeof DecompressionStream !== 'function') throw new Error(t('ti_old'));
  const v = new DataView(buf), files = {};
  let p = buf.byteLength - 22;
  while (p >= 0 && v.getUint32(p, true) !== 0x06054b50) p--;
  if (p < 0) throw new Error(t('ti_bad'));
  let at = v.getUint32(p + 16, true);
  for (let n = v.getUint16(p + 10, true); n > 0 && v.getUint32(at, true) === 0x02014b50; n--) {
    const nl = v.getUint16(at + 28, true), name = new TextDecoder().decode(new Uint8Array(buf, at + 46, nl));
    files[name] = { method: v.getUint16(at + 10, true), size: v.getUint32(at + 20, true), at: v.getUint32(at + 42, true) };
    at += 46 + nl + v.getUint16(at + 30, true) + v.getUint16(at + 32, true);
  }
  return {
    names: Object.keys(files),
    text: async name => {
      const f = files[name]; if (!f) return '';
      const start = f.at + 30 + v.getUint16(f.at + 26, true) + v.getUint16(f.at + 28, true);
      const raw = new Uint8Array(buf, start, f.size);
      return new TextDecoder().decode(f.method === 0 ? raw : await pipeBytes(raw, new DecompressionStream('deflate-raw')));
    },
  };
}
const unxml = s => s.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(\w+));/gi, (m, h, d, n) => (h ? String.fromCodePoint(parseInt(h, 16)) : d ? String.fromCodePoint(Number(d)) : { amp: '&', lt: '<', gt: '>', quot: '"', apos: '\'' }[n] ?? m));
const texts = x => [...x.matchAll(/<(?:\w+:)?t(?:\s[^>]*)?>([^<]*)<\/(?:\w+:)?t>/g)].map(m => unxml(m[1])).join('');

// Restituisce le righe del foglio come oggetti { A: valore, B: valore… }
function sheetRows(xml, shared) {
  const out = [];
  for (const [, at, body] of xml.matchAll(/<(?:\w+:)?row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:\w+:)?row>)/g)) {
    const row = {};
    Object.defineProperty(row, 'n', { value: Number(at.match(/\br="(\d+)"/)?.[1]) || out.length + 1 });   // numero di riga in Excel
    for (const [, attrs, inner = ''] of (body || '').matchAll(/<(?:\w+:)?c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/(?:\w+:)?c>)/g)) {
      const col = attrs.match(/\br="([A-Z]+)\d+"/)?.[1], type = attrs.match(/\bt="(\w+)"/)?.[1];
      if (!col) continue;
      const val = inner.match(/<(?:\w+:)?v(?:\s[^>]*)?>([^<]*)</)?.[1] ?? '';
      row[col] = type === 'inlineStr' ? texts(inner) : type === 's' ? shared[Number(val)] ?? '' : unxml(val);
    }
    out.push(row);
  }
  return out;
}

/* ─── Da righe Excel a entrate ─────────────────────────────────────────── */
const TI_COLS = { doc: 'doc #', memo: 'memo no/sku', cust: 'customer name', prog: 'program name', kind: 'reception type', item: 'item type', ts: 'reception date', rep: 'no of reports', st: 'no of stones', pk: 'no of pkts', wt: 'total weight', who: 'received by', com: 'grading comment' };
const TI_MUST = ['doc', 'cust', 'kind', 'ts', 'who'];
const clean = (s, n) => str(s, 400).replace(/\s+/g, ' ').trim().slice(0, n);
const tiNum = s => { const v = Number(s); return Number.isFinite(v) && s !== '' ? v : 0; };

// «31/08/2026 12:22 PM» → «2026-08-31T12:22»; accetta anche le date numeriche di Excel
function tiDate(s) {
  const m = String(s).trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::\d{2})?\s*([AP]M)?)?$/i);
  if (m) {
    const day = parseDay(`${m[1]}/${m[2]}/${m[3]}`); if (!day) return null;
    let h = Number(m[4] || 0); const pm = (m[6] || '').toUpperCase();
    if (pm) h = h % 12 + (pm === 'PM' ? 12 : 0);
    return `${day}T${String(h).padStart(2, '0')}:${m[5] || '00'}`;
  }
  const n = Number(s);
  return n > 30000 && n < 80000 ? new Date(Math.round((n - 25569) * 864e5)).toISOString().slice(0, 16) : null;
}
function hash36(s) { let a = 5381, b = 52711; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = (a * 33 ^ c) >>> 0; b = (b * 31 + c) >>> 0; } return a.toString(36) + b.toString(36); }

const tiKind = e => (/^reception$/i.test(e.kind) ? 'reception' : /^re-?entry$/i.test(e.kind) ? 'reentry' : 'other');
// Le «non certification» hanno tutte Doc # 0: si riconoscono dal contenuto
const tiKey = e => (e.doc ? `d${e.doc}${tiKind(e) === 'reentry' ? 'r' : ''}` : 'z' + hash36([e.ts, e.who, e.cust, e.kind, e.prog].join('|')));

async function readTakein(file) {
  const zip = await unzip(await file.arrayBuffer());
  const shared = [...(await zip.text('xl/sharedStrings.xml')).matchAll(/<(?:\w+:)?si>([\s\S]*?)<\/(?:\w+:)?si>/g)].map(m => texts(m[1]));
  for (const name of zip.names.filter(n => /^xl\/worksheets\/[^/]+\.xml$/.test(n)).sort()) {
    const rows = sheetRows(await zip.text(name), shared);
    let cols = null, at = -1;
    for (let i = 0; i < Math.min(rows.length, 30) && !cols; i++) {
      const found = {};
      for (const [c, v] of Object.entries(rows[i])) for (const [k, label] of Object.entries(TI_COLS)) if (clean(v, 60).toLowerCase() === label) found[k] = c;
      if (TI_MUST.every(k => found[k])) { cols = found; at = i; }
    }
    if (!cols) continue;
    const out = new Map(), dup = []; let bad = 0;
    for (const r of rows.slice(at + 1)) {
      const g = k => r[cols[k]] ?? '', who = clean(g('who'), 40).toLowerCase();
      if (!who || !/^\d+$/.test(String(g('doc')).trim())) continue;   // totali e righe vuote
      const ts = tiDate(g('ts')); if (!ts) { bad++; continue; }
      const e = { doc: Number(g('doc')), ts, who, kind: clean(g('kind'), 60), prog: clean(g('prog'), 60), item: clean(g('item'), 40), cust: clean(g('cust'), 120), memo: clean(g('memo'), 60), rep: tiNum(g('rep')), st: tiNum(g('st')), pk: tiNum(g('pk')), wt: tiNum(g('wt')), com: clean(g('com'), 200), ...tiMine() };
      const k = tiKey(e);
      if (out.has(k)) dup.push(who);   // stesso documento due volte: se ne tiene uno
      out.set(k, { k, ...e });
    }
    if (out.size) return { file: file.name, rows: [...out.values()], dup, bad };
  }
  throw new Error(t('ti_bad'));
}

/* ─── Archivio: un documento per mese, così online costa poche letture ─── */
const TI_FIELDS = ['doc', 'ts', 'who', 'kind', 'prog', 'item', 'cust', 'memo', 'rep', 'st', 'pk', 'wt', 'com', 'dec', 'out', 'reg', 'inv', 'no', 'amt', 'pay', 'rcv', 'exp', 'fat', 'off'];
const tiMine = e => ({ dec: e?.dec || '', out: e?.out || '', reg: e?.reg || '', inv: e?.inv || '', no: e?.no || '', amt: e?.amt ?? null, pay: e?.pay || '', rcv: e?.rcv ?? null, exp: e?.exp || '', fat: e?.fat || null, off: e?.off ?? null });   // ciò che si decide nell'app
const TI_NUMS = ['doc', 'rep', 'st', 'pk', 'wt'];
const tiPack = e => TI_FIELDS.map(f => (f === 'fat' ? fatPack(e.fat) : e[f] ?? ''));
function tiUnpack(k, a) {
  if (!Array.isArray(a) || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(a[1])) return null;
  const e = { k };
  TI_FIELDS.forEach((f, i) => { e[f] = TI_NUMS.includes(f) ? Number(a[i]) || 0 : String(a[i] ?? ''); });
  if (!['', 'k', 'x'].includes(e.dec)) e.dec = '';
  for (const f of ['out', 'reg', 'inv']) e[f] = e[f] ? '1' : '';
  for (const f of ['amt', 'rcv', 'off']) e[f] = numOrNull(e[f]);
  if (!['', 'wire', 'cash'].includes(e.pay)) e.pay = '';
  e.fat = fatUnpack(e.fat); syncFat(e);
  if (e.doc) e.k = tiKey(e);
  return e;
}
const tiMonth = e => e.ts.slice(0, 7);
function takeinDocs() {
  const out = {};
  for (const e of TAKEIN.values()) (out['app/ti-' + tiMonth(e)] ||= {})[e.k] = tiPack(e);
  return out;
}
// merge: al primo collegamento le entrate presenti solo qui si aggiungono a quelle online
function applyTakein(month, data, merge = false) {
  if (!merge) for (const e of [...TAKEIN.values()]) if (tiMonth(e) === month) TAKEIN.delete(e.k);
  for (const [k, a] of Object.entries(data || {})) { const e = tiUnpack(k, a); if (e) TAKEIN.set(e.k, e); }
}
const takeinExport = () => Object.fromEntries([...TAKEIN.values()].map(e => [e.k, tiPack(e)]));
function takeinImport(d) { TAKEIN = new Map(); for (const [k, a] of Object.entries(d || {})) { const e = tiUnpack(k, a); if (e) TAKEIN.set(e.k, e); } storeTakein(); }
function loadTakein() { try { takeinImport(JSON.parse(localStorage.getItem(STORE_TAKEIN) || '{}')); } catch (e) { TAKEIN = new Map(); } }
function storeTakein() {
  try { localStorage.setItem(STORE_TAKEIN, JSON.stringify(takeinExport())); return true; }
  catch (e) { console.error('Take-in non salvato', e); toast(t('full_err'), true); return false; }
}
function saveTakein() { storeTakein(); saveOffice(); }

/* ─── Chi è nostro ─────────────────────────────────────────────────────── */
const tiClass = who => OFFICE.tiNames[who] || (OFFICE.users.some(u => u.name.trim().toLowerCase() === who) ? 'own' : 'skip');
const isOurs = e => { const c = tiClass(e.who); return c === 'own' || (c === 'review' && e.dec === 'k'); };
const cap = s => s.replace(/(^|\s)\S/g, c => c.toUpperCase());

/* ─── Pagina ───────────────────────────────────────────────────────────── */
const ti = { tab: 'reception', q: '', who: '', month: '', kind: '', prog: '', state: 'todo', flag: '', max: TI_PAGE, load: null, undo: null };
const ctFmt = v => v.toLocaleString(locale(), { minimumFractionDigits: 2, maximumFractionDigits: 3, useGrouping: 'always' });
const intFmt = v => v.toLocaleString(locale(), { useGrouping: 'always' });
const tiWhen = e => new Date(e.ts).toLocaleDateString(locale(), { day: '2-digit', month: '2-digit', year: 'numeric' });

const tiInTab = (tab, e) => (tab === 'review' ? tiClass(e.who) === 'review' : isOurs(e) && tiKind(e) === tab);
const tiState = e => ({ k: 'keep', x: 'drop' }[e.dec] || 'todo');
function tiFiltered(skip = '') {
  const q = ti.q.trim().toLowerCase();
  return [...TAKEIN.values()].filter(e => tiInTab(ti.tab, e) && (ti.tab !== 'review' || skip === 'state' || tiState(e) === ti.state)
    && (!ti.who || skip === 'who' || e.who === ti.who) && (!ti.month || skip === 'month' || tiMonth(e) === ti.month)
    && (!ti.kind || skip === 'kind' || e.kind === ti.kind) && (!ti.prog || skip === 'prog' || e.prog === ti.prog)
    && (!ti.flag || ti.tab === 'review' || tiFlagOk[ti.flag](e))
    && (!q || `${e.doc} ${e.cust} ${e.memo} ${e.com}`.toLowerCase().includes(q)))
    .sort((a, b) => (a.ts < b.ts ? 1 : a.ts > b.ts ? -1 : b.doc - a.doc));
}
regOrder('ti', 'date', { date: ['ti_date', e => e.ts, -1, 'ord_date'], doc: ['ti_doc', e => e.doc || null, -1], cust: ['ti_cust', e => e.cust.trim(), 1, 'ord_txt'], prog: ['ti_prog', e => e.prog, 1, 'ord_txt'], rep: ['ti_rep', e => e.rep, -1], st: ['ti_st', e => e.st, -1], wt: ['ti_wt', e => e.wt, -1] }, () => { ti.max = TI_PAGE; $('#ti-list').innerHTML = tiListHTML(); });

function renderTakein(parts = []) {
  const box = $('#takein-root');
  if (TI_TABS.includes(parts[0]) && parts[0] !== ti.tab) Object.assign(ti, { tab: parts[0], who: '', kind: '', prog: '', state: 'todo', flag: '', max: TI_PAGE, undo: null });
  if (ti.load) { box.innerHTML = tiPreviewHTML(); tiPreviewSum(); return; }
  const loadBtn = `<button type="button" class="btn btn-gold" data-ta="pick">${t('ti_load')}</button>`;
  if (!TAKEIN.size) { box.innerHTML = `<div class="panel empty-state"><h2>${t('ti_empty_h')}</h2><p>${t('ti_empty')}</p><div class="empty-act">${loadBtn}</div></div>`; return; }
  const all = [...TAKEIN.values()], last = OFFICE.tiLast;
  const count = k => (k === 'review' ? all.filter(e => tiInTab(k, e) && !e.dec).length : all.filter(e => tiInTab(k, e)).length);
  box.innerHTML = `${copyNoticeHTML()}<div class="tool-row">${loadBtn}</div>
    ${last ? `<p class="inv-last">${esc(t('ti_last', { when: ago(last.ts), who: last.by || t('log_noname'), d: fmtDay(last.to) }))}</p>` : ''}
    <div class="ti-tabs" role="tablist">${TI_TABS.map(k => `<a role="tab" aria-selected="${ti.tab === k}" href="#/takein/${k}">${t('ti_' + k)} <span>${intFmt(count(k))}</span></a>`).join('')}</div>
    <div id="ti-body">${tiBodyHTML()}</div>`;
}

const uniq = (list, f) => [...new Set(list.map(f))].filter(Boolean).sort((a, b) => a.localeCompare(b, locale()));
function tiBodyHTML() {
  const review = ti.tab === 'review';
  const reviewers = Object.keys(OFFICE.tiNames).filter(n => OFFICE.tiNames[n] === 'review');
  if (review && !reviewers.length) return `<p class="clients-empty">${t('ti_review_none')}</p>`;
  // ogni filtro elenca solo i valori che danno risultati con gli altri filtri attivi
  const vals = k => { const f = { who: e => e.who, month: tiMonth, kind: e => e.kind, prog: e => e.prog }[k], v = uniq(tiFiltered(k), f); if (ti[k] && !v.includes(ti[k])) v.push(ti[k]); return v; };
  const sel = (k, all, label = x => x) => `<select class="text-in" data-tf="${k}" aria-label="${esc(t('ti_' + k))}">${opts([['', t(all)], ...(k === 'month' ? vals(k).reverse() : vals(k)).map(v => [v, label(v)])], ti[k])}</select>`;
  const mName = m => cap(new Date(m + '-15T12:00:00').toLocaleDateString(locale(), { month: 'long', year: 'numeric' }));
  return `${review ? `<p class="hint">${esc(t('ti_review_p', { who: reviewers.map(cap).join(', ') }))}${isAdmin() ? '' : ' ' + t('ti_review_ro')}</p>
      <div class="seg ti-state" role="group" aria-label="${esc(t('ti_state'))}">${['todo', 'keep', 'drop'].map(s => `<button type="button" data-ts="${s}" aria-pressed="${ti.state === s}">${t('ti_st_' + s)} · ${tiFiltered('state').filter(e => tiState(e) === s).length}</button>`).join('')}</div>` : ''}
    <div class="inv-filters"><input type="search" class="text-in" id="ti-q" value="${esc(ti.q)}" placeholder="${esc(t('ti_search'))}" aria-label="${esc(t('ti_search'))}" autocomplete="off">${fltBtn()}
      ${sel('month', 'ti_all_months', mName)}${review && reviewers.length < 2 ? '' : sel('who', 'ti_all_who', cap)}${review || ti.tab === 'other' ? sel('kind', 'ti_all_kind') : ''}${sel('prog', 'ti_all_prog')}${review ? '' : `<select class="text-in" data-tf="flag" aria-label="${esc(t('ti_state'))}">${opts([['', t('ti_fl_all')], ...Object.keys(tiFlagOk).map(k => [k, t('ti_fl_' + k)])], ti.flag)}</select>`}</div>
    ${ordBar('ti')}<div id="ti-list">${tiListHTML()}</div>`;
}

// Stato di un'entrata: dove si trova e cosa resta da fare
const tiFlagOk = { in: e => !e.out, noreg: e => e.out && !e.reg, noinv: e => !e.inv, done: e => e.out && e.reg && e.inv };
const tiFlagText = e => [t(e.out ? 'ti_out' : 'ti_in'), e.reg && t('ti_reg_on'), e.inv && t('ti_inv_on')].filter(Boolean).join(' · ');
function tiFlagsHTML(e) {
  const chip = (f, label, cls) => `<button type="button" class="ti-chip ${cls}" data-fl="${f}" aria-pressed="${!!e[f]}">${label}</button>`;
  return `<div class="ti-flags">${chip('out', t(e.out ? 'ti_out' : 'ti_in'), e.out ? 'is-out' : 'is-in')}${chip('reg', `${e.reg ? '✓' : '○'} ${t('ti_reg')}`, e.reg ? 'is-ok' : e.out ? 'is-late' : '')}${copyChip(e)}</div>`;
}
// «Mia copia»: la fattura stampata per noi. La segna solo l'utente, mai l'app
const copyChip = e => `<button type="button" class="ti-chip ${e.inv ? 'is-ok' : ''}" data-fl="inv" aria-pressed="${!!e.inv}" title="${esc(t('cp_t'))}">${e.inv ? '✓' : '○'} ${t('ti_inv')}</button>`;

/* Le versioni precedenti segnavano la copia da sole insieme al numero di fattura.
   Il registro dice quali sono state toccate a mano: le altre si propongono da togliere. */
function autoCopies() {
  if (OFFICE.copyOk) return [];
  const on = /Fattura stampata|Invoice printed|Mia copia stampata|My copy printed/;
  const hand = new Set(LOG.filter(l => l.act === 'ti_flag' && on.test(l.to || '') && !on.test(l.from || '')).map(l => l.what));
  return [...TAKEIN.values()].filter(e => e.inv && e.no && !hand.has(tiLabel(e)));
}
function copyNoticeHTML() {
  const n = isAdmin() ? autoCopies().length : 0;
  return n ? `<div class="notice cp-note"><p>${t('cp_p', { n: intFmt(n) })}</p><div class="actions"><button type="button" class="btn btn-sm btn-gold" data-cp="clear">${t('cp_clear', { n: intFmt(n) })}</button><button type="button" class="btn btn-sm" data-cp="keep">${t('cp_keep')}</button></div></div>` : '';
}
function copyChoice(what) {
  if (!needAdmin()) return;
  const l = autoCopies();
  if (what === 'clear') {
    if (!confirm(t('cp_conf', { n: intFmt(l.length) }))) return;
    l.forEach(e => { e.inv = ''; });
    logAct('takein', 'ti_flag', { what: t('ti_n_rows', { n: l.length }), to: `${t('ti_inv')}: —` });
    toast(t('cp_done', { n: intFmt(l.length) }));
  }
  OFFICE.copyOk = true; saveTakein(); route();
}
function tiRow(e) {
  const review = ti.tab === 'review', cell = (k, v, cls = '') => `<td class="${cls}" data-l="${esc(t(k))}">${v}</td>`;
  const who = `<small>${esc(cap(e.who))}${!review && tiClass(e.who) === 'review' ? ` <span class="custom-chip">${t('ti_kept')}</span>` : ''}</small>`;
  const act = !review ? tiFlagsHTML(e) : !isAdmin() ? '' : `<div class="ti-act">${e.dec ? `<button type="button" class="btn btn-sm" data-ta="undo">${t('ti_undo')}</button>` : `<button type="button" class="btn btn-sm btn-gold" data-ta="keep">${t('ti_keep')}</button><button type="button" class="btn btn-sm" data-ta="drop">${t('ti_drop')}</button>`}</div>`;
  return `<tr data-k="${esc(e.k)}"${!review && tiFlagOk.done(e) ? ' class="is-done"' : ''}><th scope="row">${e.doc || `<small>${t('ti_no_doc')}</small>`}</th>
    ${cell('ti_date', esc(tiWhen(e)) + who)}
    <td class="ti-c"><b>${custLink(e.cust)}</b>${[review || ti.tab === 'other' ? `<span class="cat-chip">${esc(e.kind)}</span>` : '', e.memo && esc(`${t('ti_memo')} ${e.memo}`), e.com && esc(e.com)].filter(Boolean).map(x => `<small>${x}</small>`).join('')}</td>
    <td class="ti-p">${esc(e.prog)}<small>${esc(e.item)}</small></td>
    ${cell('ti_rep', intFmt(e.rep), 'r')}${cell('ti_st', intFmt(e.st) + (e.pk ? `<small>${esc(t('ti_pk'))} ${intFmt(e.pk)}</small>` : ''), 'r')}${cell('ti_wt', e.wt ? ctFmt(e.wt) : '—', 'r')}
    <td class="ti-w">${act}</td></tr>`;
}
function tiListHTML() {
  const list = ordSort('ti', tiFiltered()), sum = k => list.reduce((s, e) => s + e[k], 0), review = ti.tab === 'review';
  if (!list.length) return `${tiUndoHTML()}<p class="clients-empty">${t('ti_none')}</p>`;
  const tile = (k, v) => `<div class="tile sm"><span class="tile-l">${t(k)}</span><b class="num">${v}</b></div>`;
  const rest = list.length - ti.max, n = list.length;
  const bulk = review ? (isAdmin() && ti.state === 'todo' ? `<div class="form-act"><button type="button" class="btn btn-sm" data-ta="dropall">${t('ti_drop_all', { n })}</button></div>` : '')
    : `<details class="ti-bulk"><summary>${t('ti_bulk', { n: intFmt(n) })}</summary><div class="tool-row">${[['out', 'ti_out'], ['reg', 'ti_reg_on'], ['inv', 'ti_inv_on'], ['all', 'ti_b_all']].map(([f, k]) => `<button type="button" class="btn btn-sm" data-bulk="${f}">${t(k)}</button>`).join('')}</div></details>`;
  return `<div class="tiles four">${tile('ti_n', intFmt(n))}${tile('ti_rep', intFmt(sum('rep')))}${tile('ti_st', intFmt(sum('st')))}${tile('ti_wt', ctFmt(sum('wt')))}</div>
    ${bulk}${tiUndoHTML()}
    <div class="ti-wrap"><table class="ti"><thead><tr>${['doc', 'date', 'cust', 'prog', 'rep', 'st', 'wt', ''].map((k, i) => ordTh('ti', k, t('ti_' + (k || 'state')), i > 3 && i < 7 ? 'r' : '')).join('')}</tr></thead><tbody>
    ${list.slice(0, ti.max).map(tiRow).join('')}
    </tbody></table></div>${rest > 0 ? `<div class="empty-act"><button type="button" class="btn" data-ta="more">${t('ti_more', { n: Math.min(rest, TI_PAGE) })}</button></div>` : ''}`;
}
const tiUndoHTML = () => (ti.undo ? `<div class="notice ti-undo"><p>${esc(t('ti_undo_p', { n: intFmt(ti.undo.size) }))}</p><button type="button" class="btn btn-sm" data-ta="unbulk">${t('ti_undo_b')}</button></div>` : '');

function toggleFlag(e, f, row, html = tiRow) {
  const from = tiFlagText(e);
  e[f] = e[f] ? '' : '1'; ti.undo = null; saveTakein();
  logLater('ti:' + e.k, 'takein', 'ti_flag', () => tiLabel(e), from, () => tiFlagText(e));
  // si aggiorna solo la riga: con un filtro attivo non sparisce sotto le dita
  const list = row.parentElement;
  row.outerHTML = html(e);
  [...list.children].find(r => r.dataset.k === e.k).querySelector(`[data-fl="${f}"]`).focus({ preventScroll: true });
}
function bulkFlag(f) {
  const fs = f === 'all' ? ['out', 'reg', 'inv'] : [f], l = tiFiltered().filter(e => fs.some(x => !e[x]));
  const what = t({ out: 'ti_out', reg: 'ti_reg_on', inv: 'ti_inv_on', all: 'ti_b_all' }[f]);
  if (!l.length || !confirm(t('ti_bulk_conf', { n: intFmt(l.length), w: what }))) return;
  ti.undo = new Map(l.map(e => [e.k, [e.out, e.reg, e.inv]]));
  l.forEach(e => fs.forEach(x => { e[x] = '1'; }));
  saveTakein(); logAct('takein', 'ti_flag', { what: t('ti_n_rows', { n: l.length }), to: what }); renderTakein();
}
function undoBulk() {
  const u = ti.undo; ti.undo = null;
  for (const [k, [out, reg, inv]] of u) { const e = TAKEIN.get(k); if (e) Object.assign(e, { out, reg, inv }); }
  saveTakein(); logAct('takein', 'ti_unbulk', { what: t('ti_n_rows', { n: u.size }) }); renderTakein();
}

/* ─── Caricamento con anteprima ────────────────────────────────────────── */
async function openTakein(file) {
  toast(t('ti_reading'));
  try { ti.load = { ...(await readTakein(file)), names: {}, gone: false }; } catch (e) { toast(e.message && e.constructor === Error ? e.message : t('ti_bad'), true); return; }
  for (const n of new Set(ti.load.rows.map(r => r.who))) ti.load.names[n] = tiClass(n);
  $('#toast').classList.remove('show');
  renderTakein();
  window.scrollTo({ top: 0, behavior: 'instant' });
}
function tiPlan() {
  const L = ti.load, out = { own: 0, review: 0, skip: 0, add: [], upd: [], same: 0, gone: [] }, seen = new Set();
  const days = L.rows.map(r => r.ts).sort(), a = days[0], b = days[days.length - 1];
  for (const r of L.rows) {
    const c = L.names[r.who]; out[c]++;
    if (c === 'skip') continue;
    seen.add(r.k);
    const old = TAKEIN.get(r.k), rec = { ...r, ...tiMine(old) };
    if (!old) out.add.push(rec); else if (JSON.stringify(tiPack(old)) !== JSON.stringify(tiPack(rec))) out.upd.push(rec); else out.same++;
  }
  const back = new Set(L.rows.filter(r => r.doc && tiKind(r) === 'reentry').map(r => r.doc));   // tornate come Re-Entry: la prima entrata resta
  for (const e of TAKEIN.values()) if (!seen.has(e.k) && !back.has(e.doc) && e.ts >= a && e.ts <= b && (L.names[e.who] ?? tiClass(e.who)) !== 'skip') out.gone.push(e);
  out.skip += L.dup.filter(w => L.names[w] === 'skip').length;
  return { ...out, dup: L.dup.filter(w => L.names[w] !== 'skip').length, from: a.slice(0, 10), to: b.slice(0, 10) };
}
function tiPreviewHTML() {
  const L = ti.load, n = {}; L.rows.forEach(r => { n[r.who] = (n[r.who] || 0) + 1; });
  const rank = { own: 0, review: 1, skip: 2 }, first = !OFFICE.tiLast;
  const names = Object.keys(n).sort((a, b) => rank[tiClass(a)] - rank[tiClass(b)] || n[b] - n[a]);
  const p = tiPlan();
  return `<form class="panel form" data-f="takein" data-keep><h2 class="form-h">${t('ti_prev_h')}</h2>
    <p class="hint">${esc(L.file)} · ${esc(t('ti_prev_p', { n: intFmt(L.rows.length + L.dup.length), a: fmtDay(p.from), b: fmtDay(p.to) }))}${L.bad ? ' ' + esc(t('ti_bad_rows', { n: L.bad })) : ''}</p>
    <div class="fld"><span class="fld-l">${t('ti_names')}</span><small>${t(isAdmin() ? 'ti_names_p' : 'ti_names_ro')}</small></div>
    <div class="ti-names">${names.map(x => `<div class="ti-name" data-n="${esc(x)}"><span><b>${esc(cap(x))}</b> <small>${intFmt(n[x])}${!first && !OFFICE.tiNames[x] ? ` · <em>${t('ti_new_name')}</em>` : ''}</small></span><select class="text-in" aria-label="${esc(cap(x))}"${isAdmin() ? '' : ' disabled'}>${opts([['own', t('ti_own')], ['review', t('ti_rev')], ['skip', t('ti_skip')]], L.names[x])}</select></div>`).join('')}</div>
    <div id="ti-sum"></div></form>`;
}
function tiPreviewSum() {
  const p = tiPlan(), n = p.add.length + p.upd.length;
  $('#ti-sum').innerHTML = `<p class="ti-total">${t('ti_sum', { own: intFmt(p.own), rev: intFmt(p.review), skip: intFmt(p.skip) })}</p>
    <p class="hint">${t('ti_diff', { a: intFmt(p.add.length), u: intFmt(p.upd.length), s: intFmt(p.same) })}${p.dup ? ' ' + t('ti_dup', { n: p.dup }) : ''}</p>
    ${p.gone.length && isAdmin() ? `<label class="check"><input type="checkbox" id="ti-gone"${ti.load.gone ? ' checked' : ''}><span>${t('ti_gone', { n: p.gone.length })}<small class="blk">${t('ti_gone_p')}</small></span></label>` : ''}
    <div class="form-act"><button class="btn btn-gold">${n ? t('ti_go', { n: intFmt(n) }) : t('ti_go0')}</button><button type="button" class="btn" data-ta="cancel">${t('cancel')}</button></div>`;
}
function confirmTakein() {
  const L = ti.load, p = tiPlan();
  if (isAdmin()) Object.assign(OFFICE.tiNames, L.names);
  for (const e of [...p.add, ...p.upd]) TAKEIN.set(e.k, e);
  for (const e of [...TAKEIN.values()]) if (tiClass(e.who) === 'skip') TAKEIN.delete(e.k);
  if (L.gone && isAdmin()) p.gone.forEach(e => TAKEIN.delete(e.k));
  OFFICE.tiLast = { ts: nowIso(), by: USER?.name || '', to: !OFFICE.tiLast || p.to > OFFICE.tiLast.to ? p.to : OFFICE.tiLast.to };
  ti.load = null; clearDirty();
  saveTakein();
  logAct('takein', 'ti_import', { what: L.file, to: t('ti_diff', { a: p.add.length, u: p.upd.length, s: p.same }) });
  renderTakein(); toast(t('ti_done', { a: intFmt(p.add.length), u: intFmt(p.upd.length) }));
}

const tiLabel = e => `${e.doc ? 'Doc ' + e.doc : t('ti_no_doc')} · ${e.cust}`;
// Tenere o scartare le entrate «da valutare» spetta all'amministratore
function decideTakein(e, dec) {
  if (!needAdmin()) return;
  e.dec = dec; saveTakein();
  logAct('takein', { k: 'ti_keep', x: 'ti_drop', '': 'ti_undo' }[dec], { what: tiLabel(e) });
  const y = scrollY; renderTakein(); window.scrollTo({ top: y, behavior: 'instant' });
}

function bindTakein() {
  const box = $('#takein-root'), file = $('#ti-file'), list = () => { $('#ti-list').innerHTML = tiListHTML(); };
  file.addEventListener('change', () => { const f = file.files[0]; file.value = ''; if (f) openTakein(f); });
  box.addEventListener('click', e => {
    const s = e.target.closest('[data-ts]'); if (s) { ti.state = s.dataset.ts; ti.max = TI_PAGE; $('#ti-body').innerHTML = tiBodyHTML(); return; }
    const fl = e.target.closest('[data-fl]'); if (fl) { const r = fl.closest('tr'); toggleFlag(TAKEIN.get(r.dataset.k), fl.dataset.fl, r); return; }
    const bk = e.target.closest('[data-bulk]'); if (bk) { bulkFlag(bk.dataset.bulk); return; }
    const a = e.target.closest('[data-ta]'); if (!a) return;
    const rec = TAKEIN.get(a.closest('tr')?.dataset.k);
    switch (a.dataset.ta) {
      case 'pick': file.click(); break;
      case 'cancel': ti.load = null; clearDirty(); renderTakein(); break;
      case 'unbulk': undoBulk(); break;
      case 'more': ti.max += TI_PAGE; list(); break;
      case 'keep': decideTakein(rec, 'k'); break;
      case 'drop': decideTakein(rec, 'x'); break;
      case 'undo': decideTakein(rec, ''); break;
      case 'dropall': {
        const l = tiFiltered();
        if (!needAdmin() || !confirm(t('ti_drop_conf', { n: l.length }))) return;
        l.forEach(x => { x.dec = 'x'; }); saveTakein(); logAct('takein', 'ti_drop', { what: t('ti_n_rows', { n: l.length }) }); renderTakein(); break;
      }
    }
  });
  box.addEventListener('input', e => { if (e.target.id === 'ti-q') { ti.q = e.target.value; ti.max = TI_PAGE; list(); } });
  box.addEventListener('change', e => {
    const el = e.target;
    if (el.dataset.tf) { ti[el.dataset.tf] = el.value; ti.max = TI_PAGE; $('#ti-body').innerHTML = tiBodyHTML(); }
    if (el.id === 'ti-gone') ti.load.gone = el.checked;
    const n = el.closest('[data-n]'); if (n) { ti.load.names[n.dataset.n] = el.value; tiPreviewSum(); }
  });
}
