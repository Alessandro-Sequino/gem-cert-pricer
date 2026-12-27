'use strict';

/* ═══════════════════════════════════════════════════════════════════════════
   COPIE DI SICUREZZA E FILE PER IL TELEFONO
   I dati stanno nel browser di un solo PC: se il browser viene ripulito si
   perdono. Per questo l'app li salva da sola anche in una cartella del PC
   (Chrome ed Edge): un file per ogni giorno, quello di oggi sempre aggiornato.
   Il file per il telefono è una pagina di sola lettura che si apre senza rete
   e senza JavaScript, così funziona anche nell'anteprima degli allegati.
   ═══════════════════════════════════════════════════════════════════════════ */
// Un solo tipo di file, sempre completo e sempre con lo stesso nome: cambiano solo giorno e, se serve, ora
const copyName = (time = false) => `italy-office-copia-${localDay()}${time ? '-' + new Date().toTimeString().slice(0, 8).replace(/:/g, '') : ''}.gcp.json`;
const COPY_RE = /^(italy-office-copia|gestionale|tariffario|price-list)-.*\.gcp\.json$/;   // anche i nomi delle versioni precedenti
const KEY_BKLAST = 'gcp3_backup_last';

Object.assign(I18N.it, {
  bk_t: 'Copia di sicurezza', bk_none: 'La copia automatica <strong>non è attiva</strong>. I dati sono solo in questo browser: se viene ripulito o il PC si guasta, si perdono.', bk_ok: 'Copia automatica attiva nella cartella <strong>{dir}</strong>.', bk_ask: 'Il browser chiede di riattivare la copia automatica nella cartella <strong>{dir}</strong>.', bk_err: 'Non riesco a scrivere nella cartella <strong>{dir}</strong>: controlla che esista ancora, oppure scegline un\'altra.', bk_unsup: 'Questo browser non può salvare copie automatiche: usa Chrome o Edge, oppure scarica una copia a mano ogni settimana.',
  bk_choose: 'Scegli cartella', bk_change: 'Cambia cartella', bk_again: 'Riattiva', bk_hint: 'L\'app tiene un file per ogni giorno e aggiorna quello di oggi a ogni modifica. Per ripristinare scegli il più recente. Se non vuoi dati online, non scegliere una cartella di OneDrive, Google Drive o Dropbox.', bk_last: 'Ultima copia: {when}', bk_restore: '⬆ Ripristina da una copia',
  bk_found: 'In questa cartella c\'è già una copia dei dati, mentre qui l\'app è vuota. Vuoi ripristinarla?', bk_on: 'Copia automatica attivata', bk_restored: 'Dati ripristinati', confirm_restore: 'La copia sostituisce tutti i dati attuali: tariffe, clienti, inventario, cash, take-in, pagamenti e note. Continuare?',
  sync_bk_ok: 'Copia attiva', sync_bk_ask: 'Copia da riattivare', sync_bk_err: 'Copia non riuscita', full_err: 'Spazio del browser esaurito: la modifica non è stata salvata. Scarica subito una copia.',
  ph_btn: 'File per il telefono', ph_t: 'File per il telefono', ph_p: 'Crea una pagina con la situazione di adesso, da inviarti e aprire sul telefono anche senza rete. È di sola lettura e non si aggiorna: quando ti serve, creane un\'altra.', ph_warn: 'Chi riceve questo file può leggere tutto: mandalo solo a te stesso. Con WhatsApp o email il file passa comunque da internet; con il cavo USB no.', ph_what: 'Cosa includere', ph_make: 'Crea file', ph_done: 'File creato: lo trovi nei download',
  ph_s_due: 'Da incassare', ph_s_cust: 'Clienti e pagamenti', ph_s_office: 'Entrate ancora in ufficio', ph_s_cash: 'Cash', ph_s_inv: 'Inventario', ph_s_notes: 'Note prezzi', ph_head: 'Situazione al {d}', ph_ro: 'Sola lettura', ph_nodata: 'Niente da mostrare.', ph_name: 'gestionale-telefono',
  act_phone: 'ha creato il file per il telefono',
});
Object.assign(I18N.en, {
  bk_t: 'Backup copy', bk_none: 'The automatic copy is <strong>not active</strong>. The data is only in this browser: if it is cleared or the PC breaks, the data is lost.', bk_ok: 'Automatic copy active in the folder <strong>{dir}</strong>.', bk_ask: 'The browser asks to reactivate the automatic copy in the folder <strong>{dir}</strong>.', bk_err: 'I can\'t write to the folder <strong>{dir}</strong>: check that it still exists, or choose another one.', bk_unsup: 'This browser can\'t save automatic copies: use Chrome or Edge, or download a copy by hand every week.',
  bk_choose: 'Choose folder', bk_change: 'Change folder', bk_again: 'Reactivate', bk_hint: 'The app keeps one file per day and updates today\'s at every change. To restore, choose the most recent one. If you don\'t want data online, don\'t choose a OneDrive, Google Drive or Dropbox folder.', bk_last: 'Last copy: {when}', bk_restore: '⬆ Restore from a copy',
  bk_found: 'This folder already holds a copy of the data, while the app is empty here. Do you want to restore it?', bk_on: 'Automatic copy activated', bk_restored: 'Data restored', confirm_restore: 'The copy replaces all current data: rates, clients, inventory, cash, take-in, payments and notes. Continue?',
  sync_bk_ok: 'Copy active', sync_bk_ask: 'Reactivate copy', sync_bk_err: 'Copy failed', full_err: 'Browser storage is full: the change was not saved. Download a copy now.',
  ph_btn: 'File for the phone', ph_t: 'File for the phone', ph_p: 'Creates a page with the current situation, to send to yourself and open on the phone even offline. It is read-only and does not update: create another one when you need it.', ph_warn: 'Whoever receives this file can read everything: send it only to yourself. With WhatsApp or email the file still goes through the internet; with a USB cable it does not.', ph_what: 'What to include', ph_make: 'Create file', ph_done: 'File created: you will find it in your downloads',
  ph_s_due: 'To be received', ph_s_cust: 'Clients and payments', ph_s_office: 'Receptions still in the office', ph_s_cash: 'Cash', ph_s_inv: 'Inventory', ph_s_notes: 'Price notes', ph_head: 'Situation as of {d}', ph_ro: 'Read only', ph_nodata: 'Nothing to show.', ph_name: 'office-phone',
  act_phone: 'created the file for the phone',
});

