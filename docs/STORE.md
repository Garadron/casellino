# La scheda dello store (Google Play e App Store)

Preparata il 4 dicembre 2026 (giro di Archivista, richiesta di Garadron: «crea tutto quello che serve per pubblicare le
app sia su Android che su iOS»). **Non è pubblicato niente**: si pubblica solo dopo il collaudo
([COLLAUDO.md](COLLAUDO.md)), la prova di Garadron e dei tester, e il suo sì.

## L'app

| Voce | Valore |
|---|---|
| Nome | Casellario Digitale |
| Pacchetto (Android) e Bundle ID (iOS) | `com.garadron.casellino` |
| Sviluppatore | Garadron (account personale Google Play; Apple: account da fare, 99 € l'anno) |
| Categoria | Produttività (Google Play) · Produttività (App Store) |
| Prezzo | Gratis, senza acquisti nell'app e senza pubblicità |
| Età | **18 anni** (è uno strumento di lavoro: condizioni d'uso) |
| Informativa sulla privacy | https://garadron.github.io/casellino/privacy.html |
| Condizioni d'uso | https://garadron.github.io/casellino/condizioni.html |
| Contatto | supporto.casellino@gmail.com |

## I testi

**Nome breve** (30 caratteri): Casellario Digitale

**Descrizione breve** (80 caratteri, Google Play) e **sottotitolo** (30, App Store):
- Google Play: «Scrivi il giro del casellario e stampa le strisce già pronte.»
- App Store: «Il giro e le strisce, pronte»

**Descrizione lunga:**

> Il Casellario Digitale aiuta chi smista la posta a scrivere il giro del casellario e a stampare le strisce delle
> caselle, sulle misure esatte del modello.
>
> - Scrivi il giro come si legge il casellario: da sinistra a destra e dall'alto in basso, una via per riga. Le
>   strisce si disegnano mentre scrivi, con un colore per ogni via.
> - Parti dalle foto delle strisce che hai già, o detta il giro a voce: l'app scrive una bozza e tu la controlli.
> - Il controllo delle anomalie ti mostra i civici fuori ordine e quelli ripetuti.
> - Le alette rosse e blu sui civici, i tratti delle zone che si dividono con i loro colori, il cartello da mettere
>   sopra il casellario.
> - Stampa in PDF ed Excel, su fogli A4, pronte da tagliare: ogni striscia dice dove va.
> - Il lavoro si salva da solo nel tuo account e lo ritrovi su ogni telefono e computer. Senza linea si lavora lo
>   stesso.
> - Il centro: i casellari finiti di tutte le zone in un posto solo, con i ruoli di postino, caposquadra e
>   direttore. Le modifiche le decide sempre chi la zona la conosce.
>
> I nomi di chi abita ai civici restano solo sul tuo dispositivo. Niente pubblicità, niente tracciamento, nessun dato
> venduto.

**Parole chiave** (App Store, 100 caratteri): `casellario,postino,strisce,giro,smistamento,civici,posta,caselle`

**Novità di questa versione:** si copiano le righe della versione dal [CHANGELOG](../CHANGELOG.md).

## Le immagini (in `docs/store/`)

| Che cosa | File |
|---|---|
| Icona Google Play 512×512 | `store/icona-512.png` |
| Icona App Store 1024×1024 (senza trasparenza) | `store/icona-1024.png` |
| Immagine in evidenza 1024×500 (Google Play) | `store/immagine-in-evidenza-1024x500.png` |
| Screenshot telefono Google Play (800×1560), giorno e notte | `store/screenshot/play-*.png` (8) |
| Screenshot iPhone 6,9" (1290×2796), giorno e notte | `store/screenshot/apple-*.png` (8) |

Si rifanno con `python tools/icone_store.py` e `python tools/screenshot_store.py` (dall'app vera, con l'esempio e
vie inventate). Per l'iPad: l'app è solo per iPhone finché non serve altro.

## Sicurezza dei dati (Google Play) e Privacy dell'app (Apple): le risposte

**Dati raccolti** (tutti legati all'account, nessuno usato per tracciare, nessuno condiviso con terzi, nessuno
venduto; tutti cifrati durante il viaggio, HTTPS; l'utente può cancellarli: «Elimina l'account» nell'app):

| Dato | Tipo (Google / Apple) | Perché | Obbligatorio |
|---|---|---|---|
| Nome utente | Informazioni personali: ID utente / Identificatori: ID utente | Account | Sì |
| Email | Informazioni personali: email / Informazioni di contatto: email | Password dimenticata, risposte del supporto | Sì |
| Il giro (vie e civici, nomi delle zone) | Altri contenuti generati dall'utente / Contenuti utente: altro | Funzionalità dell'app: salvare e ritrovare il lavoro | Sì |
| Punto di partenza del giro (indirizzo o posizione scelta) | Posizione approssimativa e precisa / Posizione | Funzionalità: la cartina del giro | No, facoltativo |
| Messaggi al supporto e segnalazioni (con la foto dello schermo, se la aggiunge) | Messaggi / Contenuti utente | Assistenza | No |

**Non raccolti:** i nomi di chi abita ai civici (restano solo sul dispositivo), le foto delle strisce (lette sul
dispositivo), contatti, dati finanziari, salute, cronologia, statistiche d'uso, identificatori pubblicitari.

**Servizi esterni** (scritti anche nell'informativa): Cloudflare (server e database, Europa), Gmail (le email
dell'app), OpenStreetMap, Nominatim e OSRM (la cartina: solo via, civico e comune), Google Maps (solo se si preme
«Apri in Google Maps»), jsDelivr e unpkg (programmi per la lettura delle foto e la cartina).

**Apple, «Tracciamento»:** No.

## Classificazione dei contenuti

Questionario IARC (Google) e Apple: nessuna violenza, nessun contenuto per adulti, nessun gioco d'azzardo, nessuna
chat tra utenti (i messaggi del centro sono tra colleghi dello stesso centro, entrati con un codice), nessun acquisto.
Esito atteso: per tutti (3+ / 4+). **L'età dell'app resta 18 anni** per le condizioni d'uso: su Google Play si
dichiara nel «Pubblico di destinazione» (18 e oltre), su Apple con l'età minima nelle informazioni dell'app.

## Note per chi controlla l'app

> Il Casellario Digitale si usa con un account. Account di prova: nome utente e password sono nel file privato
> `dati/account-prova-store.txt` (sul PC dell'autore: si copiano nella scheda al momento di mandare l'app in
> revisione, mai su GitHub). Dopo l'accesso: Altro → «Carica l'esempio» mostra un casellario già scritto. Tocca una
> casella nelle strisce per la sua scheda; «Stampa» prepara PDF ed Excel.

## Perché non è «solo un sito impacchettato» (Apple, regola 4.2)

- Funziona **senza linea**: i file dell'app sono dentro il pacchetto, il lavoro resta sul dispositivo e si salva
  appena la linea torna.
- **Condividi** con la condivisione del telefono (plugin Share); la fotocamera per le foto delle strisce; la posizione
  per il punto di partenza.
- Stampa vera: PDF ed Excel creati sul dispositivo.
- Da aggiungere prima di mandarla ad Apple, se la prima revisione lo chiede: le **notifiche** (gli avvisi del centro
  quando cambia un'aletta, idea già nei promemoria) e il **dettato** con il riconoscimento vocale del telefono.

## Il pacchetto

- **Android**: `mobile/android`, Capacitor 9, `targetSdk` 37. Il file da caricare è l'`.aab` firmato con la chiave di
  caricamento (`python tools/firma_android.py`: copia il sito nell'app, firma e mette il file in `dati/store/`). La chiave **non va mai su GitHub**: sta in
  `dati/store/` e Archivista ne tiene la copia.
- **iOS**: `mobile/ios`, pronto per Xcode. Si compila solo con un Mac: il Mac Mini arriva a fine dicembre, oppure
  **Codemagic** (piano gratuito, compila nel cloud su un Mac e carica su App Store Connect). Serve l'account
  sviluppatore Apple (Garadron lo fa questo mese, 99 € l'anno).
- **Test chiuso Google Play**: 12 persone per 14 giorni prima di poter pubblicare.
