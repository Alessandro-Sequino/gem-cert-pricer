'use strict';

/* ═══════════════════════════════════════════════════════════════════════════
   GESTIONALE — utenti, inventario, contabilità cash, registro attività
   Si appoggia alle funzioni comuni di index.html (t, esc, toast, saveRates…).
   I dati vivono in OFFICE e nel localStorage; sync.js li allinea online.
   Il repository è pubblico: qui non vanno mai nomi, cifre o scorte reali.
   ═══════════════════════════════════════════════════════════════════════════ */
const STORE_OFFICE = 'gcp3_office';
const STORE_LOG = 'gcp3_log';
const KEY_USER = 'gcp3_user';           // sessionStorage: utente della sessione aperta
const KEY_REMEMBER = 'gcp3_remember';   // localStorage: utente ricordato sul dispositivo
const KEY_SKIP = 'gcp3_skip_setup';     // sessionStorage: «configura più tardi»
const LOG_MAX = 3000;     // attività conservate
const LOG_SHOW = 500;     // attività mostrate insieme
const MIN_PW = 6;

const PRIOS = ['crit', 'next', 'wait', 'ok'];
const MODES = ['exact', 'approx', 'level'];
const ORIGINS = ['antwerp', 'local'];
const AREAS = ['inventory', 'cash', 'takein', 'payments', 'prices', 'rates', 'clients', 'quotes', 'users', 'messages'];

let OFFICE = null;
let LOG = [];
let USER = null;

/* ─── Testi ────────────────────────────────────────────────────────────── */
Object.assign(I18N.it, {
  nav_inv: 'Inventario', nav_cash: 'Cash', nav_log: 'Registro', nav_users: 'Utenti e dati', nav_more: 'Altro',
  title_inventario: 'Inventario · Italy Office', title_cash: 'Contabilità cash · Italy Office',
  title_registro: 'Registro attività · Italy Office', title_utenti: 'Utenti e dati · Italy Office',
  switch_user: 'Cambia utente',
  need_admin: 'Questa operazione è riservata all\'amministratore',
  cancel: 'Annulla', save: 'Salva', edit_s: 'Modifica', del: 'Elimina', close: 'Chiudi', back: '← Indietro',
  sync_local: 'Dati solo qui', sync_wait: 'Collegamento…', sync_online: 'Sincronizzato', sync_saving: 'Salvataggio…',
  sync_offline: 'Offline', sync_error: 'Errore di accesso',
  foot_privacy_cloud: 'Dati condivisi tra i dispositivi collegati dell\'ufficio',
  confirm_reset_cloud: 'Azzerare le tariffe per TUTTI i dispositivi collegati? Clienti e preventivi restano. Conviene prima esportare una copia.',
  confirm_import_cloud: 'L\'importazione sostituisce tariffe, clienti e preventivi su TUTTI i dispositivi collegati. Continuare?',
  today_at: 'oggi alle {h}', yesterday_at: 'ieri alle {h}', never: 'mai',

  flt: 'Filtri e ordine',
  ord_by: 'Ordina per', ord_date: 'Data', ord_check: 'Ultimo controllo', ord_tier: 'Tier', ord_custom: 'Prezzi su misura', ord_qn: 'Numero', ord_upd: 'Aggiornamento',
  ord_num_up: 'Crescente', ord_num_down: 'Decrescente', ord_txt_up: 'A → Z', ord_txt_down: 'Z → A', ord_date_up: 'Dal più vecchio', ord_date_down: 'Dal più recente', ord_prio_up: 'Prima i più urgenti', ord_prio_down: 'Prima i meno urgenti',
  wel_h: 'Il costo dei certificati per i tuoi gioielli', wel_p: 'Per vedere i tuoi prezzi apri il <strong>link personale</strong> che ti abbiamo inviato.', wel_p2: 'Non ce l\'hai? Chiedilo in negozio, oppure inquadra il codice QR esposto al banco.', wel_office: 'Accesso ufficio', wel_back: '← Indietro',
  gate_pick: 'Chi sei?', gate_pick_p: 'Scegli il tuo nome per iniziare.', gate_admin: 'Amministratore',
  gate_pw: 'Password', gate_pw_for: 'Ciao {name}', gate_remember: 'Ricordami su questo dispositivo', gate_enter: 'Entra',
  gate_pw_bad: 'Password non corretta', gate_forgot: 'Password dimenticata?', gate_forgot_sent: 'Ti ho inviato un\'email per reimpostarla',
  gate_setup: 'Prepariamo il gestionale', gate_setup_p: 'Inserisci chi userà l\'app. Potrai cambiare i nomi quando vuoi.',
  gate_admin_name: 'Il tuo nome (amministratore)', gate_admin_mail: 'La tua email amministratore su Firebase', gate_new_pw: 'Scegli una password', gate_new_pw_hint: 'Almeno {n} caratteri. Annotala: su questo dispositivo non si può recuperare.',
  gate_others: 'Altri utenti', gate_add_user: '+ Aggiungi utente', gate_start: 'Inizia', gate_later: 'Più tardi', gate_restore: 'Usi già il gestionale altrove? Carica la copia dei dati',
  gate_other_n: 'Nome utente {n}',
  gate_login: 'Collega questo dispositivo', gate_login_p: 'Accedi una sola volta con l\'account dell\'ufficio. Poi basterà scegliere il nome.',
  gate_mail: 'Email dell\'ufficio', gate_login_btn: 'Collega', gate_loading: 'Carico i dati…',
  gate_sdk_err: 'Non riesco a raggiungere il servizio online. Controlla la connessione e riprova.', gate_retry: 'Riprova',
  gate_rules_err: 'Questo account non ha accesso ai dati. Controlla le regole di Firestore e gli UID.', gate_other_account: 'Usa un altro account',
  gate_wait_setup: 'Il gestionale non è ancora pronto: l\'amministratore deve prima creare gli utenti.',
  err_name: 'Scrivi il tuo nome', err_pw: 'La password deve avere almeno {n} caratteri', err_crypto: 'Questo browser non permette di proteggere la password: apri l\'app dal suo indirizzo https',
  err_dup: 'Esiste già un utente con questo nome', err_auth: 'Email o password non corrette', err_net: 'Connessione assente: riprova', err_auth_other: 'Accesso non riuscito ({code})',

  hi: 'Ciao, {name}', hi_none: 'Il tuo ufficio', home_office_eyebrow: 'Gestionale',
  tile_crit: 'Scorte critiche', tile_next: 'Per la prossima spedizione', tile_stale: 'Da ricontrollare', tile_cash: 'Ultimo controllo cash',
  tile_none: 'Nessun materiale', tile_ok: 'Tutto a posto', tile_no_cash: 'Nessun controllo registrato', tile_and: '+ altri {n}',
  recent: 'Attività recenti', see_all: 'Vedi tutto', diff_s: 'differenza {v}',

  inv_eyebrow: 'Materiali d\'ufficio', inv_h1: 'Inventario', inv_intro: 'Tutto ciò che c\'è in ufficio, lo stato delle scorte e cosa ordinare.',
  cat_cert: 'Materiale per certificati', cat_blister: 'Materiali per blister', cat_reception: 'Materiali per la reception',
  inv_file: 'Carica file', invf_h: 'Carica inventario da file', invf_p: '{f}: {n} materiali. Controlla e conferma: finché non premi il pulsante non cambia nulla.', invf_date: 'Quantità al {d}.', invf_upd: 'Aggiorna anche i {n} materiali già presenti', invf_upd_p: 'Senza la spunta restano come sono ora.', invf_go: 'Carica {n} materiali', invf_done: '{a} materiali aggiunti, {u} aggiornati', invf_bad: 'Questo non è un file di inventario.', invf_has: 'già presente',
  inv_new: '+ Nuovo materiale', inv_bulk: 'Incolla elenco', inv_order: 'Lista ordini', inv_cats: 'Funzioni',
  inv_search: 'Cerca materiale…', inv_by_cat: 'Per funzione', inv_by_prio: 'Per priorità', inv_group: 'Raggruppa',
  org_all: 'Tutte le provenienze', org_antwerp: 'Da Anversa', org_local: 'Fornitore locale', org_antwerp_s: 'Anversa', org_local_s: 'Locale',
  prio: 'Priorità d\'ordine', prio_auto: 'Automatica', prio_crit: 'Critico', prio_next: 'Prossima spedizione', prio_wait: 'Può aspettare', prio_ok: 'A posto', prio_count: 'Da contare', prio_ordered: 'In arrivo',
  prio_auto_now: 'Automatica: {p}',
  lvl_0: 'Finito', lvl_1: 'Quasi finito', lvl_2: 'A metà', lvl_3: 'Pieno',
  mode_exact: 'Numero esatto', mode_approx: 'Stima', mode_level: 'Solo livello',
  checked: 'Controllato {when}', checked_by: 'Controllato {when} da {who}', never_checked: 'Mai controllato',
  inv_last: 'Ultimo aggiornamento: {when}', inv_last_by: 'Ultimo aggiornamento: {when} da {who}',
  confirm_stock: '✓ Confermo', confirm_stock_t: 'La quantità è ancora giusta: aggiorna solo la data',
  stock_ok: 'Scorta confermata', inv_empty_h: 'L\'inventario è vuoto', inv_empty: 'Aggiungi un materiale alla volta, oppure incolla l\'elenco che hai nelle note del telefono.',
  inv_nomatch: 'Nessun materiale con questi filtri.', show_all: 'Mostra tutto',
  f_name: 'Materiale', f_name_ph: 'es. Carta A4', f_cat: 'Funzione', f_origin: 'Provenienza', f_mode: 'Come conti la scorta', f_qty: 'Quantità', f_unit: 'Unità', f_unit_ph: 'es. risme, scatole', f_level: 'Livello',
  f_min: 'Avvisami quando ne restano', f_min_hint: 'Con priorità automatica: sotto questa quantità passa a «Prossima spedizione», a zero a «Critico».', f_oqty: 'Quanto ordinare di solito', f_oqty_ph: 'es. 10 risme', f_note: 'Note',
  mode_hint_exact: 'Per ciò che si conta uno per uno.', mode_hint_approx: 'Un numero indicativo: comparirà con «circa».', mode_hint_level: 'Nessun numero: solo pieno, a metà, quasi finito o finito.',
  about: 'circa', item_new_h: 'Nuovo materiale', item_saved: 'Materiale salvato', item_deleted: 'Materiale eliminato', confirm_del_item: 'Eliminare «{name}» dall\'inventario?', err_item_name: 'Scrivi il nome del materiale',
  confirm_leave: 'Ci sono modifiche non salvate. Uscire lo stesso?',
  bulk_p: 'Un materiale per riga. Se vuoi, aggiungi la quantità dopo i due punti («Carta A4: 5 risme»). Una riga che finisce con i due punti («Blister:») vale come titolo della funzione.',
  bulk_ph: 'Certificati:\nCarta A4: 5 risme\nToner nero: circa 2\nBlister:\nBustine piccole', bulk_cat: 'Funzione se non c\'è un titolo', bulk_add: 'Aggiungi {n} materiali', bulk_done: '{n} materiali aggiunti', bulk_dup: 'già presente, saltato', bulk_newcat: 'nuova funzione',
  cats_p: 'Le funzioni raggruppano i materiali. Puoi rinominarle, aggiungerne o togliere quelle vuote.', cats_add: '+ Aggiungi funzione', cats_new: 'Nuova funzione', cats_n: '{n} materiali', stale_after: 'Segnala come vecchio un controllo dopo (giorni)',
  ord_h: 'Lista ordini', ord_p: 'I materiali da ordinare, dal più urgente. Togli la spunta a ciò che non serve.', ord_empty: 'Niente da ordinare con questi filtri.', ord_copy: 'Copia elenco', ord_wa: 'WhatsApp', ord_mail: 'Email', ord_mark: 'Segna come ordinati', ord_marked: '{n} materiali segnati come ordinati', ord_title: 'Materiali da ordinare', ord_left: 'rimasti: {q}', ord_none_sel: 'Seleziona almeno un materiale', ord_copied: 'Elenco copiato', ord_qty_aria: 'Quantità da ordinare: {name}',
  ordered_on: 'Ordinato il {d}', arrived: 'È arrivato', arrived_q: '{name}: quanti ne hai adesso in ufficio?', ord_undo: 'Annulla ordine', bad_num: 'Scrivi un numero valido', copy_fail: 'Copia non riuscita',

  cash_eyebrow: 'Contabilità', cash_h1: 'Controllo <em>cash</em>', cash_intro: 'Quanto cash dovrebbe esserci: gli incassi cash dei Pagamenti meno il cash ad Anversa. Contalo e confronta.',
  cash_new: '+ Nuovo controllo', cash_paste: 'Incolla da Excel', c_date: 'Situazione al', c_ant: 'Cash ad Anversa', c_real: 'Cash reale', c_exp: 'Cash che dovrebbe esserci', c_diff: 'Differenza', c_note: 'Note', c_by: 'Registrato da',
  c_real_hint: 'Contante in cassaforte. Non comprende Anversa.', cash_last: 'Ultimo controllo', cash_empty_h: 'Nessun controllo registrato', cash_empty: 'Registra il primo controllo, oppure copia le righe dal tuo Excel e incollale qui.',
  cash_edit_h: 'Modifica controllo', cash_new_h: 'Nuovo controllo', cash_saved: 'Controllo salvato', cash_deleted: 'Controllo eliminato', confirm_del_cash: 'Eliminare il controllo del {d}?', err_cash: 'Compila data, cash reale e cash che dovrebbe esserci', cash_since: 'dal controllo precedente {v}',
  cash_paste_p: 'In Excel seleziona le righe (data, Anversa, reale, che dovrebbe esserci), copia e incolla qui sotto. La differenza la calcola l\'app.', cash_paste_add: 'Aggiungi {n} controlli', cash_paste_none: 'Non riconosco ancora nessuna riga valida.', cash_paste_done: '{n} controlli aggiunti', cash_paste_skip: '{n} righe già presenti, saltate', cash_paste_bad: '{n} righe non riconosciute, saltate',
  d_ok: 'In pari', d_more: 'In più', d_less: 'Mancano',

  log_eyebrow: 'Solo amministratore', log_h1: 'Registro <em>attività</em>', log_intro: 'Chi ha fatto cosa, e quando.', log_all_u: 'Tutti gli utenti', log_all_a: 'Tutte le sezioni', log_empty: 'Nessuna attività registrata.', log_max: 'Sono mostrate le ultime {n} attività.', log_noname: 'Senza utente',
  area_inventory: 'Inventario', area_cash: 'Cash', area_rates: 'Tariffe', area_clients: 'Clienti', area_quotes: 'Preventivi', area_users: 'Utenti',
  act_item_new: 'ha aggiunto', act_item_bulk: 'ha aggiunto da elenco', act_item_edit: 'ha modificato', act_item_del: 'ha eliminato', act_stock: 'ha aggiornato la scorta di', act_stock_ok: 'ha confermato la scorta di', act_prio: 'ha cambiato la priorità di', act_ordered: 'ha segnato come ordinato', act_order_undo: 'ha annullato l\'ordine di', act_arrived: 'ha segnato come arrivato', act_cats: 'ha modificato le impostazioni dell\'inventario',
  act_cash_new: 'ha registrato il controllo del', act_cash_edit: 'ha modificato il controllo del', act_cash_del: 'ha eliminato il controllo del', act_cash_bulk: 'ha incollato da Excel',
  act_rates_import: 'ha importato', act_rates_reset: 'ha azzerato le tariffe', act_rates_edit: 'ha modificato la tabella', act_client_new: 'ha aggiunto', act_client_edit: 'ha modificato', act_client_del: 'ha eliminato', act_quote_save: 'ha salvato il preventivo', act_quote_del: 'ha eliminato il preventivo',
  act_user_new: 'ha aggiunto l\'utente', act_user_edit: 'ha rinominato l\'utente', act_user_del: 'ha rimosso l\'utente', act_user_login: 'è entrato/a', act_user_pw: 'ha cambiato la password',
  n_rows: '{n} righe',

  users_eyebrow: 'Impostazioni', users_h1: 'Utenti <em>e dati</em>', users_intro: 'Chi usa l\'app e dove sono salvati i dati.',
  users_t: 'Utenti', users_add: '+ Aggiungi utente', users_new: 'Nome del nuovo utente', users_none: 'Non hai ancora configurato gli utenti.', users_setup: 'Configura utenti', users_you: 'tu', confirm_del_user: 'Rimuovere {name}? Le sue attività restano nel registro.', users_only_admin: 'Solo l\'amministratore può modificare gli utenti.',
  pw_t: 'Password amministratore', pw_old: 'Password attuale', pw_new: 'Nuova password', pw_save: 'Cambia password', pw_ok: 'Password cambiata',
  data_t: 'Dove sono i dati', data_local: 'I dati stanno <strong>solo su questo dispositivo</strong>, in questo browser. Non vengono inviati da nessuna parte.', data_cloud: 'I dati sono condivisi tra tutti i dispositivi collegati con l\'account <strong>{mail}</strong>.', data_backup: '⬇ Scarica una copia', data_backup_p: 'Il file contiene utenti, tariffe, clienti, preventivi, inventario con le foto, cash, take-in, pagamenti e note prezzi.', data_unlink: 'Scollega questo dispositivo', confirm_unlink: 'Scollegare questo dispositivo? I dati verranno tolti da qui ma restano online. Per rientrare servirà la password dell\'ufficio.',
  link_backup: 'Le tariffe di questo dispositivo erano diverse da quelle online: ora usi quelle online. Ho scaricato una copia delle precedenti.', write_err: 'Modifica non salvata online: accesso negato',
});

