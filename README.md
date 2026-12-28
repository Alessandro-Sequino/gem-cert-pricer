<div align="center">

# 💎 Italy Office

**Gestionale d'ufficio per la certificazione gemmologica**: stima dei certificati, preventivi, inventario e controllo cash

Strumento per gemologi e operatori del distretto orafo **Tarì** (Marcianise, Campania).
Pietre sciolte (diamanti, gemme di colore, semipreziosi), gioielli montati (gemma di colore, semiprezioso o lab-grown) e bracciali tennis.
Inserisci la caratura e confronta subito il prezzo del certificato sui tre tier T1 · T2 · T3.

[**▶ Apri l'app**](https://alessandro-sequino.github.io/gem-cert-pricer/)

🇮🇹 Italiano · 🇬🇧 English · 📱 Installabile come app (PWA) · 💾 Dati solo sul tuo PC · 🔒 Tariffe private, mai nel repository

</div>

---

## Panoramica

Italy Office è un'applicazione web statica (HTML, CSS e JavaScript, zero build) pensata per il lavoro al banco e in ufficio, da **PC e da smartphone**.

L'interfaccia è in **italiano e inglese**: la lingua si sceglie dal selettore IT/EN in alto, parte da quella del browser e viene ricordata.

I dati restano **solo sul PC** in cui si usa l'app: nessun server, nessun invio. Una copia di sicurezza si aggiorna da sola in una cartella del PC, e per il telefono si crea un file di sola lettura. Vedi [Copie di sicurezza e telefono](#-copie-di-sicurezza-e-telefono).

La sincronizzazione tra dispositivi con Firebase è già nel codice ma **spenta**. Vedi [Sincronizzazione](#-sincronizzazione-tra-dispositivi-spenta).

| Schermata | Descrizione |
|---|---|
| **Home** | Riepilogo dell'ufficio (scorte critiche, ultimo controllo cash) e i tre percorsi di stima |
| **Da fare oggi** | Messaggi da risolvere, fatture in ritardo, out da registrare, copie da stampare e scorte da ordinare, da segnare sul posto |
| **Messaggi** | Problemi segnalati tra colleghi: restano in cima alla home di chi li riceve finché non sono risolti |
| **Inventario** | Materiali per funzione o priorità d'ordine, scorte esatte, stimate o a livello, data dell'ultimo controllo, lista ordini |
| **Cash** | Quanto cash dovrebbe esserci adesso, calcolato dagli incassi cash meno il cash ad Anversa; controlli periodici con la differenza; righe incollabili da Excel |
| **Take-in** | Entrate della propria sede, filtrate dall'Excel «Take-In Details»: Reception, Re-Entry, Altro e Da valutare |
| **Pagamenti** | Fattura, importo, bonifico o cash, incassato e copia per l'ufficio di ogni entrata; anche più fatture per entrata, ognuna con il suo metodo; estrazione per l'Excel condiviso e confronto riga per riga |
| **Statistiche** | Riepilogo per mese, trimestre, anno o date a scelta (solo amministratore) |
| **Note prezzi** | Accordi e prezzi personalizzati per cliente |
| **Registro** | Chi ha fatto cosa e quando (solo amministratore) |
| **Utenti e dati** | Utenti dell'app, password dell'amministratore, copia di sicurezza |
| **Stima certificato** | Pietra sciolta (diamante, gemma di colore, semiprezioso) · Montato (gemma di colore, semiprezioso o lab-grown) · Tennis, con confronto T1/T2/T3 e fasce evidenziate |
| **Tariffe** | Editor delle tabelle di prezzo, import/export `.gcp.json` |
| **Preventivo** | Più pezzi in un solo preventivo: quantità, riferimenti, totale T1/T2/T3, invio su WhatsApp, stampa/PDF e archivio |
| **Clienti** | Schede clienti: entrate, pagamenti, copie mancanti, contatti, accordi e preventivi di ognuno in una pagina sola |
| **Listini e link** | Dalla pagina Clienti: tier di riferimento e per categoria, prezzi su misura, link personale da inviare su WhatsApp; QR del negozio e richieste via WhatsApp |

### Versione aziendale e versione pubblica

- **Aziendale** — chi importa il tariffario completo vede i tre tier, le tariffe e la pagina **Clienti**. A ogni cliente si assegna un **tier di riferimento**, se serve un **tier diverso per categoria** (es. T1 sui diamanti e T3 sulle gemme di colore) e, sopra a questi, eventuali **prezzi su misura** per singola fascia (o per il supplemento della pietra centrale).
- **Pubblica (cliente)** — dalla scheda di un cliente si invia su WhatsApp (o si copia) il suo **link personale**. Chi lo apre trova una pagina intestata a suo nome («Il listino di …», anche nel titolo della scheda del browser) e vede solo i propri prezzi, in un'unica colonna: niente tier, niente tariffe aziendali, niente altri clienti. Il listino resta salvato sul suo dispositivo finché non riceve un link aggiornato.

### Utenti, inventario e cash

- **Utenti**: all'apertura si sceglie il proprio nome. L'amministratore ha una password ed è il solo a vedere il registro, cambiare gli utenti, importare o azzerare le tariffe. Per gli altri il nome serve a sapere chi ha fatto cosa, non a proteggere i dati.
- **Priorità d'ordine**: scelta a mano (*Critico*, *Prossima spedizione*, *Può aspettare*, *A posto*) oppure automatica: a zero è critico, sotto la soglia indicata va nella prossima spedizione.
- **Foto**: una per materiale, dalla fotocamera o dalla galleria. Si riduce da sola, resta sul dispositivo (IndexedDB) ed è compresa nella copia dei dati.
- **✓ Confermo** aggiorna la data del controllo senza cambiare la quantità; dopo 30 giorni (modificabili) il materiale risulta *da ricontrollare*.
- **Incolla elenco** crea i materiali da una lista di appunti: uno per riga, `Nome: quantità unità`; una riga che finisce con `:` è il titolo della funzione.
- **Carica file** aggiunge i materiali da un file `gcp-inventory-v1` (`{ format, date, items: [{ name, cat, qty, unit, … }] }`), con anteprima; quelli già presenti cambiano solo se richiesto.
- **Cash che dovrebbe esserci** = tutti gli incassi cash segnati nei Pagamenti − cash ad Anversa. La cifra di Anversa si scrive a mano quando cambia e resta l'ultima inserita. Eventuali altri movimenti (spese, banca, altre entrate) si aggiungono o si tolgono.
- **Controllo cash**: differenza = cash reale − cash che dovrebbe esserci. Un controllo salvato non cambia più da solo.
- **Messaggi**: un utente segnala un problema a tutti o a una persona; compare in cima alla home e in *Da fare oggi* finché non viene segnato come risolto.

### Take-in

L'Excel «Take-In Details» contiene anche le entrate dell'altra sede. Il file si legge sul dispositivo e, prima di caricarlo, per ogni nome in *Received By* si sceglie:

- **Nostro**: le entrate vanno in *Reception*, *Re-Entry* o *Altro* (tutti gli altri tipi). È già così per chi ha lo stesso nome di un utente dell'app.
- **Da valutare**: finiscono in una scheda a parte, dove l'amministratore le tiene o le scarta una per una.
- **Scarta**: le righe non vengono salvate né inviate online.

Ogni entrata tenuta ha tre stati da toccare: **In ufficio / Fuori**, **Out a sistema** (registrato) e **Mia copia** (la fattura stampata per l'ufficio, non quella data al cliente: la segna solo l'utente, mai l'app). Si filtrano le entrate ancora in ufficio, gli out da registrare, le copie mancanti, e si possono aggiornare tutte insieme quelle mostrate.

Le scelte sui nomi spettano all'amministratore e l'app le ricorda. Tutti possono caricare un file: con uno più recente l'app aggiunge le entrate nuove e aggiorna le altre, riconoscendole dal *Doc #* e conservando gli stati. Un documento già presente si conta una volta sola, tranne quando torna come *Re-Entry*: in quel caso è un'entrata a sé.

### Pagamenti, estrazione e statistiche

- **Pagamenti** parte dalle entrate tenute nel Take-in e aggiunge numero di fattura, importo, metodo (bonifico o cash) e incassato. Le fatture non incassate da oltre 30 giorni sono evidenziate. Se mancano al massimo 5 € (monete per il resto), **Ignora** segna la fattura come saldata: l'incassato resta quello vero, e se importo o incassato cambiano la fattura torna da incassare.
- **Estrai per Excel** produce le colonne `DATE, DOC, CUST, TYPE, QTY, inv, amnt, paid, rcvd`, da copiare o scaricare in `.xlsx`. Dopo *Segna come riportate* propone solo le righe nuove o modificate.
- **Confronta con Excel** fa il contrario: legge il file condiviso, confronta totali e mesi, elenca ogni riga che non torna con il motivo e poi compila i pagamenti. Più fatture sullo stesso documento si sommano.
- **Esamina una per una** apre ogni incongruenza con i dati dell'Excel accanto a quelli dell'app: si sceglie il valore giusto o lo si corregge, si scrive il DOC mancante o sbagliato con le entrate simili suggerite. L'app non modifica l'Excel: prepara l'elenco delle righe da correggere lì.
- **Schede clienti**: entrate e pagamenti modificabili sul posto, stato, copie mancanti, contatti, listino, note prezzi, preventivi, riepilogo per mese e per tipo, elenco da pagare da inviare. Il nome del cliente porta alla scheda da ogni pagina.
- **Resoconto**: dalla scheda di un cliente si crea il foglio da dargli, in Excel o stampa/PDF, con entrate, fatture saldate, fatture in sospeso e totali; si può scegliere il periodo. Le note interne non compaiono.
- **Statistiche** ha un riepilogo e l'elenco dei clienti. Si basa sulla data di entrata e segnala quante entrate non hanno ancora un importo.
- Le **note prezzi** compaiono anche nei Pagamenti, accanto al cliente. Le modifica l'amministratore, come l'estrazione.

### Da fare oggi

Raccoglie ciò che è rimasto in sospeso: clienti con fatture non incassate da oltre 30 giorni, out da registrare, copie da stampare e scorte critiche o per la prossima spedizione. Ogni pulsante segna lo stesso stato delle altre pagine e si può annullare finché la pagina resta aperta. Un cliente segnato come *Sollecitato* esce dall'elenco e torna dopo 7 giorni se non ha pagato.

### Preventivo con più pezzi

Solo nella versione aziendale. Ogni pezzo si calcola in **Stima certificato** e si aggiunge con **+ Aggiungi al preventivo**: pietre sciolte, montati (gemma di colore, semiprezioso o lab-grown) e tennis possono stare nello stesso preventivo.

```
1. Stima → calcola il pezzo → «+ Aggiungi al preventivo»   (lo stesso pezzo aggiunto due volte aumenta la quantità)
2. Preventivo → quantità, riferimento per pezzo, cliente, note e tier del preventivo
3. «Invia su WhatsApp» · «Copia testo» · «Stampa / PDF»
4. «Salva nell'archivio» → numero progressivo e data; riaprilo quando vuoi dall'archivio
```

- **Un tier per tutto il preventivo**, con il totale confrontato su T1 · T2 · T3. Il tier non compare nel testo WhatsApp né nella stampa.
- **Prezzi fissati all'inserimento**: un preventivo salvato non cambia se poi modifichi le tariffe; se sono cambiate, il pulsante *Aggiorna prezzi* ricalcola i pezzi con le tariffe attuali.
- **WhatsApp**: se il nome del cliente corrisponde a un cliente del database con numero, il messaggio va direttamente a lui; altrimenti scegli il contatto al momento dell'invio.
- **Archivio**: i preventivi salvati sono nel file `.gcp.json` esportato insieme a tariffe e clienti.

### QR del negozio: richiesta del listino via WhatsApp

Un unico QR, **uguale per tutti**, si espone in negozio (Clienti → *QR del negozio*, con nome del negozio e numero WhatsApp):

```
1. Il cliente inquadra il QR esposto  →  pagina «Richiedi il tuo listino»
2. Compila nome e contatti            →  si apre WhatsApp con la richiesta già scritta verso il negozio
3. In Clienti → «Da richiesta WhatsApp» incolli il messaggio  →  il cliente è creato con nome, telefono e note
4. Scegli tier o prezzi su misura e premi «Invia su WhatsApp»  →  il cliente riceve il suo link personale
5. Il cliente apre il link            →  l'app si attiva con il suo listino
```

Sei sempre tu a decidere quale listino agganciare: il QR del negozio non contiene prezzi, solo nome e numero WhatsApp del negozio. Non serve nessun server.

Il link contiene solo i prezzi effettivi di quel cliente, compressi, e li trasporta nel frammento `#` dell'indirizzo, che il browser non invia al server. Dall'app aziendale il pulsante **Anteprima** mostra esattamente ciò che vedrà il cliente.

---

## 🖼 Schermate

> Le schermate usano dati **dimostrativi**: prezzi, scorte, importi e nomi sono inventati.

![Pagina iniziale](docs/screenshots/home.webp)

### Inventario e cash

<table>
  <tr>
    <td width="50%"><b>Inventario</b> — scorte per funzione, priorità d'ordine e data dell'ultimo controllo<br><br><img src="docs/screenshots/inventario.webp" alt="Pagina inventario"></td>
    <td width="50%"><b>Cash</b> — controlli periodici con la differenza evidenziata<br><br><img src="docs/screenshots/cash.webp" alt="Pagina cash"></td>
  </tr>
</table>

### Stima del certificato

<table>
  <tr>
    <td width="50%"><b>Pietra sciolta</b> — diamante, gemma di colore o semiprezioso: fascia di caratura evidenziata e confronto T1 · T2 · T3<br><br><img src="docs/screenshots/sciolto.webp" alt="Stima pietra sciolta"></td>
    <td width="50%"><b>Montato lab-grown</b> — peso totale dei diamanti + supplemento pietra centrale<br><br><img src="docs/screenshots/lab.webp" alt="Stima montato lab-grown"></td>
  </tr>
  <tr>
    <td width="50%"><b>Tennis</b> — fascia del peso totale, elenco compatto espandibile<br><br><img src="docs/screenshots/tennis.webp" alt="Stima tennis"></td>
    <td width="50%"><b>Tariffe</b> — tabelle modificabili, import/export del tariffario privato<br><br><img src="docs/screenshots/tariffe.webp" alt="Pagina tariffe"></td>
  </tr>
</table>

**Montato con gemma di colore** — pietra centrale + contorno in diamanti, con la griglia completa centrale × contorno:

![Stima montato con gemma di colore](docs/screenshots/montato.webp)

### Preventivo con più pezzi

**Preventivo** — pezzi di tipo diverso nello stesso preventivo, con quantità, riferimenti, tier del preventivo, totale T1 · T2 · T3 e archivio:

![Pagina Preventivo](docs/screenshots/preventivo.webp)

**Stampa / PDF** — foglio pulito da consegnare al cliente, senza tier:

![Preventivo stampato](docs/screenshots/stampa.webp)

### Clienti e versione pubblica

<table>
  <tr>
    <td width="50%"><b>Database clienti</b> — tier di riferimento, tier per categoria e prezzi su misura<br><br><img src="docs/screenshots/clienti.webp" alt="Elenco clienti"></td>
    <td width="50%"><b>Scheda cliente</b> — tier per categoria, prezzi su misura fascia per fascia e invio del link su WhatsApp<br><br><img src="docs/screenshots/cliente.webp" alt="Scheda cliente con prezzi su misura"></td>
  </tr>
  <tr>
    <td width="50%"><b>Vista del cliente</b> — aperta dal link personale: intestata con il suo nome, un solo prezzo, senza tier né tariffe<br><br><img src="docs/screenshots/pubblica.webp" alt="Versione pubblica vista dal cliente"></td>
    <td width="50%"><b>English</b> — interfaccia bilingue con selettore IT/EN<br><br><img src="docs/screenshots/english.webp" alt="Interfaccia in inglese"></td>
  </tr>
</table>

**QR del negozio** — da stampare ed esporre; chi lo inquadra richiede il listino su WhatsApp:

<table>
  <tr>
    <td width="68%"><img src="docs/screenshots/negozio.webp" alt="QR del negozio nella pagina Clienti"></td>
    <td width="32%"><img src="docs/screenshots/m-richiesta.webp" alt="Pagina di richiesta del listino da smartphone"></td>
  </tr>
</table>

**Da smartphone** — home, inventario, cash, stima con totale sempre visibile, preventivo e home del cliente intestata a suo nome:

<p align="center">
  <img src="docs/screenshots/m-home.webp" alt="Home da smartphone" width="200">
  &nbsp;
  <img src="docs/screenshots/m-inventario.webp" alt="Inventario da smartphone" width="200">
  &nbsp;
  <img src="docs/screenshots/m-cash.webp" alt="Cash da smartphone" width="200">
  &nbsp;
  <img src="docs/screenshots/m-montato.webp" alt="Stima montato da smartphone" width="200">
  &nbsp;
  <img src="docs/screenshots/m-preventivo.webp" alt="Preventivo da smartphone" width="200">
  &nbsp;
  <img src="docs/screenshots/m-pubblica.webp" alt="Home del cliente da smartphone, intestata con il suo nome" width="200">
</p>

---

## 📐 Come si calcola il prezzo

Ogni tabella è un elenco di **fasce di caratura** con limite superiore incluso («fino a»). L'ultima fascia è aperta e di norma usa un prezzo **per carato**. Ogni fascia ha un prezzo per ciascuno dei tre tier.

```
PIETRA SCIOLTA
  Cert = tariffa[diamante | gemma di colore | semiprezioso][fascia caratura][tier]
         (ultima fascia: €/ct × caratura)

MONTATO — gemma di colore o semiprezioso centrale + contorno in diamanti
  Cert = tariffa_centrale[gemma di colore | semiprezioso][fascia caratura centrale][tier]
       + supplemento_contorno[fascia caratura totale contorno][tier]
         (contorno = 0 ct → nessun supplemento)

PREZZO CLIENTE (versione pubblica)
  per ogni fascia: prezzo su misura del cliente, se presente,
                   altrimenti il prezzo del tier della categoria
                   (tier per categoria, se impostato, altrimenti tier di riferimento)
  categorie: diamanti sciolti · gemme di colore sciolte · semipreziosi (sciolti e
             centrale del montato) · montato gemma di colore (centrale + contorno)
             · montato lab-grown (+ supplemento) · tennis

PREVENTIVO (più pezzi)
  Totale = Σ prezzo pezzo[tier del preventivo] × quantità

MONTATO LAB-GROWN
  Cert = tariffa_lab[fascia peso totale diamanti][tier]
       + supplemento pietra centrale[tier]   (solo se presente)

TENNIS — diamanti naturali
  Cert = tariffa_tennis[fascia peso totale diamanti][tier]
```

---

## 🔒 Tariffe separate dal codice

L'app è pubblicata **senza prezzi**: ogni operatore importa il proprio tariffario privato, che non finisce mai nel repository (`*.gcp.json` è in `.gitignore`). Il file aziendale contiene anche clienti, preventivi, inventario e cash (chiave `office`): esportalo per farne una copia di sicurezza o spostarlo su un altro dispositivo.

```
1. Compila   →  pagina "Tariffe", oppure parti da sample-pricing.gcp.json
2. Esporta   →  "Scarica una copia" → italy-office-copia-AAAA-MM-GG-ORA.gcp.json
3. Importa   →  su qualsiasi dispositivo: "Ripristina da una copia"
```

### Formato `.gcp.json`

```json
{
  "format": "gcp-pricing-v2",
  "version": 2,
  "data": {
    "loose": {
      "diam":  [ {"max": 0.14, "t": [0, 0, 0]}, …, {"max": null, "t": [0, 0, 0], "perCt": true} ],
      "color": [ … ],
      "semi":  [ … ]
    },
    "mounted": {
      "center":    [ … ],
      "semi":      [ … ],
      "halo":      [ … ],
      "lab":       [ … ],
      "labCenter": [0, 0, 0]
    },
    "tennis": [ … ],
    "clients": [
      {"id": "…", "name": "Rossi Gioielli", "tier": 1, "tiers": {"diam": 0, "color": 2},
       "note": "", "phone": "393331234567",
       "overrides": {"loose.diam": {"0.49": 35}, "mounted.labCenter": 9}}
    ],
    "shop": {"name": "Il mio negozio", "phone": "39 333 1234567"},
    "quotes": [
      {"id": "…", "n": 1, "date": "2026-10-09", "client": "Rossi Gioielli", "note": "", "tier": 1,
       "items": [{"kind": "loose", "type": "diam", "ct": 0.5, "qty": 2, "ref": "", "p": [45, 40, 35]},
                 {"kind": "mounted", "ct": 1, "ct2": 0.3, "qty": 1, "ref": "Anello 12", "p": [120, 110, 100]}]}
    ]
  }
}
```

- `max` — limite superiore della fascia in ct (incluso); `null` = fascia aperta
- `t` — prezzi per T1, T2, T3
- `perCt` — `true` se il prezzo è in €/ct e va moltiplicato per la caratura
- `loose.semi` / `mounted.semi` — semipreziosi sciolti e semiprezioso centrale del montato (il contorno usa `mounted.halo`); un file senza queste tabelle si importa con i semipreziosi a zero
- `labCenter` — supplemento fisso per la pietra centrale nel montato lab-grown (T1, T2, T3)
- `clients` — database clienti: `tier` di riferimento (0 = T1, 1 = T2, 2 = T3), `tiers` per categoria (`diam`, `color`, `semi`, `mounted`, `lab`, `tennis`; facoltativo), `phone` WhatsApp e `overrides`, prezzi su misura indicizzati per tabella e limite della fascia (`"open"` per l'ultima fascia aperta)
- `shop` — nome e numero WhatsApp del negozio usati dal QR da esporre
- `quotes` — archivio dei preventivi: numero `n`, `date`, `client`, `note`, `tier` del preventivo e `items`; ogni pezzo ha `kind` (`loose`, `mounted`, `lab`, `tennis`), `type` (`diam`/`color`/`semi` per la pietra sciolta, `color`/`semi` per la centrale del montato), `ct`, `ct2` (contorno del montato), `center` (pietra centrale del lab-grown), `qty`, `ref` e `p`, il prezzo unitario T1, T2, T3 fissato al momento dell'inserimento

I file del formato precedente (`gcp-pricing-v1`) non sono più compatibili.

---

## 💾 Copie di sicurezza e telefono

In **Utenti e dati** (solo amministratore):

- **Copia automatica** (Chrome ed Edge): si sceglie una cartella e l'app tiene un file al giorno, `italy-office-copia-AAAA-MM-GG.gcp.json`, e aggiorna quello di oggi a ogni modifica. È lo stesso tipo di file che si scarica a mano. Se il browser perde i dati, basta scegliere di nuovo la stessa cartella: l'app propone il ripristino. Una copia già presente non viene mai sovrascritta senza conservarla.
- **Scarica / Ripristina**: la stessa copia, a mano. Contiene tutto tranne utenti e password.
- **File per il telefono**: una pagina `.html` con incassi, clienti, entrate in ufficio, cash, inventario e note prezzi. È di sola lettura, si apre senza rete e senza JavaScript. Non è protetta: chi la riceve può leggerla.

---

## 🔄 Sincronizzazione tra dispositivi (spenta)

Con `firebase-config.js` a `null` non parte nessuna connessione. Per accenderla serve un progetto [Firebase](https://console.firebase.google.com) (basta il piano gratuito Spark).

1. Crea il database **Firestore** in modalità produzione, in una località europea.
2. In **Authentication** attiva **Email/Password** e crea due utenti: l'**amministratore** e l'account dell'**ufficio**, che collega ogni dispositivo la prima volta.
3. In `firestore.rules` sostituisci `UID_ADMIN` e `UID_UFFICIO` con i due UID e pubblica le regole in **Firestore → Regole**. Fallo prima di inserire dati.
4. Registra un'app **Web** e incolla il suo `firebaseConfig` in `firebase-config.js`.

I valori di `firebaseConfig` non sono segreti: a proteggere i dati sono le regole, che ammettono solo quei due account. Il registro si può solo aggiungere e lo legge solo l'amministratore.

Al primo collegamento i dati del dispositivo si uniscono a quelli online; se le tariffe sono diverse vincono quelle online e una copia delle precedenti viene scaricata. Chi apre un link cliente non si collega mai a Firebase.

---

## 🚀 Uso

**Online:** [alessandro-sequino.github.io/gem-cert-pricer](https://alessandro-sequino.github.io/gem-cert-pricer/)

**In locale:**

```bash
git clone https://github.com/Alessandro-Sequino/gem-cert-pricer.git
cd gem-cert-pricer
python3 -m http.server 8080      # poi apri http://localhost:8080
```

### 📲 Installare l'app

L'app è una **PWA**: si installa dal browser, senza store, e si apre in una finestra sua.
La pagina **[Installa l'app](https://alessandro-sequino.github.io/gem-cert-pricer/#/installa)** mostra il pulsante di installazione (Chrome ed Edge) e le istruzioni per ogni dispositivo.

![Pagina Installa l'app](docs/screenshots/installa.webp)

- **Computer, Chrome:** icona *Installa* a destra nella barra degli indirizzi, oppure menu ⋮ → *Trasmetti, salva e condividi* → *Installa pagina come app*
- **Computer, Edge:** menu ⋯ → *App* → *Installa questo sito come app*
- **Mac, Safari:** menu *File* → *Aggiungi al Dock* (l'app nel Dock ha dati separati da Safari: reimporta lì il tariffario)
- **Android, Chrome:** menu ⋮ → *Installa app*
- **iPhone, Safari:** Condividi → *Aggiungi alla schermata Home*

I dati restano nel browser in cui li hai caricati: dopo l'installazione, se non li vedi, importa il file `.gcp.json` da *Tariffe*. Dopo la prima apertura l'app funziona anche senza rete.

---

## 🗂 Struttura

```
gem-cert-pricer/
├── index.html              # Pagine, stile di base, stima, tariffe, clienti e preventivi
├── gestionale.js / .css    # Utenti, inventario, cash, registro
├── takein.js              # Entrate dall'Excel «Take-In Details»
├── pagamenti.js           # Pagamenti, estrazione Excel, note prezzi, statistiche
├── revisione.js           # Incongruenze con l'Excel, una per una
├── clienti.js             # Schede clienti
├── oggi.js                # Da fare oggi
├── messaggi.js            # Messaggi interni
├── cassa.js               # Movimenti e cash che dovrebbe esserci
├── resoconto.js           # Resoconto del cliente (Excel e stampa)
├── foto.js                # Foto dei materiali
├── copie.js               # Copie di sicurezza e file per il telefono
├── sync.js                 # Sincronizzazione con Firebase (spenta)
├── firebase-config.js      # null = dati solo su questo PC
├── firestore.rules         # Regole di accesso ai dati online
├── build-file.js           # Crea la versione in un file solo (node build-file.js)
├── sw.js                   # Copia offline dell'app
├── vendor/                 # SDK Firebase 13.5.1 (licenza Apache 2.0)
├── manifest.json           # Manifest PWA
├── icon-192.png / icon-512.png / icon-maskable-512.png / apple-touch-icon.png
├── sample-pricing.gcp.json # Template vuoto del tariffario
├── docs/screenshots/       # Schermate usate nel README (prezzi e clienti dimostrativi)
└── README.md
```

---

## Crediti

Creato da **Alessandro Sequino** · distretto orafo **Tarì**, Campania.
Codici QR generati con [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) di Kazuhiko Arase (licenza MIT). «QR Code» è un marchio registrato di DENSO WAVE INCORPORATED.

**Ultimo aggiornamento:** dicembre 2026