/* ─── Copia automatica in una cartella ─────────────────────────────────── */
const kv = (mode, fn) => new Promise((ok, ko) => {
  const o = indexedDB.open('gcp3', 1);
  o.onupgradeneeded = () => o.result.createObjectStore('kv');
  o.onerror = () => ko(o.error);
  o.onsuccess = () => { const tx = o.result.transaction('kv', mode), r = fn(tx.objectStore('kv')); tx.oncomplete = () => { o.result.close(); ok(r.result); }; tx.onerror = () => ko(tx.error); };
});
const officeEmpty = () => !OFFICE.items.length && !OFFICE.cash.length && !TAKEIN.size && !Object.keys(OFFICE.prices).length;

const Backup = (() => {
  const B = { state: typeof window.showDirectoryPicker === 'function' ? 'none' : 'unsup', dir: null };
  let timer = 0, busy = Promise.resolve();
  const set = s => { B.state = s; updateSyncState(); if (/^(utenti|home)/.test(route.last || '') && !formDirty() && !document.body.classList.contains('gated')) route(); };
  const read = async name => { try { return await (await (await B.dir.getFileHandle(name)).getFile()).text(); } catch (e) { return null; } };
  const write = async (name, text) => { const w = await (await B.dir.getFileHandle(name, { create: true })).createWritable(); await w.write(text); await w.close(); };

  const latest = async () => {
    let last = null;
    for await (const h of B.dir.values()) if (h.kind === 'file' && COPY_RE.test(h.name)) { const f = await h.getFile(); if (!last || f.lastModified > last.lastModified) last = f; }
    return last && last.text();
  };

  B.init = async () => {
    navigator.storage?.persist?.().catch(() => { /* facoltativo */ });
    if (B.state === 'unsup' || Sync.enabled) return;
    try {
      B.dir = await kv('readonly', s => s.get('dir'));
      if (B.dir) set(await B.dir.queryPermission({ mode: 'readwrite' }) === 'granted' ? 'ok' : 'ask');
    } catch (e) { console.warn('Copia automatica', e); }
  };
  B.choose = async () => {
    let dir; try { dir = await window.showDirectoryPicker({ id: 'gestionale', mode: 'readwrite' }); } catch (e) { return; }   // annullato
    B.dir = dir;
    const old = await latest(), today = await read(copyName());
    if (old) {
      // mai scrivere dati vuoti o diversi sopra una copia buona
      if (officeEmpty() && confirm(t('bk_found'))) restoreText(old, true);
      if (today) await write(copyName(true), today);
    }
    await kv('readwrite', s => s.put(dir, 'dir'));
    await B.now(); if (B.state === 'ok') toast(t('bk_on'));
  };
  B.again = async () => { if (await B.dir.requestPermission({ mode: 'readwrite' }) === 'granted') await B.now(); };
  B.now = () => {
    clearTimeout(timer); timer = 0;
    busy = busy.then(async () => {
      if (!B.dir) return;
      await Photos.ready; if (Photos.broken) throw new Error(t('pic_load'));   // mai una copia senza le foto
      const text = JSON.stringify(exportPayload());
      await write(copyName(), text);
      loc.set(KEY_BKLAST, nowIso());
      if (B.state !== 'ok') set('ok');
    }).catch(async e => {
      console.error('Copia automatica', e);
      let p = 'granted'; try { p = await B.dir.queryPermission({ mode: 'readwrite' }); } catch (x) { /* cartella non più valida */ }
      set(p === 'granted' ? 'err' : 'ask');
    });
    return busy;
  };
  // Dopo ogni modifica, senza scrivere a ogni tasto
  B.touch = () => { if (B.state !== 'ok' && B.state !== 'err') return; clearTimeout(timer); timer = setTimeout(B.now, 2000); };
  B.flush = () => { if (timer && B.state === 'ok') B.now(); };
  return B;
})();

