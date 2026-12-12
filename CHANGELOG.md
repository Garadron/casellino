# Registro delle versioni

## v0.64.0 · 2026-12-12 · Sul telefono tutto entra nello schermo, la tastiera in maiuscolo o no

Garadron, 12 dicembre 2026, con uno screenshot dall'iPhone (riportato dalla chat di Archivista): «bisogna migliorare la
schermata perchè non entra tutto bene e nel secondo pure al punto che condividi copre la x o penso il pulsante per
tornare indietro». E una segnalazione di un collega dall'app (11 dicembre, Android): «La scrittura resta in maiuscolo e
non si può decidere di tenere solo minuscolo o di scegliere».
- **La barra in alto entra nello schermo del telefono**: con «Tutorial · 4 novità» era più larga dello schermo, l'ultimo
  tasto era tagliato e tutta la pagina scorreva di lato. Ora sul telefono il nome sta su una riga sola, i quattro tasti
  sulla seconda, i tasti Accedi, Apri, Salva file, Stampa e Altro un po' più stretti; la pagina non scorre mai di lato
  (provato a 390 e 360 px, giorno e notte).
- **«Moduli» non è più una colonna stretta**: quando i moduli si scelgono nel disegno del mobile, la scritta andava a
  capo una parola per riga e spingeva giù Sottozona e Comune. Ora, se non c'è posto, va su una riga sua.
