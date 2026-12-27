'use strict';

/* ═══════════════════════════════════════════════════════════════════════════
   MESSAGGI INTERNI — chi usa l'app segnala un problema, chi lo riceve lo
   trova in cima alla home e in «Da fare oggi» finché non lo segna risolto.

   Messaggio: { id, ts, by, byId, to (id utente, '' = tutti), text, done, doneBy }
   ═══════════════════════════════════════════════════════════════════════════ */
const MSG_HOME = 5;      // messaggi mostrati in home
const MSG_OLD = 100;     // messaggi risolti mostrati nella pagina

Object.assign(I18N.it, {
  nav_msg: 'Messaggi', title_messaggi: 'Messaggi · Italy Office', ms_h1: 'Messaggi <em>interni</em>', ms_intro: 'Scrivi qui i problemi da risolvere: chi li riceve li trova in cima alla home finché non li segna come risolti.',
  ms_new: 'Segnala un problema', ms_text: 'Messaggio', ms_ph: 'es. manca la fattura di un cliente, la stampante non funziona…', ms_to: 'Per', ms_all: 'Tutti', ms_send: 'Invia', ms_sent: 'Messaggio inviato', ms_err: 'Scrivi il messaggio',
  ms_open: 'Da risolvere', ms_open_none: 'Nessun problema segnalato.', ms_done: 'Risolti ({n})', ms_btn: 'Risolto', ms_reopen: 'Riapri', ms_del_q: 'Eliminare questo messaggio?', ms_for: 'per {n}', ms_done_by: 'risolto da {n}, {w}', ms_done_at: 'risolto {w}', ms_home: 'Problemi segnalati', ms_see: 'Vedi tutti ({n})',
  td_msg: 'Problemi segnalati', td_msg_p: 'Messaggi per te non ancora risolti.', area_messages: 'Messaggi', act_msg_new: 'ha segnalato', act_msg_done: 'ha segnato come risolto', act_msg_undo: 'ha riaperto', act_msg_del: 'ha eliminato il messaggio',
});
Object.assign(I18N.en, {
  nav_msg: 'Messages', title_messaggi: 'Messages · Italy Office', ms_h1: 'Internal <em>messages</em>', ms_intro: 'Write here the problems to solve: whoever receives them finds them at the top of the home page until they are marked as solved.',
  ms_new: 'Report a problem', ms_text: 'Message', ms_ph: 'e.g. a client\'s invoice is missing, the printer is not working…', ms_to: 'To', ms_all: 'Everyone', ms_send: 'Send', ms_sent: 'Message sent', ms_err: 'Write the message',
  ms_open: 'To solve', ms_open_none: 'No problems reported.', ms_done: 'Solved ({n})', ms_btn: 'Solved', ms_reopen: 'Reopen', ms_del_q: 'Delete this message?', ms_for: 'to {n}', ms_done_by: 'solved by {n}, {w}', ms_done_at: 'solved {w}', ms_home: 'Reported problems', ms_see: 'See all ({n})',
  td_msg: 'Reported problems', td_msg_p: 'Messages for you not solved yet.', area_messages: 'Messages', act_msg_new: 'reported', act_msg_done: 'marked as solved', act_msg_undo: 'reopened', act_msg_del: 'deleted the message',
});

/* ─── Dati ─────────────────────────────────────────────────────────────── */
const normMsg = d => ({
  id: str(d.id, 60) || newId(), ts: isoOrNull(d.ts) || nowIso(), by: str(d.by, 60), byId: str(d.byId, 60), to: str(d.to, 60),
  text: str(d.text, 1000), done: isoOrNull(d.done), doneBy: str(d.doneBy, 60),
});
const msgTo = m => OFFICE.users.find(u => u.id === m.to);   // utente rimosso: il messaggio torna a essere di tutti
const msgMine = m => !USER || !msgTo(m) || m.to === USER.id;
const msgOpen = () => OFFICE.msgs.filter(m => !m.done).sort((a, b) => (a.ts < b.ts ? -1 : 1));
const msgTodo = () => msgOpen().filter(msgMine);
function toggleMsg(m) {
  m.done = m.done ? null : nowIso(); m.doneBy = m.done ? USER?.name || '' : '';
  saveOffice(); logAct('messages', m.done ? 'msg_done' : 'msg_undo', { what: m.text });
}

