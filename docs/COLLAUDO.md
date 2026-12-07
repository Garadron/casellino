# Collaudo del Casellario Digitale

Regola Mondiale «Prima di pubblicare, il collaudo» (Emmanuel, 27 novembre 2026, nata nella chat di Archivista):
nessuno store e nessun test aperto senza queste otto voci; poi la prova di Garadron sul suo telefono e dei tester
(test chiuso di Google Play: 12 persone per 14 giorni), e si pubblica solo con il suo sì.

## v0.61.1 · 7 dicembre 2026 · il telefono lento e senza linea, il giorno morbido

| # | Voce | Esito |
|---|---|---|
| 1 | Prove automatiche, compreso il tutorial | ✅ Tutte: motore (52), pagina, anteprima, accesso, server, centro, centro nella pagina, account nella pagina (con la prova nuova della risposta persa), tutorial e foto nel browser vero, i colori del giorno (`tests/prova_colori_giorno.py`). |
| 2 | Giorno e notte | ✅ Il giorno rifatto morbido (fondo 0,67, riquadri 0,76, ogni scritta almeno 4,5:1, misurati); guardati gli screenshot di computer, telefono, tutorial e anteprima; rifatti i 16 screenshot degli store. ⏳ Il telefono vero di Garadron. |
| 3 | Senza linea si lavora; quando torna si salva | ✅ **Provato sul sito vero** (`tests/collaudo_telefono.py`, telefono con linea 3G e senza linea, account di prova): senza linea l'app si apre, il lavoro c'è, una modifica resta sul telefono e, quando la linea torna, si salva nell'account. Trovato e sistemato: dopo una risposta persa (l'app chiusa subito dopo una modifica) lo stesso telefono si sentiva dire «cambiato da un altro dispositivo». ⏳ La modalità aereo sul telefono vero. |
| 4 | Account | ⏳ Resta solo il codice per email, che aspetta l'aggiornamento del programmino di Google da parte di Garadron. |
| 7 | Veloce anche su un telefono lento | ✅ Sul sito vero, linea 3G e il lavoro del processore contato 4 volte (un telefono lento): prima apertura 2,8 s, entrata 0,8 s, strisce dopo una riga 0,3 s, riapertura 0,8 s, senza linea 0,7 s; nessuna pagina bloccata. Prima della v0.61.1 la riapertura era 6,1 s: ora la pagina si apre dalla copia del telefono. ⏳ La conferma sul telefono vero. |

Il rallentamento del processore simulato da Edge senza finestra, su questo PC, non è affidabile (la stessa apertura
da 5 a 65 secondi): per questo la prova conta il lavoro del processore alla velocità del PC, per quattro.

## v0.60.1 · 4 dicembre 2026 · il pacchetto Android

- Il pacchetto `.aab` firmato con la chiave di caricamento c'è: `dati/store/Casellario Digitale 0.60.1.aab`
  (`python tools/firma_android.py`), pacchetto `com.garadron.casellino`, `targetSdk` 37, la versione presa dal
  registro.
- **Provato su un telefono Android virtuale** (l'emulatore, Android recente): l'app si apre sulla pagina d'accesso
  senza errori, si entra con l'account di prova sul server vero, compaiono le novità. Voce 2 e 4: ✅ anche nell'app.
- Restano: il telefono vero di Garadron, senza linea in modalità aereo, la velocità, il Mac per iOS.

## v0.60.0 · 4 dicembre 2026 · il primo collaudo, per il pacchetto degli store

| # | Voce | Esito |
|---|---|---|
| 1 | Prove automatiche, compreso il tutorial | ✅ 52 prove del motore, la pagina, l'anteprima, l'accesso, il server, il centro (con il server di prova), il tutorial e la lettura delle foto nel browser vero; l'Excel ha le misure del modello (`tests/verifica_misure.py`). |
| 2 | Aperta davvero su telefono e computer, giorno e notte, senza errori | ✅ L'app online aperta in Edge da computer e da telefono: nessun errore nella pagina. 16 screenshot del telefono (giorno e notte) in `docs/store/screenshot/`, più computer e telefono delle novità (alette, tratti, cartello). ⏳ Da aprire sul telefono vero di Garadron, nel pacchetto Android. |
| 3 | Senza linea si lavora; quando torna si salva | ✅ Sul sito con il service worker; il lavoro resta sul dispositivo e parte appena la linea torna (prove della pagina). Nell'app degli store i file sono dentro il pacchetto. ⏳ Da provare sul telefono in modalità aereo. |
| 4 | Gli account dall'inizio alla fine; privacy e Supporto | ✅ Registrazione con la spunta delle condizioni (18 anni), entrata con nome o email, password dimenticata con il codice per email, esci, elimina l'account con la password (prove del server e della pagina); `/privacy` aggiornata il 4 dicembre; Supporto anche senza account. ⏳ Il codice per email aspetta l'aggiornamento del programmino di Google (nei promemoria). |
| 5 | Regole Mondiali dei programmi | ✅ Icona sua (sito, PC, app: icone Android e iOS), Condividi (nell'app con la condivisione del telefono), Metti l'app nella Home (nascosto nell'app degli store), tutorial con la prova che lo percorre, novità, giorno e notte. |
| 6 | Niente nomi veri, chiavi o segreti; permessi solo quelli che servono | ✅ Il controllo della privacy a ogni commit; nessuna chiave nel repository (le chiavi di firma sono escluse). Permessi Android: internet, posizione (solo per il punto di partenza), fotocamera (le foto delle strisce); iOS con le spiegazioni in italiano. |
| 7 | Veloce anche su un telefono lento | ⏳ Da misurare con il telefono simulato lento e sul telefono vero. |
| 8 | La scheda dello store pronta | ✅ `docs/STORE.md`: testi, icone 512 e 1024, immagine in evidenza, screenshot, link della privacy, risposte per «Sicurezza dei dati» e «Privacy dell'app», età 18, note per chi controlla con l'account di prova (credenziali solo in `dati/`). |

**Quello che resta prima di mandarla agli store:**
- ~~il pacchetto Android `.aab` firmato~~ fatto nella v0.60.1;
- il **dettato a voce dentro l'app**: il guscio di Android non ha il riconoscimento vocale del browser; l'app lo sa e fa dettare
  con il 🎤 della tastiera del telefono, che funziona. Più comodo con il plugin del riconoscimento vocale;
- iOS: compilare con un Mac (Mac Mini a fine dicembre, o Codemagic) e l'account sviluppatore Apple;
- le voci ⏳ qui sopra, poi la prova di Garadron e il test chiuso.

**Esito:** non ancora pronto per il test chiuso; pronto il progetto per Android e iOS e la scheda.