- **🔠 Tastiera in MAIUSCOLO / 🔡 in minuscolo**, sopra il giro, accanto al Segnacasella: la tastiera del telefono non
  resta più per forza in maiuscolo. La scelta resta sul dispositivo (all'inizio maiuscolo, come le vie).
- Tutorial: la pagina 9 dice del tasto della tastiera (versione 0.64.0). Novità in «🆕 Novità».
- File: `app/src/style.css`, `app/src/ui.js`, `app/src/icone.js` (l'icona della tastiera), `tools/tutorial.py`,
  `tests/test_tutorial_volta.js`, `tests/test_pagina.js`.

## v0.63.0 · 2026-12-11 · Le foto dei civici, il citofono che funziona, la zona baricentrica

Garadron, 11 dicembre 2026: «visto che siamo comunque nella versione di prova, sblocca le foto per aggiungere cassette,
citofoni [...] per la parte del citofono anche [...] funzionante o no»; e sulla zona baricentrica: «le vie avevano
sempre i colori come abbiamo fatto noi [...] la zona baricentrica [...] l'avevamo fatta che i colori all'interno dei
civici [...] avevano il colore dedicato a quella zona che deve prendersi quelle vie [...] chiari, però che si vedano le
tonalità dei colori».
- **Le foto di citofono e cassette, sbloccate** (prima aspettavano il sì dell'azienda): nella scheda del civico,
  «📷 Foto di citofono e cassette», dalla fotocamera o dalla galleria, una copia più leggera, le miniature, la foto
  grande toccandola e ✖ per toglierla (chiede prima). Restano **solo su questo dispositivo**, in un archivio per
  account; non vanno nell'account, nel centro, sulla mappa né nel file di «Salva file», e il programma non le legge.
- **Il citofono**: non so / c'è e funziona / c'è ma non funziona / non c'è («c'è» di prima resta com'era).
- **La zona baricentrica**, un'impostazione del lavoro (in alto, «⚖️ Zona baricentrica»): spunta, come si vedono i
  pezzi e il colore di ogni zona, scelto dall'ufficio. Le due maniere:
  - **banda colorata sopra le caselle**, come nelle linee guida aziendali (slide 8 e 11: civici bianchi, banda nei
    colori forti della macrozona), che è quella della v0.58.0;
  - **caselle dei civici colorate**, come nel suo ufficio: i numeri del pezzo prendono il colore chiaro della zona
    (giallo, rosso, blu, arancione, verde chiari, poi lilla, nocciola, rosa, celeste, grigio: i numeri neri restano
    sopra 10:1 di contrasto), la riga delle vie resta del suo colore; sopra resta solo l'etichetta «Zona 2». A schermo,
    nell'Excel e nel PDF.
  - I tasti «➕ Inizia qui il pezzo della zona» e «⏹ Finisce qui» scrivono `TRATTO: n` e `TRATTO: fine` alla riga del
    cursore.
  - Il PDF che spiega le due maniere a confronto è privato (`dati/spiegazioni/`).
- **Sistemato**: nella scheda del civico senza aletta compariva la parola «null» sopra le foto (c'era dalla v0.58.0).
- Il tutorial (passi 2 e 11, segnati 0.63.0), le novità e l'informativa sulla privacy (11 dicembre) lo raccontano.
- **Skill nuova** dal giro di Archivista: `security-audit`, per le app con account, da usare nel prossimo collaudo
  (voce 6) e poi sulle modifiche; e la lista «Interface check» in `app-di-garadron`.
- **Prove**: `tests/test_core.js` (le due maniere, i colori scelti, la stampa), `tests/test_pagina.js` (le foto, il
  citofono), `tests/test_tutorial_volta.js`.
- File: `app/src/ui.js`, `app/src/core.js`, `app/src/xlsx.js`, `app/src/pdf.js`, `app/src/style.css`,
  `app/index.src.html`, `app/privacy.html`, `tools/tutorial.py`, i test.

## v0.62.0 · 2026-12-08 · Il tutorial parte da solo una volta sola

Regola Mondiale «Parte da solo una volta sola» (Emmanuel, 8 dicembre 2026, nella chat di Archivista: «I tutorial non
devono partire ad ogni apertura di app o software. Obbligatorio la prima volta ma non in eterno sempre all'accensione»).
- **La prima volta**, dopo l'entrata, il tutorial parte da solo ed è subito segnato come visto, anche se lo chiudi a
  metà con Esci. Non parte più aprendo le foto: c'era una seconda partenza da sola, tolta.
- **Ricordato anche nell'account** (campo nuovo `tutorial_visto`, migrazione `0008_tutorial.sql`, `POST /api/tutorial`):
  su un dispositivo nuovo o in un browser che si è dimenticato non riparte. L'account tiene sempre la versione più alta.
- **Dopo un aggiornamento non si apre niente**: sul tasto compare «Tutorial · 2 novità», e da lì si vedono solo i passi
  nuovi («Novità 1 di 2»); guardati quelli, la scritta sparisce e il tasto riapre tutto. Ogni passo porta la versione in
  cui è nato o cambiato (`tools/tutorial.py`: il cartello 0.59.0, le alette 0.58.0, chi abita al civico 0.55.0, il
  centro 0.54.0, gli altri 0.52.0). Chi l'aveva visto prima di questa versione ha come novità i quattro passi cambiati.
- **Online il 9 dicembre 2026**: il campo nuovo nel database del server vero (aggiunge solo, non toglie niente), il
  server e la pagina; provato sul server vero con l'account di prova degli store.
- **Prove**: `tests/test_tutorial_volta.js` (la prima volta, la seconda apertura dopo Esci a metà, le foto, dopo un
  aggiornamento, chi l'aveva già visto), `tests/test_account_pagina.js` (un dispositivo nuovo dello stesso account non lo
  riapre; l'account tiene la versione più alta), `tests/test_pagina.js`.
- File: `app/src/ui.js`, `app/src/style.css`, `app/index.src.html`, `tools/tutorial.py`, `server/src/worker.js`,
  `server/migrations/0008_tutorial.sql`, i test.

## v0.61.1 · 2026-12-07 · Più veloce sul telefono, e niente falso «altro dispositivo»

Dal collaudo del telefono (voci 3 e 7), fatto per il giro «verso la pubblicazione» di Archivista.
- **Sistemato: il falso «cambiato da un altro dispositivo».** Se l'app si chiudeva subito dopo una modifica, il
  salvataggio arrivava all'account ma la risposta si perdeva; alla modifica dopo lo stesso telefono si sentiva dire
  «Questo lavoro è stato cambiato da un altro dispositivo» e doveva scegliere quale tenere. Ora il telefono si ricorda
  l'impronta di quello che ha mandato senza risposta: se la versione più nuova nell'account è la sua, si allinea da solo.
  La domanda resta solo quando l'ha cambiato davvero un altro dispositivo. Prova in `tests/test_account_pagina.js`
  (cade senza la correzione).
- **Più veloce a riaprirla:** la pagina si apre dalla copia che il telefono ha già, senza aspettare la linea (prima
  riscaricava 800 KB a ogni apertura: su una linea lenta 6 secondi, ora mezzo secondo). Le versioni nuove arrivano come
  prima, con l'avviso o la ricarica da sola.
- Nel sito e nell'app degli store il codice è in file a parte (`sito/src/`), che il browser tiene già pronti tra
  un'apertura e l'altra; `Casellino.html` resta un file unico.
- **La prova nuova del collaudo del telefono**: `tests/collaudo_telefono.py` sul sito vero con l'account di prova degli
  store: prima apertura, entrata, strisce, riapertura, senza linea e ritorno della linea, con i tempi di un telefono
  lento.
- **La pubblicazione del sito** su GitHub parte solo quando cambia il sito, e se GitHub non trova subito il pacchetto
  appena caricato («No artifacts named github-pages», successo il 4 e il 7 dicembre) riprova da sola dopo mezzo minuto
  (`.github/workflows/pagine.yml`).
- File: `app/sw.js`, `app/src/ui.js`, `app/src/core.js`, `tools/build.py`, `tests/collaudo_telefono.py`,
  `tests/test_account_pagina.js`, `.github/workflows/pagine.yml`.

## v0.61.0 · 2026-12-07 · Il giorno non abbaglia

Regola Mondiale «Il giorno non abbaglia» (Emmanuel, 7 dicembre 2026, nella chat di Archivista: «per le modalità giorno
di tutti i progetti vorrei fossero meno luminose. Perché bruciano la vista»), con i colori della skill `app-di-garadron`.
- **Il giorno dell'app**: fondo grigio caldo `#dad6ce` (luminosità 0,67), riquadri `#e6e2da` (0,76), la carta delle
  strisce `#e4e1da`, scritte, blu, avvisi ed errori scuriti quanto basta per restare almeno a 4,5 di contrasto. I colori
  delle vie nelle strisce restano quelli veri, perché sono quelli che si stampano.
- **L'anteprima per l'azienda**: lo stesso giorno morbido sul crema dei suoi colori; il giallo della barra resta il suo
  marchio (0,69, dentro la misura).
- **Privacy e condizioni**, **il tutorial** (la carta del fumetto, la nuvoletta, i tasti) e il riquadro del disegno del
  mobile: niente più bianco pieno. Resta bianco solo il codice QR di Condividi, che il telefono legge meglio così.
- **La barra del telefono** (`theme-color`) di giorno ha il colore del fondo, di notte quello della notte, e segue anche
  la scelta fatta con il sole e la luna; il manifest dell'app installata pure.
- **Prova nuova**: `tests/prova_colori_giorno.py` (copiata da quella di Archivista) misura fondo, riquadri, carta e ogni
  scritta sul suo fondo, nell'app, nell'anteprima, nelle due pagine e nel tutorial, e segnala il bianco pieno rimasto.
- Rifatti gli screenshot degli store e il pacchetto Android con i colori nuovi.
- File: `app/src/style.css`, `app/src/ui.js`, `app/index.src.html`, `app/manifest.webmanifest`, `app/privacy.html`,
  `app/condizioni.html`, `tests/prova_colori_giorno.py`, `docs/store/screenshot/`.

## v0.60.1 · 2026-12-04 · Il pacchetto Android firmato

- `tools/firma_android.py`: copia il sito nell'app, firma con la chiave di caricamento e mette l'`.aab` in
  `dati/store/` (la chiave e la sua password restano lì, mai su GitHub; `keystore.properties` è escluso).
- La versione dell'app Android (`versionName`, `versionCode`) viene da sola dalla prima riga del registro.
- Provata su un telefono Android virtuale: si apre, si entra con l'account di prova sul server vero.
- `docs/COLLAUDO.md` e `docs/STORE.md` aggiornati.
- File: `mobile/android/app/build.gradle`, `mobile/package.json`, `tools/firma_android.py`, `docs/COLLAUDO.md`,
  `docs/STORE.md`.

## v0.60.0 · 2026-12-04 · L'app pronta per gli store (senza pubblicare)

Il giro del 4 dicembre di Archivista, richiesta di Garadron (detta ad Archivista: «fagli creare tutto quello che serve
per appunto pubblicare le app sia su Android che su iOS»). **Non è pubblicato niente.**
- **Il guscio per gli store**: `mobile/`, Capacitor 9, la stessa app del sito (`sito/`) per Android
  (`mobile/android`, `targetSdk` 37) e iOS (`mobile/ios`), pacchetto `com.garadron.casellino`, con il plugin della
  condivisione. Icone Android (tutte le densità, rotonda, adattiva, schermata d'avvio) e iOS (1024) disegnate con
  l'icona di sempre (`tools/icone_store.py`).
- **Nell'app installata**: Condividi usa la condivisione del telefono; «Metti l'app nella Home» non compare (è già
  un'app); niente service worker (i file sono dentro il pacchetto). Permessi: posizione (solo per il punto di partenza),
  fotocamera (le foto delle strisce), con le spiegazioni per iOS.
- **Il server** accetta anche l'app degli store (`https://localhost` su Android, `capacitor://localhost` su iOS).
- **La scheda dello store**: `docs/STORE.md` (testi, risposte per «Sicurezza dei dati» e «Privacy dell'app», età 18,
  note per chi controlla l'app), icone 512 e 1024, immagine in evidenza 1024×500, 16 screenshot del telefono di
  giorno e di notte (`docs/store/`, `tools/screenshot_store.py`). Un account di prova per chi controlla, con le
  credenziali solo in `dati/`.
- **Il collaudo**: `docs/COLLAUDO.md`, il primo, con quello che manca (il pacchetto `.aab` firmato, il telefono vero,
  la velocità, il Mac per iOS).
- **L'informativa** aggiornata (4 dicembre): la posizione del telefono solo se la chiedi per il punto di partenza, il
  perché delle alette solo sul dispositivo, i servizi della cartina con il loro nome.
- Le chiavi di firma non vanno mai su GitHub (`.gitignore`).
- File: `mobile/`, `app/src/ui.js`, `app/privacy.html`, `server/src/worker.js`, `tools/icone_store.py`,
  `tools/screenshot_store.py`, `docs/STORE.md`, `docs/COLLAUDO.md`, `docs/store/`, `.gitignore`.

## v0.59.0 · 2026-12-04 · Il cartello sopra il casellario

La seconda parte delle linee guida aziendali per allestire il casellario (Garadron, 4 dicembre 2026: «Tutte le cose
[...] ufficiali, mettile»).
- **Il cartello** da mettere sopra il casellario: sotto il nome della sottozona c'è «🪧 Il cartello sopra il
  casellario», con che cos'è (sottozona A o B, linea mercato, linea business: di solito si capisce dal nome), l'area
  (il gruppo di zone), il mezzo e la targa, la tipologia dei comuni (R/NR), le cassette da vuotare, altro da scrivere
  (per le linee mercato: alimentazioni e ritiri) e il colore della zona nella zona che si divide. «🖨 Stampa il
  cartello» fa un foglio A4 orizzontale con una banda grande nel **colore ufficiale** (sottozona A blu, B gialla,
  linea mercato verde, linea business rossa) e il nome, poi i dati; i comuni serviti li prende dal giro. Se la
  sottozona è quella che si divide, il cartello mostra il colore di ogni pezzo (`TRATTO:`).
- I dati del cartello si salvano con il lavoro, nell'account e nei file.
- La mappa sul cartello, che le linee guida danno come facoltativa, per ora no.
- Il tutorial (passo 2), le spiegazioni dei tasti e le novità lo raccontano.
- **Prove**: `tests/test_core.js` (il tipo dal nome, i colori ufficiali, i dati tenuti e puliti, i comuni del giro, il
  PDF di un foglio).
- Le icone a linea della stampante e del cartello (`app/src/icone.js`).
- File: `app/src/core.js`, `app/src/pdf.js`, `app/src/ui.js`, `app/src/style.css`, `app/src/icone.js`, `tools/tutorial.py`,
  `tests/test_core.js`.

## v0.58.0 · 2026-12-04 · Le alette e le zone che si dividono

Garadron, 4 dicembre 2026, dopo le idee di una ex direttrice e le linee guida aziendali per allestire il casellario:
«occhio al documento sulle frazionabili [...] Tutte le cose [...] ufficiali, mettile [...] falle da provare [...]
nell'app di ora». Le parole aziendali restano solo nell'anteprima privata.
- **Le alette**, come nel casellario vero: `15!` aletta rossa (un'attività del postino a quel civico, come una
  cassetta d'appoggio, le cassette da vuotare, un ritiro, le cassette modulari, una consegna diretta, o un pericolo,
  come un cane libero); `15+` aletta blu (qualcosa da guardare: posta da inoltrare, una ditta chiusa, due famiglie con
  lo stesso cognome). Si mettono e si tolgono dalla scheda della casella («🟥 Aletta rossa», «🟦 Aletta blu»), anche
  insieme agli altri segni (`7*!@2`). Nelle strisce, nell'Excel e nel PDF sono una riga colorata sul lato sinistro
  della casella: le misure non cambiano. Il perché dell'aletta si sceglie nella scheda e resta solo sul dispositivo,
  come i nominativi (riguarda persone).
- **Le zone che si dividono** (quando manca un collega del gruppo, ognuno fa la sua zona più il suo pezzo di quella
  che si divide, sia nella sottozona A sia nella B): nel giro `TRATTO: 2` prima del pezzo della zona 2, `TRATTO: fine`
  alla fine. Sopra le caselle c'è una banda del colore della zona, nei colori delle linee guida in ordine di zona
  (giallo, rosso, blu, arancione, verde, poi viola, marrone…), a schermo, nell'Excel (bordo spesso in alto) e nel PDF.
- La guida «Come si scrive», le spiegazioni dei tasti (tieni premuto), il tutorial (passo 10) e le novità le
  raccontano.
- **Prove**: `tests/test_core.js` (le alette scritte, cambiate e tolte con gli altri segni; i tratti; i colori nell'ordine
  delle linee guida).
- File: `app/src/core.js`, `app/src/ui.js`, `app/src/style.css`, `app/src/xlsx.js`, `app/src/pdf.js`,
  `app/index.src.html`, `tools/tutorial.py`, `tests/test_core.js`.

## v0.57.1 · 2026-12-03 · L'anteprima per l'azienda ha il suo esempio

Garadron, 3 dicembre 2026: un easter egg, «come esempi tenere tutti i riferimenti» al posto dove l'app è nata,
«così che quando uno legge gli esempi [...] si può dire [...] perché l'app è stata creata lì».
- **Solo nell'anteprima privata per l'azienda** (mai su GitHub): l'esempio («Carica l'esempio», `#esempio`) e le
  parole degli esempi nel tutorial, nella guida e nel «tieni premuto» vengono dai file privati dell'anteprima
  (`esempio.txt` e `termini.txt`, che ora accettano anche i numeri, per esempio una sottozona). Così il programma
  pubblico resta con vie e paesi inventati, come vuole la regola sui dati di lavoro.
- **Prova**: `tests/test_anteprima.js` controlla che l'anteprima usi il suo esempio.
- File: `tools/build.py`, `app/src/ui.js`, `tests/test_anteprima.js`.

## v0.57.0 · 2026-12-03 · Si chiama Casellario Digitale, e il mobile è il casellario

Garadron, 3 dicembre 2026: «Non si può più chiamare casello, facciamo anche nella versione nostra, pubblica.
Aggiorniamo la parola casello e casellino in casellario [...] il casello è un'altra cosa». Come si dice tra colleghi:
«il casellario della 2A» è tutta la sottozona, ala compresa; «è nel casellario, non nell'ala» è il modulo grande da 91
caselle per fila; «i casellari» sono la A e la B di una zona.
- **Le parole**: in tutto quello che si legge (pagina, tutorial, «tieni premuto», Novità, strisce, Excel, PDF, email
  del server, informativa, condizioni, README, licenza, documenti) «casello» diventa **casellario**, «caselli»
  **casellari**, e il programma **Casellario Digitale** (sullo schermo Home: «Casellario»). «Completa il casello» è
  **«➕ Completa il casellario»**; il tasto per la Home è **«📲 Metti l'app nella Home»**.
- **Non cambia, per non rompere niente**: l'indirizzo (`garadron.github.io/casellino`), il repository, il server,
  l'email del supporto, i nomi interni del codice e la parola `casello` dentro i lavori salvati. Il giro si può
  scrivere con «casello» o con «casellario»: il programma li capisce tutti e due, e i lavori di prima si aprono uguali.
- **Le icone** sul Desktop, nel menu Start e nella cartella si chiamano «Casellario Digitale» (quelle vecchie tolte);
  quella fissata sulla barra resta fissata.
- **La regola**: la parola «casellario» non è più vietata nei file pubblici (elenco privato e `CLAUDE.md` aggiornati);
  il nome dell'azienda, le sue sigle e i suoi ruoli restano vietati.
- `docs/COME-E-FATTO-IL-CASELLO.md` ora è `docs/COME-E-FATTO-IL-CASELLARIO.md`. Le versioni vecchie di questo registro
  restano come erano state scritte.
- File: `app/`, `server/src/worker.js`, `tools/tutorial.py`, `tools/collegamento.py`, `tools/codice_direttore.py`,
  `tests/`, `README.md`, `LICENZA.md`, `docs/`, `PROMEMORIA.md`, `CLAUDE.md`.

## v0.56.2 · 2026-12-03 · Il tutorial spiega l'app; il corso è un'altra cosa

Garadron, 3 dicembre 2026: «il corso è una cosa e il tutorial è un'altra [...] il tutorial non deve dire come è fatto il
corso [...] tutorial spiega l'app, il corso è una cosa che l'azienda ti fa fare quando c'è una cosa nuova [...] il corso
uno lo fa e poi usa l'app». Il tutorial può citarlo una volta: «se hai fatto il corso dovresti già essere a metà
dell'opera, ma se hai bisogno e hai dimenticato qualcosa, qui trovi tutte le risposte che cerchi».
- **Tutorial**, primo passo: quella frase, una volta sola, **solo nell'anteprima per l'azienda** (il corso è loro: nel
  Casellino pubblico non si vede). Il tutorial non spiega il corso.
- **Prova**: in `tests/test_pagina.js` la frase c'è, nel Casellino pubblico è nascosta e nell'anteprima si vede.
- File: `tools/tutorial.py`, `app/src/style.css`, `tests/test_pagina.js`.

## v0.56.1 · 2026-12-03 · Il «tieni premuto» del Tutorial è aggiornato

Trovato preparando il corso di formazione.
- **Sistemato**: tenendo premuto il tasto Tutorial, la finestrina parlava ancora del tutorial «a fumetti», con i tasti
  «Continua» e «Salta». Ora dice com'è oggi: sui tasti veri dello schermo, con Avanti, Indietro ed Esci (anche il tasto
  Esc), e il tasto di cui parla illuminato.
- File: `app/src/ui.js`.

## v0.56.0 · 2026-12-03 · Nel centro decide il postino

Garadron, 3 dicembre 2026: «per le modifiche al [casello], comunque anche direttore e caposquadra le possono chiedere,
perché comunque è il [postino] quello che decide e che sa che cosa succede [...] Loro possono magari intervenire se
proprio c'è la necessità di aiutare il [postino] [...] o magari quella zona è vuota e non c'è nessuno [...] O la
preparano per chi deve arrivare».
- **«✉️ Chiedi una modifica»** è il primo tasto del caposquadra e del direttore su ogni casello: un messaggio, che il
  postino vede nel centro («Carlo ti chiede…: decidi tu»). Se la fa, rimanda il casello e la richiesta si chiude da
  sola; se non serve, «Non serve». L'avviso all'entrata conta anche le richieste.
- **«Correggi tu, per aiutarlo»**: la correzione diretta resta, ma per aiutare; arriva come prima e il postino sceglie.
- **Le zone senza postino**: un capo manda il casello aperto con «📦 Mandalo come zona da assegnare»; le zone
  preparate e quelle lasciate da chi non c'è più stanno in «Zone senza postino». I capi le aprono e le aggiornano
  («Apri e prepara»); il postino che arriva preme **«Prendi questa zona»**: diventa un suo lavoro e nel centro è sua.
- **Server**: migrazione `0007_richieste.sql` (solo colonne nuove) e le strade `…/richiesta` e `…/prendi`.
- **Tutorial** (passo 15), «tieni premuto», Novità aggiornati. **Prove**: `tests/test_centro.js` e
  `tests/test_centro_pagina.js` con richieste e zone da assegnare.
- File: `server/migrations/0007_richieste.sql`, `server/src/worker.js`, `app/src/ui.js`, `tools/tutorial.py`, `tests/`,
  `CLAUDE.md`.

## v0.55.0 · 2026-12-03 · Chi abita al civico: i nominativi scritti a mano

Richiesta di Garadron del 3 dicembre 2026 (detta nella chat di Archivista): per ogni civico le foto di citofono e
cassette, con i nominativi trascritti e correggibili a mano, per sapere se i nomi ci sono davvero e se citofono e
cassetta esistono, con la data dell'ultima foto; poi la correzione: «nominativi, cioè nome e cognome», perché il nome
serve a distinguere i parenti che abitano vicini. Le foto e la lettura automatica restano **bloccate** (sue parole:
«forse viola tra virgolette la privacy»): per ora è aperta solo la scrittura a mano.
- **Nella casella scelta**, per ogni civico (anche i due di una casella divisa): l'elenco dei nominativi (nome e
  cognome) con «Aggiungi» e ✖ per toglierli, «Citofono» e «Cassetta» (c'è, non c'è, non so) e la data dell'ultimo
  controllo, con quanti giorni sono passati.
- **Restano solo sul dispositivo**, separati per account, e nel file di «Salva file» (che li riporta quando lo riapri):
  non vanno nell'account, sul server, sulla mappa o nel centro. Si cancellano uscendo dall'account con «togli i dati
  dal dispositivo» o eliminando l'account. Così i dati di altre persone non escono dal telefono di chi lavora la zona
  finché l'azienda non dice come trattarli.
- **«📷 Foto di citofono e cassette»** c'è, ma è bloccata, con la spiegazione.
- **Privacy**: l'informativa lo dice (aggiornata, con la data). **Tutorial**: il passo 11 lo dice; una riga nelle Novità.
- **Prova**: in `tests/test_pagina.js` un nominativo scritto resta sul dispositivo e non nel lavoro che va nell'account.
- File: `app/src/ui.js`, `app/src/style.css`, `app/privacy.html`, `tools/tutorial.py`, `tests/test_pagina.js`.

## v0.54.0 · 2026-12-03 · Il centro: i caselli di tutte le zone, con i ruoli

Richiesta di Garadron del 3 dicembre 2026 (detta nella chat di Archivista, con le sue parole): quando il casello di una
zona è pronto da stampare, chi lo ha fatto lo manda al **centro**, uno spazio comune collegato agli account che
raccoglie tutte le zone; i ruoli sono postino, caposquadra e direttore; direttore e caposquadra vedono chi ha mandato e
chi no, se ci sono state modifiche, e possono intervenire sui caselli che non vanno; il ruolo si prende con un codice
personale, e chi cambia ruolo non resta legato a quello di prima. Le scelte, sue lo stesso giorno: il direttore riceve
il suo codice dall'autore, crea il centro e dà i codici; le correzioni dei capi **arrivano come avviso** e il postino
sceglie se prenderle.
- **«🏢 Il centro»** in «Altro»: si entra con il codice `XXXX-XXXX` (una volta sola, 7 giorni, senza lettere che si
  confondono); il ruolo arriva con il codice. Un codice da direttore senza centro chiede il nome e lo crea.
- **Il postino** manda (e rimanda) il casello aperto; vede i suoi caselli nel centro e le correzioni: «Guarda che cosa
  cambia» mostra, sottozona per sottozona, le righe del giro aggiunte (verde) e tolte (rosso), con la nota del capo;
  poi «Prendi la correzione» (diventa il suo lavoro, nell'account e nel centro) o «Tieni il mio». Il suo lavoro non si
  sovrascrive mai da solo. Può togliere un suo casello dal centro.
- **Il caposquadra e il direttore** vedono le persone del centro, chi ha mandato il casello e chi no (in rosso), e
  «Apri e correggi»: il casello si apre al posto del loro lavoro, con una fascia in alto («📤 Manda la correzione» o
  «Chiudi»); il loro lavoro resta al sicuro sul dispositivo e nell'account.
- **I codici**: il direttore li dà a postini, capisquadra e altri direttori, il caposquadra solo ai postini. I codici
  non usati si vedono e si annullano. Solo il direttore cambia i ruoli e toglie le persone (il caposquadra solo i
  postini); l'unico direttore non può lasciare il ruolo finché non lo dà a un altro. Chi elimina l'account esce dai
  centri; i caselli che ha mandato restano («Caselli di chi non c'è più»: sono il file della zona per chi la prende dopo).
- **Il codice da direttore** lo fa l'autore: `python tools/codice_direttore.py "Nome Cognome"` (con `--centro <id>` per
  un centro rimasto senza direttore).
- **Server**: migrazione `0006_centri.sql` (solo tabelle nuove: `centri`, `membri`, `codici`, `caselli`) e le strade
  `/api/centri…` e `/api/codice-direttore`.
- **Privacy**: l'informativa dice chi vede un casello mandato al centro e che cosa resta quando si elimina l'account
  (aggiornata, con la data).
- **Tutorial**: il passo nuovo «15 · Il centro» (ora 16 passi); il «tieni premuto» spiega il tasto; una riga nelle Novità.
- **Prove**: `tests/test_centro.js` (il server: codici, ruoli, correzioni, uscite) e `tests/test_centro_pagina.js`
  (la pagina: un postino entra e manda, il caposquadra corregge, il postino prende la correzione).
- File: `server/migrations/0006_centri.sql`, `server/src/worker.js`, `app/src/ui.js`, `app/src/style.css`,
  `app/src/icone.js` (icone del centro e del pacco), `app/index.src.html`, `app/privacy.html`, `tools/tutorial.py`,
  `tools/codice_direttore.py`, `tests/`.

## v0.53.4 · 2026-12-03 · Revisione: frasi più chiare e prove sistemate

Prima parte della revisione chiesta da Garadron il 3 dicembre 2026 (nella chat di Archivista): «cercare i bug» nell'app
e nell'anteprima, e le frasi che non hanno senso.
- **Frasi**: la lettura delle foto non nomina più il programma che la fa (una parola tecnica) e dice che le foto non
  vanno a nessuno; la cartina non promette più «circa un secondo per via».
- **Prove**: la prova dell'accesso non cade più per le versioni di sole correzioni (le Novità si aggiungono solo per
  le cose nuove); le prove del server usano da sole l'indirizzo di prova di Casellino (prima quello di un altro
  progetto).
- File: `app/index.src.html`, `tests/test_accesso.js`, `tests/test_server.js`, `tests/test_account_pagina.js`,
  `tools/scarica_segnalazioni.py`, `README.md`.

## v0.53.3 · 2026-12-02 · Le prove nel browser non lasciano niente sul disco

Archivista, 2 dicembre 2026: la cartella temporanea delle prove pesava quasi 18 GB su C: e cresceva.
- **Sistemato**: le prove nel browser vero (tutorial, foto, controllo della pagina, segnacasella) a volte lasciavano Edge
  aperto senza finestra, perché Edge si riavvia da solo come processo nuovo, e lasciavano sul disco il suo profilo.
  Adesso alla fine chiudono ogni Edge che usa il loro profilo e lo cancellano. Le cartelle vecchie sono state tolte.
- File: `tests/prova_tutorial_edge.py`, `tests/prova_foto_edge.py`, `tools/controllo_pagina.py`,
  `tools/prova_segnacasella.py`.

## v0.53.2 · 2026-12-02 · Anche Casellino fissato sulla barra si apre con il browser predefinito

Garadron, 2 dicembre 2026: «Ancora lo apre su Edge».
- **Sistemato**: Casellino fissato sulla barra delle applicazioni ha una sua copia del collegamento, che apriva ancora
  Edge. Adesso `tools/collegamento.py` aggiorna anche quella, se c'è.
- File: `tools/collegamento.py`.

## v0.53.1 · 2026-12-02 · Casellino si apre con il browser predefinito

Richiesta di Garadron del 2 dicembre 2026: «se io clicco apri in Maps, mi puoi fare che apre Maps per quel civico dal
browser predefinito [...] se io uso Brave, non mi può aprire [...] per forza Edge o Chrome».
- **Sistemato**: il collegamento di Casellino (Desktop, menu Start, cartella del progetto) apriva sempre Edge, e quindi
  anche «Apri in Google Maps» finiva in Edge. Adesso usa il browser predefinito del computer (oggi Brave): con Brave,
  Chrome, Edge, Vivaldi e Opera si apre come app, senza barre e con la sua icona; con gli altri browser in una scheda.
  Se un giorno cambi browser predefinito, basta rilanciare `python -I tools\collegamento.py`.
- Sul telefono il link apre l'app di Google Maps se c'è, se no il browser con cui hai messo Casellino nella Home.
- File: `tools/collegamento.py`.

## v0.53.0 · 2026-12-01 · Completa il casello

Richiesta di Garadron del 1 dicembre 2026: «serve fare una nuova funzione che serve a chiedere se si vuole completare
il [casello] nel caso rimanga spazio o addirittura molto spazio alla fine del [casello] e che dice quante vie hanno
numeri condivisi (ossia più civici nella stessa casella), così da poter decidere se dividerli e quali farlo per
completare il [casello] intero». Il modo l'ha scelto lui tra le proposte, lo stesso giorno.
- **L'avviso**: quando alla fine di una sottozona restano caselle libere e ci sono caselle con due civici («1/3»),
  sotto il giro compare «Restano 14 caselle libere nel casello. 6 vie hanno caselle con due civici: vuoi completare il
  casello?», con «➕ Completa il casello» e «Non ora». Il tasto è anche in «Altro». Le caselle libere sono quelle alla
  fine del giro e in fondo alle strisce chiuse con «FINE STRISCIA»: una casella divisa sposta di un posto quelle dopo.
- **La finestra**: le vie una per una, con le loro caselle con due civici, una spunta per ogni casella e «tutta la
  via». Nessuna spunta è già messa. Il contatore dice quante caselle restano libere; se se ne spuntano troppe e il giro
  uscirebbe dal casello (o finirebbe nei moduli dell'altra sottozona), diventa rosso e «Dividi» non va.
- **Dividi**: «1/3» diventa «1, 3», due caselle; i segni restano su tutte e due (collega `*`, simbolino `@`). Le caselle
  larghe e le caselle vuote in mezzo al giro non si toccano. Se il giro è bloccato, prima chiede di sbloccarlo. Dopo,
  «↩ Rimetti com'era» torna indietro.
- Il tutorial (pagina 12) e il «tieni premuto» lo spiegano; «🆕 Novità» ha la riga di questa versione.
- Prove: `tests/test_core.js` (le caselle con due civici, le caselle libere, anche con «FINE STRISCIA», la divisione, il giro che non
  entra più) e `tests/test_pagina.js` (l'avviso, la finestra senza spunte, il contatore, Dividi, Rimetti com'era, Non ora).
- File: `app/src/core.js`, `app/src/ui.js`, `app/src/style.css`, `app/index.src.html`, `tools/tutorial.py`,
  `tests/test_core.js`, `tests/test_pagina.js`.

## v0.52.0 · 2026-11-30 · Il tutorial tiene con sé, e il login prima di tutto

Due Regole Mondiali nuove del 30 novembre 2026, nate nella chat di Preposto e girate da Archivista (modello: Preposto
v0.10.0).
- **Il tutorial tiene la persona con sé** (le parole di Garadron, nella chat di Preposto: «si oscura in background
  l'app in trasparenza, magari evidenziando la cosa che spiega il tutorial, e così uno è vincolato al tutorial, oppure
  esce»):
  - mentre il tutorial è aperto, l'app dietro è oscurata e non si tocca;
  - nelle pagine che parlano di un tasto vero (9-15: le foto, «Lo consegna un collega», una casella, «Controllo
    anomalie», «Detta il giro», «Altro») quel tasto è illuminato, con un anello giallo, e la finestrella sta sopra o
    sotto, intera sullo schermo, senza coprirlo e senza il disegno, perché resti piccola. Le pagine sulle foto restano
    il fumetto in mezzo allo schermo;
  - i tasti sono «Avanti», «◀ Indietro» ed «Esci» (sempre visibile, anche all'ultima pagina), e il tasto Esc della
    tastiera; in alto «Passo 9 di 15».
- **Sistemato**: dentro il fumetto le icone a linea della v0.51.0 venivano enormi (prendevano la misura del postino).
- **Il login è la prima pagina**: Casellino lo fa già dalla v0.49.0 (si vede solo la pagina d'accesso, con
  registrazione, password dimenticata, condizioni, privacy, Supporto e «Metti Casellino nella Home»). Ora non è più
  un'eccezione alla regola degli account: è la regola.
- «🆕 Novità» ha la riga di questa versione.
- Prove:
  - `tests/prova_tutorial_edge.py` (nuova): apre il tutorial in Edge, su telefono e computer, e a ogni passo controlla
    che la finestrella sia intera, che il tasto sia illuminato, sullo schermo, non coperto e non toccabile, e che Esc
    chiuda;
  - `tests/test_pagina.js`: «Passo 1 di 15», «Esci», e che ogni tasto indicato dal tutorial esista ancora.
  - `tests/test_account_pagina.js`: aspetta il tutorial e i lavori dell'account invece di guardarli subito (con il PC
    occupato la prova cadeva a caso).
- File: `tools/tutorial.py`, `app/index.src.html`, `app/src/ui.js`, `app/src/style.css`, `tests/test_pagina.js`,
  `tests/prova_tutorial_edge.py` (nuovo), `CLAUDE.md`.

## v0.51.0 · 2026-11-28 · Icone a linea, e le condizioni d'uso accettate una volta

Nuove Regole Mondiali del 28 novembre 2026, nate nella chat di Archivista, che le ha girate a questa chat con le parole
di Garadron: «Ogni lavoro, task, bozza ecc... Deve essere lavorata con le ultime modifiche [...] Attivala per le APPs
[...] bisogna accettare 1 tantum [...] le condizioni essenziali per quelle regole su privacy età maggiore dei 14 o dai 18
in su». Sì di Garadron, detto nella chat di Archivista.

- **Icone a linea al posto delle emoji** (skill `unslop`, applicata a tutte le schermate già fatte):
  - ogni emoji usata come icona (tasti, menu, finestre, tutorial, strisce) ora è disegnata con un'icona a linea dello
    stesso set (Lucide, licenza ISC, gratis): una misura, un tratto, il colore del testo, di giorno e di notte;
  - il testo dei tasti non cambia (l'emoji resta nascosta nella pagina), così il tutorial, il «tieni premuto» e le prove
    trovano gli stessi tasti;
  - parole più calme: la pagina d'accesso si chiama «Entra in Casellino» e non saluta più; niente punti esclamativi nei
    messaggi («Link copiato», «Account creato: ora sei dentro», «Sei dentro come …»).
- **Le condizioni d'uso, una volta sola** (Regola Mondiale «Le condizioni si accettano una volta»):
  - chi si registra vede prima le condizioni essenziali in quattro righe, con i collegamenti alle condizioni d'uso e
    all'informativa, e mette lui la spunta «Ho almeno 18 anni, ho letto l'informativa e accetto le condizioni». Senza
    spunta «Avanti» non va. Poi scrive i suoi dati;
  - chi ha già l'account le vede al primo accesso dopo l'aggiornamento, prima del lavoro. «Non accetto: esco
    dall'account» lo fa uscire, e il suo lavoro aspetta sul dispositivo. Se le ha già accettate su un altro telefono,
    non gliele chiede;
  - non si chiedono più, finché non cambiano in qualcosa di importante (allora la pagina dice che cosa è cambiato);
  - l'età è 18 anni: Casellino è un'app di lavoro (prima l'informativa diceva 14).
- **Il server** salva quale versione delle condizioni è stata accettata e quando, cioè la prova (`/api/condizioni`,
  nuove colonne con `server/migrations/0005_condizioni.sql`). **Online dal 29 novembre 2026** (database e Worker),
  con il sì di Garadron detto nella chat di Archivista il 29 novembre 2026: «si, fisso a entrambi» (alla pubblicazione
  del server di Casellino e al sì fisso per gli aggiornamenti). Controllato online: una registrazione di prova salva
  la versione delle condizioni, poi l'account di prova è stato eliminato.
- **Da ora gli aggiornamenti si pubblicano da soli** (Regola Mondiale «Gli aggiornamenti delle app online si
  pubblicano da soli», stesso sì): con tutte le prove passate, pagina e server vanno online senza chiedere. Resta il
  sì di Garadron per gli store, le spese e le modifiche che cancellano dati degli utenti.
- **Le pagine** `condizioni.html` (nuova) e `privacy.html` (aggiornata il 28 novembre 2026: età, condizioni accettate),
  collegate dalla pagina d'accesso e da «Altro».
- **Le carte in regola**: il controllo voce per voce è in `docs/CARTE-IN-REGOLA.md`.
- Il tutorial, all'ultima pagina, dice dove sono le condizioni; «🆕 Novità» ha le righe di questa versione.
- Prove:
  - `tests/test_accesso.js`: registrazione con le condizioni prima dei dati, la spunta mai già messa, una volta sola
    per account, «Non accetto» fa uscire, accettate su un altro dispositivo non si chiedono;
  - `tests/test_server.js`: la versione accettata alla registrazione, dopo, all'accesso; niente versioni vecchie;
  - `tests/test_account_pagina.js` rifatta per la pagina d'accesso della v0.49.0 (era rimasta indietro), con le
    condizioni; provata con il server sul PC;
  - in Edge, giorno e notte, telefono e computer, nessun errore.
- File: `app/src/icone.js` (nuovo), `app/src/ui.js`, `app/src/style.css`, `app/index.src.html`, `app/condizioni.html`
  (nuovo), `app/privacy.html`, `server/src/worker.js`, `server/migrations/0005_condizioni.sql` (nuovo),
  `tools/build.py`, `tools/tutorial.py`, `tests/test_accesso.js`, `tests/test_pagina.js`, `tests/test_server.js`,
  `tests/test_account_pagina.js`, `docs/CARTE-IN-REGOLA.md` (nuovo), `CLAUDE.md`, `PROMEMORIA.md`.

## v0.50.0 · 2026-11-27 · Metti Casellino nella Home

Sì di Garadron, detto nella chat del Ricettario (26 novembre 2026), dove la pagina è nata (Ricettario v0.54.0): «vale
anche per il casellino, per il [casello] lì, e anche per il leggio, da scrivere appunto nel tutorial o da qualche
parte che sia visibile».

- **📲 Metti Casellino nella Home**: una finestra con i passi per **iPhone e iPad** (si passa da Safari: con Brave,
  Chrome o Firefox spesso la voce non c'è, e «📋 Copia il link» porta la pagina lì), per **Android** (Chrome e
  Samsung Internet) e per il **computer** (Chrome, Edge, Safari sul Mac). Il dispositivo in uso è già scelto, gli
  altri si toccano. Dove il browser lo permette c'è «📲 Installa adesso». Avvisa che su iPhone nell'app della Home si
  entra di nuovo una volta. Se Casellino è già nella Home lo dice, e i tasti che portano lì spariscono.
- Si trova: nella pagina d'accesso (si apre anche senza account), in «Altro», all'ultima pagina del tutorial, in
  «Come si scrive» al posto della spiegazione di prima. Il link copiato (`…/casellino/#nella-home`) apre la finestra
  da solo. Dalla copia salvata sul computer dice di aprire il sito.
- Nelle novità («🆕 Novità») e nel «tieni premuto».
- Prove: `tests/test_accesso.js` (la finestra dalla pagina d'accesso, i tre dispositivi, il link copiato, il link
  che la apre da solo); in Edge, giorno e notte, telefono e computer, nessun errore.
- File: `app/index.src.html`, `app/src/ui.js`, `app/src/style.css`, `tools/tutorial.py`, `tests/test_accesso.js`.

## v0.49.0 · 2026-11-26 · Si entra con l'account, e le novità di ogni aggiornamento

Garadron (26 novembre 2026): «Quando c'è [...] una feature nuova, vorrei che fosse lanciato il messaggio appena si
entra e appena si logga nell'applicazione», «l'applicazione voglio che non fa vedere il [casello], non fa vedere
niente se uno non ha loggato. Deve sempre loggare», «Quindi il messaggio della novità, una volta sola. E magari vicino
a tutorial le ultime novità [...] non troppe cose, solo le essenziali».

- **Si entra sempre con l'account.** Senza accesso la pagina mostra solo il riquadro «Benvenuto in Casellino» con
  Accedi, Registrati e Password dimenticata, il Supporto e l'informativa sulla privacy: niente giro, niente strisce,
  niente tasti del lavoro. In alto restano giorno e notte, Condividi, Tutorial e Novità.
  - Una volta entrato, il dispositivo ricorda l'accesso e Casellino funziona anche senza internet. Serve internet
    solo per entrare.
  - Il lavoro che c'era già sul dispositivo non si perde: dopo l'accesso si ritrova e si salva nell'account.
  - **Il lavoro resta di chi l'ha scritto.** Chi esce tenendo il lavoro sul dispositivo lo ritrova solo lui quando
    rientra: un collega che entra con il suo account su quel telefono non lo vede, e non finisce nel suo account
    (prima succedeva). Se l'accesso scade (per esempio dopo una password nuova su un altro telefono), si torna al
    riquadro d'accesso, e il lavoro aspetta.
  - Eliminare l'account toglie anche il lavoro e le foto dal dispositivo (prima restavano).
  - Fa eccezione l'anteprima privata per l'azienda, che resta una prova da guardare senza account.
- **Le novità.** Dopo un aggiornamento con qualcosa di nuovo, appena entri (o appena fai l'accesso) compare una
  volta sola la finestra «🆕 Novità in Casellino», con le cose essenziali. Chi si registra adesso non la vede: per lui
  c'è il tutorial. Su un dispositivo nuovo, dopo le novità si apre l'elenco dei tuoi lavori.
- **«🆕 Novità»**, in alto accanto a «📖 Tutorial» (sul telefono solo 🆕): le ultime novità, versione per versione.
- Il tutorial, all'ultima pagina, dice del tasto Novità; il «tieni premuto» spiega Novità e il tasto dell'account.
- L'informativa sulla privacy e il README dicono che serve l'account (aggiornata il 26 novembre 2026).
- Prove:
  - `tests/test_accesso.js` (nuova): senza accesso non si vede niente; si entra; le novità una volta sola; il tasto
    Novità; chi esce tenendo il lavoro lo ritrova solo lui, e un altro account non lo vede;
  - `tests/test_pagina.js` e `tests/test_anteprima.js` partono con un accesso finto;
  - in Edge, giorno e notte, telefono e computer, nessun errore.
- File: `app/index.src.html`, `app/src/ui.js`, `app/src/style.css`, `app/privacy.html`, `tools/tutorial.py`,
  `tests/test_accesso.js`, `tests/test_pagina.js`, `tests/test_anteprima.js`, `README.md`, `CLAUDE.md`.

## v0.48.0 · 2026-11-26 · Il dettato

Garadron (26 novembre 2026): «Stavo pensando alla dettatura del [casello]. Quindi tu imposti solo il [casello] e poi
detti la via e i civici.» Poi: «si può anche utilizzare la dettatura per continuare da dove l'ha scritto», e
l'avvertenza «che il dettato è uno strumento da utilizzare in silenzio assoluto». Il suo sì: «Sì, mi convince, vai».

- **«🎤 Detta il giro»** (sotto il giro, e in «Altro»): si dice la via e poi i civici, e Casellino scrive il giro.
  - Le frasi: «41 due caselle», «collega», «dal 9 al 21», «dal 2 al 10 tutti», «2 barra 4», «35 A», un'altra via in
    mezzo, «nome Bar del Ponte», «simbolino 1», «vuota», «tre vuote», «fine fila», «fine striscia», «da controllare».
    Anche i numeri detti a parole («quarantuno») e la via detta in breve, se è chiaro quale («via Rossi» per «VIA
    FRATELLI ROSSI»).
  - **Le impappinature si sbrogliano**: un numero ripetuto si scrive una volta sola, «no» o «anzi» cambiano l'ultimo
    numero, «cancella» toglie l'ultima casella. Le parole che non c'entrano non si scrivono, e la finestra le dice.
  - Le file vanno avanti da sole, i colori si mettono da soli.
- **La finestra del dettato**, pensata per il telefono:
  - in alto le regole da scorrere, ognuna con la sua striscia di esempio, disegnata dal vero traduttore;
  - in basso, fisso, quello che hai detto, con «🎤 Ascolta / ⏸ Pausa», «↶ Togli l'ultima», «Annulla» e «✔ Fatto».
    In pausa si corregge con la tastiera; quando si riprende la tastiera si chiude. Toccare il testo mette in pausa;
  - sotto, l'anteprima della striscia che cresce, con le caselle nuove contornate, quante caselle si spostano e quante
    passano a un'altra fila.
- **Da dove dettare**, se il giro ha già qualcosa: «Continua dalla fine» (già scelta), «Aggiungi da un punto» o
  «Cambia una casella» (si tocca la casella). Anche dalla casella toccata: «🎤 Detta da qui» e «🎤 Cambiala a voce».
  Il dettato non cancella mai niente, e fino a «✔ Fatto» è una bozza. Su un giro bloccato si può solo cambiare una
  casella.
- **L'avvertenza del silenzio**: la prima volta si legge e si accetta («Ho capito, detto in silenzio»); poi resta per
  sempre come prima pagina del tutorial del dettato, e nella finestra c'è «🤫 Silenzio intorno?» per rileggerla.
- **Il tutorial del dettato** (12 pagine): l'avvertenza, le frasi con le loro strisce, pausa e correzioni, da dove
  partire e una prova da guardare, con la striscia che cresce parola per parola (con pausa e «Da capo»). La prima
  volta parte da solo; poi da «❔ Come si detta», da «Altro» e da «Come si scrive».
- Il tutorial generale ha la pagina nuova **«13 · Il dettato»**, che comincia con l'avvertenza. Le spiegazioni del
  «tieni premuto» coprono i tasti nuovi.
- La voce la capisce il riconoscimento del telefono o del browser, gratis (Chrome su Android, Safari su iPhone, Edge).
  Dove non c'è, si usa il microfono della tastiera, che scrive nella stessa casella.
- Prove:
  - `tests/test_core.js`: le frasi, le impappinature, i numeri a parole, le vie dette in breve, e dove vanno le righe
    (alla fine, dopo una casella anche dentro una serie, al posto di una casella);
  - `tests/test_pagina.js`: avvertenza, scelta, tutorial del dettato con la prova, la voce (finta), pausa e
    correzione, «Togli l'ultima», «Fatto», cambia una casella, aggiungi da un punto; il tutorial generale ha 15 pagine;
  - in Edge, giorno e notte, telefono e computer, nessun errore.
- File: `app/src/voce.js` (nuovo), `app/src/ui.js`, `app/src/style.css`, `app/index.src.html`, `tools/tutorial.py`,
  `tests/test_core.js`, `tests/test_pagina.js`, `Casellino.html`, `sito/`.

## v0.47.0 · 2026-11-26 · Il controllo anomalie trova anche i civici ripetuti

Garadron (26 novembre 2026): «O anche se sono ripetuti, aggiungiamo.»

- **«🔎 Controllo anomalie» segna anche i civici ripetuti**: lo stesso numero della stessa via scritto più volte,
  nella stessa riga, in righe diverse o in un'altra sottozona. Per ognuno dice quante volte è scritto e dove (fila,
  modulo, casella e riga del giro), con «Vai alla riga» per ogni posto. Il riepilogo in alto conta i fuori posto e i
  ripetuti. Come sempre non cambia niente.
- Un numero scritto due volte non compare più anche come «fuori posto»: è contato solo tra i ripetuti.
- Il tutorial, la spiegazione del tasto e quella del «tieni premuto» dicono anche dei ripetuti.
- Prove:
  - `tests/test_core.js`: i ripetuti nella stessa riga e in righe diverse, con la riga di ognuno;
  - `tests/test_pagina.js`: il tasto mostra il civico ripetuto;
  - in Edge, giorno e notte, telefono e computer, nessun errore.
- File: `app/src/core.js`, `app/src/ui.js`, `app/index.src.html`, `tools/tutorial.py`, `tests/test_core.js`,
  `tests/test_pagina.js`, `Casellino.html`, `sito/`.

## v0.46.0 · 2026-11-26 · Il controllo anomalie

Idea di Garadron (26 novembre 2026): un tasto che controlla l'ordine dei civici in tutte le vie e le piazze. Il tasto
controlla e basta, senza cambiare niente: un disordine può essere voluto per comodità del giro, oppure scritto per
fretta o aggiunto dopo, e decide il postino.

- **🔎 Controllo anomalie**: sopra il giro (anche quando il giro è bloccato) e nel menu «Altro». Guarda tutte le
  sottozone, riga per riga.
  - **Vie** (via, viale, vicolo, corso…): i dispari tutti in un verso e i pari tutti in un verso, in salita o in
    discesa. Vanno bene mescolati (1, 2, 4, 3, 5), un lato dopo l'altro (1, 3, 5, 7, 2, 4, 6) e un lato che sale e
    l'altro che scende.
  - **Piazze**: tutti i numeri uno dopo l'altro, in salita o in discesa (1, 2, 3, 4, 5 oppure 5, 4, 3, 2, 1).
  - Per ogni riga con un'anomalia mostra la via, il verso, i civici con quelli fuori posto **in giallo**, e frasi
    come «Il 9 è fuori posto: sta tra il 5 e il 7». C'è il tasto «Vai alla riga».
  - Quando due numeri sono scambiati, segna quello che salta (in 1, 3, 5, 9, 7, 11 segna il 9).
  - Le caselle con due numeri (5/7), le lettere (20A) e i nomi senza numero non danno falsi avvisi.
- Tutorial: una pagina nuova, «Controllo anomalie», e ora le pagine sono 14. Tenendo premuto il tasto si apre la sua
  spiegazione.
- Prove:
  - `tests/test_core.js`: vie e piazze giuste e sbagliate, e l'esempio è in ordine;
  - `tests/test_pagina.js`: il tasto mostra il civico in giallo e non cambia il giro;
  - in Edge, giorno e notte, telefono e computer, nessun errore.
- File: `app/src/core.js`, `app/src/ui.js`, `app/src/style.css`, `app/index.src.html`, `tools/tutorial.py`,
  `tests/test_core.js`, `tests/test_pagina.js`, `Casellino.html`, `sito/`.

## v0.45.0 · 2026-11-25 · I simbolini delle caselle legate e il «tieni premuto»

Idea di Garadron (25 novembre 2026): dare lo stesso simbolino a civici anche di vie diverse, quando la posta di chi
abita in un posto la porta in un altro (per esempio i padroni di un bar: la posta la porta al bar). Si sceglie se
stamparli dentro le strisce o su un foglio a parte di carta adesiva, che si stacca quando qualcuno cambia casa. Ogni
cosa dell'app si spiega tenendola premuta, e il tutorial spiega «Lo consegna un collega» e i simbolini.

- **🔗 Lega a un'altra casella.** Tocca una casella nella striscia, premi «🔗 Lega a un'altra casella» e poi tocca
  l'altra (anche di un'altra via o sottozona): tutte e due prendono lo stesso simbolino nell'angolo in alto a destra.
  - Le forme sono cerchio, stella, quadrato, triangolo, rombo e luna.
  - Il colore è scelto perché si veda bene sui colori delle vie di tutte quelle caselle, con un bordo bianco o nero.
  - Nella scheda della casella si vede a chi è legata. «✖ Togli il simbolino» lo toglie (anche dall'altra, se
    restava da sola).
  - Nel testo del giro il simbolino è `@1`, `@2`… dopo il civico (`38@1`, `BAR CENTRALE (2)@1`), e si può scrivere
    anche a mano.
- **In «Stampa» si sceglie dove vanno i simbolini**, e la scelta resta nel file:
  - **dentro le strisce**: nel PDF il simbolino sta nell'angolo e il numero gli lascia posto; nell'Excel sta dopo il
    numero, nel suo colore;
  - **a parte, su carta adesiva**: le strisce escono senza simbolini e arriva un PDF in più (A4 verticale). Ogni
    adesivo è largo come la sua casella (una, due o più) e alto come la riga del civico, nel colore della via, con il
    tratteggio dove ritagliare. Sotto, fuori dal tratteggio, c'è scritto dove va. C'è anche il tasto «🔗 Solo il PDF
    dei simbolini adesivi».
- **Tieni premuto = spiegazione.** Tenendo premuto un tasto, un menu o una casella si apre una finestrina con «Che
  cos'è», «A che serve», «Come funziona», e il tasto non parte. Per i tasti senza una spiegazione scritta si vede la
  loro descrizione.
- **Il tutorial ha tre pagine nuove** (ora sono 13): «Lo consegna un collega», «I simbolini», «Tieni premuto».
  «Come si scrive» spiega `@1`.
- Un Excel di Casellino con i simbolini si riapre senza i simbolini nei numeri.
- Prove:
  - `tests/test_core.js`: lettura, modifica, gruppi, colori, adesivi, scelta salvata, Excel;
  - `tests/test_pagina.js`: legare, togliere, PDF degli adesivi, tieni premuto, tutorial di 13 pagine;
  - in Edge, giorno e notte, telefono e computer, nessun errore;
  - Excel vero: misure uguali al modello, simbolini visibili.
- File: `app/src/core.js`, `app/src/pdf.js`, `app/src/xlsx.js`, `app/src/importa.js`, `app/src/ui.js`,
  `app/src/style.css`, `app/index.src.html`, `tools/tutorial.py`, `tests/test_core.js`, `tests/test_pagina.js`,
  `Casellino.html`, `sito/`.

## v0.44.0 · 2026-11-25 · Il tasto giorno e notte e il tasto Condividi

Regole Mondiali del 16 novembre 2026 («Ogni app ha la modalità giorno e notte», «Ogni app ha il tasto Condividi»);
Garadron, 25 novembre 2026: «il 2 fallo».

- **☀️/🌙 in alto**: all'inizio la pagina segue il telefono o il computer (chiaro di giorno, scuro di sera); toccando
  l'interruttore si fissa la scelta, che resta sul dispositivo (anche riaprendo, senza lampi di colore all'avvio).
  Prima c'era solo nell'anteprima per l'azienda: ora è di tutti, nella prima riga accanto a «Tutorial».
- **📤 Condividi**, in alto e nel menu «Altro» («Condividi Casellino»): un link sempre uguale,
  https://garadron.github.io/casellino/. Sul telefono apre la condivisione del sistema (WhatsApp, email…); sul
  computer copia il link e mostra il **codice QR** da inquadrare col telefono. Il QR si disegna senza internet, con la
  libreria libera qrcode-generator di Kazuhiko Arase (licenza MIT, `app/src/qrcode.js`, così com'è).
- Il tutorial, all'ultima pagina, dice dove sono i due tasti nuovi.
- **Il server degli account è pubblicato** (sì di Garadron, 25 novembre 2026): email obbligatoria, si entra anche con
  l'email, password dimenticata con il codice per email, Supporto. Nessuna modifica al database.
- Prove: `tests/test_pagina.js` (l'interruttore cambia e ricorda; Condividi dà il link e il QR). In Edge, giorno e
  notte, telefono e computer: la prima riga resta su una riga, nessun errore.
- File: `app/index.src.html`, `app/src/ui.js`, `app/src/style.css`, `app/src/qrcode.js` (nuovo),
  `tests/test_pagina.js`, `Casellino.html`, `sito/`.

## v0.43.0 · 2026-11-25 · Il segnacasella indica il civico preciso; il contorno solo dove serve

Garadron (25 novembre 2026): il segnacasella piace, ma dice solo la riga, non quale civico; e il contorno nero sulle
scritte bianche dei colori scuri (come il blu) fa vedere la scritta di meno.

- **👇 sul civico scritto per ultimo.** Il segnacasella ricorda anche il civico (il gruppo tra le virgole) dove hai
  scritto per ultimo. Nel testo del giro la fascia resta su tutta la riga, e quel civico ha in più un riquadro
  arancione con il 👇. Nelle strisce (quelle intere e «Sei qui») il 🔖 e il 👇 stanno **sopra la striscia**, nello spazio
  libero: il 🔖 dove comincia la riga, il 👇 sopra la casella precisa. Non coprono più nessun numero (prima il 🔖 stava
  dentro la prima casella). Il 👇 c'è anche nel disegno di tutto il mobile.
- **Il contorno nero solo dove serve.** Ora il programma guarda anche il colore sotto la scritta: il contorno c'è solo
  se la scritta chiara si stacca poco dal suo colore. Sui colori scuri della tavolozza (blu, verde scuro, viola…) la
  scritta bianca torna pulita, sullo schermo e nel PDF.
- «Come si scrive» spiega il 👇.
- Prove: `tests/test_core.js` (nessun colore della tavolozza ha il contorno; il civico del segnacasella resta nel
  file), `tests/test_pagina.js` (il 👇 sopra la casella giusta), `tools/prova_segnacasella.py` in Edge (il 👇 nel
  testo, nelle strisce e in «Sei qui», sopra la striscia senza coprire i numeri, computer e telefono). Controllo
  della pagina in Edge: nessun errore.
- File: `app/src/ui.js`, `app/src/core.js`, `app/src/pdf.js`, `app/src/style.css`, `app/index.src.html`,
  `tests/test_core.js`, `tests/test_pagina.js`, `tools/prova_segnacasella.py`, `Casellino.html`, `sito/`.

## v0.42.0 · 2026-11-25 · Le scritte delle strisce si leggono sempre

Garadron (25 novembre 2026), dal telefono: una via verde chiaro con la scritta bianca non si leggeva. La visibilità
delle scritte delle strisce è importantissima.

- **Il motivo**: non era il programma. Quella via ha il colore «lime» con la scritta **nera**; era la modalità notte del
  browser del telefono (come quella di Brave) a scurire gli sfondi e a schiarire le scritte. Ora la pagina dice ai browser
  di non cambiarle i colori (ha già i suoi temi chiaro e scuro): `color-scheme` e il blocco che la modalità notte di Brave
  (Dark Reader) rispetta; le strisce ignorano anche i colori forzati del sistema.
- **Contorno nero sulle scritte chiare**: sullo schermo e nel PDF ogni scritta chiara (bianca o crema, sui colori scuri)
  ha un contorno nero, così si stacca sempre, anche se un browser cambiasse i colori. Le scritte nere sui colori chiari
  restano come sono. Nell'Excel non si può (Excel non sa fare il contorno alle lettere su Windows): lì i colori sono
  quelli del programma, sempre con la scritta in contrasto.
- Controllato in Edge (schermo, anche con lo scurimento forzato dei siti acceso) e nel PDF.
- File: `app/index.src.html`, `app/src/ui.js`, `app/src/style.css`, `app/src/pdf.js`, `Casellino.html`, `sito/`.

## v0.41.0 · 2026-11-25 · Il segnacasella 🔖: dove hai lavorato per ultimo

Idea di Garadron (25 novembre 2026): lavorando sul giro si perde il punto dell'ultima modifica, e a forza di guardare
le scritte su e giù «ti va via la vista». Serve un segnalibro, il **segnacasella**, visibile nel testo del giro e sulle
strisce, anche sul telefono.

- **Si mette da solo** sulla riga del giro cambiata per ultima; è uno per ogni sottozona e resta salvato nel lavoro
  (sul dispositivo e nell'account), anche chiudendo l'app.
- **Nel testo del giro** quella riga ha una fascia arancione con il 🔖, che segue il testo quando scorre (anche con le
  righe lunghe che vanno a capo sul telefono).
- **Sulle strisce** (e in «Sei qui») le caselle di quella riga hanno un bordo arancione, e la prima il 🔖.
- **Il tasto «🔖 Segnacasella · riga N»** sopra il giro riporta lì: il cursore sulla riga, e le strisce scorrono fino
  alle sue caselle. «Come si scrive» lo spiega.
- Sistemato insieme: «vai alla riga» (dal tocco su una casella) ora porta la riga giusta in vista anche quando le
  righe sopra vanno a capo.
- Prove: `tests/test_core.js` (il segnacasella resta nel file), `tests/test_pagina.js`, e la nuova prova in Edge
  `tools/prova_segnacasella.py` (computer e telefono: si sposta, si vede nel testo e nelle strisce, resta dopo il
  ricaricamento, il tasto riporta lì). Controllo della pagina in Edge: nessun errore.
- File: `app/src/ui.js`, `app/src/style.css`, `app/src/core.js`, `app/index.src.html`, `tests/test_core.js`,
  `tests/test_pagina.js`, `tools/prova_segnacasella.py`, `README.md`, `Casellino.html`, `sito/`.

## v0.40.0 · 2026-11-24 · Lettura delle foto più precisa, niente strisce ripetute, foto salvate più sicure

Garadron (24 novembre 2026): migliorare l'uso, fare un debug, controllare velocità, foto salvate e account; soprattutto
la trascrizione dalle foto, senza mettere due volte le strisce o i civici fotografati due volte.

- **Lettura delle foto: da 81 a 115 civici giusti su 138 (dal 59% all'83%), inventati da 37 a 20**, sulle 6 strisce di
  prova private (`tools/misura_lettura_foto.js`); nessuna striscia peggiora. In ogni casella (`app/src/foto.js`):
  - la casella si prende un po' più alta, così la cima dei numeri non viene tagliata;
  - la luce si fa uguale su tutta la casella (l'ombra del ripiano sopra non cancella più metà dei numeri);
  - si tengono solo i pezzi di scritto: i resti delle righe stampate che toccano il bordo e lo sporco vanno via, i
    tratti sottili spezzati (il piede di un «2») restano; una casella con solo sporco è vuota, non un «1» inventato;
  - ogni casella si legge in due misure e due modi, e vince la risposta più sicura; la seconda misura solo se serve;
  - i due civici con la barra («8\10», «23/21») si leggono uno per uno, a destra e a sinistra della barra;
  - nelle caselle larghe le lettere vicine restano insieme («35A» non diventa «3» e «5»).
- **Ripetizioni**: una striscia rifotografata più avanti (anche più di 40 caselle indietro, come all'inizio di una fila
  di 91) non entra due volte nel giro, e la pagina lo dice («questa striscia c'era già»). Nuova prova automatica: un
  giro intero letto da tante foto che si sovrappongono, con una striscia rifotografata, la stessa foto due volte di
  fila e numeri letti un po' diversi: il giro esce uguale a quello vero, senza civici doppi (`tests/test_core.js`).
- **Foto salvate sul dispositivo** (`app/src/ui.js`): la memoria di ogni foto si libera subito (con tante foto il
  telefono poteva bloccarsi); una foto che il browser non apre (HEIC) si tiene com'è e non ferma le altre; il browser
  viene pregato di non cancellare le foto da solo quando manca spazio. In più (dalla copia senza skill): **la stessa foto
  con un altro nome** (mandata su WhatsApp, copiata) si tiene una volta sola, perché si guarda il contenuto; due scelte
  di foto ravvicinate non fanno doppioni; **se il telefono è pieno, la pagina lo dice** invece di tacere.
- Da dove viene: la prova delle skill di Archivista su due copie di Casellino (`H:\Prova skill Casellino`), con il sì
  di Garadron detto nella chat di Archivista il 24 novembre 2026: «Se è un miglioramento notevole, porta la prova, sì,
  porta la prova, senza dubbio. Sia chiaro che deve essere ovviamente proficua». Il resoconto è in
  `docs/prova-skill-24-novembre.md`.
- Prove: tutte superate (`test_core`, pagina, anteprima, account nella pagina, server in locale, foto in Edge, misure
  del modello bianco).

## Strumenti · 2026-11-24 · Skill nuove per tutti i progetti

- Da Archivista (24 novembre 2026), già installate sul PC per tutti: watch, ponytail, verification-before-completion,
  systematic-debugging, webapp-testing (prova l'app e fa le schermate di giorno e di notte), MarkItDown (documenti in
  testo) e SkillSpector (controllo prima di installare una skill). Che cosa fa ognuna: `ASSEGNAZIONI.md` di Archivista,
  sezione «Le skill». Nessun cambiamento al programma.

## v0.39.0 · 2026-11-23 · La cartina del giro tiene i punti corretti a mano; l'ottimizzazione solo per sapere

Garadron (23 novembre 2026): sulla cartina della sua sottozona alcune tappe erano state messe in posti sbagliati (una
via in un'altra parte, punti fuori dal comune); lui le aveva spostate a mano, ma con gli aggiornamenti tornavano dov'erano.
La cartina serve a vedere la **gita** (dall'ufficio, nell'ordine del casello, e ritorno); l'ottimizzazione deve trovare
la gita con meno chilometri, **solo per sapere**.

- **I punti spostati a mano restano**: si salvano per via e civico, scritti in qualsiasi modo (abbreviazioni, maiuscole,
  comune), non più per il testo esatto chiesto alla mappa, che cambiava appena cambiava il giro. Se il primo civico di
  una riga cambia, vale il punto messo a mano più vicino sulla stessa via, quando la mappa la mette lontano o trova
  solo la via. Le correzioni fatte prima si ricopiano da sole.
- **Niente più tappe in un altro comune**: la mappa cerca la via dentro il suo comune (via e comune chiesti a parte) e
  accetta solo un risultato di quel comune, o a meno di 6 km dal suo centro (le frazioni). Se non la trova lì, la tappa
  resta rossa e la metti tu. Le tappe trovate in passato a più di 15 km dall'ufficio sono segnate «lontana
  dall'ufficio: controllala». Provato con vie vere: prima 59,5 km con due tappe in altri paesi, ora 17,1 km.
- **L'ottimizzazione è solo informativa**: dice i km della gita di adesso e di quella più corta, con il suo ordine, e
  non cambia più il giro del casello (tolto «Applica il nuovo ordine»; «Torna al giro di prima» resta per chi l'aveva
  usato). Sulla mappa restano tutte e due: la gita di adesso in blu, la più corta in verde tratteggiato.
- **L'ottimizzazione non propone mai una gita più lunga** di quella di adesso (parte anche da quella), e le tappe nello
  stesso punto si contano una volta: con molte tappe le distanze restano quelle vere su strada.
- Sistemate le frasi «tornando a l'ufficio» e «il punto di l'ufficio».
- Debug: nuovo `tools/controllo_pagina.py` (Edge vero, telefono e computer: errori del programma, cose fuori dallo
  schermo, pulsanti piccoli, ogni finestra, il tutorial): nessun errore.
- File: `app/src/core.js` (`pinKey`, `stopPoint`, `improveOrder`; tolto `reorderRoute`), `app/src/ui.js`,
  `app/index.src.html`, `tests/test_core.js`, `tools/controllo_pagina.py`, `README.md`, `Casellino.html`, `sito/`.

## v0.38.0 · 2026-11-21 · Una casella con due vie: ognuna con il suo colore

Idea di Garadron (21 novembre 2026): una casella che tiene due vie (per esempio `VIA DEL MULINO/VIA DEL PONTE: 10|37 (2)`:
la stessa famiglia o la stessa ditta in due vie, con la posta portata in un posto solo) non deve far sparire il
colore della seconda via. Vale per tutte le caselle con due vie, in ogni casello.

- **La riga delle vie si divide in due in orizzontale**: sopra la prima via con il suo colore, sotto la seconda con il
  suo.
- **I civici seguono lo stesso ordine**: due uno accanto all'altro (`10|37`, `61\59`, `67-69`) dividono la casella a
  metà, il primo con il colore della prima via e il secondo con quello della seconda; con la riga obliqua (`6/9`) si
  dividono i due triangoli; un civico solo resta del colore della prima via.
- Sullo schermo e nel **PDF** tutto come sopra. Nell'**Excel** due civici su due caselle o più vanno ognuno nelle sue
  caselle, con il suo colore; la riga delle vie e la casella singola restano del colore della prima via, perché Excel
  non sa dividere una cella in due colori (le sfuma: provato con Excel vero, misure del modello invariate).
- Sistemato: una via che compariva solo come seconda di una casella non aveva un colore suo e restava bianca.
- «Come si scrive» lo spiega, e accetta anche `10|37` tra i civici uno accanto all'altro.
- File: `app/src/core.js` (`twoStreets`, il colore della seconda via), `app/src/ui.js`, `app/src/style.css`,
  `app/src/pdf.js`, `app/src/xlsx.js`, `app/index.src.html`, `tests/test_core.js`, `Casellino.html`, `sito/`.

## v0.37.1 · 2026-11-17 · La proposta per l'azienda in una cartella sua

- Garadron (17 novembre 2026): l'anteprima per l'azienda si sposta dentro il progetto, in una cartella sua,
  **`Proposta per l'azienda/`**, privata come `dati/` (mai su GitHub: c'è il nome, il logo e le parole dell'azienda).
  `python tools/build.py --anteprima` scrive lì. Nella stessa cartella ci sono la documentazione, le slide e la mappa
  concettuale da consegnare, firmate da Garadron, con i programmini per rifarle.
- README aggiornato: niente più codice di recupero, l'accesso con l'email, il Supporto e la Privacy.
- File: `tools/build.py`, `app/src/ui.js` (solo commenti), `.gitignore`, `README.md`, `CLAUDE.md`, `PROMEMORIA.md`.

## v0.37.0 · 2026-11-17 · Account aggiornati: email obbligatoria, niente codice di recupero, Supporto

La Regola Mondiale «Gli account sono uguali in tutte le app» è cambiata (Garadron, 16 novembre 2026, nella chat del
Leggio).

- **Ci si registra con nome utente, email e password**: l'email torna obbligatoria (in v0.36.0 era facoltativa) e
  ogni email vale per un account solo. **Si entra con il nome utente oppure con l'email.**
- **Niente più codice di recupero da conservare.** La password dimenticata si cambia solo con il codice di 6 cifre
  per email: basta scrivere l'email dell'account. Gli account vecchi senza email la aggiungono alla prima entrata
  (la finestra dell'account la chiede da sola). Se le email non funzionano, l'app dice che per ora la password non si
  può recuperare e porta al Supporto.
- **Il Supporto**: «Altro → ✉️ Supporto», anche senza account. C'è l'email del supporto e un modulo: il messaggio parte
  dal server con la versione del programma e il tipo di dispositivo, mai il lavoro; la risposta arriva all'email
  scritta nel modulo. Al massimo 5 messaggi al giorno da uno stesso indirizzo, dentro i 90 al giorno di tutte le email.
- **Il programmino di Google** sa mettere il «rispondi a» (`tools/posta-google.gs`).
- **L'informativa sulla privacy** aggiornata (17 novembre 2026): l'email, il Supporto, niente codice di recupero.
- Sistemato: nelle finestre i campi di una colonna erano alti 200 punti (si vedeva un buco sotto l'email).
- File: `server/src/worker.js`, `tools/posta-google.gs`, `app/src/ui.js`, `app/src/style.css`, `app/index.src.html`,
  `app/privacy.html`, `tests/test_server.js`, `tests/test_account_pagina.js`, `CLAUDE.md`, `PROMEMORIA.md`,
  `Casellino.html`, `sito/`.

## v0.36.0 · 2026-11-16 · Account come in tutte le app: privacy, email facoltativa, password troppo facili

Controllo della Regola Mondiale «Gli account sono uguali in tutte le app» (Garadron, 16 novembre 2026). Il resto
c'era già (password di almeno 8 caratteri e diversa dal nome, codice per email con i suoi limiti, codice di recupero
che cambia a ogni uso, blocco dopo troppi tentativi, «Esci» che chiede, «Elimina l'account» con la password).

- **L'informativa sulla privacy**: una pagina che si apre anche senza l'app (`privacy.html` nel sito). Dice il
  titolare, il contatto (il Gmail di Casellino), quali dati, chi li vede, per quanto tempo, i diritti e l'età minima,
  14 anni. Si apre da «Altro → 🔒 Privacy» e dalla registrazione, dove è scritto che creando l'account la si accetta.
- **L'email alla registrazione è facoltativa**: serve solo per la password dimenticata. Chi non la mette usa il
  codice di recupero e la può aggiungere dopo.
- **Le password più usate sono rifiutate** (per esempio «12345678», «password1», «casellino», un carattere solo
  ripetuto, una fila di numeri); non servono simboli né maiuscole.
- File: `app/privacy.html` (nuovo), `server/src/worker.js`, `app/src/ui.js`, `app/src/style.css`,
  `app/index.src.html`, `tools/build.py`, `tests/test_server.js`, `tests/test_account_pagina.js`, `CLAUDE.md`,
  `Casellino.html`, `sito/`.

## v0.35.0 · 2026-11-15 · Icona sul PC e aggiornamenti senza ricaricare a mano

Controllo delle Regole Mondiali nuove (13-15 novembre 2026).

- **L'icona di Casellino sul PC**: `python -I tools/collegamento.py` crea `Casellino.lnk` nella cartella del progetto,
  nel menu Start e sul Desktop. Apre il programma online come app (una finestra senza le barre del browser), con
  l'icona di Casellino nel titolo e nella barra delle applicazioni. Sul telefono l'icona c'era già.
- **Gli aggiornamenti arrivano da soli**: il programma online controlla ogni mezz'ora, e quando torna sullo schermo,
  se c'è una versione nuova. Se non stai facendo niente si ricarica da solo, dopo aver salvato il lavoro. Se stai
  scrivendo, leggendo le foto o hai una finestra aperta, compare in basso «C'è un aggiornamento di Casellino» con il
  tasto **«Ricarica ora»**, e scegli tu quando.
- File: `tools/collegamento.py` (nuovo), `app/src/ui.js`, `app/src/style.css`, `tests/test_pagina.js`, `.gitignore`,
  `Casellino.html`, `sito/`.

## v0.34.0 · 2026-11-12 · Pulsanti per il dito, centro di partenza in una riga, vie sempre in vista

Garadron (12 novembre 2026): «pulsanti 44 punti, il resto va tutto bene», poi un altro controllo. Colori e nomi
restano com'erano.

- **Sul telefono i pulsanti sono alti 44 punti** (la misura consigliata per il dito; prima 36): anche i ◀ ▶ ✕ del
  disegno del mobile, le vie dell'elenco e la loro matita; i bottoncini della mappa 36.
- **«Centro di partenza» chiuso in una riga**: dice che cosa è scelto (o «Non ancora scelto: serve per la cartina del
  giro») e si apre con un tocco. Se «Ottimizzazione gita» ne ha bisogno, si apre da solo.
- **Il nome della via resta in vista** quando la striscia scorre di lato (sul telefono e sul computer): prima si
  vedeva tagliato.
- **I pulsanti che ora non si possono usare si vedono spenti** (per esempio «Togli questa foto» senza foto): prima
  sembravano uguali agli altri. Le frecce delle foto si spengono alla prima e all'ultima.
- **«Scegli i file»** delle foto è un pulsante vero, grande, invece di quello piccolo e grigio del browser.
- **Sul telefono** «Tutorial» non va più a capo e le foto dicono «Doppio tocco per ingrandire» (sul computer «doppio
  clic»).
- **Aperto dal file sul PC**, il programma non dà più l'errore del «manifest» (serve solo al sito).
- Controllo fatto: nessun errore del programma usandolo, niente esce dallo schermo del telefono, tutte le finestre
  si aprono dall'inizio.
- File: `app/src/ui.js`, `app/src/style.css`, `app/index.src.html`, `tools/build.py`, `Casellino.html`, `sito/`.

## v0.33.0 · 2026-11-12 · Più comodo sul telefono e sul computer

Garadron (12 novembre 2026): l'uso va migliorato, senza toccare colori e nomi. Trovato guardando il programma
schermata per schermata, sul telefono e sul computer.

- **Il menu «Altro» sul telefono usciva dallo schermo** (si leggeva solo metà delle voci): ora i menu in alto si
  aprono sempre tutti dentro lo schermo.
- **Sul telefono i pulsanti in alto stanno in una riga sola** (prima tre righe, con «Altro» da solo): la barra passa da
  151 a 106 punti, il lavoro si vede prima.
- **«Come si scrive» si apre dall'inizio**: prima si apriva in fondo, sul pulsante «Ho capito». Vale per tutte le
  finestre.
- **Il campo della password e quello dell'email** hanno lo stesso aspetto degli altri campi (nel tema scuro erano
  chiari).
- **Tastiera sul computer**: **Esc** chiude i menu; **Ctrl+S** fa «Salva file» invece di salvare la pagina del browser
  (scritto anche nel suggerimento del pulsante).
- File: `app/src/ui.js`, `app/src/style.css`, `app/index.src.html`, `tests/test_pagina.js`, `Casellino.html`, `sito/`.

## v0.32.1 · 2026-11-12 · Nell'anteprima anche il nome ufficiale, con l'articolo giusto

- Decisione di Garadron (12 novembre 2026): nella versione per l'azienda il programma prende un nome ufficiale. Il
  nome scelto sta solo in `dati/anteprima/termini.txt` (privato); il programma pubblico resta Casellino.
- In `termini.txt` ora si possono cambiare anche **frasi di poche parole**, non solo parole sole: così il nome nuovo
  prende l'articolo dove la frase lo chiede («come il …», «nel …»). Le frasi si scrivono prima della parola sola.
- File: `app/src/ui.js` (`previewWords`), `tools/build.py`, `tests/test_anteprima.js`, `CLAUDE.md`,
  `Casellino.html`, `sito/`.

## v0.32.0 · 2026-11-12 · Anteprima con i colori, il logo e le parole dell'azienda

- Decisione di Garadron (12 novembre 2026): Casellino si propone all'azienda, con un'anteprima che ne usa i
  colori, il logo e le parole. **Tutto quello che è dell'azienda sta solo in `dati/anteprima/`** (privata, mai su
  GitHub): il programma pubblico non cambia.
- **I colori esatti del sito dell'azienda** al posto di quelli fatti a occhio: giallo `#eedc00`, blu `#0047bb`,
  blu scuro `#00297a`, scritte `#1a1c1e`, grigi, azzurro chiaro, rosso e verde dei messaggi, e il carattere Inter
  (gratuito). Chiaro: barra gialla e fondo giallo tenue; scuro: blu scuro e giallo per pulsanti e collegamenti.
- **Il logo** nella barra in alto, se c'è `dati/anteprima/logo-azienda.svg` (pulito: solo forme e colori).
- **Le parole dell'azienda**, se c'è `dati/anteprima/termini.txt` (una coppia per riga, `nostra = loro`): prendono il
  posto delle nostre in tutto quello che la pagina mostra, anche nel tutorial e in quello che compare dopo, con le
  stesse maiuscole. Il testo del giro resta com'è: il programma capisce tutte e due le parole.
- File: `app/src/ui.js` (`previewWords`, logo), `app/src/style.css`, `tools/build.py`, `tests/test_anteprima.js`
  (nuovo, con parole e logo inventati), `README.md`, `Casellino.html`, `sito/`.

## v0.31.0 · 2026-11-11 · Anteprima dei colori giallo e blu

- **Anteprima** chiesta da Garadron (11 novembre 2026) per proporre Casellino in ufficio: un file a parte,
  privato (`python tools/build.py --anteprima` → `dati/anteprima/Casellino anteprima.html`, con la nota scritta in
  `dati/anteprima/testo.txt`); **il programma pubblico non cambia** finché Garadron non decide.
- **Tema chiaro: il giallo guida** (barra in alto gialla, fondo color crema tenue) e il blu dà il contrasto (scritte,
  bordi, pulsanti principali). **Tema scuro: il blu scuro guida** e il giallo accende pulsanti e collegamenti. Le
  scritte stanno almeno a 7:1 sul loro fondo; i colori cambiano con una dissolvenza breve.
- **Il tema si sceglie da solo**: sul telefono segue le impostazioni del telefono, sul computer parte chiaro.
  L'interruttore **☀️ / 🌙** è sempre in alto a destra, fermo sullo schermo anche scorrendo; la scelta resta sul
  dispositivo.
- File: `app/src/style.css`, `app/src/ui.js`, `tools/build.py`, `tests/test_pagina.js`, `Casellino.html`, `sito/`.

## v0.30.0 · 2026-11-11 · Tutorial a fumetto, cartello e itinerario, mai civici doppi

- **📖 Tutorial a fumetto** (richiesta di Garadron, 11 novembre 2026): 10 pagine su carta color pergamena, un disegno
  alla volta con un postino che spiega; tasto verde «Continua», «Salta» su ogni pagina, «◀» per tornare, anche col
  dito (scorrendo). Si apre da solo dopo l'iscrizione e la prima volta che si leggono le foto; poi dal tasto
  **«📖 Tutorial»** in alto, accanto ad «Accedi», e da «📖 Come fare le foto» nella finestra delle foto. Disegni fatti
  guardando le foto vere ma con zona, vie e civici inventati (9A, 9B, «VIA DEI TIGLI»): tutto il mobile con i due
  caselli e le due ali, cartello e itinerario (meglio in due foto), si legge?, le prime tre foto di una fila (la
  seconda riparte un po' prima, la terza continua la via), fila dopo fila, l'altra sottozona, in Casellino. Alla fine
  il rimando a «Come si scrive» per chi parte senza foto. I disegni li scrive `tools/tutorial.py`.
- L'ordine delle foto deciso da Garadron (11 novembre 2026): prima una foto di
  **tutto il mobile**, poi **una sottozona alla volta**; di ogni sottozona prima il **cartello** con il nome e
  l'**itinerario** (anche in due foto, se insieme non vengono bene), poi le **strisce dall'inizio alla fine del
  casello**, fila dopo fila, da vicino; ogni foto riparte un po' prima di dove è finita quella di prima. Le foto devono
  leggersi bene anche ingrandite.
- **Tutto il mobile e itinerario a parte**: nel riquadro della prima foto due caselle, «la foto 1 è tutto il mobile»
  (spuntata da sola se il cartello si legge nella foto 2 e non nella 1) e «l'itinerario è nella foto dopo»; quelle foto
  non si leggono come strisce (prima l'itinerario a parte diventava civici inventati).
- **Il cartello di un'altra sottozona** in mezzo alle foto: la lettura si ferma e chiede conferma, con le stesse
  caselle. Una sottozona nuova si crea solo se dopo il suo cartello c'è davvero qualcosa da scrivere.
- **Il nome sul cartello si legge**: il programma cerca le lettere grandi su fondo chiaro, le ritaglia e le legge da
  sole (sulla foto intera il lettore non le vedeva); le lettere gialle contornate diventano piene; un «28» letto è
  «2B». Sulle foto vere della zona di Garadron ora legge «2A» e «2B».
- **Mai gli stessi civici due volte**: le caselle in comune tra due foto si trovano anche se una è letta diversa,
  saltata o tagliata sul bordo (confronto come tra due elenchi, sempre nella stessa via); un civico che la foto prima
  aveva già, all'inizio della foto nuova, si toglie; uno ripetuto più avanti si segnala con una riga «# attenzione».
- **Nomi delle vie corretti con l'itinerario**: le vie lette sulla foto dell'itinerario, quelle già nel lavoro e gli
  elenchi ufficiali correggono i nomi letti male sulle strisce («VIA DEI TIGU» → «VIA DEI TIGLI»), solo quando è
  chiaramente lo stesso nome; così l'elenco delle vie non si riempie di doppioni storpiati.
- **Ordine delle foto**: se il telefono le dà in un ordine diverso da quello di scatto, «⇅ Mettile in ordine di
  scatto» (non da solo: una foto rifatta dopo può essere scelta al suo posto).
- **Provato con le 27 foto vere della zona di Garadron** (come farebbe un collega) e sistemato quello che non andava:
  i pezzi di scritte delle buste davanti alle strisce non diventano più vie («LI LI», «TI DI»: una via ha una parola
  di almeno 4 lettere, o il tipo e il nome); il cartello della sottozona che si vede ancora sopra una striscia non è
  una sottozona nuova; il nome sul cartello si prova a due grandezze e si trova anche nel browser (la foto si
  rimpicciolisce a metà per volta, così i bordi sottili delle lettere gialle non si spezzano; con lettere grandi un
  «21» letto è «2A»): sulle foto vere ora legge «2A» e «2B». Due foto lette male, piene di «1?» e «7?», non si
  cancellano più a vicenda: per dire che due caselle sono la stessa contano solo i numeri letti sicuri (senza «?»).
  Le foto da lontano di una fila intera restano
  lente (circa un minuto e mezzo l'una) e poco leggibili: il tutorial insegna le foto da vicino.
- Misura sulle 6 strisce di prova invariata (59%); prove nuove per i doppi, il cartello, le vie e il tutorial.
- File: `app/src/foto.js`, `app/src/ui.js`, `app/index.src.html`, `app/src/style.css`, `tools/tutorial.py`,
  `tests/test_core.js`, `tests/test_pagina.js`, `tests/test_account_pagina.js`, `README.md`, `Casellino.html`, `sito/`.

## v0.29.0 · 2026-11-11 · Password dimenticata: un codice per email

- **Password dimenticata**: si scrivono il nome utente e l'email dell'account, e arriva un **codice di 6 cifre** (vale
  mezz'ora, 5 tentativi; al massimo 3 codici al giorno per account). Con il codice si sceglie la password nuova; gli
  altri dispositivi escono dall'account. Il codice di recupero di prima resta come seconda strada («Non ho più
  quell'email»).
- L'email nel server resta un'impronta: il codice parte all'email che la persona scrive, solo se è quella dell'account.
- Le email partono gratis da un **Gmail nuovo solo per Casellino** (decisione di Garadron, 11 novembre 2026: «è da
  creare la mail»), con un piccolo programma di Google (`tools/posta-google.gs`, 100 email al giorno; il server si
  ferma a 90). Finché il Gmail non c'è, la pagina dice «Le email non sono ancora attive» e passa da sola al codice di
  recupero, con il nome utente già scritto.
- Server: tabella `email_inviate` e campi del codice nell'account (`server/migrations/0004_codice_email.sql`),
  indirizzo `/api/codice-email`; `/api/recupera` accetta anche il codice dell'email. Sul PC (`MODO_PROVA=si`) le email
  non partono e il codice torna nella risposta, per le prove.
- File: `server/src/worker.js`, `server/migrations/0004_codice_email.sql`, `tools/posta-google.gs`, `app/src/ui.js`,
  `tests/test_server.js`, `tests/test_account_pagina.js`, `Casellino.html`, `sito/`, `README.md`, `CLAUDE.md`,
  `PROMEMORIA.md`, `docs/handoff.md`.

## v0.28.0 · 2026-11-10 · Lettura delle foto: caselle trovate meglio

- **Le caselle si trovano meglio**: le caselle vicine sono larghe uguali, quindi una «riga» troppo vicina a quella prima
  non è un bordo ma la stanghetta di un «1» o di un «4» (succedeva con tutta la striscia in una foto, dove i numeri
  riempiono la riga) o la seconda di una riga doppia. Il confronto è con la casella prima, così va bene anche una foto
  presa di sbieco, dove le caselle si stringono man mano.
- **Riquadro troppo alto** (un pezzo di mobile sopra o sotto): il programma tiene solo la striscia.
- Dentro ogni casella si tolgono i resti dei bordi (righe dritte che la attraversano tutta).
- Strisce di prova (ora 6, con una striscia intera fotografata dal telefono): **59%** dei civici giusti (prima 51%);
  nessuna striscia legge meno civici giusti di prima.
- File: `app/src/foto.js`, `Casellino.html`, `sito/`, `CHANGELOG.md`, `prove/`.

## v0.27.0 · 2026-11-10 · Foto lette tutte insieme, prima foto del cartello, segnalazioni

Richieste di Garadron del 10 novembre 2026 (prove su Android, ColorOS 13, Oppo CPH2333).

- **La striscia si trova da sola**: scelte le foto, ognuna ha già il suo riquadro rosso sulla striscia (provato su 26
  foto vere: giusto quasi sempre). Il riquadro ha i **quadratini** per allargarlo o stringerlo, e si sposta
  trascinandolo da dentro; fuori se ne disegna uno nuovo.
- **«📚 Leggi tutte le foto»**: le legge una dopo l'altra (prima si fermava alla prima), con «⏹ Ferma». ◀ ▶ per
  passare da una foto all'altra; «Leggi solo questa» per riprovare una foto.
- **Niente doppioni**: se una foto comincia con le stesse caselle con cui finiva quella prima, non si riscrivono (il
  testo dice quante ne ha lasciate).
- **Prima foto: il cartello della zona con il foglio delle vie**, come chiesto. Il programma la controlla (legge il nome
  della sottozona se è scritto grande e chiaro, dice se il foglio si legge) e tu la confermi con «✓ Va bene» o la rifai.
  Dà il nome alla sottozona: le strisce che seguono vanno lì. Un altro cartello in mezzo alle foto (per esempio la 2B)
  manda le strisce dopo nella sua sottozona; se non c'è ancora nel lavoro, si crea. Se manca la foto del cartello, si
  sceglie la sottozona in fondo alla finestra.
- **Lettura**: ogni casella si ingrandisce quanto serve (non più sempre tre volte), così le foto di tutta la striscia,
  con i numeri piccoli, si leggono meglio. Strisce di prova: **55%** dei civici giusti (prima 53%), più una striscia
  intera fotografata dal telefono.
- **Come fotografare** (nelle istruzioni): da vicino, 15-20 caselle per foto, dritte e con buona luce. Provato su foto
  vere: con tutta la striscia in una foto i numeri sono alti una dozzina di punti, e scritti a mano su fondo colorato il
  lettore gratuito non li legge.
- **Modalità di prova** (`localStorage` `casellino.prova` = 1): la pagina tiene i ritagli dati al lettore, per capire
  dove sbaglia.
- **🐞 Segnala un problema** (nel menu «Altro» e nell'account): due righe se vuoi, lo screenshot, il sistema (scritto
  da solo) e il modello del telefono se te lo ricordi. Arriva sul PC, nella cartella dei bug, con la versione del
  programma, il browser e gli ultimi errori che il programma ha visto (un diario degli errori, tenuto solo per questo).
  Serve un account. Lato PC: `tools/scarica_segnalazioni.py`.
- Server: `server/migrations/0003_segnalazioni.sql`, `/api/segnala`, `/api/segnalazioni` (solo con la chiave del PC).
  Pubblicato il 10 novembre 2026 con il sì di Garadron; le segnalazioni arrivano nella cartella dei bug del PC.
- File: `app/src/foto.js` (`findStrip`, `routeItems`, `itemLines`, `withoutOverlap`, `zoneSign`), `app/src/ui.js`,
  `app/src/style.css`, `app/index.src.html`, `server/src/worker.js`, `server/migrations/0003_segnalazioni.sql`,
  `tools/scarica_segnalazioni.py`, `tests/test_server.js`, `tests/test_account_pagina.js`, `README.md`,
  `PROMEMORIA.md`, `Casellino.html`, `sito/`, `docs/handoff.md`, `CHANGELOG.md`, `prove/`.

## v0.26.1 · 2026-11-09 · Il nome dell'autore anche in cima alla pagina

- Regola Mondiale «I progetti portano il nome dell'autore» (nata qui, Casellino è il modello): la riga «© 2026 Emmanuel
  Surace (Garadron)» ora c'è anche come commento in cima alla pagina, subito dopo `<!doctype html>`. Il resto (ogni file
  di codice, `LICENSE`, `LICENZA.md`) era già a posto dalla v0.20.1.
- File: `app/index.src.html`, `Casellino.html`, `sito/`, `CHANGELOG.md`, `prove/`.

## v0.26.0 · 2026-11-09 · Lettura delle foto più brava

- Provata su cinque strisce vere con i numeri giusti scritti a mano (quella di un collega e quattro della zona di
  Garadron): i civici letti giusti passano dal **23% al 53%**, quelli sbagliati o inventati da 35 a 13. Nessuna
  striscia peggiora.
- Cosa è cambiato nella lettura:
  - chiaro e scuro si giudicano zona per zona, non con un grigio unico per tutta la foto: l'ombra su metà striscia non
    cancella più i numeri;
  - la striscia storta si **raddrizza da sola** misurando la riga lunga fra numeri e vie;
  - il bordo alto della riga dei numeri si trova dalle righe fra le caselle, così un pezzo di mobile sopra la striscia
    non inganna più;
  - le caselle si trovano dalle righe fra loro anche quando sono sottili, grigie o tratteggiate nell'ombra;
  - ogni casella si legge da sola, ingrandita e in bianco e nero con la sua luce (anche scritta chiara su colore scuro);
  - «2U» diventa 20; quattro cifre attaccate come «2725» diventano «27/25?» (da controllare).
- Anche i nomi delle vie escono meglio (sulla striscia del collega due vie su tre giuste, prima nessuna).
- Resta necessario il **rettangolo intorno alla sola striscia**; le caselle con due numeri molto piccoli e lo scritto
  a mano restano difficili.
- Nuovo `tools/misura_lettura_foto.js`: misura la lettura sulle strisce di prova (private, in `dati/prova-lettura/`).
- File: `app/src/foto.js` (`readStrip`, `straighten`, `darkMask` locale, `blackWhite`, `cellImage`), `app/src/ui.js`,
  `tools/misura_lettura_foto.js`, `tests/test_core.js`, `README.md`, `PROMEMORIA.md`, `Casellino.html`, `sito/`,
  `docs/handoff.md`, `CHANGELOG.md`, `prove/`.

## v0.25.2 · 2026-11-09 · Lettura delle foto: si riprova sulla stessa foto

- **Sistemato**: quando la lettura non trovava nessun civico passava comunque alla foto dopo («Foto finite»), e non si
  poteva riprovare sulla stessa. Ora resta sulla foto e dice cosa fare: trascinare (o stringere) il rettangolo intorno a
  una sola striscia, raddrizzarla, e premere di nuovo «Leggi».
- Finché il rettangolo non c'è, sulla foto è scritto «Trascina un rettangolo intorno a una sola striscia».
- Nato da una prova di un collega su Android.
- File: `app/src/ui.js`, `Casellino.html`, `sito/`, `CHANGELOG.md`, `prove/`.

## v0.25.1 · 2026-11-09 · Il telefono prende l'ultima versione salvata dal PC

- **Sistemato**: aprendo Casellino (o ricaricando la pagina) si riprendeva la copia del dispositivo, anche quando un
  altro dispositivo aveva salvato nell'account una versione più nuova; e nell'elenco dei lavori quello aperto non aveva
  «Apri», quindi non si poteva riprendere. Ora, all'apertura e ogni volta che si torna sull'app, Casellino guarda
  nell'account: se c'è una versione più nuova la apre da solo e lo dice («Aggiornato dall'account: salvato il …»).
- Se anche questo dispositivo ha modifiche non ancora salvate, chiede quale tenere.
- Nell'elenco dei lavori, sul lavoro aperto, compare «↻ Apri la più nuova» quando nell'account ce n'è una più nuova.
- Le modifiche rimaste sul dispositivo senza arrivare all'account (per esempio senza internet) partono appena si riapre.
- File: `app/src/ui.js` (`syncFromAccount`, `cloud.pending`), `app/src/core.js`, `tests/test_account_pagina.js`,
  `Casellino.html`, `sito/`, `CHANGELOG.md`, `prove/`.

## v0.25.0 · 2026-11-09 · Due nomi nella stessa casella

- Nella riga sotto, dove vanno vie e cascine, una casella può avere **due nomi uno sopra l'altro** (per esempio due
  cascine delle stesse famiglie): si scrive `C.NA ALTA / C.NA BASSA (2)`, con la barra come per i due numeri. Va anche
  con i civici: `VIA X / VIA Y: 1, 2`.
- La casella ha il colore del primo nome. Nell'elenco **Vie** ci sono tutti e due: il secondo, se non ha caselle sue,
  compare con «(con …)» e il colore della casella; se le ha, la sua voce conta anche questa.
- Ogni nome si corregge da solo dall'elenco. Strisce, PDF ed Excel scrivono i due nomi su due righe (provato in Excel
  vero); aprendo un Excel di Casellino la casella torna «A / B».
- File: `app/src/core.js` (`street2`, `key2`), `app/src/ui.js`, `app/src/pdf.js`, `app/src/xlsx.js`,
  `app/src/importa.js`, `app/src/style.css`, `app/index.src.html`, `tests/test_core.js`, `tests/test_pagina.js`,
  `Casellino.html`, `sito/`, `docs/handoff.md`, `CHANGELOG.md`, `prove/`.

## v0.24.0 · 2026-11-09 · Le caselle con due numeri nel verso della via

- **Lettura delle foto**: una casella con due numeri si scrive nel verso della via, capito dai numeri vicini
  («1, 3, 2A, 4, 7/5, 6» diventa «… 4, 5/7, 6»). Va bene anche per le vie che scendono e per quelle che tornano indietro
  sull'altro lato (pari che salgono, dispari che scendono).
- **Per quello già scritto**: sotto il giro un avviso dice quali caselle sembrano al contrario (si toccano per andare
  alla riga) e **«↕ Mettile in ordine»** le sistema tutte insieme. Con lo stesso numero e lettere diverse (9C/9B) non
  tocca niente: lì i numeri vicini non bastano a capire l'ordine.
- **«9C\*/9B\*»**, con l'asterisco su tutti e due i numeri, vale come una casella sola che consegna un collega.
- File: `app/src/core.js` (`houseValue`, `pairOrderFixes`, `fixPairOrder`, «*» ovunque nel civico), `app/src/ui.js`,
  `app/index.src.html`, `tests/test_core.js`, `tests/test_pagina.js`, `Casellino.html`, `sito/`, `docs/handoff.md`,
  `CHANGELOG.md`, `prove/`.

## v0.23.1 · 2026-11-09 · L'elenco delle vie della sottozona aperta

- L'elenco **Vie** a destra mostra solo le vie della sottozona aperta («Vie della 2A»), comprese le caselle che finisce
  nel mobile di un'altra sottozona; cambiando sottozona cambia anche l'elenco. Prima c'erano le vie di tutte, mescolate.
- Correggendo un nome dall'elenco, il messaggio dice se è cambiato anche nel giro di un'altra sottozona.
- **Sistemato**: nella finestra delle foto, senza foto compariva l'icona di un'immagine rotta.
- File: `app/src/ui.js`, `app/src/style.css`, `app/index.src.html`, `tests/test_pagina.js`, `Casellino.html`, `sito/`,
  `CHANGELOG.md`, `prove/`.

## v0.23.0 · 2026-11-09 · Le foto delle strisce, da guardare mentre scrivi

- **«🖼 Guarda le foto»** sopra il giro (anche quando è bloccato): una finestra che **resta aperta mentre scrivi**, sul
  telefono nella metà in alto. Foto dopo foto (◀ ▶), più grande o più piccola (＋ －, doppio clic), «＋ Aggiungi foto»
  anche senza farle leggere, «🗑 Togli questa foto» con conferma.
- Le foto scelte per la lettura si tengono da sole, una volta sola anche se le scegli di nuovo, per sottozona.
- **Restano solo su questo dispositivo** (una copia più leggera, al massimo 2400 punti di lato): non vanno
  nell'account né su internet, perché mostrano le strisce vere. Uscendo dall'account e togliendo il lavoro dal
  dispositivo, spariscono anche le foto.
- Prova nuova nel browser vero: `python tests/prova_foto_edge.py` (Edge, in tempo reale: il browser simulato delle
  altre prove non tiene le foto).
- File: `app/src/ui.js` (finestra delle foto, `keepPhotos`, `photosOf`), `app/src/style.css`, `app/index.src.html`,
  `tests/prova_foto_edge.py`, `README.md`, `Casellino.html`, `sito/`, `docs/handoff.md`, `CHANGELOG.md`, `prove/`.

## v0.22.0 · 2026-11-09 · «Lo consegna un collega»: i civici di un'altra linea, sottolineati

- Alcune caselle della zona tengono posta che consegna un collega di un'altra linea. Ora si segnano:
  - **dal telefono**: tocca la casella nella striscia e premi **«👥 Lo consegna un collega»** (di nuovo per togliere);
  - **dal computer**: cursore sul civico, o selezionane tanti, e lo stesso pulsante sopra il giro;
  - **scrivendo**: `17*`. Una serie come `7..15` si scrive per esteso solo quando se ne segna una casella.
- Nelle strisce, nel PDF e nell'Excel il numero di quelle caselle è **sottolineato da una riga spessa** nel colore della
  scritta (si vede anche sui colori scuri). Provato in Excel vero.
- La parola sul pulsante è «collega» e non la sigla del lavoro, che per la regola del progetto non va nel codice pubblico.
- File: `app/src/core.js` (`otherLine`, `other` nelle caselle), `app/src/pdf.js`, `app/src/xlsx.js`, `app/src/ui.js`
  (`toggleOtherLine`, `toggleColleague`), `app/src/style.css`, `app/index.src.html`, `tests/test_core.js`,
  `tests/test_pagina.js`, `Casellino.html`, `sito/`, `docs/handoff.md`, `CHANGELOG.md`, `prove/`.

## v0.21.0 · 2026-11-08 · Provincia, coordinate da Google Maps, elenco vie più sicuro

- **Provincia** (es. CR) accanto al comune: si scrive in maiuscolo da sola, entra nell'indirizzo («…, Borgo (CR)») e
  serve a cercare il comune giusto quando ce ne sono due con lo stesso nome. Le 107 sigle con il nome della provincia.
- **Quando l'indirizzo non c'è sulla mappa gratuita**: l'avviso dice chiaro che va messo una volta sola, «Scegli sulla
  mappa» si accende, e c'è una strada in più: «cercalo su Google Maps», clic destro (o dito premuto) sul punto, copia i
  due numeri e incollali nella casella. Va bene anche il link di Google Maps intero.
- **Elenco delle vie**: il server gratuito principale spesso è pieno e restava su «carico…». Ora si provano tre
  server, uno dopo l'altro, con un tempo massimo; se nessuno risponde lo dice. L'elenco trovato resta sul dispositivo:
  la volta dopo si apre subito. Il comune si trova anche scritto in minuscolo.
- File: `app/src/core.js` (`PROVINCES`, `provinceName`, `parseCoordinates`, provincia in `splitAddress` e
  `addressText`), `app/src/ui.js` (`overpass`, `osmStreetNames`), `app/src/style.css`, `app/index.src.html`,
  `tests/test_core.js`, `tests/test_pagina.js`, `Casellino.html`, `sito/`, `docs/handoff.md`, `CHANGELOG.md`, `prove/`.

## v0.20.1 · 2026-11-08 · Il nome dell'autore in ogni file

- Decisione di Garadron sul copyright: nei progetti pubblici solo nome, cognome, «Garadron» e licenza; i dati personali
  e i documenti restano in un fascicolo privato, fuori da GitHub (lo prepara Archivista).
- La riga «© 2026 Emmanuel Surace (Garadron)» ora c'è anche nei 17 file che non l'avevano (prove, strumenti, stile,
  server). Il manifest dell'app è un file di dati senza commenti: il nome sta nella licenza.
- File: `app/src/style.css`, `app/sw.js`, `server/`, `tests/`, `tools/`, `Casellino.html`, `sito/`, `CHANGELOG.md`,
  `prove/`.

## v0.20.0 · 2026-11-08 · Indirizzo del centro in tre caselle, salvataggio quando si esce

- **Indirizzo del centro come nei siti della fibra**: Comune, Via, N. La via si sceglie dall'elenco delle vie di quel
  comune sulla mappa gratuita (OpenStreetMap), che si carica scrivendo il comune. Se la via scritta non c'è, il
  programma lo dice subito e spiega cosa fare: «Scegli sulla mappa» (ora si apre già sul comune) o «Usa la mia
  posizione», una volta sola. Il centro di una prova vera non si trovava proprio per questo: la sua via non è ancora
  sulla mappa gratuita.
- Gli indirizzi scritti prima in una riga si dividono da soli nelle tre caselle, in qualsiasi ordine
  («Borgo, Via dei Tigli, 15» o «Via dei Tigli 15 - 00000 Borgo (Frazione)»).
- **Salvataggio quando si esce**: chiudendo l'app o passando a un'altra, il lavoro si salva subito sul dispositivo e
  nell'account, senza aspettare i 2-3 secondi di prima.
- **Server degli account pubblicato** (v0.17.0): email nascosta e cambio del nome utente ora funzionano.
- File: `app/src/core.js` (`splitAddress`, `addressText`, `depotAddr`), `app/src/ui.js`, `app/src/style.css`,
  `app/index.src.html`, `tests/test_core.js`, `tests/test_pagina.js`, `tests/test_account_pagina.js`, `README.md`,
  `PROMEMORIA.md`, `Casellino.html`, `sito/`, `docs/handoff.md`, `CHANGELOG.md`, `prove/`.

## v0.19.0 · 2026-11-08 · Correggere i nomi delle vie dall'elenco

- Nell'elenco **Vie** si tocca un nome (o la matita ✏️) e si scrive quello giusto: cambia in **tutte le righe del giro**,
  in ogni sottozona dello stesso comune, anche dove era scritto in un altro modo («C.NA ALTA» e «CASCINA ALTA»). I
  civici restano, la via tiene il suo colore. Vale per vie, cascine, vicoli, nomi.
- Se il nome nuovo c'è già, chiede se unirle in una via sola; se il giro è bloccato (controllato), chiede conferma.
- Con l'elenco ufficiale delle vie del comune, mentre scrivi propone i nomi giusti.
- Anche «Torna al giro di prima» dell'ottimizzazione tiene il nome corretto.
- File: `app/src/core.js` (`renameStreet`), `app/src/ui.js`, `app/src/style.css`, `app/index.src.html`,
  `tests/test_core.js`, `tests/test_pagina.js`, `README.md`, `Casellino.html`, `sito/`, `docs/handoff.md`,
  `CHANGELOG.md`, `prove/`.

## v0.18.0 · 2026-11-08 · Il centro di partenza: nome, indirizzo e punto sulla mappa

- **Nome del centro** e **indirizzo del centro**, in alto, al posto della sola casella «Ufficio di partenza». Il nome
  compare sulla cartina e nel totale del giro («partendo e tornando a …»).
- Scritto l'indirizzo, il programma lo **cerca da solo** sulla mappa e dice com'è andata: «📍 Sulla mappa: trovato»,
  «messo a mano», «dalla tua posizione», oppure «non trovato». Gli indirizzi scritti con il trattino e la frazione fra
  parentesi («Via Esempio 1 - 00000 Borgo (Frazione)») si cercano anche senza.
- **🗺 Scegli sulla mappa**: apre la cartina e il centro va dove tocchi. **📡 Usa la mia posizione**: se sei al centro,
  il punto lo dà il telefono (se il dispositivo lo permette). Se l'indirizzo è vuoto, si scrive da solo dal punto
  (OpenStreetMap, gratis); se c'è, resta com'è. **🔎 Cerca dall'indirizzo** torna a cercarlo dall'indirizzo.
- Il punto messo a mano o con la posizione resta nel lavoro (`depotPoint`) e vale per il giro e l'ottimizzazione.
- File: `app/src/core.js`, `app/src/ui.js`, `app/src/style.css`, `app/index.src.html`, `tests/test_core.js`,
  `tests/test_pagina.js`, `README.md`, `Casellino.html`, `sito/`, `docs/handoff.md`, `CHANGELOG.md`, `prove/`.

## v0.17.0 · 2026-11-08 · Email nell'account, nome utente da cambiare

- **L'email nella registrazione**: si chiede insieme a nome utente e password. Nel server resta nascosta: c'è solo la
  sua impronta (come per le password) e la forma «m***@esempio.it» per mostrarla al titolare. Chi ha già l'account la
  aggiunge da «Accedi» → «Nome utente ed email» → «Aggiungi».
- **Cambiare il nome utente**, una volta a settimana: fra un cambio e il successivo devono passare 7 giorni (il primo si
  può fare subito). Chiede la password; il dispositivo resta dentro e i lavori restano.
- **Il consiglio sotto il nome utente**: «Usa pure il tuo stesso nome utente che usi nel palmare se ti viene più facile
  da ricordare. Ma non la stessa password!»
- **Maiuscole e minuscole**: il nome utente vale come si vuole scritto («Mario» = «mario»), già da prima; ora c'è anche
  la prova e la pagina lo dice.
- **Sistemato**: la password sbagliata in «Elimina l'account» faceva uscire dall'account; ora dice solo «Password
  sbagliata». Le password sbagliate in queste richieste contano come gli accessi sbagliati.
- Server: `server/migrations/0002_email_e_nome.sql` (tre colonne nuove), `/api/io` dice email e prossimo cambio,
  `/api/cambia-nome`, `/api/cambia-email`.
- File: `server/src/worker.js`, `server/migrations/0002_email_e_nome.sql`, `app/src/ui.js`, `app/src/style.css`,
  `tests/test_server.js`, `tests/test_account_pagina.js`, `README.md`, `PROMEMORIA.md`, `Casellino.html`, `sito/`,
  `docs/handoff.md`, `CHANGELOG.md`, `prove/`.

## v0.16.0 · 2026-11-08 · Stampa «per moduli», come il modello

- **Stampa per moduli** (ora è quella normale): come nel modello, ogni blocco ha le 4 file del modulo una sotto l'altra,
  con «1 Fila… 4 Fila» (o «1 Ala…») in grigio a sinistra; i blocchi da 22 caselle si mettono uno sotto l'altro sul
  foglio A4 orizzontale, 2 per foglio. Un pezzo corto (per esempio le ultime 3 caselle del casello) divide la riga con
  il pezzo corto dell'ala. Zona di prova 2A e 2B: 6 fogli.
- **Per piani** resta come seconda scelta: una fila per riga, 10 righe per foglio (5 fogli).
- La scelta sta in cima al menu «Stampa» e vale per il PDF e per l'Excel; il dispositivo se la ricorda.
- Le misure delle caselle sono quelle del modello. Provato in Excel vero: 6 pagine, le 22 caselle e la colonna delle
  file stanno nella larghezza del foglio.
- File: `app/src/core.js`, `app/src/pdf.js`, `app/src/xlsx.js`, `app/src/ui.js`, `app/src/style.css`,
  `app/index.src.html`, `tests/test_core.js`, `tests/test_pagina.js`, `Casellino.html`, `sito/`, `docs/handoff.md`,
  `CHANGELOG.md`, `prove/`.

## v0.15.0 · 2026-11-08 · Ufficio di partenza, cartina da correggere e «Ottimizzazione gita»

- **Ufficio di partenza** (centro di distribuzione): ora sta in alto, con Zona e Titolare; vale per tutto il lavoro. Il
  giro sulla cartina parte e torna lì.
- **Correggere la cartina**: ogni tappa (e l'ufficio) si trascina nel punto giusto; quelle non trovate, in rosso, si
  mettono con «📍 mettila sulla mappa» e un tocco sulla mappa. I punti corretti a mano restano salvati e valgono per il
  giro e per l'ottimizzazione.
- **⚡ Ottimizzazione gita**: con le distanze su strada fra tutte le tappe (gratis, OSRM; in linea d'aria se non
  risponde) cerca l'ordine delle vie con meno chilometri, dall'ufficio e ritorno, anche con i sensi unici. Mostra i km
  di adesso e quelli ottimizzati e il percorso nuovo in verde; il giro cambia solo con «Applica il nuovo ordine».
  «↩ Torna al giro di prima» lo rimette. Le righe delle caselle vuote (FINE STRISCIA, vuote…) dopo il riordino si
  tolgono, e il programma lo dice. Su un giro bloccato chiede conferma: cambia l'ordine, non i civici.
- Provato nel browser vero su un giro di prova di 6 vie: da 24,8 a 13,4 km, poi applicato e rimesso com'era.
- Note del telefono #2 e #3.
- File: `app/src/core.js`, `app/src/ui.js`, `app/src/style.css`, `app/index.src.html`, `tests/test_core.js`,
  `Casellino.html`, `sito/`, `docs/handoff.md`, `CHANGELOG.md`, `prove/`.

## v0.14.0 · 2026-11-08 · Bloccare il giro controllato

- **«🔒 Blocca il giro controllato»**: quando vie, cascine e civici di una sottozona sono controllati, il giro si blocca.
  Il testo del giro e il comune diventano di sola lettura, la lettura delle foto non aggiunge niente, e in cima al giro
  c'è scritto quando è stato bloccato. «Sblocca» lo riapre, chiedendo conferma. Il blocco resta nel file e nell'account.
- Nota del telefono #2 (prima parte).
- File: `app/src/core.js`, `app/src/ui.js`, `app/src/style.css`, `tests/test_core.js`, `tests/test_pagina.js`,
  `Casellino.html`, `sito/`, `docs/handoff.md`, `CHANGELOG.md`, `prove/`.

## v0.13.0 · 2026-11-08 · Aprire gli Excel già fatti

- **«Apri»** (e «Altro → Apri un Excel già fatto») legge anche gli Excel delle strisce, fatti con il modello (anche
  quelli vecchi, .xlsx o .xlsm) o da Casellino come il modello. Ogni foglio scritto diventa una sottozona; i fogli vuoti
  si saltano. I moduli si trovano dalle aree di stampa (33 caselle = ala, 91 = casello), o dai posti del modello.
- Su ogni striscia: le caselle dalla riga dei civici (una cella unita = casella larga), le vie dalla riga sotto; le
  caselle con due numeri tornano «2/4», i pezzi vuoti «vuota», «vuote N», «FINE STRISCIA», «STRISCIA VUOTA». Dopo si
  scrive il comune di ogni sottozona, si corregge e si ristampa con le regole nuove.
- Provato: un lavoro esportato e riaperto ha tutte le caselle al loro posto (anche con il file compresso come lo
  scrive Excel); il file del modello originale si legge nel browser vero.
- Gratis e dentro il dispositivo: lo zip dell'Excel lo apre il browser stesso.
- Nota del telefono #4.
- File: `app/src/importa.js` (nuovo), `app/src/ui.js`, `app/index.src.html`, `tests/test_core.js`, `Casellino.html`,
  `sito/`, `docs/handoff.md`, `CHANGELOG.md`, `prove/`.

## v0.12.0 · 2026-11-08 · Stampa in PDF ed Excel che riempiono il foglio A4

- **Stampa** (al posto di «Crea Excel»): PDF da stampare (consigliato), Excel, oppure Excel come il modello.
- PDF ed Excel **riempiono il foglio A4 orizzontale**: 10 righe di strisce per foglio, larghe 22 caselle. Ogni fila
  di ogni modulo si taglia in pezzi da 22 caselle, come prima; i pezzi corti della stessa fila (la fine del casello e la
  fine dell'ala) stanno sulla stessa riga, con una casella vuota in mezzo per tagliare. Sopra ogni pezzo c'è scritto
  dove va: «2A · Fila 1 · Casello · caselle 1-22». Per la zona 2: 5 fogli invece di 14.
- Le misure delle caselle restano quelle del modello: 1,2435 cm di larghezza, 1 cm per i civici, 0,7 cm per le vie.
  L'Excel lascia i margini laterali a zero come il modello (con i margini la 22ª casella non ci stava più) e centra la
  pagina; provato nell'Excel del PC: 5 pagine, nessuna colonna sul foglio dopo.
- Il PDF lo scrive il programma stesso, senza librerie esterne, anche senza internet; carattere standard dei PDF con le
  stesse larghezze di Arial grassetto. In fondo a ogni foglio: «foglio 1 di 5, stampa a dimensioni reali (100%)».
- Nota del telefono #1 (urgente).
- File: `app/src/pdf.js` (nuovo), `app/src/xlsx.js`, `app/src/core.js`, `app/src/ui.js`, `app/src/style.css`,
  `app/index.src.html`, `tests/test_core.js`, `tests/test_pagina.js`, `Casellino.html`, `sito/`, `README.md`,
  `docs/handoff.md` (nuovo), `CHANGELOG.md`, `prove/`.

## v0.11.0 · 2026-11-06 · L'account: i lavori salvati e ritrovati da ogni dispositivo

- **Accedi / Registrati** (in alto): con un nome utente e una password i lavori si salvano da soli nell'account mentre
  si scrive (circa 2 secondi dopo l'ultima modifica) e si ritrovano da qualsiasi telefono o computer. Senza account
  tutto funziona come prima, sul dispositivo.
- **I tuoi lavori**: l'elenco dei lavori salvati, con «Apri», «Elimina» e «+ Lavoro nuovo».
- **Password dimenticata**: niente email; alla registrazione si riceve un codice di recupero da scrivere da qualche
  parte. Con il codice si sceglie una password nuova, gli altri dispositivi escono e arriva un codice nuovo.
- **Due dispositivi**: se lo stesso lavoro è stato cambiato altrove, il programma chiede quale tenere.
- **Esci**: chiede se togliere il lavoro dal dispositivo (consigliato sui computer non propri, come in ufficio).
  **Elimina l'account** cancella anche tutti i lavori salvati.
- Senza internet il lavoro resta sul dispositivo e si salva nell'account appena torna la rete.
- Il server è gratuito (Cloudflare Workers con database D1, in Europa) e separato da ogni altro progetto. Password,
  codici di recupero e accessi sono salvati solo come impronte firmate con una chiave segreta; troppi tentativi
  sbagliati bloccano per un quarto d'ora.
- File: `server/` (nuovo: `src/worker.js`, `migrations/0001_inizio.sql`, `wrangler.toml`, `package.json`),
  `app/src/ui.js`, `app/src/core.js`, `app/src/style.css`, `app/index.src.html`, `tests/test_server.js` (nuovo),
  `tests/test_account_pagina.js` (nuovo), `Casellino.html`, `sito/`, `README.md`, `CLAUDE.md`, `CHANGELOG.md`, `prove/`.

## v0.10.0 · 2026-11-06 · Icona nuova e pulsante delle foto ben visibile

- **Icona nuova**: un casello visto di fronte, con le caselle, i divisori e sotto le strisce colorate delle vie. Si vede
  sulla schermata Home del telefono, nella scheda del browser e anche nel file unico per il PC (dentro il file).
  C'è anche la versione per Windows (`casellino.ico`).
- **Leggere le foto**: ora è un pulsante grande in cima al giro («📷 Carica e leggi le foto delle strisce») e una voce
  del menu «Altro». Dal telefono si possono scegliere dalla galleria o scattare subito.
- File: `tools/icone.py`, `app/icons/`, `app/manifest.webmanifest`, `app/sw.js`, `app/index.src.html`, `app/src/ui.js`,
  `app/src/style.css`, `tools/build.py`, `tests/test_pagina.js`, `Casellino.html`, `sito/`, `CHANGELOG.md`, `prove/`.

## v0.9.0 · 2026-11-05 · Leggere le strisce dalle foto

- **Leggi le strisce dalle foto** (nel riquadro del giro): si scelgono le foto in ordine, una striscia alla volta; per
  ognuna si raddrizza se serve, si trascina un rettangolo intorno alla striscia e si legge. Vie e civici letti vanno in
  fondo al giro come bozza, con un «?» dove la lettura è incerta.
- Gratis e privato: legge Tesseract, dentro il telefono o il PC; le foto non vanno da nessuna parte. La prima volta
  scarica il lettore (qualche MB).
- Come legge: la foto diventa bianca e nera, le righe stampate (bordi e righe fra le caselle) vengono tolte, ogni
  civico è letto da solo tagliando dove c'erano le righe fra le caselle, i nomi delle vie sono letti nella riga sotto.
  Provato su una striscia vera stampata: 20 civici su 22 letti giusti. Lo scritto a mano si legge poco.
- File: `app/src/foto.js` (nuovo), `app/src/ui.js`, `app/src/style.css`, `app/index.src.html`, `tests/test_core.js`,
  `Casellino.html`, `sito/`, `README.md`, `CHANGELOG.md`, `PROMEMORIA.md`, `prove/`.

## v0.8.0 · 2026-11-05 · Il mobile disegnato: moduli in qualsiasi ordine e la matita per i confini

- **Com'è fatto il mobile**: nel disegno si mettono i moduli da sinistra a destra, casello (91) o ala (33), e si
  sceglie di quale sottozona è ognuno, in qualsiasi ordine (ala-casello-ala-casello, ala-ala-casello-casello, una
  sottozona con due ali e un casello e l'altra con il solo casello…). Si spostano con le frecce, si aggiungono e si tolgono.
- **La matita**: una per sottozona, del suo colore. Si tocca nel disegno la casella da cui comincia una sottozona e da
  lì verso destra quella fila è sua (la A che finisce nel casello della B, la B che prende metà dell'ultima fila della
  A…). La gomma toglie il segno. Ogni giro riempie solo le sue caselle, sempre come un libro: fila 1 da sinistra a destra
  su tutto il mobile, poi fila 2.
- Il primo cambiamento nel disegno parte dal mobile di adesso, con il confine dove sta ora: nessuna casella si sposta
  (provato sulla zona 2: Excel identico). «Torna automatico» rimette il modo di prima.
- **Excel**: ogni sottozona ha il suo foglio con i suoi moduli al loro posto del modello (Ala A, Casello, Ala B); se ne
  ha di più, va su un altro foglio.
- File: `app/src/core.js`, `app/src/ui.js`, `app/src/xlsx.js`, `app/src/style.css`, `app/index.src.html`,
  `tests/test_core.js`, `tests/test_pagina.js`, `Casellino.html`, `sito/`, `CHANGELOG.md`, `prove/`.

## v0.7.1 · 2026-11-05 · Tolte due parole che non dovevano esserci

- Nella spiegazione della cartina c'era la parola usata in azienda per il mobile, e in un commento del codice il nome di
  una via vera: tolti. Ora c'è un controllo (`tools/controllo_privacy.py`) che ferma il salvataggio se trova una parola
  vietata; l'elenco delle parole resta privato, sul PC.
- File: `app/index.src.html`, `app/src/core.js`, `tools/controllo_privacy.py`, `Casellino.html`, `sito/`, `CLAUDE.md`,
  `CHANGELOG.md`.

## v0.7.0 · 2026-11-05 · Il disegno di tutto il mobile, la cartina del giro, un colore per via

- **Disegno di tutto il mobile**: le sottozone una accanto all'altra, come il mobile vero (fila 1 in alto, fila 4
  sulla scrivania), con una riga colorata sotto ogni casella che dice di quale sottozona è e una riga rossa dove il
  confine passa dentro una fila. Si ingrandisce, si scarica come immagine, e toccando una casella si va alla sua riga.
- **Cartina del giro**: le vie della sottozona nell'ordine del casello sulla mappa (OpenStreetMap), con il percorso
  su strada e i chilometri (calcolo gratuito OSRM), facoltativamente partendo e tornando all'ufficio. Le vie trovate
  restano salvate nel lavoro e la volta dopo sono subito pronte; quelle non trovate sono segnate in rosso. Alla mappa
  vanno solo via, civico e comune.
- **Un colore per via in ogni sottozona**: 71 colori, i più diversi per primi, tutti con la scritta a contrasto forte
  (almeno 7:1). Nella stessa sottozona nessun colore si ripete (anche le vie che continuano nel mobile della sottozona
  dopo); due vie vicine non hanno mai colori simili, nemmeno due tonalità dello stesso colore. Nella scelta a mano i
  colori già usati e quelli simili alle vie accanto sono bloccati.
- File: `app/src/core.js`, `app/src/ui.js`, `app/src/style.css`, `app/index.src.html`, `tests/test_core.js`,
  `Casellino.html`, `sito/`, `CHANGELOG.md`, `PROMEMORIA.md`, `prove/`.

## v0.6.0 · 2026-11-05 · Riga obliqua giusta, colori forti, la sottozona che continua nell'altra

- **Riga obliqua al verso giusto**: `2/4` divide la casella con una riga da in basso a sinistra a in alto a destra; i
  numeri stanno negli angoli liberi e la riga non li tocca mai (la grandezza si calcola per ogni casella), sia nel
  programma sia nell'Excel.
- **Niente scritte tagliate**: nel programma ogni scritta si rimpicciolisce quanto serve per stare tutta nella sua casella.
- **Colori nuovi, forti**: 13 colori con la scritta in contrasto (bianca o giallo chiarissimo sui colori scuri, nera sui
  chiari; contrasto da 6,9 a 18,9). Due vie vicine non hanno mai colori simili (stessa famiglia, o coppie come giallo e
  arancione, blu e viola); i colori nuovi alternano chiaro e scuro. Nell'elenco delle vie i colori troppo simili alle
  vie accanto sono bloccati. Anche la riga obliqua prende il colore della scritta.
- **Una via, un colore**: «C.NA ALTA» e «CASCINA ALTA», «V. ROMA» e «VIA ROMA», o con un «?», sono la stessa via: una
  riga sola nell'elenco e lo stesso colore su tutti i suoi pezzi.
- **Una sottozona più lunga continua nella sottozona dopo**, nell'ultima fila, come nel mobile vero: si scrive tutto nel
  giro della prima; la seconda comincia quella fila dopo le sue caselle. Nel programma si vede in fondo al giro della
  prima e all'inizio della fila della seconda (toccando una di quelle caselle si apre il giro giusto); nell'Excel si
  stampa sul foglio della seconda.
- File: `app/src/core.js`, `app/src/ui.js`, `app/src/xlsx.js`, `app/src/style.css`, `app/index.src.html`,
  `tests/test_core.js`, `Casellino.html`, `sito/`, `CHANGELOG.md`, `prove/`.

## v0.5.0 · 2026-11-04 · Si chiama Casellino: pubblico, firmato, online per il telefono

- **Nome nuovo**: il programma si chiama **Casellino**, il modulo grande **casello**, quello piccolo **ala** o
  **aletta**. Nessun riferimento ad aziende. I testi delle versioni qui sotto usano già le parole nuove.
- **Due numeri in una casella si dividono in obliquo**: `2/4` mette il 2 in alto a sinistra e il 4 in basso a destra,
  con una riga obliqua, tutto nella casella di sopra. La riga sotto tiene solo il nome della via, steso su tutto il suo
  pezzo (è la regola delle strisce).
- Guida «Come si scrive» con le regole delle strisce: civici sopra e via sotto, dispari e pari nelle vie, numeri in
  fila nelle piazze, aziende e cascine su 2 o 3 caselle, una casella di un'altra via in mezzo a una via.
- **Pubblico e firmato**: © 2026 Emmanuel Surace (Garadron). Licenza PolyForm Noncommercial 1.0.0 con un permesso in
  più: chi smista la posta lo usa gratis anche al lavoro; per vendere o farlo adottare da un'azienda serve il permesso
  dell'autore (`LICENSE`, `LICENZA.md`). Prova con data gratuita (OpenTimestamps) in `prove/`.
- **Telefono**: il programma è online con GitHub Pages e si installa sulla schermata Home.
- I file salvati con le versioni di prima si aprono ancora.
- File: tutto `app/`, `Casellino.html` (prima con un altro nome), `sito/`, `tests/`, `tools/`, `docs/COME-E-FATTO-IL-CASELLARIO.md`,
  `README.md`, `CLAUDE.md`, `PROMEMORIA.md`, `LICENSE`, `LICENZA.md`, `prove/`, `.github/workflows/pagine.yml`.

## v0.4.0 · 2026-11-04 · Il giro si scrive come si legge il casello, e c'è la versione per il telefono

- **Un solo giro per sottozona**, dall'inizio alla fine: il programma riempie le caselle come le righe di un libro, da
  sinistra a destra e dall'alto in basso (fila 1 di ogni modulo, poi fila 2…). Per riordinare basta spostare le righe.
- Nuove parole nel giro: `FINE STRISCIA`, `FINE FILA`, `STRISCIA VUOTA`. Una casella larga che non entra alla fine
  di una striscia passa intera alla striscia dopo.
- «Sei qui»: sotto il testo si vede la striscia dove si sta scrivendo, con la casella segnata. Tutte le strisce sono
  in ordine, fila per fila. Gli avvisi portano alla riga del giro.
- I file del formato vecchio (un testo per striscia) si aprono e diventano un giro: ogni casella resta al suo posto
  (provato su una zona vera: Excel identico, 1771 celle su 1771).
- **Telefono**: la cartella `sito/` è il programma pronto da mettere online, installabile sulla schermata Home, anche
  senza internet (la mappa no). Icona nuova. Il numero della versione si vede nel menu «Altro».

## v0.3.0 · 2026-11-04 · Prima versione del programma

- Un file unico che si apre nel browser, anche senza internet.
- Sottozone (per esempio A e B), ognuna con il suo comune e i suoi moduli: Ala A, Casello (91), Ala B (33), 4 file.
- Scrittura veloce: `VIA DEI TIGLI: 1..15, 14..2`, `35A (2)` (casella larga due), `20G..20M` (lettere senza J e K),
  `vuota`, cascine senza civico, `COMUNE:`, `CONFINE:`, `?` per le cose da controllare.
- La striscia colorata come quella vera, con il conto delle caselle e il punto dove finisce ogni foglio.
- Ogni via ha il suo colore, diverso dalle vie vicine; si può cambiare.
- Mappa: tocchi una casella o scrivi una via e la vedi su Google Maps (solo via, civico e comune).
- Elenco delle vie del comune: si incolla o si scarica da OpenStreetMap; suggerisce i nomi mentre scrivi e segnala quelli
  che non ci sono. Segnala anche i civici scritti due volte.
- **Crea Excel** con le misure del modello, controllate una per una anche aprendo il file in Excel: colonne, righe,
  margini, A4 orizzontale, carattere Arial 10. Un foglio per sottozona, un'area di stampa per modulo.
- Interruzione di pagina ogni 22 caselle (in Excel un A4 ne tiene 22) e nome della via ripetuto su ogni pezzo di
  striscia.
- Salvataggio automatico nel browser, «Salva file» e «Apri» per portarlo su un altro dispositivo, importa ed esporta
  come testo, esempio con vie inventate.

## v0.2.0 · 2026-11-04 · Studiati le foto e il modello Excel

- Guardate le foto di un casello vero e il modello Excel bianco: com'è fatto il casello, le misure delle strisce
  (1,244 cm per casella, 0,98 cm + 0,69 cm di altezza), i colori per via, come si stampa.
- Le foto e il modello restano sul PC, in `dati/`, fuori da GitHub.

## v0.1.0 · 2026-11-04 · Nasce il progetto

- La cartella del progetto, con le regole di base: che cosa serve, come si lavora, quali dati restano privati.