Object.assign(I18N.en, {
  nav_inv: 'Inventory', nav_cash: 'Cash', nav_log: 'Activity', nav_users: 'Users and data', nav_more: 'More',
  title_inventario: 'Inventory · Italy Office', title_cash: 'Cash accounting · Italy Office',
  title_registro: 'Activity log · Italy Office', title_utenti: 'Users and data · Italy Office',
  switch_user: 'Switch user',
  need_admin: 'Only the administrator can do this',
  cancel: 'Cancel', save: 'Save', edit_s: 'Edit', del: 'Delete', close: 'Close', back: '← Back',
  sync_local: 'This device only', sync_wait: 'Connecting…', sync_online: 'Synced', sync_saving: 'Saving…',
  sync_offline: 'Offline', sync_error: 'Access error',
  foot_privacy_cloud: 'Data shared between the office\'s connected devices',
  confirm_reset_cloud: 'Clear the rates on ALL connected devices? Clients and quotes are kept. Consider exporting a copy first.',
  confirm_import_cloud: 'Importing replaces rates, clients and quotes on ALL connected devices. Continue?',
  today_at: 'today at {h}', yesterday_at: 'yesterday at {h}', never: 'never',

  flt: 'Filters and order',
  ord_by: 'Sort by', ord_date: 'Date', ord_check: 'Last check', ord_tier: 'Tier', ord_custom: 'Custom prices', ord_qn: 'Number', ord_upd: 'Updated',
  ord_num_up: 'Ascending', ord_num_down: 'Descending', ord_txt_up: 'A → Z', ord_txt_down: 'Z → A', ord_date_up: 'Oldest first', ord_date_down: 'Newest first', ord_prio_up: 'Most urgent first', ord_prio_down: 'Least urgent first',
  wel_h: 'The cost of certificates for your jewellery', wel_p: 'To see your prices, open the <strong>personal link</strong> we sent you.', wel_p2: 'Don\'t have it? Ask in the shop, or scan the QR code at the counter.', wel_office: 'Office access', wel_back: '← Back',
  gate_pick: 'Who are you?', gate_pick_p: 'Choose your name to start.', gate_admin: 'Administrator',
  gate_pw: 'Password', gate_pw_for: 'Hi {name}', gate_remember: 'Remember me on this device', gate_enter: 'Enter',
  gate_pw_bad: 'Wrong password', gate_forgot: 'Forgot your password?', gate_forgot_sent: 'I sent you an email to reset it',
  gate_setup: 'Let\'s set up the office app', gate_setup_p: 'Enter who will use the app. You can change the names at any time.',
  gate_admin_name: 'Your name (administrator)', gate_admin_mail: 'Your administrator email on Firebase', gate_new_pw: 'Choose a password', gate_new_pw_hint: 'At least {n} characters. Write it down: it cannot be recovered on this device.',
  gate_others: 'Other users', gate_add_user: '+ Add user', gate_start: 'Start', gate_later: 'Later', gate_restore: 'Already using the app elsewhere? Load the data copy',
  gate_other_n: 'User name {n}',
  gate_login: 'Connect this device', gate_login_p: 'Sign in once with the office account. After that, just choose your name.',
  gate_mail: 'Office email', gate_login_btn: 'Connect', gate_loading: 'Loading data…',
  gate_sdk_err: 'The online service cannot be reached. Check the connection and try again.', gate_retry: 'Try again',
  gate_rules_err: 'This account has no access to the data. Check the Firestore rules and the UIDs.', gate_other_account: 'Use another account',
  gate_wait_setup: 'The office app is not ready yet: the administrator must create the users first.',
  err_name: 'Enter your name', err_pw: 'The password must have at least {n} characters', err_crypto: 'This browser cannot protect the password: open the app from its https address',
  err_dup: 'A user with this name already exists', err_auth: 'Wrong email or password', err_net: 'No connection: try again', err_auth_other: 'Sign-in failed ({code})',

  hi: 'Hi, {name}', hi_none: 'Your office', home_office_eyebrow: 'Office',
  tile_crit: 'Critical stock', tile_next: 'For the next shipment', tile_stale: 'To check again', tile_cash: 'Last cash check',
  tile_none: 'No items', tile_ok: 'All good', tile_no_cash: 'No checks recorded', tile_and: '+ {n} more',
  recent: 'Recent activity', see_all: 'See all', diff_s: 'difference {v}',

  inv_eyebrow: 'Office supplies', inv_h1: 'Inventory', inv_intro: 'Everything in the office, stock levels and what to order.',
  cat_cert: 'Certificate supplies', cat_blister: 'Blister supplies', cat_reception: 'Reception supplies',
  inv_file: 'Load file', invf_h: 'Load inventory from a file', invf_p: '{f}: {n} items. Check and confirm: nothing changes until you press the button.', invf_date: 'Quantities as of {d}.', invf_upd: 'Also update the {n} items already there', invf_upd_p: 'If not ticked they stay as they are.', invf_go: 'Load {n} items', invf_done: '{a} items added, {u} updated', invf_bad: 'This is not an inventory file.', invf_has: 'already there',
  inv_new: '+ New item', inv_bulk: 'Paste list', inv_order: 'Order list', inv_cats: 'Functions',
  inv_search: 'Search item…', inv_by_cat: 'By function', inv_by_prio: 'By priority', inv_group: 'Group by',
  org_all: 'All origins', org_antwerp: 'From Antwerp', org_local: 'Local supplier', org_antwerp_s: 'Antwerp', org_local_s: 'Local',
  prio: 'Order priority', prio_auto: 'Automatic', prio_crit: 'Critical', prio_next: 'Next shipment', prio_wait: 'Can wait', prio_ok: 'All good', prio_count: 'To be counted', prio_ordered: 'On its way',
  prio_auto_now: 'Automatic: {p}',
  lvl_0: 'Out', lvl_1: 'Almost out', lvl_2: 'Half', lvl_3: 'Full',
  mode_exact: 'Exact number', mode_approx: 'Estimate', mode_level: 'Level only',
  checked: 'Checked {when}', checked_by: 'Checked {when} by {who}', never_checked: 'Never checked',
  inv_last: 'Last update: {when}', inv_last_by: 'Last update: {when} by {who}',
  confirm_stock: '✓ Confirm', confirm_stock_t: 'The quantity is still right: only update the date',
  stock_ok: 'Stock confirmed', inv_empty_h: 'The inventory is empty', inv_empty: 'Add one item at a time, or paste the list from your phone notes.',
  inv_nomatch: 'No items match these filters.', show_all: 'Show all',
  f_name: 'Item', f_name_ph: 'e.g. A4 paper', f_cat: 'Function', f_origin: 'Origin', f_mode: 'How you count it', f_qty: 'Quantity', f_unit: 'Unit', f_unit_ph: 'e.g. reams, boxes', f_level: 'Level',
  f_min: 'Warn me when this many are left', f_min_hint: 'With automatic priority: below this quantity it becomes “Next shipment”, at zero “Critical”.', f_oqty: 'Usual order quantity', f_oqty_ph: 'e.g. 10 reams', f_note: 'Notes',
  mode_hint_exact: 'For things you count one by one.', mode_hint_approx: 'A rough number, shown with “about”.', mode_hint_level: 'No number: just full, half, almost out or out.',
  about: 'about', item_new_h: 'New item', item_saved: 'Item saved', item_deleted: 'Item deleted', confirm_del_item: 'Delete “{name}” from the inventory?', err_item_name: 'Enter the item name',
  confirm_leave: 'There are unsaved changes. Leave anyway?',
  bulk_p: 'One item per line. You can add the quantity after a colon (“A4 paper: 5 reams”). A line ending with a colon (“Blister:”) is read as a function title.',
  bulk_ph: 'Certificates:\nA4 paper: 5 reams\nBlack toner: about 2\nBlister:\nSmall bags', bulk_cat: 'Function when there is no title', bulk_add: 'Add {n} items', bulk_done: '{n} items added', bulk_dup: 'already there, skipped', bulk_newcat: 'new function',
  cats_p: 'Functions group the items. You can rename them, add new ones or remove empty ones.', cats_add: '+ Add function', cats_new: 'New function', cats_n: '{n} items', stale_after: 'Flag a check as old after (days)',
  ord_h: 'Order list', ord_p: 'Items to order, most urgent first. Untick what you don\'t need.', ord_empty: 'Nothing to order with these filters.', ord_copy: 'Copy list', ord_wa: 'WhatsApp', ord_mail: 'Email', ord_mark: 'Mark as ordered', ord_marked: '{n} items marked as ordered', ord_title: 'Supplies to order', ord_left: 'left: {q}', ord_none_sel: 'Select at least one item', ord_copied: 'List copied', ord_qty_aria: 'Quantity to order: {name}',
  ordered_on: 'Ordered on {d}', arrived: 'It arrived', arrived_q: '{name}: how many do you have in the office now?', ord_undo: 'Undo order', bad_num: 'Enter a valid number', copy_fail: 'Copy failed',

  cash_eyebrow: 'Accounting', cash_h1: '<em>Cash</em> check', cash_intro: 'How much cash there should be: the cash received in Payments minus the cash in Antwerp. Count it and compare.',
  cash_new: '+ New check', cash_paste: 'Paste from Excel', c_date: 'As of', c_ant: 'Cash in Antwerp', c_real: 'Actual cash', c_exp: 'Expected cash', c_diff: 'Difference', c_note: 'Notes', c_by: 'Recorded by',
  c_real_hint: 'Cash in the safe. Antwerp is not included.', cash_last: 'Last check', cash_empty_h: 'No checks recorded', cash_empty: 'Record the first check, or copy the rows from your Excel file and paste them here.',
  cash_edit_h: 'Edit check', cash_new_h: 'New check', cash_saved: 'Check saved', cash_deleted: 'Check deleted', confirm_del_cash: 'Delete the check of {d}?', err_cash: 'Fill in date, actual cash and expected cash', cash_since: '{v} since the previous check',
  cash_paste_p: 'In Excel select the rows (date, Antwerp, actual, expected), copy and paste them below. The app works out the difference.', cash_paste_add: 'Add {n} checks', cash_paste_none: 'No valid rows recognised yet.', cash_paste_done: '{n} checks added', cash_paste_skip: '{n} rows already there, skipped', cash_paste_bad: '{n} rows not recognised, skipped',
  d_ok: 'Balanced', d_more: 'Over', d_less: 'Short',

  log_eyebrow: 'Administrator only', log_h1: 'Activity <em>log</em>', log_intro: 'Who did what, and when.', log_all_u: 'All users', log_all_a: 'All sections', log_empty: 'No activity recorded.', log_max: 'Showing the last {n} activities.', log_noname: 'No user',
  area_inventory: 'Inventory', area_cash: 'Cash', area_rates: 'Rates', area_clients: 'Clients', area_quotes: 'Quotes', area_users: 'Users',
  act_item_new: 'added', act_item_bulk: 'added from a list', act_item_edit: 'edited', act_item_del: 'deleted', act_stock: 'updated the stock of', act_stock_ok: 'confirmed the stock of', act_prio: 'changed the priority of', act_ordered: 'marked as ordered', act_order_undo: 'cancelled the order of', act_arrived: 'marked as arrived', act_cats: 'changed the inventory settings',
  act_cash_new: 'recorded the check of', act_cash_edit: 'edited the check of', act_cash_del: 'deleted the check of', act_cash_bulk: 'pasted from Excel',
  act_rates_import: 'imported', act_rates_reset: 'cleared the rates', act_rates_edit: 'edited the table', act_client_new: 'added', act_client_edit: 'edited', act_client_del: 'deleted', act_quote_save: 'saved quote', act_quote_del: 'deleted quote',
  act_user_new: 'added user', act_user_edit: 'renamed user', act_user_del: 'removed user', act_user_login: 'signed in', act_user_pw: 'changed the password',
  n_rows: '{n} rows',

  users_eyebrow: 'Settings', users_h1: 'Users <em>and data</em>', users_intro: 'Who uses the app and where the data is stored.',
  users_t: 'Users', users_add: '+ Add user', users_new: 'New user\'s name', users_none: 'You haven\'t set up the users yet.', users_setup: 'Set up users', users_you: 'you', confirm_del_user: 'Remove {name}? Their activity stays in the log.', users_only_admin: 'Only the administrator can change the users.',
  pw_t: 'Administrator password', pw_old: 'Current password', pw_new: 'New password', pw_save: 'Change password', pw_ok: 'Password changed',
  data_t: 'Where the data is', data_local: 'The data is <strong>only on this device</strong>, in this browser. It is not sent anywhere.', data_cloud: 'Data is shared between all devices connected with the account <strong>{mail}</strong>.', data_backup: '⬇ Download a copy', data_backup_p: 'The file contains users, rates, clients, quotes, inventory with photos, cash, take-in, payments and price notes.', data_unlink: 'Disconnect this device', confirm_unlink: 'Disconnect this device? The data is removed from here but stays online. You will need the office password to come back.',
  link_backup: 'The rates on this device were different from the online ones: you now use the online rates. A copy of the previous ones was downloaded.', write_err: 'Change not saved online: access denied',
});

/* ─── Modello e persistenza ────────────────────────────────────────────── */
const str = (v, n = 200) => String(v ?? '').slice(0, n);
const numOrNull = v => (v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));
const isoOrNull = v => (v && !Number.isNaN(Date.parse(v)) ? String(v) : null);
const pick = (v, list, def) => (list.includes(v) ? v : def);
const nowIso = () => new Date().toISOString();
// Data locale (today() di index.html è in UTC: dopo mezzanotte darebbe il giorno prima)
const localDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const isDay = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && !Number.isNaN(Date.parse(s));

const defaultCats = () => [{ id: 'cert', name: '' }, { id: 'blister', name: '' }, { id: 'reception', name: '' }];

