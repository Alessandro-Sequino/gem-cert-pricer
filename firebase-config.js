/* ═══════════════════════════════════════════════════════════════════════════
   COLLEGAMENTO ONLINE (Firebase)
   Finché è null l'app salva i dati solo su questo dispositivo.
   Per sincronizzare PC e smartphone incolla qui il blocco firebaseConfig del
   progetto (console Firebase → Impostazioni progetto → Le tue app → Web):

     window.FIREBASE_CONFIG = {
       apiKey: '…', authDomain: '…', projectId: '…', appId: '…',
     };

   Questi valori non sono segreti. A proteggere i dati sono l'accesso con
   password e le regole in firestore.rules: pubblicale PRIMA di usare l'app.
   ═══════════════════════════════════════════════════════════════════════════ */
window.FIREBASE_CONFIG = null;
