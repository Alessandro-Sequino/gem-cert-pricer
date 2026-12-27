'use strict';

/* ═══════════════════════════════════════════════════════════════════════════
   FOTO DEI MATERIALI — una per voce dell'inventario
   Il localStorage è troppo piccolo per le immagini: stanno in IndexedDB (kv di
   copie.js, chiave «photos») e, per disegnare ed esportare subito, in memoria.
   Prima di salvarle si riducono: pesano poche decine di KB.
   ═══════════════════════════════════════════════════════════════════════════ */
const PIC_MAX = 720, PIC_Q = .72;   // lato più lungo in pixel, qualità JPEG

Object.assign(I18N.it, {
  pic_add: 'Aggiungi foto: {n}', pic_see: 'Apri foto: {n}', pic_change: 'Cambia foto', pic_del: 'Rimuovi', pic_del_q: 'Rimuovere la foto di «{n}»?', pic_ok: 'Foto salvata', pic_gone: 'Foto rimossa', pic_bad: 'Non riesco ad aprire questa immagine: prova con una foto JPG o PNG', pic_load: 'Non riesco a leggere le foto salvate: chiudi e riapri l\'app prima di scaricare una copia',
  act_pic: 'ha messo la foto a', act_pic_del: 'ha tolto la foto a',
});
Object.assign(I18N.en, {
  pic_add: 'Add photo: {n}', pic_see: 'Open photo: {n}', pic_change: 'Change photo', pic_del: 'Remove', pic_del_q: 'Remove the photo of “{n}”?', pic_ok: 'Photo saved', pic_gone: 'Photo removed', pic_bad: 'This image can\'t be opened: try a JPG or PNG photo', pic_load: 'The saved photos can\'t be read: close and reopen the app before downloading a copy',
  act_pic: 'added a photo to', act_pic_del: 'removed the photo of',
});

const Photos = (() => {
  let map = new Map();
  const ok = v => typeof v === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v);
  const clean = o => new Map(Object.entries(o && typeof o === 'object' ? o : {}).filter(([, v]) => ok(v)));
  const store = () => kv('readwrite', s => s.put(Object.fromEntries(map), 'photos'));
  const P = {
    broken: false,
    get: id => map.get(id) || '',
    all: () => Object.fromEntries([...map].filter(([id]) => OFFICE.items.some(i => i.id === id))),
    set: async (id, v) => {
      const old = map.get(id);
      if (v) map.set(id, v); else map.delete(id);
      try { await store(); } catch (e) { if (old) map.set(id, old); else map.delete(id); throw e; }
      Backup.touch();
    },
    replace: o => { map = clean(o); P.broken = false; store().catch(e => { console.error('Foto', e); toast(t('full_err'), true); }); },
  };
  // chi esporta aspetta questa promessa, altrimenti la copia uscirebbe senza foto
  P.init = () => { P.ready = kv('readonly', s => s.get('photos')).then(o => { if (!map.size) map = clean(o); paintPics(); }, e => { console.error('Foto', e); P.broken = true; }); };
  P.ready = Promise.resolve();
  return P;
})();

async function shrink(file) {
  const url = URL.createObjectURL(file), img = new Image();
  try {
    img.src = url; await img.decode();
    const k = Math.min(1, PIC_MAX / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);   // i PNG trasparenti diventerebbero neri
    g.drawImage(img, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', PIC_Q);
  } finally { URL.revokeObjectURL(url); }
}

/* ─── Riquadro della foto e finestra ───────────────────────────────────── */
function picBtn(i) {
  const v = Photos.get(i.id);
  return `<button type="button" class="pic${v ? '' : ' none'}" data-pic="${esc(i.id)}" aria-label="${esc(t(v ? 'pic_see' : 'pic_add', { n: i.name }))}">${v ? `<img src="${v}" alt="">` : '<svg class="ni" aria-hidden="true"><use href="#i-cam"/></svg>'}</button>`;
}
function paintPics(id) {
  $$('[data-pic]').forEach(b => { const i = OFFICE.items.find(x => x.id === b.dataset.pic); if (i && (!id || i.id === id)) b.outerHTML = picBtn(i); });
}
function bindPhotos() {
  const inp = document.createElement('input'), dlg = document.createElement('dialog');
  inp.type = 'file'; inp.accept = 'image/*'; inp.hidden = true; inp.id = 'pic-file'; dlg.className = 'pic-dlg';
  document.body.append(inp, dlg);
  let cur = '';
  const item = () => OFFICE.items.find(x => x.id === cur);
  $('#main').addEventListener('click', e => {
    const b = e.target.closest('[data-pic]'); if (!b) return;
    cur = b.dataset.pic; const i = item(); if (!i) return;
    if (!Photos.get(cur)) { inp.click(); return; }
    dlg.innerHTML = `<h2>${esc(i.name)}</h2><img src="${Photos.get(cur)}" alt="${esc(i.name)}"><div class="form-act"><button type="button" class="btn btn-gold" data-pd="close">${t('close')}</button><button type="button" class="btn" data-pd="change">${t('pic_change')}</button><button type="button" class="btn btn-ghost-danger" data-pd="del">${t('pic_del')}</button></div>`;
    dlg.setAttribute('aria-label', i.name); dlg.showModal();
  });
  dlg.addEventListener('click', async e => {
    const a = e.target.closest('[data-pd]')?.dataset.pd, i = item();
    if (a === 'close' || e.target === dlg) dlg.close();
    if (a === 'change') inp.click();
    if (a === 'del' && i && confirm(t('pic_del_q', { n: i.name }))) {
      try { await Photos.set(i.id, ''); } catch (x) { toast(t('full_err'), true); return; }
      logAct('inventory', 'pic_del', { what: i.name }); dlg.close(); paintPics(i.id); toast(t('pic_gone'));
    }
  });
  inp.addEventListener('change', async () => {
    const f = inp.files[0], i = item(); inp.value = ''; if (!f || !i) return;
    let v; try { v = await shrink(f); } catch (x) { console.error('Foto', x); toast(t('pic_bad'), true); return; }
    try { await Photos.ready; await Photos.set(i.id, v); } catch (x) { console.error('Foto', x); toast(t('full_err'), true); return; }
    logAct('inventory', 'pic', { what: i.name }); if (dlg.open) dlg.close(); paintPics(i.id); toast(t('pic_ok'));
  });
}