function normItemRec(d) {
  const mode = pick(d.mode, MODES, 'exact');
  return {
    id: str(d.id, 60) || newId(), name: str(d.name, 120), cat: str(d.cat, 60) || 'cert', origin: pick(d.origin, ORIGINS, 'antwerp'),
    mode, qty: mode === 'level' ? null : numOrNull(d.qty), level: mode === 'level' ? pick(numOrNull(d.level), [0, 1, 2, 3], null) : null,
    unit: str(d.unit, 30), min: numOrNull(d.min), prio: pick(d.prio, ['auto', ...PRIOS], 'auto'), oqty: str(d.oqty, 60),
    note: str(d.note, 500), ordered: isDay(d.ordered) ? d.ordered : null, upd: isoOrNull(d.upd), by: str(d.by, 60),
  };
}
const normCashRec = d => ({
  id: str(d.id, 60) || newId(), date: isDay(d.date) ? d.date : localDay(), ant: numOrNull(d.ant), real: Number(d.real) || 0, exp: Number(d.exp) || 0,
  note: str(d.note, 500), by: str(d.by, 60), upd: isoOrNull(d.upd), at: isoOrNull(d.at),   // at: momento in cui si è contato (cassa.js)
});
const normMove = d => ({
  id: str(d.id, 60) || newId(), date: isDay(d.date) ? d.date : localDay(), ts: isoOrNull(d.ts) || nowIso(), amt: round2(Number(d.amt) || 0), kind: pick(d.kind, ['pay', 'exp', 'ant', 'bank', 'out', 'in'], 'out'),
  note: str(d.note, 200), k: str(d.k, 60), st: pick(d.st, ['', 'q', 'x'], ''), by: str(d.by, 60),
});
const normAnt = d => (d && numOrNull(d.v) !== null ? { v: round2(Number(d.v)), upd: isoOrNull(d.upd), by: str(d.by, 60) } : null);   // cash ad Anversa
const normUserRec = d => ({
  id: str(d.id, 60) || newId(), name: str(d.name, 60), admin: d.admin === true, email: str(d.email, 120),
  ...(d.pw?.salt && d.pw?.hash ? { pw: { salt: String(d.pw.salt), hash: String(d.pw.hash) } } : {}),
});
const normCats = a => (Array.isArray(a) && a.length ? a.map(c => ({ id: str(c.id, 60) || newId(), name: str(c.name, 80) })) : defaultCats());
const normStale = v => Math.min(365, Math.max(1, Math.round(Number(v)) || 30));
const normTiNames = o => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, v]) => k && ['own', 'review', 'skip'].includes(v)));
const normTiLast = o => (o && isoOrNull(o.ts) && isDay(o.to) ? { ts: o.ts, by: str(o.by, 60), to: o.to } : null);
const normCodes = o => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).map(([k, v]) => [k, str(v, 12)]).filter(([, v]) => v));
// note prezzi: { id: { id, cust, note, by, upd } }
const normPrices = o => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, p]) => /^\w+$/.test(k) && p?.cust).map(([id, p]) => [id, { id, cust: str(p.cust, 120), note: str(p.note, 2000), by: str(p.by, 60), upd: isoOrNull(p.upd) }]));
// schede clienti: { chiave del nome: contatti, note e rate = id del listino in Clienti }
const CARD_FIELDS = { phone: 30, mail: 120, ref: 80, addr: 160, vat: 30, note: 2000, rate: 60, rem: 10 };   // rem: giorno dell'ultimo sollecito
const normCards = o => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).map(([k, c]) => [str(k, 120), Object.fromEntries(Object.entries(CARD_FIELDS).map(([f, n]) => [f, f === 'rem' && !isDay(c?.rem) ? '' : str(c?.[f], n)]))]).filter(([k, c]) => k && Object.values(c).some(Boolean)));
const arr = a => (Array.isArray(a) ? a : []);

function normOffice(d) {
  return {
    users: arr(d?.users).map(normUserRec), items: arr(d?.items).map(normItemRec), cash: arr(d?.cash).map(normCashRec), moves: arr(d?.moves).map(normMove).filter(m => m.amt), ant: normAnt(d?.ant), msgs: arr(d?.msgs).map(normMsg).filter(m => m.text),
    cats: normCats(d?.cats), staleDays: normStale(d?.staleDays), tiNames: normTiNames(d?.tiNames), tiLast: normTiLast(d?.tiLast),
    typeCodes: normCodes(d?.typeCodes), prices: normPrices(d?.prices), cards: normCards(d?.cards), copyOk: d?.copyOk === true,
  };
}

function loadOffice() {
  let d = null;
  try { d = JSON.parse(localStorage.getItem(STORE_OFFICE) || 'null'); } catch (e) { /* dati non leggibili */ }
  OFFICE = normOffice(d);
  // cifra di partenza messa da build-file.js: vale solo finché non se ne inserisce una
  if (!OFFICE.ant && window.ANT_START !== undefined) { OFFICE.ant = normAnt({ v: window.ANT_START }); storeOffice(); }
  loadTakein();
  if (!anyCopy()) OFFICE.copyOk = true;   // niente da chiarire sulle copie
  try { LOG = arr(JSON.parse(localStorage.getItem(STORE_LOG) || '[]')); } catch (e) { LOG = []; }
}
const anyCopy = () => [...TAKEIN.values()].some(e => e.inv && e.no);
function storeOffice() {
  try { localStorage.setItem(STORE_OFFICE, JSON.stringify(OFFICE)); } catch (e) { toast(t('full_err'), true); }
}
function saveOffice() {
  storeOffice();
  HAS_COMPANY = HAS_COMPANY || hasCompany();
  updateInvCount();
  Sync.push();
  Backup.touch();
}
const hasCompany = () => isConfigured() || OFFICE.users.length > 0 || OFFICE.items.length > 0 || OFFICE.cash.length > 0 || TAKEIN.size > 0 || Sync.linked();

const officeExport = () => ({ users: OFFICE.users, items: OFFICE.items, cash: OFFICE.cash, moves: OFFICE.moves, ant: OFFICE.ant, msgs: OFFICE.msgs, cats: OFFICE.cats, staleDays: OFFICE.staleDays, tiNames: OFFICE.tiNames, tiLast: OFFICE.tiLast, typeCodes: OFFICE.typeCodes, prices: OFFICE.prices, cards: OFFICE.cards, copyOk: OFFICE.copyOk, takein: takeinExport(), photos: Photos.all() });
function officeImport(d) {
  const n = normOffice(d);
  Object.assign(OFFICE, { items: n.items, cash: n.cash, moves: n.moves, cats: n.cats, staleDays: n.staleDays });
  // utenti: qui non ce ne sono → quelli della copia, con la password; altrimenti si aggiungono solo i nomi che mancano
  if (!Sync.enabled && n.users.some(u => u.admin && u.pw)) {
    if (!OFFICE.users.length) OFFICE.users = n.users;
    else OFFICE.users.push(...n.users.filter(u => !u.admin && !OFFICE.users.some(x => x.id === u.id || x.name.toLowerCase() === u.name.toLowerCase())));
  }
  if (d.photos) Photos.replace(d.photos);
  if (n.ant) OFFICE.ant = n.ant;
  if (d.msgs) OFFICE.msgs = n.msgs;
  if (d.prices) Object.assign(OFFICE, { typeCodes: n.typeCodes, prices: n.prices });
  if (d.cards) OFFICE.cards = n.cards;
  if (d.takein) { Object.assign(OFFICE, { tiNames: n.tiNames, tiLast: n.tiLast }); takeinImport(d.takein); OFFICE.copyOk = n.copyOk || !anyCopy(); }
  saveOffice();
}

const isAdmin = () => !OFFICE.users.length || !!USER?.admin;
const needAdmin = () => {
  if (isAdmin()) return true;
  toast(t('need_admin'), true);
  return false;
};

/* ─── Registro attività ────────────────────────────────────────────────── */
function logAct(area, act, { what = '', from, to } = {}, user = USER) {
  const e = { id: newId(), ts: nowIso(), user: user?.id || '', name: user?.name || '', area, act, what: str(what, 200) };
  if (from !== undefined) e.from = str(from, 300);
  if (to !== undefined) e.to = str(to, 300);
  if (Sync.active()) { Sync.log(e); return; }
  LOG.unshift(e);
  LOG.length = Math.min(LOG.length, LOG_MAX);
  storeLog(); Backup.touch();
}
const storeLog = () => { try { localStorage.setItem(STORE_LOG, JSON.stringify(LOG)); } catch (e) { console.error('Registro non salvato', e); } };

// Più modifiche ravvicinate alla stessa cosa (es. sei tocchi su «+») diventano una riga sola
const lateLogs = new Map();
function logLater(key, area, act, what, from, to) {
  const p = lateLogs.get(key) || { from };
  clearTimeout(p.timer);
  Object.assign(p, { area, act, what, to, user: USER, timer: setTimeout(() => flushLog(key), 2500) });
  lateLogs.set(key, p);
}
function flushLog(key) {
  const p = lateLogs.get(key); if (!p) return;
  clearTimeout(p.timer); lateLogs.delete(key);
  const to = p.to?.();
  if (p.from !== undefined && p.from === to) return;
  logAct(p.area, p.act, { what: p.what(), from: p.from, to }, p.user);
}
const flushLogs = () => [...lateLogs.keys()].forEach(flushLog);
const logRates = path => logLater('rates:' + path, 'rates', 'rates_edit', () => t(TABLES[path].title));
const logClient = c => logLater('client:' + c.id, 'clients', 'client_edit', () => c.name);

/* ─── Formati ──────────────────────────────────────────────────────────── */
const eur2 = v => (v === null || !Number.isFinite(v) ? '—' : v.toLocaleString(locale(), { style: 'currency', currency: 'EUR', useGrouping: 'always' }));
const eurDiff = v => (Math.abs(v) < 0.005 ? eur2(0) : (v > 0 ? '+' : '−') + eur2(Math.abs(v)));
const fmtQty = v => v.toLocaleString(locale(), { maximumFractionDigits: 2 });
const fmtDay = d => new Date(d + 'T12:00:00').toLocaleDateString(locale(), { day: 'numeric', month: 'short', year: 'numeric' });
const daysSince = iso => Math.round((Date.parse(localDay() + 'T12:00:00') - Date.parse(localDay(new Date(iso)) + 'T12:00:00')) / 864e5);
function ago(iso) {
  if (!iso) return t('never');
  const n = daysSince(iso), h = new Date(iso).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' });
  if (n <= 0) return t('today_at', { h });
  if (n === 1) return t('yesterday_at', { h });
  if (n < 60) return new Intl.RelativeTimeFormat(locale(), { numeric: 'always' }).format(-n, 'day');
  return fmtDay(localDay(new Date(iso)));
}

