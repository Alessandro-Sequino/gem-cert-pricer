'use strict';

/* ═══════════════════════════════════════════════════════════════════════════
   SINCRONIZZAZIONE (Firebase Auth + Firestore)
   Attiva solo se firebase-config.js contiene un progetto; altrimenti l'app
   lavora in locale e tutte le funzioni qui sotto non fanno nulla.

   Ogni cosa è un documento a sé (un materiale, un controllo cash, un cliente…):
   due persone che modificano cose diverse non si sovrascrivono mai.
     base[percorso] = versione locale all'ultimo allineamento
     raw[percorso]  = ultimo contenuto visto online
   Un documento va inviato solo se la versione locale è diversa da base: è
   quindi una modifica fatta qui, anche se nel frattempo si era offline.

   Accesso: l'account dell'ufficio collega il dispositivo; l'amministratore ha
   un secondo account (app Firebase «admin»), il solo che legge il registro e
   cambia gli utenti. Lo impongono le regole in firestore.rules, non l'app.
   ═══════════════════════════════════════════════════════════════════════════ */
const Sync = (() => {
  const cfg = window.FIREBASE_CONFIG;
  const enabled = !!(cfg && cfg.projectId && cfg.apiKey);
  const KEY_LINK = 'gcp3_linked', KEY_BASE = 'gcp3_base';
  const COLS = ['app', 'clients', 'quotes', 'items', 'cash', 'users'];
  const SDK = ['app', 'auth', 'firestore'].map(n => `vendor/firebase-${n}-compat.js`);

  const S = { enabled, ready: false, state: enabled ? 'boot' : 'off' };
  let db, auth, adb, aauth, office = null, admin = null;
  let base = {}, raw = {}, firstLink = false, seen = new Set(), stops = [], stopLog = null;
  let pushTimer = 0, renderTimer = 0, cached = true, writing = false, backupDone = false;

  /* ─── Dati locali ⇄ documenti ─────────────────────────────────────────── */
  const canon = v => {
    if (Array.isArray(v)) return '[' + v.map(x => canon(x === undefined ? null : x)).join(',') + ']';
    if (v && typeof v === 'object') return '{' + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + canon(v[k])).join(',') + '}';
    return JSON.stringify(v);
  };
  const plain = v => JSON.parse(JSON.stringify(v));
  // In «vista cliente» RATES contiene il listino del cliente: i dati aziendali sono nel localStorage
  const company = () => (CLIENT ? loadCompanyRates() : RATES);
  const storeCompany = r => { linkCache.clear(); try { localStorage.setItem(STORE_RATES, JSON.stringify(r)); } catch (e) { /* noop */ } };
  const docId = id => encodeURIComponent(id);

  function docs() {
    const r = company(), out = {};
    // un tariffario vuoto non si invia: un telefono appena collegato non deve azzerare quello online
    if (isConfigured(r) || r.shop.name || r.shop.phone || base['app/rates']) out['app/rates'] = { loose: r.loose, mounted: r.mounted, tennis: r.tennis, shop: r.shop };
    const settings = o => ({ cats: o.cats, staleDays: o.staleDays, tiNames: o.tiNames, tiLast: o.tiLast, typeCodes: o.typeCodes, ant: o.ant });
    if (base['app/office'] || canon(settings(OFFICE)) !== canon(settings(normOffice(null)))) out['app/office'] = settings(OFFICE);
    if (Object.keys(OFFICE.prices).length) out['app/prices'] = OFFICE.prices;
    if (Object.keys(OFFICE.cards).length) out['app/cards'] = OFFICE.cards;
    if (OFFICE.moves.length || base['app/moves']) out['app/moves'] = Object.fromEntries(OFFICE.moves.map(m => [m.id, m]));
    if (OFFICE.msgs.length || base['app/msgs']) out['app/msgs'] = Object.fromEntries(OFFICE.msgs.map(m => [m.id, m]));
    Object.assign(out, takeinDocs());
    r.clients.forEach(c => { out['clients/' + docId(c.id)] = c; });
    r.quotes.forEach(q => { out['quotes/' + docId(q.id)] = q; });
    OFFICE.items.forEach(i => { out['items/' + docId(i.id)] = i; });
    OFFICE.cash.forEach(c => { out['cash/' + docId(c.id)] = c; });
    OFFICE.users.forEach(({ pw, ...u }) => { out['users/' + docId(u.id)] = u; });
    return out;
  }

  // Scrive nei dati locali un documento arrivato online (data = null → eliminato)
  function applyDoc(path, data, r) {
    const [col, did] = path.split('/'), id = decodeURIComponent(did);
    const put = (list, rec) => { const k = list.findIndex(x => x.id === id); if (!rec) { if (k >= 0) list.splice(k, 1); } else if (k >= 0) list[k] = rec; else list.push(rec); };
    if (data && col !== 'app') data = { ...data, id };   // fa fede il nome del documento
    if (path === 'app/rates') { if (data) { const n = normRates(data); Object.assign(r, { loose: n.loose, mounted: n.mounted, tennis: n.tennis, shop: n.shop }); } return; }
    if (path === 'app/office') { if (data) Object.assign(OFFICE, { cats: normCats(data.cats), staleDays: normStale(data.staleDays), tiNames: normTiNames(data.tiNames), tiLast: normTiLast(data.tiLast), typeCodes: normCodes(data.typeCodes), ant: normAnt(data.ant) || OFFICE.ant }); return; }
    if (path === 'app/prices') { OFFICE.prices = { ...(firstLink ? OFFICE.prices : {}), ...normPrices(data) }; return; }
    if (path === 'app/cards') { OFFICE.cards = { ...(firstLink ? OFFICE.cards : {}), ...normCards(data) }; return; }
    if (path === 'app/moves') { const l = Object.values(data || {}).map(normMove), ids = new Set(l.map(m => m.id)); OFFICE.moves = [...(firstLink ? OFFICE.moves.filter(m => !ids.has(m.id)) : []), ...l]; return; }
    if (path === 'app/msgs') { const l = Object.values(data || {}).map(normMsg), ids = new Set(l.map(m => m.id)); OFFICE.msgs = [...(firstLink ? OFFICE.msgs.filter(m => !ids.has(m.id)) : []), ...l]; return; }
    if (path.startsWith('app/ti-')) { applyTakein(did.slice(3), data, firstLink); return; }
    if (col === 'clients') put(r.clients, data && normClients([data])[0]);
    if (col === 'quotes') put(r.quotes, data && normQuotes([data])[0]);
    if (col === 'items') put(OFFICE.items, data && normItemRec(data));
    if (col === 'cash') put(OFFICE.cash, data && normCashRec(data));
    if (col === 'users') put(OFFICE.users, data && normUserRec(data));
  }

  /* ─── Ricezione ───────────────────────────────────────────────────────── */
  function reconcile(col, snap) {
    const r = company(), local = docs(), remote = {}, applied = [], merged = {};
    snap.docs.forEach(d => { remote[col + '/' + d.id] = d.data(); });
    for (const [path, data] of Object.entries(remote)) {
      const c = canon(data);
      if (raw[path] === c) continue;
      const mine = local[path] === undefined ? undefined : canon(local[path]);
      if (mine === c) base[path] = c;   // è l'eco di una modifica fatta qui: niente da ridisegnare
      else if (mine === base[path] || firstLink) {
        if (firstLink && path === 'app/rates' && mine && mine !== c && !backupDone) { backupDone = true; exportRates(); setTimeout(() => toast(t('link_backup')), 600); }
        applyDoc(path, data, r); applied.push(path);
        if (firstLink && (path.startsWith('app/ti-') || path === 'app/prices' || path === 'app/cards' || path === 'app/moves' || path === 'app/msgs')) merged[path] = c;
      }
      raw[path] = c;
    }
    // Eliminati altrove (dalla sola copia offline, magari incompleta, non si deduce nulla)
    if (!snap.metadata.fromCache || snap.metadata.hasPendingWrites) {
      for (const path of Object.keys(raw)) {
        if (!path.startsWith(col + '/') || remote[path]) continue;
        const mine = local[path] === undefined ? undefined : canon(local[path]);
        if (mine !== undefined && mine === base[path]) { applyDoc(path, null, r); applied.push(path); }
        delete raw[path]; delete base[path];
      }
    }
    if (applied.length) {
      storeCompany(r); storeOffice(); storeTakein();
      HAS_COMPANY = true;
      const now = docs();
      applied.forEach(p => { if (now[p]) base[p] = merged[p] || canon(now[p]); else delete base[p]; });
      later();
    }
    // Salvato solo qui: a questo punto Firestore ha già messo al sicuro le scritture in sospeso
    if (S.ready) storeBase();
  }
  // raw coincide quasi sempre con base: si salvano solo le differenze
  const storeBase = () => { try { localStorage.setItem(KEY_BASE, JSON.stringify({ base, raw: Object.fromEntries(Object.entries(raw).filter(([p, c]) => base[p] !== c)), same: Object.keys(raw).filter(p => base[p] === raw[p]) })); } catch (e) { console.warn('Stato non salvato', e); } };
  const later = () => { if (!S.ready) return; clearTimeout(renderTimer); renderTimer = setTimeout(refreshView, 80); };

  function onSnap(col, snap) {
    cached = snap.metadata.fromCache;
    // Primo collegamento: servono i dati veri del server, non la copia offline vuota
    if (firstLink && snap.metadata.fromCache) return;
    reconcile(col, snap);
    if (!S.ready) {
      seen.add(col);
      if (seen.size === COLS.length) becomeReady();
    }
    updateSyncState();
  }

  function becomeReady() {
    S.ready = true;
    try { localStorage.setItem(KEY_LINK, cfg.projectId); } catch (e) { /* noop */ }
    firstLink = false;
    storeBase();
    if (!isPublic()) HAS_COMPANY = true;
    // attività registrate prima del collegamento
    const old = LOG.splice(0); try { localStorage.removeItem(STORE_LOG); } catch (e) { /* noop */ }
    old.forEach(S.log);
    push();
    renderAll();
  }

  function onErr(e) {
    console.error('Firestore', e);
    if (e.code === 'permission-denied' || e.code === 'unauthenticated') { S.state = 'denied'; S.ready = false; updateGate(); }
    updateSyncState();
  }

  /* ─── Invio ───────────────────────────────────────────────────────────── */
  function push() { if (!S.ready) return; clearTimeout(pushTimer); pushTimer = setTimeout(flush, 500); }

  function flush() {
    clearTimeout(pushTimer);
    if (!S.ready) return;
    const now = docs(), todo = [];
    for (const [p, d] of Object.entries(now)) if (canon(d) !== base[p]) todo.push([p, d]);
    for (const p of Object.keys(base)) if (now[p] === undefined) todo.push([p, null]);
    const mine = todo.filter(([p]) => !p.startsWith('users/')), users = todo.filter(([p]) => p.startsWith('users/'));
    for (let i = 0; i < mine.length; i += 400) send(db, mine.slice(i, i + 400));
    if (users.length && admin) send(adb, users);
  }

  function send(target, list) {
    const batch = target.batch(), undo = [];
    for (const [p, d] of list) {
      undo.push([p, base[p]]);
      const ref = target.doc(p);
      // mergeFields: sostituisce i campi conosciuti e conserva quelli aggiunti da versioni più nuove
      if (d) {
        const v = plain(d), prev = p.startsWith('app/') && base[p] ? JSON.parse(base[p]) : null;
        // I documenti «app/» raccolgono cose diverse (tabelle, entrate di un mese): si inviano solo le parti cambiate
        const keys = prev ? Object.keys(v).filter(k => canon(v[k]) !== canon(prev[k])) : Object.keys(v);
        for (const k of Object.keys(prev || {})) if (!(k in v)) { v[k] = firebase.firestore.FieldValue.delete(); keys.push(k); }
        batch.set(ref, v, { mergeFields: keys }); base[p] = canon(d);
      }
      else { batch.delete(ref); delete base[p]; }
    }
    writing = true; updateSyncState();
    batch.commit().catch(e => {
      console.error('Invio non riuscito', e);
      undo.forEach(([p, b]) => { if (b === undefined) delete base[p]; else base[p] = b; });
      toast(t('write_err'), true);
    }).finally(() => { writing = false; updateSyncState(); });
  }

  S.log = e => {
    if (!db) return;
    const FV = firebase.firestore.FieldValue;
    db.collection('log').doc(e.id).set({ ...plain(e), at: FV.serverTimestamp() }).catch(x => console.error('Registro', x));
  };

  /* ─── Accesso ─────────────────────────────────────────────────────────── */
  const loadScript = src => new Promise((ok, ko) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => ko(new Error(src)); document.head.append(s); });
  const firstAuth = a => new Promise(ok => { const stop = a.onAuthStateChanged(u => { stop(); ok(u); }); });

  S.start = async () => {
    if (!enabled || S.started || isPublic()) return;
    S.started = true;
    try {
      const saved = JSON.parse(localStorage.getItem(KEY_BASE) || 'null');
      if (saved && localStorage.getItem(KEY_LINK) === cfg.projectId) { base = saved.base; raw = { ...saved.raw }; (saved.same || []).forEach(p => { raw[p] = base[p]; }); }
    } catch (e) { /* si riparte da zero */ }
    firstLink = !S.linked();
    try { for (const s of SDK) await loadScript(s); }
    catch (e) { S.state = 'sdk'; updateGate(); return; }
    // la copia offline (sw.js) non include l'SDK: lo salva chi lo usa davvero
    navigator.serviceWorker?.ready.then(() => caches.keys()).then(ks => Promise.all(ks.filter(k => k.startsWith('gestionale-')).map(k => caches.open(k).then(c => c.addAll(SDK))))).catch(() => { /* offline: è già salvato */ });
    const main = firebase.initializeApp(cfg), second = firebase.initializeApp(cfg, 'admin');
    [db, auth, adb, aauth] = [main.firestore(), main.auth(), second.firestore(), second.auth()];
    if (cfg.emulator) {   // solo per i test in locale
      [auth, aauth].forEach(a => a.useEmulator(cfg.emulator.auth, { disableWarnings: true }));
      [db, adb].forEach(d => d.useEmulator(...cfg.emulator.firestore));
    }
    auth.languageCode = aauth.languageCode = UI.lang;
    try { await db.enablePersistence({ synchronizeTabs: true }); } catch (e) { console.warn('Copia offline non disponibile', e.code); }
    [office, admin] = await Promise.all([firstAuth(auth), firstAuth(aauth)]);
    if (office) listen(); else { S.state = 'login'; updateGate(); }
    if (admin) listenLog();
  };

  function listen() {
    S.state = 'on'; seen = new Set();
    updateGate();
    stops = COLS.map(c => db.collection(c).onSnapshot({ includeMetadataChanges: true }, s => onSnap(c, s), onErr));
  }
  function listenLog() {
    if (stopLog) stopLog();
    stopLog = adb.collection('log').orderBy('ts', 'desc').limit(LOG_MAX).onSnapshot(s => { LOG = s.docs.map(d => d.data()); later(); }, e => console.error('Registro', e));
  }

  S.login = async (mail, pw) => {
    office = (await auth.signInWithEmailAndPassword(mail, pw)).user;
    listen();
  };
  S.adminLogin = async (mail, pw, remember) => {
    const P = firebase.auth.Auth.Persistence;
    await aauth.setPersistence(remember ? P.LOCAL : P.SESSION);
    admin = (await aauth.signInWithEmailAndPassword(mail, pw)).user;
    listenLog();
  };
  S.adminLogout = async () => {
    flush();
    if (stopLog) stopLog();
    stopLog = null; LOG = []; admin = null;
    await aauth.signOut();
  };
  S.adminReady = () => !!admin;
  S.adminPassword = async (old, nw) => {
    await admin.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(admin.email, old));
    await admin.updatePassword(nw);
  };
  S.resetPassword = mail => aauth.sendPasswordResetEmail(mail);
  S.email = () => office?.email || '';

  // Toglie i dati da questo dispositivo; online restano
  S.unlink = async () => {
    flushLogs(); flush();
    stops.forEach(f => f()); if (stopLog) stopLog();
    if (navigator.onLine && S.ready) await Promise.race([db.waitForPendingWrites(), new Promise(ok => setTimeout(ok, 5000))]);
    S.ready = false;
    await Promise.allSettled([auth.signOut(), aauth.signOut()]);
    try { await db.terminate(); await db.clearPersistence(); } catch (e) { console.warn(e); }
    // un dispositivo mai collegato con successo conserva i propri dati locali
    if (S.linked()) [STORE_RATES, STORE_OFFICE, STORE_TAKEIN, STORE_LOG, STORE_QUOTE, KEY_BASE, KEY_LINK, KEY_REMEMBER].forEach(k => loc.set(k, null));
    ses.set(KEY_USER, null);
    location.reload();
  };

  S.push = push;
  S.flush = flush;
  S.linked = () => { try { return enabled && localStorage.getItem(KEY_LINK) === cfg.projectId; } catch (e) { return false; } };
  S.active = () => enabled && S.ready;
  S.status = () => (!enabled ? 'local' : S.state === 'denied' || S.state === 'sdk' ? 'error' : !S.ready ? 'wait' : !navigator.onLine || cached ? 'offline' : writing ? 'saving' : 'online');
  ['online', 'offline'].forEach(ev => window.addEventListener(ev, () => updateSyncState()));
  return S;
})();