function restoreText(text, sure = false) {
  const json = JSON.parse(text);
  if (json.format !== FORMAT) throw new Error(t('err_format'));
  if (json.office && !sure && !officeEmpty() && !confirm(t('confirm_restore'))) return false;
  RATES = normRates(json.data);
  saveRates();
  if (json.office) officeImport(json.office);
  if (Array.isArray(json.log)) { const ids = new Set(LOG.map(e => e.id)); LOG.push(...json.log.filter(e => e?.id && e.ts && !ids.has(e.id))); LOG.sort((a, b) => (a.ts < b.ts ? 1 : -1)); LOG.length = Math.min(LOG.length, LOG_MAX); storeLog(); }
  renderAll();
  return true;
}

const bkState = () => (Backup.state === 'none' && !hasCompany() ? '' : Backup.state);
function backupHTML() {
  const s = Backup.state, last = loc.get(KEY_BKLAST), dir = esc(Backup.dir?.name || '');
  return `<div class="panel"><div class="panel-title">${t('bk_t')}</div><p>${t('bk_' + s, { dir })}</p>${last ? `<p class="hint">${esc(t('bk_last', { when: ago(last) }))}</p>` : ''}
    <div class="form-act">${s === 'ask' ? `<button type="button" class="btn btn-gold" data-ua="bk-again">${t('bk_again')}</button>` : ''}${s === 'unsup' ? '' : `<button type="button" class="btn ${s === 'none' || s === 'err' ? 'btn-gold' : ''}" data-ua="bk-choose">${t(s === 'none' ? 'bk_choose' : 'bk_change')}</button>`}<button type="button" class="btn" data-ua="backup">${t('data_backup')}</button><button type="button" class="btn" data-ua="restore">${t('bk_restore')}</button></div>
    ${s === 'unsup' ? '' : `<p class="hint">${t('bk_hint')}</p>`}</div>`;
}
// Avviso in home finché i dati non sono al sicuro
function backupNotice() {
  if (Sync.enabled || !isAdmin() || officeEmpty()) return '';
  const s = Backup.state, last = loc.get(KEY_BKLAST);
  if (s === 'ok' || (s === 'unsup' && last && daysSince(last) < 7)) return '';
  return `<div class="notice bk-note"><p>${t('bk_' + s, { dir: esc(Backup.dir?.name || '') })}</p><div class="actions">${s === 'unsup' ? `<button type="button" class="btn btn-gold btn-sm" data-ua="backup">${t('data_backup')}</button>` : `<button type="button" class="btn btn-gold btn-sm" data-ua="${s === 'ask' ? 'bk-again' : 'bk-choose'}">${t(s === 'ask' ? 'bk_again' : 'bk_choose')}</button>`}</div></div>`;
}