// Importi scritti a mano o copiati da Excel: «1.234,56», «1,234.56», «1234.56 €»
function parseMoney(s) {
  let x = String(s ?? '').replace(/[€\s\u00a0\u202f'’]/g, '').replace(/[−–]/g, '-');
  if (!/^-?[\d.,]*\d[\d.,]*$/.test(x)) return NaN;
  const last = Math.max(x.lastIndexOf(','), x.lastIndexOf('.'));
  if (last >= 0) {
    const both = x.includes(',') && x.includes('.');
    const count = x.split(x[last]).length - 1;
    const tail = x.length - last - 1;
    // un solo tipo di separatore, ripetuto o seguito da tre cifre: sono migliaia
    const thousands = !both && (count > 1 || tail === 3);
    x = thousands ? x.replace(/[.,]/g, '') : x.slice(0, last).replace(/[.,]/g, '') + '.' + x.slice(last + 1);
  }
  const v = Number(x);
  return Number.isFinite(v) ? round2(v) : NaN;
}
const MONTHS = [['gen', 'jan'], ['feb'], ['mar'], ['apr'], ['mag', 'may'], ['giu', 'jun'], ['lug', 'jul'], ['ago', 'aug'], ['set', 'sep'], ['ott', 'oct'], ['nov'], ['dic', 'dec']];
function parseDay(s) {
  const x = String(s ?? '').trim().toLowerCase();
  let m = x.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/), y, mo, d;
  if (m) [y, mo, d] = [m[1], m[2], m[3]].map(Number);
  else if ((m = x.match(/^(\d{1,2})[\s./-]+([a-zà-ú]{3,}|\d{1,2})\.?[\s./-]+(\d{2}|\d{4})$/))) {
    d = Number(m[1]); y = Number(m[3]); if (y < 100) y += 2000;
    mo = /^\d/.test(m[2]) ? Number(m[2]) : MONTHS.findIndex(a => a.some(k => m[2].startsWith(k))) + 1;
  } else return null;
  const dt = new Date(y, mo - 1, d, 12);
  return mo >= 1 && dt.getMonth() === mo - 1 && dt.getDate() === d ? localDay(dt) : null;
}

async function copyText(txt, okMsg) {
  try { await navigator.clipboard.writeText(txt); toast(okMsg); }
  catch (e) { toast(t('copy_fail'), true); }
}
const opts = (list, cur) => list.map(([v, label]) => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(label)}</option>`).join('');
const fieldHTML = (label, control, hint = '', cls = '') => `<label class="fld ${cls}"><span class="fld-l">${label}</span>${control}${hint ? `<small>${hint}</small>` : ''}</label>`;

/* ═══════════════════════════════════════════════════════════════════════════
   UTENTI — schermata iniziale
   Senza Firebase la password dell'amministratore è salvata come impronta
   (PBKDF2) sul dispositivo; con Firebase è quella del suo account.
   ═══════════════════════════════════════════════════════════════════════════ */
const b64 = buf => btoa(String.fromCharCode(...new Uint8Array(buf)));
async function hashPw(pw, salt = b64(crypto.getRandomValues(new Uint8Array(16)))) {
  if (!globalThis.crypto?.subtle) throw new Error(t('err_crypto'));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 210000 }, key, 256);
  return { salt, hash: b64(bits) };
}
const checkPw = async (u, pw) => !!u.pw && (await hashPw(pw, u.pw.salt)).hash === u.pw.hash;

const ses = { get: k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { /* noop */ } } };
const loc = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* noop */ } } };

/* ═══ Ordine degli elenchi ═══
   Ogni elenco dichiara le voci per cui si può ordinare: [testo, valore, verso iniziale].
   La scelta resta su questo dispositivo. I valori mancanti vanno sempre in fondo. */
const KEY_ORD = 'gcp3_order';
const ORD = {};
let ordState = {}; try { ordState = JSON.parse(loc.get(KEY_ORD) || '{}') || {}; } catch (e) { /* si riparte dall'ordine iniziale */ }
const regOrder = (id, def, keys, draw, tie = () => 0) => { ORD[id] = { def, keys, draw, tie }; };
function ordNow(id) {
  const o = ORD[id], s = ordState[id], k = s && o.keys[s[0]] ? s[0] : o.def;
  return [k, s && s[0] === k ? (s[1] < 0 ? -1 : 1) : k ? o.keys[k][2] : 1];
}
function ordSort(id, list) {
  const [k, d] = ordNow(id), o = ORD[id], l = list.slice(); if (!k) return l;
  const f = o.keys[k][1], v = new Map(l.map(x => [x, f(x)])), no = x => x === null || x === undefined || x === '' || Number.isNaN(x);
  const lang = new Intl.Collator(locale(), { numeric: true, sensitivity: 'base' });
  return l.sort((a, b) => {
    const x = v.get(a), y = v.get(b);
    if (no(x) || no(y)) return no(x) - no(y) || o.tie(a, b);
    return d * (typeof x === 'number' ? x - y : lang.compare(x, y)) || o.tie(a, b);
  });
}
function ordSet(id, k, d) {
  const [k0, d0] = ordNow(id);
  ordState[id] = [k, d || (k === k0 ? -d0 : ORD[id].keys[k][2])];
  loc.set(KEY_ORD, JSON.stringify(ordState)); ORD[id].draw();
  $$(`.ord[data-ord="${id}"]`).forEach(b => { b.outerHTML = ordBar(id); });
}
const ordDirText = (id, k, d) => t((typeof ORD[id].keys[k][3] === 'string' ? ORD[id].keys[k][3] : 'ord_num') + (d > 0 ? '_up' : '_down'));
function ordBar(id) {
  const [k, d] = ordNow(id);
  return `<div class="ord" data-ord="${id}"><label><span>${t('ord_by')}</span><select class="text-in" data-ord-k>${opts(Object.entries(ORD[id].keys).map(([x, y]) => [x, t(y[0])]), k)}</select></label><button type="button" class="btn btn-sm" data-ord-d>${d > 0 ? '↑' : '↓'} ${ordDirText(id, k, d)}</button></div>`;
}
// Sul telefono filtri e ordine stanno dietro un pulsante, così l'elenco si vede subito; il numero dice quanti sono attivi
function fltBtn() {
  setTimeout(updateFlt);
  return `<button type="button" class="btn flt-btn" data-flt aria-expanded="${document.body.classList.contains('flt-open')}">${t('flt')} <b hidden></b></button>`;
}
function updateFlt() {
  const b = $('.view.active [data-flt]'); if (!b) return;
  const n = $$('select:not(#inv-group)', b.parentElement).filter(x => x.selectedIndex > 0).length, el = $('b', b);
  el.hidden = !n; el.textContent = n;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-flt]');
  if (b) b.setAttribute('aria-expanded', String(document.body.classList.toggle('flt-open')));
});
document.addEventListener('change', e => { if (e.target.closest('.inv-filters')) setTimeout(updateFlt); });
// Intestazione di colonna da toccare per ordinare
function ordTh(id, k, label, cls = '') {
  if (!k) return `<th scope="col" class="${cls}">${label}</th>`;
  const [c, d] = ordNow(id), on = c === k;
  return `<th scope="col" class="${cls}"${on ? ` aria-sort="${d > 0 ? 'ascending' : 'descending'}"` : ''}><button type="button" class="ord-th" data-ord-th="${id}:${k}">${label}<i aria-hidden="true">${on ? (d > 0 ? '↑' : '↓') : '↕'}</i></button></th>`;
}
document.addEventListener('click', e => {
  const h = e.target.closest('[data-ord-th]');
  if (h) { const [id, k] = h.dataset.ordTh.split(':'); ordSet(id, k); $(`[data-ord-th="${id}:${k}"]`)?.focus({ preventScroll: true }); return; }
  const b = e.target.closest('[data-ord-d]');
  if (b) { const id = b.closest('.ord').dataset.ord; ordSet(id, ordNow(id)[0]); $(`.ord[data-ord="${id}"] [data-ord-d]`)?.focus({ preventScroll: true }); }
});
document.addEventListener('change', e => {
  if (!e.target.matches('[data-ord-k]')) return;
  const id = e.target.closest('.ord').dataset.ord; ordSet(id, e.target.value, ORD[id].keys[e.target.value][2]);
  $(`.ord[data-ord="${id}"] [data-ord-k]`)?.focus({ preventScroll: true });
});
const byName = (a, b) => a.name.localeCompare(b.name, locale());
regOrder('inv', 'prio', { prio: ['prio', i => P_ORDER.indexOf(effPrio(i)), 1, 'ord_prio'], name: ['f_name', i => i.name, 1, 'ord_txt'], upd: ['ord_check', i => i.upd || '', -1, 'ord_date'], org: ['f_origin', i => t('org_' + i.origin), 1, 'ord_txt'] }, () => { $('#inv-list').innerHTML = invListHTML(); }, byName);
regOrder('cash', 'date', { date: ['ord_date', c => c.date, -1, 'ord_date'], ant: ['c_ant', c => c.ant, -1], real: ['c_real', c => c.real, -1], exp: ['c_exp', c => c.exp, -1], diff: ['c_diff', c => cashDiff(c), -1] }, () => { $('#cash-table').innerHTML = cashTableHTML(); });
regOrder('rates', 'name', { name: ['ti_cust', c => c.name, 1, 'ord_txt'], tier: ['ord_tier', c => c.tier, 1], n: ['ord_custom', c => overrideCount(c), -1] }, () => renderClients(), byName);
regOrder('quotes', 'n', { n: ['ord_qn', q => q.n, -1], date: ['ord_date', q => q.date, -1, 'ord_date'], cust: ['ti_cust', q => q.client, 1, 'ord_txt'], amt: ['p_tot', q => quoteTotal(q, q.tier), -1] }, () => { $('.q-archive').outerHTML = quoteArchiveHTML(); }, (a, b) => b.n - a.n);


let gatePw = null;       // utente di cui si sta chiedendo la password
let gateShown = '';
let gateOffice = false;  // chi arriva sul sito senza link ha scelto «Accesso ufficio»

function restoreUser() {
  const u = OFFICE.users.find(x => x.id === (ses.get(KEY_USER) || loc.get(KEY_REMEMBER)));
  if (u && (!u.admin || !Sync.enabled || Sync.adminReady())) USER = u;
}

// Sul sito, senza link e senza dati: è un visitatore, non l'ufficio. Il file aperto dal PC è sempre dell'ufficio
const canWelcome = () => !Sync.enabled && location.protocol !== 'file:' && !hasCompany() && officeEmpty();
function gateState() {
  if (isPublic()) return '';
  if (Sync.enabled) {
    if (Sync.state === 'boot') return 'loading';
    if (Sync.state === 'sdk') return 'sdk';
    if (Sync.state === 'login') return 'login';
    if (Sync.state === 'denied') return 'denied';
    if (!Sync.ready) return 'loading';
  }
  if (USER) { USER = OFFICE.users.find(u => u.id === USER.id) || null; }
  if (!USER) restoreUser();
  if (USER) return '';
  if (!OFFICE.users.length) return !Sync.enabled && ses.get(KEY_SKIP) ? '' : canWelcome() && !gateOffice ? 'welcome' : 'setup';
  return gatePw ? 'pw:' + gatePw.id : 'pick';
}

function updateGate(force = false) {
  Sync.start();   // non fa nulla se è già partita, se Firebase non c'è o nella vista cliente
  const st = gateState();
  const el = $('#gate');
  document.body.classList.toggle('gated', !!st);
  updateUserChip();
  const sig = st + UI.lang + (st === 'pick' ? JSON.stringify(OFFICE.users.map(u => [u.name, u.admin])) : '');
  if (sig === gateShown && !force) return;
  gateShown = sig;
  el.hidden = !st;
  if (!st) { el.innerHTML = ''; return; }
  el.innerHTML = `<div class="gate-card"><div class="gate-brand"><span class="brand-mark">${st === 'welcome' ? '<img src="icon-512.png" alt="">' : logoImg()}</span><span class="brand-name">Italy <em>Office</em></span></div>${gateHTML(st)}</div>`;
  const f = $('[autofocus]', el); if (f && matchMedia('(hover: hover)').matches) f.focus();
}

const initial = n => esc((n.trim()[0] || '?').toUpperCase());
function gateHTML(st) {
  const err = '<p class="gate-err" role="alert"></p>';
  const rememberRow = `<label class="check"><input type="checkbox" name="remember"><span>${t('gate_remember')}</span></label>`;
  if (st === 'loading') return `<p class="gate-load">${t('gate_loading')}</p>`;
  if (st === 'sdk') return `<p>${t('gate_sdk_err')}</p><button type="button" class="btn btn-gold" data-g="reload">${t('gate_retry')}</button>`;
  if (st === 'denied') return `<p>${t('gate_rules_err')}</p><div class="gate-row"><button type="button" class="btn btn-gold" data-g="reload">${t('gate_retry')}</button><button type="button" class="btn" data-g="relogin">${t('gate_other_account')}</button></div>`;
  if (st === 'login') return `<h1>${t('gate_login')}</h1><p>${t('gate_login_p')}</p>
    <form data-gf="login">${fieldHTML(t('gate_mail'), '<input class="text-in" name="mail" type="email" autocomplete="username" required autofocus>')}
    ${fieldHTML(t('gate_pw'), '<input class="text-in" name="pw" type="password" autocomplete="current-password" required>')}${err}
    <button class="btn btn-gold btn-lg">${t('gate_login_btn')}</button></form>`;
  if (st === 'welcome') return `<div class="wel"><h1>${t('wel_h')}</h1><p>${t('wel_p')}</p><p>${t('wel_p2')}</p><button type="button" class="linkish" data-g="office">${t('wel_office')}</button></div>`;
  if (st === 'setup') {
    const cloud = Sync.enabled;
    return `<h1>${t('gate_setup')}</h1><p>${t('gate_setup_p')}</p>
    <form data-gf="setup">${fieldHTML(t('gate_admin_name'), '<input class="text-in" name="admin" maxlength="60" autocomplete="off" required autofocus>')}
    ${cloud ? fieldHTML(t('gate_admin_mail'), '<input class="text-in" name="mail" type="email" autocomplete="username" required>') : ''}
    ${fieldHTML(t(cloud ? 'gate_pw' : 'gate_new_pw'), `<input class="text-in" name="pw" type="password" autocomplete="${cloud ? 'current' : 'new'}-password" required>`, cloud ? '' : t('gate_new_pw_hint', { n: MIN_PW }))}
    <div class="fld"><span class="fld-l">${t('gate_others')}</span><div id="gate-others">${otherInput(1)}${otherInput(2)}</div>
    <button type="button" class="btn btn-sm" data-g="add">${t('gate_add_user')}</button></div>${err}
    <div class="gate-row"><button class="btn btn-gold btn-lg">${t('gate_start')}</button>${cloud ? '' : `<button type="button" class="btn btn-lg" data-g="skip">${t('gate_later')}</button>`}</div>${cloud ? '' : `<button type="button" class="linkish" data-g="restore">${t('gate_restore')}</button>`}${canWelcome() ? `<button type="button" class="linkish" data-g="welcome">${t('wel_back')}</button>` : ''}</form>`;
  }
  if (st.startsWith('pw:')) return `<h1>${t('gate_pw_for', { name: esc(gatePw.name) })}</h1>
    <form data-gf="pw"><input type="text" name="u" autocomplete="username" value="${esc(gatePw.email || gatePw.name)}" hidden>
    ${fieldHTML(t('gate_pw'), '<input class="text-in" name="pw" type="password" autocomplete="current-password" required autofocus>')}${rememberRow}${err}
    <div class="gate-row"><button class="btn btn-gold btn-lg">${t('gate_enter')}</button><button type="button" class="btn btn-lg" data-g="back">${t('cancel')}</button></div>
    ${Sync.enabled ? `<button type="button" class="linkish" data-g="forgot">${t('gate_forgot')}</button>` : ''}</form>`;
  return `<h1>${t('gate_pick')}</h1><p>${t('gate_pick_p')}</p><div class="gate-users">${sortedUsers().map(u =>
    `<button type="button" class="gate-user" data-uid="${esc(u.id)}"><span class="avatar">${initial(u.name)}</span><b>${esc(u.name)}</b>${u.admin ? `<small>${t('gate_admin')}</small>` : ''}</button>`).join('')}</div>`;
}
const otherInput = n => `<input class="text-in" name="other" maxlength="60" autocomplete="off" aria-label="${esc(t('gate_other_n', { n }))}" placeholder="${esc(t('gate_other_n', { n }))}">`;
const sortedUsers = () => OFFICE.users.slice().sort((a, b) => b.admin - a.admin || a.name.localeCompare(b.name, locale()));

function enterAs(u, remember = false) {
  USER = u; gatePw = null;
  ses.set(KEY_USER, u.id);
  loc.set(KEY_REMEMBER, remember ? u.id : null);
  logAct('users', 'user_login');
  renderAll();
}
async function switchUser() {
  if (formDirty() && !confirm(t('confirm_leave'))) return;
  clearDirty();
  flushLogs();
  const wasAdmin = USER?.admin;
  USER = null; gatePw = null;
  ses.set(KEY_USER, null); loc.set(KEY_REMEMBER, null); ses.set(KEY_SKIP, null);
  if (wasAdmin && Sync.enabled) await Sync.adminLogout();
  location.hash = '#/';
  renderAll();
}

function bindGate() {
  const el = $('#gate');
  el.addEventListener('click', async e => {
    const ub = e.target.closest('[data-uid]');
    if (ub) {
      const u = OFFICE.users.find(x => x.id === ub.dataset.uid);
      if (u.admin) { gatePw = u; updateGate(); } else enterAs(u);
      return;
    }
    const act = e.target.closest('[data-g]')?.dataset.g;
    if (act === 'reload') location.reload();
    if (act === 'relogin') Sync.unlink();
    if (act === 'back') { gatePw = null; updateGate(); }
    if (act === 'office' || act === 'welcome') { gateOffice = act === 'office'; updateGate(); }
    if (act === 'restore') $('#file-input').click();
    if (act === 'skip') { ses.set(KEY_SKIP, '1'); renderAll(); }
    if (act === 'add') { const box = $('#gate-others'); box.insertAdjacentHTML('beforeend', otherInput(box.children.length + 1)); box.lastElementChild.focus(); }
    if (act === 'forgot') { try { await Sync.resetPassword(gatePw.email); toast(t('gate_forgot_sent')); } catch (x) { $('.gate-err', el).textContent = authMsg(x); } }
  });
  el.addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target, err = $('.gate-err', f), btn = $('.btn-gold', f);
    if (btn.disabled) return;
    err.textContent = ''; btn.disabled = true;
    try {
      if (f.dataset.gf === 'login') await Sync.login(f.mail.value.trim(), f.pw.value);
      if (f.dataset.gf === 'setup') await runSetup(f);
      if (f.dataset.gf === 'pw') {
        const u = gatePw, remember = f.remember.checked;
        if (Sync.enabled) await Sync.adminLogin(u.email, f.pw.value, remember);
        else if (!(await checkPw(u, f.pw.value))) throw new Error(t('gate_pw_bad'));
        enterAs(u, remember);
      }
    } catch (x) { err.textContent = authMsg(x); f.pw?.select(); } finally { btn.disabled = false; }
  });
}
function authMsg(e) {
  const c = String(e?.code || '');
  if (!c) return e?.message || String(e);
  if (/invalid-credential|wrong-password|user-not-found|invalid-login|invalid-email/.test(c)) return t(gatePw ? 'gate_pw_bad' : 'err_auth');
  if (/network|unavailable/.test(c)) return t('err_net');
  if (/weak-password/.test(c)) return t('err_pw', { n: MIN_PW });
  return t('err_auth_other', { code: c });
}

async function runSetup(f) {
  const admin = f.admin.value.trim(), pw = f.pw.value;
  const others = $$('[name="other"]', f).map(i => i.value.trim()).filter(Boolean);
  if (!admin) throw new Error(t('err_name'));
  const names = [admin, ...others].map(n => n.toLowerCase());
  if (new Set(names).size !== names.length) throw new Error(t('err_dup'));
  const me = { id: newId(), name: admin, admin: true, email: '' };
  if (Sync.enabled) { me.email = f.mail.value.trim(); await Sync.adminLogin(me.email, pw, false); }
  else {
    if (pw.length < MIN_PW) throw new Error(t('err_pw', { n: MIN_PW }));
    me.pw = await hashPw(pw);
  }
  // nel frattempo un altro dispositivo può aver già creato gli utenti
  if (OFFICE.users.length) { updateGate(true); return; }
  OFFICE.users = [me, ...others.map(name => ({ id: newId(), name, admin: false, email: '' }))].map(normUserRec);
  saveOffice();
  enterAs(OFFICE.users[0]);
}

function updateUserChip() {
  const chip = $('#user-chip');
  chip.hidden = !USER && !Sync.enabled && !OFFICE.users.length;
  $('.avatar', chip).innerHTML = USER ? initial(USER.name) : '?';
  $('b', chip).textContent = USER?.name || '';
  document.body.classList.toggle('is-admin', !!USER?.admin || !OFFICE.users.length);
  $('#foot-privacy').textContent = t(Sync.enabled && !isPublic() ? 'foot_privacy_cloud' : 'foot_privacy');
  updateSyncState();
}
function updateSyncState() {
  const bk = { ok: 'bk_ok', ask: 'bk_ask', err: 'bk_err' }[Backup.state];
  const st = !Sync.enabled && bk ? bk : Sync.status();
  const el = $('#sync-state');
  el.textContent = t('sync_' + st);
  el.dataset.st = st;
}

/* ─── Moduli con «Salva»: non si perdono e non vengono ridisegnati ──────── */
const formDirty = () => !!$('.view.active form[data-dirty]');
const clearDirty = () => $$('form[data-dirty]').forEach(f => f.removeAttribute('data-dirty'));

// Dati arrivati da un altro dispositivo: ridisegna senza disturbare chi sta scrivendo
let refreshWaiting = false;
function refreshView() {
  if (document.body.classList.contains('gated')) { renderAll(); return; }
  updateGate(); updateStatus(); updateInvCount(); updateQuoteCount();
  const a = document.activeElement;
  if ($('.view.active form[data-keep]') || (a && a.closest('main') && a.matches('input, select, textarea'))) { refreshWaiting = true; return; }
  refreshWaiting = false;
  route();
}

/* ═══════════════════════════════════════════════════════════════════════════
   HOME DELL'UFFICIO
   ═══════════════════════════════════════════════════════════════════════════ */
function homeTodo() {
  const d = todoData(), l = TD_SECS.filter(k => k !== 'msg' && d[k].length);   // i messaggi sono già sopra, per intero
  return l.length ? `<a class="td-home" href="#/oggi"><b>${t('nav_today')}</b><span>${l.map(k => `${t('td_' + k)} <b>${intFmt(d[k].length)}</b>`).join(' · ')}</span><i aria-hidden="true">→</i></a>` : '';
}
function renderOfficeHome() {
  const names = l => (l.length ? l.slice(0, 3).map(i => esc(i.name)).join(' · ') + (l.length > 3 ? ' ' + t('tile_and', { n: l.length - 3 }) : '') : t(OFFICE.items.length ? 'tile_ok' : 'tile_none'));
  const by = p => OFFICE.items.filter(i => effPrio(i) === p);
  const crit = by('crit'), next = by('next'), stale = OFFICE.items.filter(isStale);
  const last = cashSorted()[0], now = cashExpected();
  const tile = (href, cls, label, big, sub) => `<a class="tile ${cls}" href="${href}"><span class="tile-l">${label}</span><b class="num">${big}</b><small>${sub}</small></a>`;
  const recent = USER?.admin ? logList().slice(0, 6) : [];
  $('#home-office').innerHTML = `<div class="page-head"><div><span class="eyebrow">${t('home_office_eyebrow')}</span>
      <h1>${USER ? esc(t('hi', { name: USER.name })) : t('hi_none')}</h1>
      <p>${esc(new Date().toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }))}</p></div><div class="tool-row"><a class="btn" href="#/messaggi">${t('ms_new')}</a>${USER?.admin ? `<a class="btn pc-only" href="#/utenti">${t('ph_btn')}</a>` : ''}</div></div>
    ${homeMsgs()}${backupNotice()}
    ${homeTodo()}
    <div class="tiles">
      ${tile('#/inventario/f/crit', crit.length ? 'is-crit' : '', t('tile_crit'), crit.length, names(crit))}
      ${tile('#/inventario/f/next', next.length ? 'is-next' : '', t('tile_next'), next.length, names(next))}
      ${tile('#/inventario/f/stale', '', t('tile_stale'), stale.length, names(stale))}
      ${tile('#/cash', last ? diffClass(last) : '', t('tile_cash'), last ? eur2(last.real) : '—', last ? `${esc(fmtDay(last.date))} · ${t('diff_s', { v: eurDiff(cashDiff(last)) })}${now.n ? `<br>${t('mv_home', { v: eur2(now.total) })}` : ''}` : now.n ? t('mv_home', { v: eur2(now.total) }) : t('tile_no_cash'))}
    </div>
    ${recent.length ? `<div class="panel recent"><div class="panel-title">${t('recent')}</div>${recent.map(logRow).join('')}<a class="btn btn-sm" href="#/registro">${t('see_all')}</a></div>` : ''}`;
}

/* ═══════════════════════════════════════════════════════════════════════════
   INVENTARIO
   Scorta: numero esatto, stima («circa») oppure solo un livello 0–3.
   Priorità: scelta a mano o automatica (a zero = critico, sotto soglia =
   prossima spedizione). «Ordinato» toglie il materiale dalle cose da ordinare.
   ═══════════════════════════════════════════════════════════════════════════ */
const inv = { q: '', group: 'cat', origin: '', filter: '', panel: '', file: null };
const catName = id => { const c = OFFICE.cats.find(x => x.id === id); return c ? c.name || t('cat_' + c.id) : '—'; };
const isCounted = i => (i.mode === 'level' ? i.level !== null : i.qty !== null);
const isStale = i => !i.upd || !isCounted(i) || daysSince(i.upd) > OFFICE.staleDays;
function autoPrio(i) {
  if (!isCounted(i)) return 'count';
  if (i.mode === 'level') return i.level === 0 ? 'crit' : i.level === 1 ? 'next' : 'ok';
  if (i.qty <= 0) return 'crit';
  return i.min !== null && i.qty <= i.min ? 'next' : 'ok';
}
const effPrio = i => (i.ordered ? 'ordered' : i.prio === 'auto' ? autoPrio(i) : i.prio);
function stockText(i) {
  if (!isCounted(i)) return '?';
  if (i.mode === 'level') return t('lvl_' + i.level);
  return `${i.mode === 'approx' ? t('about') + ' ' : ''}${fmtQty(i.qty)}${i.unit ? ' ' + i.unit : ''}`;
}
function updateInvCount() {
  updateTodoCount();
  const n = OFFICE.items.filter(i => effPrio(i) === 'crit').length, el = $('#nav-inv-count');
  el.hidden = !n; el.textContent = n;
}
const checkedText = i => (!i.upd ? t('never_checked') : i.by ? t('checked_by', { when: ago(i.upd), who: i.by }) : t('checked', { when: ago(i.upd) }));

function touchStock(i) { i.upd = nowIso(); i.by = USER?.name || ''; }
function setStock(i, patch) {
  const from = stockText(i);
  Object.assign(i, patch);
  touchStock(i);
  saveOffice();
  logLater('stock:' + i.id, 'inventory', 'stock', () => i.name, from, () => stockText(i));
}

function renderInventory(parts = []) {
  const box = $('#inventario-root');
  $('#view-inventario .page-head').hidden = ['nuovo', 'm', 'ordine', 'elenco', 'file'].includes(parts[0]);
  if (parts[0] === 'f') { inv.filter = ['crit', 'next', 'stale'].includes(parts[1]) ? parts[1] : ''; inv.q = ''; inv.origin = ''; }
  if (parts[0] === 'nuovo') { box.innerHTML = itemFormHTML(null); syncItemForm(true); return; }
  if (parts[0] === 'm') {
    const it = OFFICE.items.find(x => x.id === parts[1]);
    if (!it) { location.replace('#/inventario'); return; }
    box.innerHTML = itemFormHTML(it); syncItemForm(true); return;
  }
  if (parts[0] === 'ordine') { box.innerHTML = orderHTML(); return; }
  if (parts[0] === 'elenco') { box.innerHTML = bulkHTML(); updateBulk(); return; }

  if (parts[0] === 'file') { if (inv.file) { box.innerHTML = invFileHTML(); updateInvFile(); } else location.replace('#/inventario'); return; }
  if (!OFFICE.items.length) {
    box.innerHTML = `${inv.panel === 'cats' ? catsHTML() : ''}<div class="panel empty-state"><h2>${t('inv_empty_h')}</h2><p>${t('inv_empty')}</p>
      <div class="empty-act"><a class="btn btn-gold" href="#/inventario/nuovo">${t('inv_new')}</a><button type="button" class="btn" data-ia="pickfile">${t('inv_file')}</button><a class="btn" href="#/inventario/elenco">${t('inv_bulk')}</a><button type="button" class="btn" data-ia="cats">${t('inv_cats')}</button></div></div>`;
    return;
  }
  box.innerHTML = `<div class="tool-row"><a class="btn btn-gold" href="#/inventario/nuovo">${t('inv_new')}</a><a class="btn" href="#/inventario/ordine">${t('inv_order')}</a><button type="button" class="btn" data-ia="pickfile">${t('inv_file')}</button><a class="btn" href="#/inventario/elenco">${t('inv_bulk')}</a><button type="button" class="btn" data-ia="cats" aria-pressed="${inv.panel === 'cats'}">${t('inv_cats')}</button></div>
    ${inv.panel === 'cats' ? catsHTML() : ''}
    <div id="inv-sum">${invSummaryHTML()}</div>
    <div class="inv-filters">
      <input type="search" class="text-in" id="inv-q" value="${esc(inv.q)}" placeholder="${esc(t('inv_search'))}" aria-label="${esc(t('inv_search'))}" autocomplete="off">${fltBtn()}
      <select class="text-in" id="inv-group" aria-label="${esc(t('inv_group'))}">${opts([['cat', t('inv_by_cat')], ['prio', t('inv_by_prio')]], inv.group)}</select>
      <select class="text-in" id="inv-origin" aria-label="${esc(t('f_origin'))}">${opts([['', t('org_all')], ...ORIGINS.map(o => [o, t('org_' + o)])], inv.origin)}</select>
    </div>
    ${ordBar('inv')}<div id="inv-list">${invListHTML()}</div>`;
}

function invSummaryHTML() {
  const n = p => OFFICE.items.filter(i => effPrio(i) === p).length;
  const last = OFFICE.items.filter(i => i.upd).sort((a, b) => (a.upd < b.upd ? 1 : -1))[0];
  const tile = (k, label, num, cls) => `<button type="button" class="tile sm ${num ? cls : ''}" data-ifilter="${k}" aria-pressed="${inv.filter === k}"><span class="tile-l">${label}</span><b class="num">${num}</b></button>`;
  return `<div class="tiles three">${tile('crit', t('tile_crit'), n('crit'), 'is-crit')}${tile('next', t('tile_next'), n('next'), 'is-next')}${tile('stale', t('tile_stale'), OFFICE.items.filter(isStale).length, '')}</div>
    <p class="inv-last">${last ? esc(last.by ? t('inv_last_by', { when: ago(last.upd), who: last.by }) : t('inv_last', { when: ago(last.upd) })) : t('never_checked')}</p>`;
}

const P_ORDER = ['crit', 'next', 'wait', 'count', 'ordered', 'ok'];
function invListHTML() {
  const q = inv.q.trim().toLowerCase();
  const list = ordSort('inv', OFFICE.items.filter(i => (!q || (i.name + ' ' + i.note).toLowerCase().includes(q)) && (!inv.origin || i.origin === inv.origin)
    && (!inv.filter || (inv.filter === 'stale' ? isStale(i) : effPrio(i) === inv.filter))));
  if (!list.length) return `<div class="clients-empty"><p>${t('inv_nomatch')}</p><button type="button" class="btn btn-sm" data-ia="all">${t('show_all')}</button></div>`;
  const groups = inv.group === 'prio' ? P_ORDER.map(p => [p, t('prio_' + p), list.filter(i => effPrio(i) === p)])
    : [...OFFICE.cats.map(c => [c.id, catName(c.id), list.filter(i => i.cat === c.id)]), ['', '—', list.filter(i => !OFFICE.cats.some(c => c.id === i.cat))]];
  return groups.filter(g => g[2].length).map(([, name, l]) => `<section class="inv-group"><h2>${esc(name)} <small>${l.length}</small></h2>${l.map(itemRow).join('')}</section>`).join('');
}

function stockControl(i) {
  if (i.mode === 'level') {
    return `<div class="lvl" data-l="${i.level ?? ''}" role="group" aria-label="${esc(t('f_level'))}">${[0, 1, 2, 3].map(l =>
      `<button type="button" data-lvl="${l}" aria-pressed="${i.level === l}" title="${esc(t('lvl_' + l))}" aria-label="${esc(t('lvl_' + l))}"></button>`).join('')}<span>${isCounted(i) ? t('lvl_' + i.level) : '?'}</span></div>`;
  }
  return `<div class="qty">${i.mode === 'approx' ? `<span class="abt">${t('about')}</span>` : ''}<div class="q-qty"><button type="button" data-step1="-1" aria-label="${esc(t('step_down'))}">−</button><input data-qty inputmode="decimal" value="${i.qty === null ? '' : fmtIn(i.qty)}" placeholder="?" aria-label="${esc(t('f_qty') + ': ' + i.name)}"><button type="button" data-step1="1" aria-label="${esc(t('step_up'))}">+</button></div>${i.unit ? `<span class="unit-s">${esc(i.unit)}</span>` : ''}</div>`;
}
function itemRow(i) {
  const p = effPrio(i), auto = autoPrio(i);
  return `<div class="inv-row p-${p}" data-id="${esc(i.id)}">
    <div class="inv-main">${picBtn(i)}<a class="inv-name" href="#/inventario/m/${encodeURIComponent(i.id)}">${esc(i.name)}</a>
      <span class="cr-meta"><span class="cat-chip">${t('org_' + i.origin + '_s')}</span>${inv.group === 'prio' ? `<span>${esc(catName(i.cat))}</span>` : ''}<span class="${isStale(i) ? 'old' : ''}">${esc(checkedText(i))}</span></span>
      ${i.note ? `<span class="cr-meta cr-note">${esc(i.note)}</span>` : ''}</div>
    <div class="inv-stock">${stockControl(i)}</div>
    <div class="inv-prio">${i.ordered
      ? `<span class="prio p-ordered">${esc(t('ordered_on', { d: fmtDay(i.ordered) }))}</span>`
      : `<select class="prio p-${p}" data-prio aria-label="${esc(t('prio') + ': ' + i.name)}">${opts([['auto', i.prio === 'auto' ? t('prio_' + auto) : t('prio_auto_now', { p: t('prio_' + auto).toLowerCase() })], ...PRIOS.map(k => [k, t('prio_' + k)])], i.prio)}</select>`}</div>
    <div class="inv-act">${i.ordered ? `<button type="button" class="btn btn-sm btn-gold" data-ia="arrived">${t('arrived')}</button><button type="button" class="btn btn-sm" data-ia="unorder">${t('ord_undo')}</button>`
      : `<button type="button" class="btn btn-sm" data-ia="ok" title="${esc(t('confirm_stock_t'))}"${isCounted(i) ? '' : ' disabled'}>${t('confirm_stock')}</button>`}</div>
  </div>`;
}
// Aggiorna solo la riga toccata: la lista non salta mentre fai il giro delle scorte
function repaintItem(i) {
  const row = $$('.inv-row').find(r => r.dataset.id === i.id);
  if (row) row.outerHTML = itemRow(i);
  const sum = $('#inv-sum'); if (sum) sum.innerHTML = invSummaryHTML();
}

/* Scheda materiale */
function itemFormHTML(it) {
  const i = it || normItemRec({ cat: OFFICE.cats[0]?.id, origin: 'antwerp' });
  const v = n => (n === null ? '' : fmtIn(n));
  return `<a class="back-link" href="#/inventario">${t('back')}</a>
    <form class="panel form" data-f="item" data-keep data-id="${it ? esc(it.id) : ''}"><h1 class="form-h">${it ? esc(it.name) : t('item_new_h')}</h1>
    ${it ? `<p class="hint">${esc(checkedText(it))}</p>${picBtn(it)}` : ''}
    <div class="form-grid">
      ${fieldHTML(t('f_name'), `<input class="text-in" name="name" maxlength="120" value="${esc(it ? it.name : '')}" placeholder="${esc(t('f_name_ph'))}" autocomplete="off">`, '', 'wide')}
      ${fieldHTML(t('f_cat'), `<select class="text-in" name="cat">${opts(OFFICE.cats.map(c => [c.id, catName(c.id)]), i.cat)}</select>`)}
      ${fieldHTML(t('f_origin'), `<select class="text-in" name="origin">${opts(ORIGINS.map(o => [o, t('org_' + o)]), i.origin)}</select>`)}
      ${fieldHTML(t('f_mode'), `<select class="text-in" name="mode">${opts(MODES.map(m => [m, t('mode_' + m)]), i.mode)}</select>`, '<span id="mode-hint"></span>')}
      ${fieldHTML(t('f_level'), `<select class="text-in" name="level">${opts([['', '?'], ...[3, 2, 1, 0].map(l => [String(l), t('lvl_' + l)])], i.level === null ? '' : String(i.level))}</select>`, '', 'm-level')}
      ${fieldHTML(t('f_qty'), `<input class="text-in" name="qty" inputmode="decimal" value="${v(i.qty)}" autocomplete="off">`, '', 'm-num')}
      ${fieldHTML(t('f_unit'), `<input class="text-in" name="unit" maxlength="30" value="${esc(i.unit)}" placeholder="${esc(t('f_unit_ph'))}" autocomplete="off">`, '', 'm-num')}
      ${fieldHTML(t('f_min'), `<input class="text-in" name="min" inputmode="decimal" value="${v(i.min)}" autocomplete="off">`, t('f_min_hint'), 'm-num')}
      ${fieldHTML(t('prio'), `<select class="text-in" name="prio">${opts([['auto', t('prio_auto')], ...PRIOS.map(k => [k, t('prio_' + k)])], i.prio)}</select>`)}
      ${fieldHTML(t('f_oqty'), `<input class="text-in" name="oqty" maxlength="60" value="${esc(i.oqty)}" placeholder="${esc(t('f_oqty_ph'))}" autocomplete="off">`)}
      ${fieldHTML(t('f_note'), `<textarea class="text-in" name="note" rows="2" maxlength="500">${esc(i.note)}</textarea>`, '', 'wide')}
    </div>
    <div class="form-act"><button class="btn btn-gold">${t('save')}</button><a class="btn" href="#/inventario">${t('cancel')}</a>${it ? `<button type="button" class="btn btn-ghost-danger" data-ia="del">${t('del')}</button>` : ''}</div></form>`;
}
const formValues = f => Object.fromEntries(new FormData(f));
let itemFormStart = {};
function syncItemForm(opened = false) {
  const f = $('form[data-f="item"]'), lvl = f.mode.value === 'level';
  if (opened) itemFormStart = formValues(f);
  $$('.m-level', f).forEach(e => { e.hidden = !lvl; });
  $$('.m-num', f).forEach(e => { e.hidden = lvl; });
  $('#mode-hint', f).textContent = t('mode_hint_' + f.mode.value);
}
function saveItemForm(f) {
  const old = OFFICE.items.find(x => x.id === f.dataset.id);
  const name = f.name.value.trim();
  if (!name) { toast(t('err_item_name'), true); f.elements.name.focus(); return; }
  const nums = {};
  for (const k of ['qty', 'min']) {
    const raw = f.mode.value === 'level' ? '' : f[k].value.trim();
    nums[k] = raw === '' ? null : parseNum(raw);
    if (Number.isNaN(nums[k]) || nums[k] < 0) { toast(t('bad_num'), true); f[k].focus(); return; }
  }
  const now = formValues(f);
  const vals = { name, cat: now.cat, origin: now.origin, mode: now.mode, level: now.level, unit: now.unit.trim(), prio: now.prio, oqty: now.oqty.trim(), note: now.note.trim(), ...nums };
  // Solo i campi toccati qui: mentre il modulo era aperto un collega può aver aggiornato gli altri
  if (old) for (const k of Object.keys(vals)) if (now[k] === itemFormStart[k] && now.mode === itemFormStart.mode) delete vals[k];
  const next = normItemRec({ ...(old || { id: newId() }), ...vals });
  const stockWas = old && stockText(old);
  if (isCounted(next) && (!old || stockText(next) !== stockWas)) touchStock(next);
  if (old) Object.assign(old, next); else OFFICE.items.push(next);
  saveOffice();
  const same = old && stockText(next) === stockWas;
  logAct('inventory', old ? 'item_edit' : 'item_new', { what: name, ...(old && !same ? { from: stockWas, to: stockText(next) } : {}) });
  clearDirty();
  toast(t('item_saved'));
  location.hash = '#/inventario';
}

/* Funzioni (categorie) e soglia dei controlli vecchi */
function catsHTML() {
  return `<div class="panel cats"><div class="panel-title">${t('inv_cats')}</div><p class="hint">${t('cats_p')}</p>
    ${OFFICE.cats.map(c => { const n = OFFICE.items.filter(i => i.cat === c.id).length;
      return `<div class="cat-line" data-cat="${esc(c.id)}"><input class="text-in" data-catname maxlength="80" value="${esc(catName(c.id))}" aria-label="${esc(t('f_cat'))}"><small>${t('cats_n', { n })}</small><button type="button" class="del-btn" data-ia="cat-del" aria-label="${esc(t('del'))}"${n || OFFICE.cats.length < 2 ? ' disabled' : ''}>×</button></div>`; }).join('')}
    <div class="form-act"><button type="button" class="btn btn-sm" data-ia="cat-add">${t('cats_add')}</button></div>
    <label class="stale-line"><span>${t('stale_after')}</span><input class="text-in" id="stale-days" inputmode="numeric" value="${OFFICE.staleDays}"></label>
    <div class="form-act"><button type="button" class="btn btn-sm" data-ia="cats">${t('close')}</button></div></div>`;
}

/* Elenco incollato dalle note del telefono */
function bulkHTML() {
  return `<a class="back-link" href="#/inventario">${t('back')}</a><form class="panel form" data-f="bulk" data-keep><h1 class="form-h">${t('inv_bulk')}</h1><p class="hint">${t('bulk_p')}</p>
    <textarea class="text-in" name="txt" rows="10" placeholder="${esc(t('bulk_ph'))}" aria-label="${esc(t('inv_bulk'))}"></textarea>
    <div class="form-grid">${fieldHTML(t('bulk_cat'), `<select class="text-in" name="cat">${opts(OFFICE.cats.map(c => [c.id, catName(c.id)]), OFFICE.cats[0].id)}</select>`)}${fieldHTML(t('f_origin'), `<select class="text-in" name="origin">${opts(ORIGINS.map(o => [o, t('org_' + o)]), 'antwerp')}</select>`)}</div>
    <div id="bulk-prev"></div>
    <div class="form-act"><button class="btn btn-gold" id="bulk-go" disabled></button><a class="btn" href="#/inventario">${t('cancel')}</a></div></form>`;
}
// Funzione con questo nome, anche solo simile; se non c'è se ne prepara una nuova
function catFor(title, newCats) {
  const low = title.toLowerCase();
  const hit = [...OFFICE.cats.map(c => ({ id: c.id, name: catName(c.id) })), ...newCats].find(c => { const n = c.name.toLowerCase(); return n.includes(low) || low.includes(n); });
  if (hit) return hit.id;
  const c = { id: newId(), name: title }; newCats.push(c); return c.id;
}
function parseBulk(txt, defCat) {
  const items = [], newCats = [];
  const seen = new Set(OFFICE.items.map(i => i.name.toLowerCase()));
  let cat = defCat;
  for (const raw of txt.split(/\r?\n/)) {
    const line = raw.replace(/^[\s\-–—*•◦○●☐☑✓✔]+/, '').replace(/^\[[ x]?\]\s*/i, '').trim();
    if (!line) continue;
    if (/:$/.test(line)) {
      const title = line.slice(0, -1).trim();
      if (title) cat = catFor(title, newCats);
      continue;
    }
    const m = line.match(/^(.+?)(?:\s*[:;\t]\s*|\s+[-–—=]\s+|\s+[x×]\s*(?=\d+$))(circa|about|ca\.?|~|≈)?\s*(\d+(?:[.,]\d+)?)\s*(.*)$/i);
    const it = m ? { name: m[1].trim(), mode: m[2] ? 'approx' : 'exact', qty: parseNum(m[3]), unit: m[4].trim() } : { name: line, qty: null };
    const dup = seen.has(it.name.toLowerCase());
    seen.add(it.name.toLowerCase());
    items.push({ ...it, cat, dup });
  }
  return { items, newCats };
}
function updateBulk() {
  const f = $('form[data-f="bulk"]'), { items, newCats } = parseBulk(f.txt.value, f.cat.value);
  const ok = items.filter(i => !i.dup), nameOf = id => newCats.find(c => c.id === id)?.name;
  const order = [...new Set(items.map(i => i.cat))];
  $('#bulk-prev').innerHTML = order.map(c => `<div class="bulk-g"><b>${esc(nameOf(c) || catName(c))}${nameOf(c) ? ` <span class="custom-chip">${t('bulk_newcat')}</span>` : ''}</b>${items.filter(i => i.cat === c).map(i =>
    `<div class="${i.dup ? 'dup' : ''}"><span>${esc(i.name)}</span><span>${i.dup ? t('bulk_dup') : esc(i.qty === null ? t('prio_count') : stockText(normItemRec(i)))}</span></div>`).join('')}</div>`).join('');
  const go = $('#bulk-go'); go.disabled = !ok.length; go.textContent = t('bulk_add', { n: ok.length });
}
function saveBulk(f) {
  const { items, newCats } = parseBulk(f.txt.value, f.cat.value);
  const ok = items.filter(i => !i.dup); if (!ok.length) return;
  OFFICE.cats.push(...newCats.filter(c => ok.some(i => i.cat === c.id)));
  for (const i of ok) { const it = normItemRec({ ...i, id: newId(), origin: f.origin.value }); if (isCounted(it)) touchStock(it); OFFICE.items.push(it); }
  saveOffice();
  logAct('inventory', 'item_bulk', { what: t('cats_n', { n: ok.length }), to: ok.map(i => i.name).join(', ') });
  clearDirty(); toast(t('bulk_done', { n: ok.length }));
  location.hash = '#/inventario';
}

/* Inventario da file: { format, date, items: [{ name, cat, qty | level, mode, unit, origin, min, prio, oqty, note }] }
   Aggiunge i materiali nuovi; quelli già presenti si riconoscono dal nome e cambiano solo se richiesto. */
const INV_FORMAT = 'gcp-inventory-v1';
function openInvFile(json, name) {
  const newCats = [], seen = new Set(), items = [];
  for (const d of arr(json?.items)) {
    const nm = clean(d?.name, 120), low = nm.toLowerCase(); if (!nm || seen.has(low)) continue;
    seen.add(low);
    const c = str(d.cat, 80).trim(), old = OFFICE.items.find(i => i.name.trim().toLowerCase() === low);
    const vals = Object.fromEntries(['mode', 'qty', 'level', 'unit', 'origin', 'min', 'prio', 'oqty', 'note'].filter(k => d[k] !== undefined && d[k] !== null).map(k => [k, d[k]]));
    if (!vals.mode) { if (vals.level !== undefined) vals.mode = 'level'; else if (vals.qty !== undefined) vals.mode = 'exact'; }
    items.push({ old, vals: { ...vals, name: nm, ...(c || !old ? { cat: OFFICE.cats.some(x => x.id === c) ? c : c ? catFor(c, newCats) : OFFICE.cats[0].id } : {}) } });
  }
  if (json?.format !== INV_FORMAT || !items.length) { toast(t('invf_bad'), true); return; }
  inv.file = { name, items, newCats, date: isDay(json.date) ? json.date : null };
  if (location.hash === '#/inventario/file') renderInventory(['file']); else location.hash = '#/inventario/file';
}
function invFileHTML() {
  const { name, items, newCats, date } = inv.file, rec = i => normItemRec({ ...i.old, ...i.vals }), nameOf = id => newCats.find(c => c.id === id)?.name, had = items.filter(i => i.old).length;
  const cats = [...new Set(items.map(i => rec(i).cat))];
  return `<a class="back-link" href="#/inventario">${t('back')}</a><form class="panel form" data-f="invfile" data-keep><h1 class="form-h">${t('invf_h')}</h1><p class="hint">${esc(t('invf_p', { f: name, n: items.length }))}${date ? ' ' + esc(t('invf_date', { d: fmtDay(date) })) : ''}</p>
    ${cats.map(c => `<div class="bulk-g"><b>${esc(nameOf(c) || catName(c))}${nameOf(c) ? ` <span class="custom-chip">${t('bulk_newcat')}</span>` : ''}</b>${items.map(i => [i, rec(i)]).filter(([, r]) => r.cat === c).map(([i, r]) => `<div><span>${esc(r.name)}${r.note ? `<small class="blk">${esc(r.note)}</small>` : ''}</span><span>${i.old ? `<small>${t('invf_has')}: ${esc(stockText(i.old))} →</small> ` : ''}${esc(isCounted(r) ? stockText(r) : t('prio_count'))}</span></div>`).join('')}</div>`).join('')}
    ${had ? `<label class="check"><input type="checkbox" name="upd"><span>${t('invf_upd', { n: had })}<small class="blk">${t('invf_upd_p')}</small></span></label>` : ''}
    <div class="form-act"><button class="btn btn-gold" id="invf-go"></button><a class="btn" href="#/inventario">${t('cancel')}</a></div></form>`;
}
const invFileTodo = f => inv.file.items.filter(i => !i.old || f.upd?.checked);
function updateInvFile() { const f = $('form[data-f="invfile"]'), n = invFileTodo(f).length, go = $('#invf-go'); go.textContent = t('invf_go', { n }); go.disabled = !n; }
function saveInvFile(f) {
  const { newCats, date, name } = inv.file, todo = invFileTodo(f), when = date && date < localDay() ? new Date(date + 'T12:00:00').toISOString() : null;
  if (!todo.length) return;
  OFFICE.cats.push(...newCats.filter(c => todo.some(i => i.vals.cat === c.id)));
  for (const i of todo) {
    const r = normItemRec({ ...(i.old || { id: newId() }), ...i.vals });
    if (isCounted(r)) { touchStock(r); if (when) r.upd = when; }   // la data è quella in cui le quantità sono state contate
    if (i.old) Object.assign(i.old, r); else OFFICE.items.push(r);
  }
  const a = todo.filter(i => !i.old).length;
  saveOffice(); logAct('inventory', 'item_bulk', { what: name, to: todo.map(i => i.vals.name).join(', ') });
  inv.file = null; clearDirty(); toast(t('invf_done', { a, u: todo.length - a })); location.hash = '#/inventario';
}

/* Lista ordini */
let ordOrigin = 'antwerp';
function orderHTML() {
  const groups = ['crit', 'next', 'wait'].map(p => [p, OFFICE.items.filter(i => effPrio(i) === p && (!ordOrigin || i.origin === ordOrigin)).sort((a, b) => a.name.localeCompare(b.name, locale()))]).filter(g => g[1].length);
  return `<a class="back-link" href="#/inventario">${t('back')}</a><form class="panel form" data-f="order" data-keep><h1 class="form-h">${t('ord_h')}</h1><p class="hint">${t('ord_p')}</p>
    <div class="inv-filters"><select class="text-in" id="ord-origin" aria-label="${esc(t('f_origin'))}">${opts([...ORIGINS.map(o => [o, t('org_' + o)]), ['', t('org_all')]], ordOrigin)}</select></div>
    ${groups.map(([p, l]) => `<div class="ord-g"><h2><span class="prio p-${p}">${t('prio_' + p)}</span></h2>${l.map(i => `<div class="ord-row" data-id="${esc(i.id)}"><label><input type="checkbox"${p === 'wait' ? '' : ' checked'}><span><b>${esc(i.name)}</b><small>${esc(t('ord_left', { q: stockText(i) }))}</small></span></label><input class="text-in" data-oq value="${esc(i.oqty)}" maxlength="60" placeholder="${esc(t('f_oqty_ph'))}" aria-label="${esc(t('ord_qty_aria', { name: i.name }))}"></div>`).join('')}</div>`).join('') || `<p class="clients-empty">${t('ord_empty')}</p>`}
    ${groups.length ? `<div class="form-act"><button type="button" class="btn btn-gold" data-ia="ord-copy">${t('ord_copy')}</button><button type="button" class="btn" data-ia="ord-wa">${t('ord_wa')}</button><button type="button" class="btn" data-ia="ord-mail">${t('ord_mail')}</button><button type="button" class="btn" data-ia="ord-mark">${t('ord_mark')}</button></div>` : ''}</form>`;
}
const orderSelected = () => $$('.ord-row').filter(r => $('[type="checkbox"]', r).checked).map(r => ({ it: OFFICE.items.find(i => i.id === r.dataset.id), oq: $('[data-oq]', r).value.trim() })).filter(x => x.it);
function orderText(sel) {
  const out = [`${t('ord_title')} · ${fmtDay(localDay())}`];
  for (const p of ['crit', 'next', 'wait']) {
    const l = sel.filter(x => effPrio(x.it) === p);
    if (l.length) out.push('', t('prio_' + p).toUpperCase(), ...l.map(x => `• ${x.it.name}${x.oq ? ': ' + x.oq : ''}`));
  }
  return out.join('\n');
}

function invAction(act, el) {
  const row = el.closest('.inv-row'), it = row && OFFICE.items.find(i => i.id === row.dataset.id);
  switch (act) {
    case 'pickfile': $('#inv-file').click(); break;
    case 'cats': inv.panel = inv.panel === 'cats' ? '' : 'cats'; renderInventory(); break;
    case 'all': Object.assign(inv, { q: '', origin: '', filter: '' }); if (location.hash === '#/inventario') renderInventory(); else location.hash = '#/inventario'; break;
    case 'ok': touchStock(it); saveOffice(); logAct('inventory', 'stock_ok', { what: it.name, to: stockText(it) }); repaintItem(it); toast(t('stock_ok')); break;
    case 'unorder': it.ordered = null; saveOffice(); logAct('inventory', 'order_undo', { what: it.name }); repaintItem(it); break;
    case 'arrived': {
      const from = stockText(it);
      if (it.mode === 'level') it.level = 3;
      else {
        const a = prompt(t('arrived_q', { name: it.name }), it.qty === null ? '' : fmtIn(it.qty));
        if (a === null) return;
        const v = parseNum(a);
        if (!(v >= 0)) { toast(t('bad_num'), true); return; }
        it.qty = v;
      }
      it.ordered = null;
      if (it.prio !== 'auto') it.prio = 'auto';   // la priorità scelta per l'ordine non vale più
      touchStock(it); saveOffice(); logAct('inventory', 'arrived', { what: it.name, from, to: stockText(it) }); repaintItem(it); break;
    }
    case 'del': {
      const f = el.closest('form'), x = OFFICE.items.find(i => i.id === f.dataset.id);
      if (!x || !confirm(t('confirm_del_item', { name: x.name }))) return;
      OFFICE.items = OFFICE.items.filter(i => i !== x); saveOffice(); if (Photos.get(x.id)) Photos.set(x.id, '').catch(() => { /* resta inutilizzata */ }); logAct('inventory', 'item_del', { what: x.name, from: stockText(x) });
      clearDirty(); toast(t('item_deleted')); location.hash = '#/inventario'; break;
    }
    case 'cat-add': OFFICE.cats.push({ id: newId(), name: t('cats_new') }); saveOffice(); logLater('cats', 'inventory', 'cats', () => ''); renderInventory(); { const i = $$('[data-catname]').pop(); i.focus(); i.select(); } break;
    case 'cat-del': { const id = el.closest('[data-cat]').dataset.cat; OFFICE.cats = OFFICE.cats.filter(c => c.id !== id); saveOffice(); logLater('cats', 'inventory', 'cats', () => ''); renderInventory(); break; }
    case 'ord-copy': case 'ord-wa': case 'ord-mail': case 'ord-mark': {
      const sel = orderSelected();
      if (!sel.length) { toast(t('ord_none_sel'), true); return; }
      const txt = orderText(sel);
      if (act === 'ord-copy') copyText(txt, t('ord_copied'));
      if (act === 'ord-wa') window.open(`https://wa.me/?text=${encodeURIComponent(txt)}`, '_blank', 'noopener');
      if (act === 'ord-mail') location.href = `mailto:?subject=${encodeURIComponent(t('ord_title'))}&body=${encodeURIComponent(txt.replace(/\n/g, '\r\n'))}`;
      if (act === 'ord-mark') {
        sel.forEach(x => { x.it.ordered = localDay(); if (x.oq) x.it.oqty = x.oq; logAct('inventory', 'ordered', { what: x.it.name, ...(x.oq ? { to: x.oq } : {}) }); });
        saveOffice(); clearDirty(); toast(t('ord_marked', { n: sel.length })); location.hash = '#/inventario';
      }
      break;
    }
  }
}