/* ─── Righe ────────────────────────────────────────────────────────────── */
function msgRow(m, acts) {
  const to = msgTo(m), sub = [m.by, to && t('ms_for', { n: to.name }), ago(m.ts), m.done && t(m.doneBy ? 'ms_done_by' : 'ms_done_at', { n: m.doneBy, w: ago(m.done) })].filter(Boolean).join(' · ');
  return `<div class="td-row msg-row${m.done ? ' is-done' : ''}" data-k="${esc(m.id)}"><div class="td-main"><b>${esc(m.text)}</b><small>${esc(sub)}</small></div><div class="td-act">${acts}</div></div>`;
}
const msgBtn = (m, attr) => tdBtn(attr, !!m.done, 'ms_btn');
const msgHomeRow = m => msgRow(m, msgBtn(m, 'data-msg="home"'));
function homeMsgs() {
  const l = msgTodo(); if (!l.length) return '';
  return `<section class="panel msg-home"><div class="td-head"><h2>${t('ms_home')} <span class="td-n">${intFmt(l.length)}</span></h2><a class="btn btn-sm" href="#/messaggi">${l.length > MSG_HOME ? t('ms_see', { n: intFmt(l.length) }) : t('nav_msg')}</a></div>
    <div class="td-rows">${l.slice(0, MSG_HOME).map(msgHomeRow).join('')}</div></section>`;
}

/* ─── Pagina ───────────────────────────────────────────────────────────── */
function renderMsgs() {
  const old = OFFICE.msgs.filter(m => m.done).sort((a, b) => (a.done < b.done ? 1 : -1)), open = msgOpen();
  // di solito si scrive all'amministratore; lui invece scrive a tutti
  const others = sortedUsers().filter(u => u.id !== USER?.id), def = USER && !USER.admin ? others.find(u => u.admin)?.id || '' : '';
  const del = m => (isAdmin() || (USER && m.byId === USER.id) ? `<button type="button" class="btn btn-sm btn-ghost-danger" data-msg="del">${t('del')}</button>` : '');
  $('#messaggi-root').innerHTML = `<form class="panel form" data-f="msg" data-keep><h2 class="form-h">${t('ms_new')}</h2>
      ${fieldHTML(t('ms_text'), `<textarea class="text-in" name="text" rows="3" maxlength="1000" placeholder="${esc(t('ms_ph'))}"></textarea>`)}
      ${others.length ? fieldHTML(t('ms_to'), `<select class="text-in" name="to">${opts([['', t('ms_all')], ...others.map(u => [u.id, u.name])], def)}</select>`) : ''}
      <div class="form-act"><button class="btn btn-gold">${t('ms_send')}</button></div></form>
    <section class="panel td-sec"><div class="td-head"><h2>${t('ms_open')} <span class="td-n${open.length ? '' : ' ok'}">${open.length ? intFmt(open.length) : '✓'}</span></h2></div>
      ${open.length ? `<div class="td-rows">${open.map(m => msgRow(m, del(m) + msgBtn(m, 'data-msg="done"'))).join('')}</div>` : `<p class="hint">${t('ms_open_none')}</p>`}
      ${old.length ? `<details class="ti-bulk"><summary>${t('ms_done', { n: intFmt(old.length) })}</summary><div class="td-rows">${old.slice(0, MSG_OLD).map(m => msgRow(m, `${del(m)}<button type="button" class="btn btn-sm" data-msg="done">${t('ms_reopen')}</button>`)).join('')}</div></details>` : ''}</section>`;
}
function saveMsg(f) {
  const text = f.text.value.trim();
  if (!text) { toast(t('ms_err'), true); f.text.focus(); return; }
  const m = normMsg({ by: USER?.name, byId: USER?.id, to: f.to?.value, text });
  OFFICE.msgs.push(m); saveOffice(); logAct('messages', 'msg_new', { what: m.text });
  clearDirty(); renderMsgs(); toast(t('ms_sent'));
}
function bindMsgs() {
  $('#main').addEventListener('click', e => {
    const a = e.target.closest('[data-msg]'); if (!a) return;
    const row = a.closest('.msg-row'), m = OFFICE.msgs.find(x => x.id === row.dataset.k); if (!m) return;
    if (a.dataset.msg === 'home') {   // la riga resta al suo posto, così un tocco sbagliato si annulla
      toggleMsg(m); const box = row.parentElement, i = [...box.children].indexOf(row);
      row.outerHTML = msgHomeRow(m); $('.btn', box.children[i]).focus({ preventScroll: true });
      const n = msgTodo().length, el = $('.msg-home .td-n'); el.textContent = n ? intFmt(n) : '✓'; el.classList.toggle('ok', !n);
      return;
    }
    if (a.dataset.msg === 'del') {
      if (!confirm(t('ms_del_q'))) return;
      OFFICE.msgs = OFFICE.msgs.filter(x => x !== m); saveOffice(); logAct('messages', 'msg_del', { what: m.text });
    } else toggleMsg(m);
    // non si perde ciò che si sta scrivendo
    const f = $('form[data-f="msg"]'), text = f.text.value, to = f.to?.value, dirty = f.hasAttribute('data-dirty'), wasOpen = !!$('#messaggi-root details')?.open;
    renderMsgs();
    const g = $('form[data-f="msg"]'); g.text.value = text; if (g.to) g.to.value = to; if (dirty) g.setAttribute('data-dirty', '');
    const d = $('#messaggi-root details'); if (d) d.open = wasOpen;
  });
}