/* ─── File per il telefono ─────────────────────────────────────────────── */
const PH_PARTS = ['due', 'cust', 'office', 'cash', 'inv', 'notes'];
const phoneHTML = () => `<form class="panel form" data-f="phone"><div class="panel-title">${t('ph_t')}</div><p>${t('ph_p')}</p><p class="hint">${t('ph_warn')}</p>
  <div class="ph-parts" role="group" aria-label="${esc(t('ph_what'))}">${PH_PARTS.map(k => `<label class="check"><input type="checkbox" name="${k}" checked><span>${t('ph_s_' + k)}</span></label>`).join('')}</div>
  <div class="form-act"><button class="btn btn-gold">${t('ph_make')}</button></div></form>`;

function phoneFile(parts) {
  const H = [], sec = (id, title, body, count = '') => H.push(`<details id="${id}"${H.length ? '' : ' open'}><summary>${esc(title)}${count === '' ? '' : ` <i>${count}</i>`}</summary>${body || `<p class="m">${t('ph_nodata')}</p>`}</details>`);
  const ours = ourEntries(), line = (a, b, c = '', cls = '') => `<div class="l ${cls}"><div><b>${a}</b>${c ? `<small>${c}</small>` : ''}</div><div class="v">${b}</div></div>`;
  const byCust = f => { const g = new Map(); ours.filter(f).forEach(e => { const k = custKey(e.cust); if (!g.has(k)) g.set(k, []); g.get(k).push(e); }); return [...g.values()].map(l => l.sort((a, b) => byDate(b, a))); };
  const entry = e => line(`${e.doc || t('ti_no_doc')} · ${esc(typeCode(e))}`, e.amt === null ? '—' : eur2(e.amt), [tiWhen(e), t('p_qty', { n: e.rep }), esc(e.no), e.pay && t('p_' + e.pay), e.amt !== null && (dueOf(e) ? `${t('st_missing')} ${eur2(dueOf(e))}` : t('st_settled')), t(e.out ? 'ti_out' : 'ti_in')].filter(Boolean).join(' · '), dueOf(e) ? 'due' : '');
  const custBox = (l, val, f) => `<details class="c"><summary>${esc(l[0].cust || '—')} <i>${val}</i></summary>${l.filter(f).map(entry).join('')}</details>`;
  if (parts.due) { const g = byCust(e => dueOf(e) > 0).sort((a, b) => sumOf(b, dueOf) - sumOf(a, dueOf)); sec('due', t('ph_s_due'), g.map(l => custBox(l, eur2(sumOf(l, dueOf)), () => true)).join(''), eur2(sumOf(ours, dueOf))); }
  if (parts.cust) { const g = byCust(() => true).sort((a, b) => a[0].cust.trim().localeCompare(b[0].cust.trim(), locale())); sec('cust', t('ph_s_cust'), g.map(l => custBox(l, `${eur2(sumOf(l, e => e.rcv))} / ${eur2(sumOf(l, e => e.amt))}`, () => true)).join(''), g.length); }
  if (parts.office) { const l = ours.filter(e => !e.out).sort((a, b) => byDate(b, a)); sec('office', t('ph_s_office'), l.map(e => line(esc(e.cust || '—'), tiWhen(e), `${e.doc || t('ti_no_doc')} · ${esc(typeCode(e))} · ${t('p_qty', { n: e.rep })}`)).join(''), l.length); }
  if (parts.cash) { const l = cashSorted(), now = cashExpected(); sec('cash', t('ph_s_cash'), (now.n ? line(t('mv_now'), eur2(now.total), now.ant === null ? '' : `${t('c_ant')} ${eur2(now.ant)}`) : '') + l.map(c => line(esc(fmtDay(c.date)), `<span class="${diffClass(c)}">${eurDiff(cashDiff(c))}</span>`, `${t('c_real')} ${eur2(c.real)} · ${t('c_exp')} ${eur2(c.exp)} · ${t('c_ant')} ${eur2(c.ant)}`)).join(''), l[0] ? eur2(l[0].real) : ''); }
  if (parts.inv) { const crit = OFFICE.items.filter(i => effPrio(i) === 'crit').length; sec('inv', t('ph_s_inv'), OFFICE.cats.map(c => [c, OFFICE.items.filter(i => i.cat === c.id).sort((a, b) => P_ORDER.indexOf(effPrio(a)) - P_ORDER.indexOf(effPrio(b)))]).filter(x => x[1].length).map(([c, l]) => `<h3>${esc(catName(c.id))}</h3>${l.map(i => line(esc(i.name), esc(stockText(i)), `${t('prio_' + effPrio(i))} · ${esc(checkedText(i))}`, effPrio(i) === 'crit' ? 'due' : '')).join('')}`).join(''), crit ? `${t('tile_crit')}: ${crit}` : ''); }
  if (parts.notes) { const l = Object.values(OFFICE.prices).sort((a, b) => a.cust.localeCompare(b.cust, locale())); sec('notes', t('ph_s_notes'), l.map(p => `<div class="n"><b>${esc(p.cust)}</b><p>${esc(p.note)}</p></div>`).join(''), l.length); }
  const when = new Date().toLocaleString(locale(), { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  return `<!DOCTYPE html><html lang="${UI.lang}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(t('ph_head', { d: when }))}</title><style>
*{box-sizing:border-box}body{margin:0;background:#F7F5F2;color:#14110E;font:16px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif;padding:16px 14px 40px;max-width:720px;margin:auto}h1{font-size:1.35rem;font-weight:600;margin:.2rem 0}.m,small{color:#5C544B}
details{background:#fff;border:1px solid #DED8D0;border-radius:12px;margin:10px 0}summary{padding:14px;font-weight:600;font-size:1.05rem;cursor:pointer}summary i{float:right;font-style:normal;color:#766553;margin-left:10px}.c{margin:0;border-width:1px 0 0;border-radius:0}.c summary{font-size:.95rem;padding:12px 14px;font-weight:500;overflow:hidden}
.l{display:flex;justify-content:space-between;gap:12px;padding:10px 14px;border-top:1px solid #ECE7E1}.l b{font-weight:600}.l small{display:block;font-size:.8rem}.v{white-space:nowrap;font-weight:600;font-variant-numeric:tabular-nums}.c .l{background:#FBFAF8}.due .v,.d-neg{color:#B3321F}.d-pos{color:#23704F}h3{font-size:.85rem;margin:0;padding:12px 14px 4px;color:#766553}.n{padding:10px 14px;border-top:1px solid #ECE7E1}.n p{margin:.2rem 0;white-space:pre-wrap}
</style></head><body><p class="m" style="margin:0">${t('ph_ro')}</p><h1>${esc(t('ph_head', { d: when }))}</h1>${H.join('')}</body></html>`;
}
function makePhone(f) {
  if (!needAdmin()) return;
  const parts = Object.fromEntries(PH_PARTS.map(k => [k, f[k].checked]));
  if (!Object.values(parts).some(Boolean)) return;
  saveBlob(new Blob([phoneFile(parts)], { type: 'text/html' }), `${t('ph_name')}-${localDay()}.html`);
  logAct('users', 'phone'); toast(t('ph_done'));
}