/* ═══════════════════════════════════════════════════════════════════════════
   CONTABILITÀ CASH — controlli periodici
   Differenza = cash reale (cassaforte) − cash che dovrebbe esserci, che
   calcola l'app dagli incassi cash meno il cash ad Anversa (cassa.js).
   ═══════════════════════════════════════════════════════════════════════════ */
let cashPanel = '';   // '' | 'new' | 'paste' | 'move' | id del controllo | 'mv:' + id del movimento in modifica
const cashDiff = c => round2(c.real - c.exp);
const cashSorted = () => OFFICE.cash.slice().sort((a, b) => (a.date === b.date ? (String(a.at || a.upd) < String(b.at || b.upd) ? 1 : -1) : a.date < b.date ? 1 : -1));
const diffClass = c => { const d = cashDiff(c); return Math.abs(d) < 0.005 ? 'd-zero' : d > 0 ? 'd-pos' : 'd-neg'; };
const cashText = c => `${t('c_real')} ${eur2(c.real)} · ${t('c_exp')} ${eur2(c.exp)} · ${t('c_ant')} ${eur2(c.ant)}`;

function cashTableHTML() {
  const max = Math.max(...OFFICE.cash.map(c => Math.abs(cashDiff(c))), 0.01);
  return `<div class="cash-wrap"><table class="cash"><thead><tr>${[['c_date', 'date'], ['c_ant', 'ant'], ['c_real', 'real'], ['c_exp', 'exp'], ['c_diff', 'diff']].map(([l, k]) => ordTh('cash', k, t(l))).join('')}<th><span class="sr-only">${t('edit_s')}</span></th></tr></thead><tbody>
      ${ordSort('cash', cashSorted()).map(c => `<tr data-id="${esc(c.id)}"><th scope="row">${esc(fmtDay(c.date))}${c.note ? `<small>${esc(c.note)}</small>` : ''}${c.by ? `<small>${esc(c.by)}</small>` : ''}</th>
        <td data-l="${esc(t('c_ant'))}">${eur2(c.ant)}</td><td data-l="${esc(t('c_real'))}">${eur2(c.real)}</td><td data-l="${esc(t('c_exp'))}">${eur2(c.exp)}</td>
        <td class="dcell ${diffClass(c)}" data-l="${esc(t('c_diff'))}" style="--k:${Math.round(12 + 38 * Math.abs(cashDiff(c)) / max)}%">${eurDiff(cashDiff(c))}</td>
        <td class="acts"><button type="button" class="btn btn-sm" data-ca="edit">${t('edit_s')}</button></td></tr>`).join('')}</tbody></table></div>`;
}
function renderCash() {
  const box = $('#cash-root'), list = cashSorted(), last = list[0];
  if (!['', 'new', 'paste', 'move'].includes(cashPanel) && !OFFICE.cash.some(c => c.id === cashPanel) && !mvEditing()) cashPanel = '';
  const tools = `<div class="tool-row"><button type="button" class="btn btn-gold" data-ca="new">${t('mv_count')}</button><button type="button" class="btn" data-ca="move">${t('mv_new')}</button><button type="button" class="btn" data-ca="paste">${t('cash_paste')}</button></div>`;
  const panel = cashPanel === 'paste' ? cashPasteHTML() : cashPanel === 'move' || mvEditing() ? moveFormHTML() : cashPanel ? cashFormHTML() : '';
  if (!last) {
    box.innerHTML = `${panel || tools}${cashNowHTML()}<div class="panel empty-state"><h2>${t('cash_empty_h')}</h2><p>${t('cash_empty')}</p></div>`;
  } else {
    const prev = list[1];
    box.innerHTML = `${panel || tools}${cashNowHTML()}
      <div class="panel cash-last ${diffClass(last)}"><div><span class="tile-l">${t('cash_last')} · ${esc(fmtDay(last.date))}</span><b class="num big">${eur2(last.real)}</b>${prev ? `<small>${t('cash_since', { v: eurDiff(round2(last.real - prev.real)) })}</small>` : ''}</div>
        <div><span class="tile-l">${t('c_diff')}</span><b class="num big diff">${eurDiff(cashDiff(last))}</b><small>${t(diffClass(last) === 'd-zero' ? 'd_ok' : diffClass(last) === 'd-pos' ? 'd_more' : 'd_less')}</small></div>
        <div><span class="tile-l">${t('c_ant')}</span><b class="num big">${eur2(last.ant)}</b></div></div>
      ${list.length > 1 ? ordBar('cash') : ''}<div id="cash-table">${cashTableHTML()}</div>`;
  }
  syncCashExp(); updateCashDiff(); updateCashPaste();
}
function cashFormHTML() {
  const c = OFFICE.cash.find(x => x.id === cashPanel), ant = antNow();
  const v = n => (n === null || n === undefined ? '' : n.toLocaleString(locale(), { minimumFractionDigits: 2, useGrouping: 'always' }));
  const money = (name, val, hint) => fieldHTML(t('c_' + name), `<input class="text-in num" name="${name}" inputmode="decimal" autocomplete="off" value="${esc(v(val))}" placeholder="0,00">`, hint);
  return `<form class="panel form" data-f="cash" data-keep data-id="${c ? esc(c.id) : ''}"><h2 class="form-h">${t(c ? 'cash_edit_h' : 'cash_new_h')}</h2><div class="form-grid">
    ${fieldHTML(t('c_date'), `<input class="text-in" type="date" name="date" value="${c ? c.date : localDay()}">`)}
    ${money('ant', c ? c.ant : ant)}${money('real', c?.real, t('c_real_hint'))}${money('exp', c?.exp, '<span id="exp-hint"></span>')}
    ${fieldHTML(t('c_note'), `<input class="text-in" name="note" maxlength="500" value="${esc(c?.note || '')}" autocomplete="off">`, '', 'wide')}</div>
    <p class="cash-live" id="cash-live" aria-live="polite"></p>
    <div class="form-act"><button class="btn btn-gold">${t('save')}</button><button type="button" class="btn" data-ca="close">${t('cancel')}</button>${c ? `<button type="button" class="btn btn-ghost-danger" data-ca="del">${t('del')}</button>` : ''}</div></form>`;
}
function updateCashDiff() {
  const f = $('form[data-f="cash"]'); if (!f) return;
  const real = parseMoney(f.real.value), exp = parseMoney(f.exp.value), el = $('#cash-live');
  const ok = Number.isFinite(real) && Number.isFinite(exp);
  el.className = 'cash-live ' + (ok ? diffClass({ real, exp }) : '');
  el.innerHTML = `${t('c_diff')} <b class="num diff">${ok ? eurDiff(round2(real - exp)) : '—'}</b>`;
}
function saveCashForm(f) {
  const old = OFFICE.cash.find(x => x.id === f.dataset.id);
  const real = parseMoney(f.real.value), exp = parseMoney(f.exp.value), antRaw = f.ant.value.trim(), ant = antRaw === '' ? null : parseMoney(antRaw);
  if (!isDay(f.date.value) || !Number.isFinite(real) || !Number.isFinite(exp) || Number.isNaN(ant)) { toast(t('err_cash'), true); return; }
  const rec = normCashRec({ id: old?.id, date: f.date.value, ant, real, exp, note: f.note.value.trim(), by: old?.by || USER?.name || '', upd: nowIso(), at: old ? old.at : nowIso() });
  const from = old && `${fmtDay(old.date)} · ${cashText(old)}`, newAnt = ant !== null && (!old || ant !== old.ant);
  if (old) Object.assign(old, rec); else OFFICE.cash.push(rec);
  if (newAnt && cashSorted()[0].id === rec.id) setAnt(ant);   // un controllo vecchio non cambia la cifra di adesso
  saveOffice();
  logAct('cash', old ? 'cash_edit' : 'cash_new', { what: fmtDay(rec.date), ...(old ? { from } : {}), to: (old ? fmtDay(rec.date) + ' · ' : '') + cashText(rec) });
  clearDirty(); cashPanel = ''; renderCash(); toast(t('cash_saved'));
}
function cashPasteHTML() {
  return `<form class="panel form" data-f="cashpaste" data-keep><h2 class="form-h">${t('cash_paste')}</h2><p class="hint">${t('cash_paste_p')}</p>
    <textarea class="text-in" name="txt" rows="6" aria-label="${esc(t('cash_paste'))}"></textarea><div id="cash-prev"></div>
    <div class="form-act"><button class="btn btn-gold" id="cash-go" disabled></button><button type="button" class="btn" data-ca="close">${t('cancel')}</button></div></form>`;
}
function parseCashRows(txt) {
  const rows = []; let skip = 0, bad = 0;
  const key = c => [c.date, c.real, c.exp].join('|'), seen = new Set(OFFICE.cash.map(key));
  for (const line of txt.split(/\r?\n/)) {
    if (!line.trim()) continue;
    const cells = line.split('\t').map(x => x.trim());
    const date = parseDay(cells[0]);
    // intestazioni e righe vuote della tabella non sono errori
    if (!date) { if (/\d/.test(cells[0])) bad++; continue; }
    const [ant, real, exp] = cells.slice(1, 4).map(parseMoney);
    if (!Number.isFinite(real) || !Number.isFinite(exp)) { bad++; continue; }
    const rec = { date, ant: Number.isFinite(ant) ? ant : null, real, exp };
    if (seen.has(key(rec))) { skip++; continue; }
    seen.add(key(rec)); rows.push(rec);
  }
  return { rows, skip, bad };
}
function updateCashPaste() {
  const f = $('form[data-f="cashpaste"]'); if (!f) return;
  const { rows, skip, bad } = parseCashRows(f.txt.value), go = $('#cash-go');
  go.disabled = !rows.length; go.textContent = t('cash_paste_add', { n: rows.length });
  $('#cash-prev').innerHTML = !f.txt.value.trim() ? '' : `${rows.length ? `<div class="bulk-g">${rows.map(r => `<div><span>${esc(fmtDay(r.date))}</span><span class="num">${eur2(r.real)} / ${eur2(r.exp)} → <b>${eurDiff(cashDiff(r))}</b></span></div>`).join('')}</div>` : `<p class="hint">${t('cash_paste_none')}</p>`}${skip ? `<p class="hint">${t('cash_paste_skip', { n: skip })}</p>` : ''}${bad ? `<p class="hint warn">${t('cash_paste_bad', { n: bad })}</p>` : ''}`;
}
function saveCashPaste(f) {
  const { rows } = parseCashRows(f.txt.value); if (!rows.length) return;
  rows.forEach(r => OFFICE.cash.push(normCashRec({ ...r, id: newId(), by: USER?.name || '', upd: nowIso() })));
  saveOffice(); logAct('cash', 'cash_bulk', { what: t('n_rows', { n: rows.length }), to: rows.map(r => fmtDay(r.date)).join(', ') });
  clearDirty(); cashPanel = ''; renderCash(); toast(t('cash_paste_done', { n: rows.length }));
}
function cashAction(act, el) {
  if (['new', 'paste', 'close', 'edit', 'move'].includes(act) || act.startsWith('mv:')) {
    if (formDirty() && !confirm(t('confirm_leave'))) return;
    clearDirty();
    cashPanel = act === 'close' ? '' : act === 'edit' ? el.closest('tr').dataset.id : act;
    renderCash();
    if (cashPanel) { const f = $('#cash-root form'); f.scrollIntoView({ block: 'nearest' }); (f.real || f.txt || f.amt).focus(); }
  }
  if (act === 'del') {
    const c = OFFICE.cash.find(x => x.id === cashPanel);
    if (!c || !confirm(t('confirm_del_cash', { d: fmtDay(c.date) }))) return;
    OFFICE.cash = OFFICE.cash.filter(x => x !== c); saveOffice(); logAct('cash', 'cash_del', { what: fmtDay(c.date), from: cashText(c) });
    clearDirty(); cashPanel = ''; renderCash(); toast(t('cash_deleted'));
  }
}

/* ═══════════════════════════════════════════════════════════════════════════
   REGISTRO (solo amministratore)
   ═══════════════════════════════════════════════════════════════════════════ */
const logF = { user: '', area: '' };
const logList = () => LOG.slice().sort((a, b) => (a.ts < b.ts ? 1 : -1));
function logRow(e) {
  const change = e.from && e.to ? `${esc(e.from)} → <b>${esc(e.to)}</b>` : e.to ? `<b>${esc(e.to)}</b>` : e.from ? esc(e.from) : '';
  return `<div class="log-row"><span class="avatar sm">${initial(e.name || '?')}</span><div><p><b>${esc(e.name || t('log_noname'))}</b> ${esc(t('act_' + e.act))} <b>${esc(e.what || '')}</b></p>${change ? `<p class="log-ch">${change}</p>` : ''}<small>${t('area_' + e.area)} · ${esc(ago(e.ts))}</small></div></div>`;
}
function renderLog() {
  if (OFFICE.users.length && !USER?.admin) { if (USER) location.replace('#/'); return; }
  const all = logList(), users = [...new Map(all.filter(e => e.user).map(e => [e.user, e.name])).entries()];
  const found = all.filter(e => (!logF.user || e.user === logF.user) && (!logF.area || e.area === logF.area)), list = found.slice(0, LOG_SHOW);
  const days = [...new Set(list.map(e => localDay(new Date(e.ts))))];
  $('#registro-root').innerHTML = `<div class="inv-filters"><select class="text-in" id="log-user" aria-label="${esc(t('users_t'))}">${opts([['', t('log_all_u')], ...users], logF.user)}</select><select class="text-in" id="log-area" aria-label="${esc(t('log_all_a'))}">${opts([['', t('log_all_a')], ...AREAS.map(a => [a, t('area_' + a)])], logF.area)}</select></div>
    ${days.map(d => `<section class="panel log-day"><div class="panel-title">${esc(new Date(d + 'T12:00:00').toLocaleDateString(locale(), { weekday: 'long', day: 'numeric', month: 'long' }))}</div>${list.filter(e => localDay(new Date(e.ts)) === d).map(logRow).join('')}</section>`).join('') || `<p class="clients-empty">${t('log_empty')}</p>`}
    ${found.length > LOG_SHOW ? `<p class="hint">${t('log_max', { n: LOG_SHOW })}</p>` : ''}`;
}

/* ═══════════════════════════════════════════════════════════════════════════
   UTENTI E DATI
   ═══════════════════════════════════════════════════════════════════════════ */
function renderUsers() {
  const adm = !!USER?.admin;
  const rows = sortedUsers().map(u => `<div class="cat-line" data-user="${esc(u.id)}"><span class="avatar sm">${initial(u.name)}</span>${adm ? `<input class="text-in" data-uname maxlength="60" value="${esc(u.name)}" aria-label="${esc(t('users_t'))}">` : `<b>${esc(u.name)}</b>`}<small>${[u.admin && t('gate_admin'), u.id === USER?.id && t('users_you')].filter(Boolean).join(' · ')}</small>${adm && !u.admin ? `<button type="button" class="del-btn" data-ua="del" aria-label="${esc(t('del') + ' ' + u.name)}">×</button>` : ''}</div>`).join('');
  $('#utenti-root').innerHTML = `<div class="users-grid"><div class="panel"><div class="panel-title">${t('users_t')}</div>
      ${rows || `<p class="hint">${t('users_none')}</p><div class="form-act"><button type="button" class="btn btn-gold" data-ua="setup">${t('users_setup')}</button></div>`}
      ${adm ? `<form class="inline-form" data-f="user"><input class="text-in" name="nm" maxlength="60" placeholder="${esc(t('users_new'))}" aria-label="${esc(t('users_new'))}" autocomplete="off"><button class="btn btn-sm">${t('users_add')}</button></form>` : rows ? `<p class="hint">${t('users_only_admin')}</p>` : ''}</div>
    <div class="panel"><div class="panel-title">${t('data_t')}</div><p>${Sync.enabled ? t('data_cloud', { mail: esc(Sync.email()) }) : t('data_local')}</p>${Sync.enabled ? `
      <p class="hint">${t('data_backup_p')}</p><div class="form-act"><button type="button" class="btn" data-ua="backup">${t('data_backup')}</button><button type="button" class="btn btn-ghost-danger" data-ua="unlink">${t('data_unlink')}</button></div>` : ''}</div>
    ${isAdmin() && !Sync.enabled ? backupHTML() : ''}${isAdmin() ? phoneHTML() : ''}
    ${adm ? `<form class="panel form" data-f="pw" data-keep><div class="panel-title">${t('pw_t')}</div>${fieldHTML(t('pw_old'), '<input class="text-in" name="old" type="password" autocomplete="current-password" required>')}${fieldHTML(t('pw_new'), '<input class="text-in" name="nw" type="password" autocomplete="new-password" required>')}<div class="form-act"><button class="btn">${t('pw_save')}</button></div></form>` : ''}</div>`;
}
function addUser(f) {
  const name = f.nm.value.trim(); if (!name) return;
  if (OFFICE.users.some(u => u.name.toLowerCase() === name.toLowerCase())) { toast(t('err_dup'), true); return; }
  OFFICE.users.push(normUserRec({ id: newId(), name })); saveOffice(); logAct('users', 'user_new', { what: name }); renderUsers();
}
async function changePw(f) {
  const nw = f.nw.value;
  if (nw.length < MIN_PW) { toast(t('err_pw', { n: MIN_PW }), true); return; }
  try {
    if (Sync.enabled) await Sync.adminPassword(f.old.value, nw);
    else {
      const u = OFFICE.users.find(x => x.id === USER.id);
      if (!(await checkPw(u, f.old.value))) throw new Error(t('gate_pw_bad'));
      u.pw = await hashPw(nw); saveOffice();
    }
    logAct('users', 'user_pw'); f.reset(); clearDirty(); toast(t('pw_ok'));
  } catch (e) { toast(authMsg(e), true); }
}

/* ═══════════════════════════════════════════════════════════════════════════
   EVENTI
   ═══════════════════════════════════════════════════════════════════════════ */
const OFFICE_VIEWS = { inventario: renderInventory, cash: renderCash, takein: parts => renderTakein(parts), pagamenti: parts => renderPay(parts), statistiche: parts => renderStats(parts), prezzi: () => renderPrices(), cliente: parts => renderCust(parts), oggi: () => renderToday(), messaggi: () => renderMsgs(), registro: renderLog, utenti: renderUsers };

function closeNavMore() { document.body.classList.remove('nav-open'); $('#nav-more').setAttribute('aria-expanded', 'false'); }

function bindOffice() {
  bindGate();
  bindTakein();
  bindPayments();
  bindCusts();
  bindToday();
  bindMoves();
  bindMsgs();
  bindPhotos();
  bindReport();
  $('#user-chip').addEventListener('click', switchUser);
  $('#nav-more').addEventListener('click', () => { const on = document.body.classList.toggle('nav-open'); $('#nav-more').setAttribute('aria-expanded', String(on)); });
  // con il menu aperto un tocco fuori lo chiude e basta, senza premere ciò che c'è sotto
  document.addEventListener('click', e => { if (document.body.classList.contains('nav-open') && !e.target.closest('.nav')) { e.preventDefault(); e.stopPropagation(); closeNavMore(); } }, true);

  // Moduli non salvati: avvisa prima di cambiare pagina o chiudere
  document.addEventListener('input', e => { const f = e.target.closest('main form[data-keep]'); if (f && e.target.id !== 'ord-origin') f.setAttribute('data-dirty', ''); });
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#/"]');
    if (a && formDirty() && !['order', 'pw'].includes($('.view.active form[data-dirty]').dataset.f) && !confirm(t('confirm_leave'))) { e.preventDefault(); return; }
    if (a) clearDirty();
  }, true);
  window.addEventListener('beforeunload', e => { if (formDirty()) e.preventDefault(); });
  document.addEventListener('focusout', () => setTimeout(() => { if (refreshWaiting) refreshView(); }, 60));
  window.addEventListener('pagehide', () => { flushLogs(); Sync.flush(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { flushLogs(); Sync.flush(); Backup.flush(); } });

  const box = $('#inventario-root'), ifile = $('#inv-file');
  ifile.addEventListener('change', async () => {
    const f = ifile.files[0]; ifile.value = ''; if (!f) return;
    let j = null; try { j = JSON.parse(await f.text()); } catch (e) { /* non è un file dell'app */ }
    openInvFile(j, f.name);
  });
  box.addEventListener('click', e => {
    const a = e.target.closest('[data-ia]'); if (a) { invAction(a.dataset.ia, a); return; }
    const flt = e.target.closest('[data-ifilter]');
    if (flt) { const k = inv.filter === flt.dataset.ifilter ? '' : flt.dataset.ifilter; inv.filter = k; if (location.hash !== '#/inventario') { history.replaceState(null, '', '#/inventario'); route.last = 'inventario/'; } renderInventory(); return; }
    const row = e.target.closest('.inv-row'), it = row && OFFICE.items.find(i => i.id === row.dataset.id); if (!it) return;
    const l = e.target.closest('[data-lvl]'); if (l) { setStock(it, { level: Number(l.dataset.lvl) }); repaintItem(it); return; }
    const s = e.target.closest('[data-step1]');
    if (s) { setStock(it, { qty: Math.max(0, round2((it.qty ?? 0) + Number(s.dataset.step1))) }); repaintItem(it); $$('.inv-row').find(r => r.dataset.id === it.id)?.querySelector(`[data-step1="${s.dataset.step1}"]`)?.focus({ preventScroll: true }); }
  });
  box.addEventListener('input', e => {
    if (e.target.id === 'inv-q') { inv.q = e.target.value; $('#inv-list').innerHTML = invListHTML(); }
    if (e.target.closest('form[data-f="bulk"]')) updateBulk();
    if (e.target.name === 'mode') syncItemForm();
  });
  box.addEventListener('change', e => {
    const el = e.target;
    if (el.name === 'upd') updateInvFile();
    if (el.id === 'inv-group') { inv.group = el.value; $('#inv-list').innerHTML = invListHTML(); }
    if (el.id === 'inv-origin') { inv.origin = el.value; $('#inv-list').innerHTML = invListHTML(); }
    if (el.id === 'ord-origin') { ordOrigin = el.value; box.innerHTML = orderHTML(); }
    if (el.id === 'stale-days') { OFFICE.staleDays = normStale(el.value); el.value = OFFICE.staleDays; saveOffice(); logLater('cats', 'inventory', 'cats', () => ''); $('#inv-list') && (($('#inv-list').innerHTML = invListHTML()), ($('#inv-sum').innerHTML = invSummaryHTML())); }
    if (el.matches('[data-catname]')) {
      const c = OFFICE.cats.find(x => x.id === el.closest('[data-cat]').dataset.cat), v = el.value.trim();
      if (!v) { el.value = catName(c.id); return; }
      c.name = v; saveOffice(); logLater('cats', 'inventory', 'cats', () => ''); if ($('#inv-list')) $('#inv-list').innerHTML = invListHTML();
    }
    const row = el.closest('.inv-row'), it = row && OFFICE.items.find(i => i.id === row.dataset.id); if (!it) return;
    if (el.matches('[data-qty]')) {
      const raw = el.value.trim(), v = raw === '' ? null : parseNum(raw);
      if (v !== null && !(v >= 0)) { toast(t('bad_num'), true); repaintItem(it); return; }
      setStock(it, { qty: v }); repaintItem(it);
    }
    if (el.matches('[data-prio]')) {
      const name = i => (i.prio === 'auto' ? t('prio_auto') : t('prio_' + i.prio)), from = name(it);
      it.prio = el.value; saveOffice(); logLater('prio:' + it.id, 'inventory', 'prio', () => it.name, from, () => name(it)); repaintItem(it);
    }
  });
  box.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('[data-qty], [data-catname], #stale-days')) e.target.blur(); });

  const cash = $('#cash-root');
  cash.addEventListener('click', e => { const a = e.target.closest('[data-ca]'); if (a) cashAction(a.dataset.ca, a); });
  cash.addEventListener('input', () => { updateCashDiff(); updateCashPaste(); });

  $('#registro-root').addEventListener('change', e => { if (e.target.id === 'log-user') logF.user = e.target.value; if (e.target.id === 'log-area') logF.area = e.target.value; renderLog(); });

  const users = $('#utenti-root');
  $('#main').addEventListener('click', e => {   // anche dagli avvisi in home
    const cp = e.target.closest('[data-cp]'); if (cp) { copyChoice(cp.dataset.cp); return; }
    const b = e.target.closest('[data-ua]'); if (!b) return;
    if (b.dataset.ua.startsWith('bk-') && needAdmin()) Backup[b.dataset.ua.slice(3)]();
    if (b.dataset.ua === 'restore' && needAdmin()) $('#file-input').click();
    if (b.dataset.ua === 'setup') { ses.set(KEY_SKIP, null); updateGate(); }
    if (b.dataset.ua === 'backup') exportRates();
    if (b.dataset.ua === 'unlink' && confirm(t('confirm_unlink'))) Sync.unlink();
    if (b.dataset.ua === 'del') {
      const u = OFFICE.users.find(x => x.id === b.closest('[data-user]').dataset.user);
      if (!confirm(t('confirm_del_user', { name: u.name }))) return;
      OFFICE.users = OFFICE.users.filter(x => x !== u); saveOffice(); logAct('users', 'user_del', { what: u.name }); renderUsers();
    }
  });
  users.addEventListener('change', e => {
    if (!e.target.matches('[data-uname]')) return;
    const u = OFFICE.users.find(x => x.id === e.target.closest('[data-user]').dataset.user), name = e.target.value.trim(), from = u.name;
    if (!name || name === from || OFFICE.users.some(x => x !== u && x.name.toLowerCase() === name.toLowerCase())) { if (name && name !== from) toast(t('err_dup'), true); e.target.value = from; return; }
    u.name = name; saveOffice(); logAct('users', 'user_edit', { what: from, to: name }); updateUserChip();
  });

  $('#main').addEventListener('submit', e => {
    const f = e.target, h = { item: saveItemForm, bulk: saveBulk, cash: saveCashForm, move: saveMove, ant: saveAnt, msg: saveMsg, cashpaste: saveCashPaste, takein: confirmTakein, payfill: saveFill, review: () => settle('form'), price: savePrice, card: saveCard, invfile: saveInvFile, phone: makePhone, user: addUser, pw: changePw, order: () => {} }[f.dataset.f];
    if (h) { e.preventDefault(); h(f); }
  });
}
