# Casellario Digitale (prima Casellino)

Progetto di Garadron (Emmanuel), nato il 4 novembre 2026. Si parla e si scrive in italiano, semplice e senza gergo; il
codice e i suoi commenti sono in inglese. Valgono le Regole Mondiali (le preferenze generali di Garadron).
Tipi di progetto per le Regole Mondiali (17 novembre 2026): **tutti**, **programma** (una pagina e un'app) e
**account** (gli account degli utenti).

## Che cosa serve

Garadron fa il postino. Ogni zona ha un mobile a caselle dove si smista la posta: il **casellario** (il modulo grande,
91 caselle per fila) e l'**ala** o **aletta** (il modulo piccolo, 33 caselle per fila), ognuno con 4 file (ripiani). Sotto
ogni fila c'è una striscia di carta con i civici e le vie. Come si dice tra colleghi (Garadron, 3 dicembre 2026): «il
casellario della 2A» è tutta la sottozona, ala compresa; «è nel casellario, non nell'ala» è il modulo grande; «i
casellari» sono la A e la B di una zona.

Il Casellario Digitale è il programma che aiuta a scrivere il giro e crea il **file Excel delle strisce da stampare**. Deve servire a
tutti i postini, non solo alla zona di Garadron.

## Le regole

- **Le parole**: nel repository non si nomina mai l'azienda per cui lavora Garadron, né le sue sigle e i suoi nomi
  dei ruoli. Dal 3 dicembre 2026 (v0.57.0) il mobile si chiama **casellario** anche nel programma pubblico, e il
  programma **Casellario Digitale** (Garadron: «Non si può più chiamare casello [...] Aggiorniamo la parola casello e
  casellino in casellario»); prima era «casello» e «Casellino» (v0.5.0). Restano com'erano, per non rompere niente:
  l'indirizzo del sito e del repository (`casellino`), il server, l'email del supporto, i nomi interni nel codice e la
  parola `casello` dentro i lavori salvati (il programma legge sia «casello» sia «casellario» nel giro).
- **Le vie, i civici e i nomi delle persone sono dati di lavoro.** Le foto, l'Excel di partenza e ogni nome vero stanno
  in `dati/`, che non va mai su GitHub. Nel codice, negli esempi, nei messaggi dei commit e nelle Release solo vie e
  civici inventati. Il repository è **pubblico**: prima di ogni commit si lancia `python tools/controllo_privacy.py`, che si ferma se trova una parola vietata (l'elenco è privato, in `dati/parole_vietate.txt`); il commit si fa solo se il controllo passa (`python tools/controllo_privacy.py && git commit ...`).
- I punti aperti del programma stanno in [PROMEMORIA.md](PROMEMORIA.md); quelli della zona di Garadron in
  `dati/PROMEMORIA-privato.md`. Si leggono tutti e due all'inizio di ogni sessione.
- Ogni versione va in [CHANGELOG.md](CHANGELOG.md). Licenza: PolyForm Noncommercial con un permesso in più per chi
  smista la posta ([LICENSE](LICENSE), [LICENZA.md](LICENZA.md)). Ogni versione ha la sua prova con data
  (OpenTimestamps) in `prove/`.

## Le decisioni di Garadron

- **Le misure del modello bianco non si toccano mai**: né larghezza né altezza delle caselle, né il foglio. Sono
  scritte in `app/src/xlsx.js` (GEOMETRY) e controllate da `tests/verifica_misure.py`. Ogni modifica all'Excel si prova
  anche con `tools/prova_in_excel.ps1`.
- **L'ordine di lettura, sempre**: il casellario si segue da sinistra a destra e dall'alto in basso, come un libro. Il
  livello 1 è quello in alto, il 4 quello sulla scrivania. Fila 1 di ogni modulo da sinistra a destra (ala A, casellario,
  ala B), poi fila 2, e così via. Dentro una casella prima il civico sopra e poi quello sotto, prima quello a sinistra
  e poi quello a destra. Per questo il giro di una sottozona si scrive in un testo solo, dall'inizio alla fine.
- Una zona di solito ha un casellario e un'ala. Una zona grande può avere due sottozone (A e B) fatte a giorni alterni;
  la sottozona più grande può finire nel casellario dell'altra, sull'ultima fila. Le caselle vuote nelle strisce di oggi
  sono volute; le caselle libere del modello si possono usare.
- Il programma è **una pagina che si apre nel browser** (`Casellino.html`, file unico) e funziona anche **sullo
  smartphone** (cartella `sito/`, online con GitHub Pages, installabile sulla schermata Home).
- **Niente a pagamento**: si cercano sempre alternative gratuite.
- **L'account** (v0.11.0, come nel Ricettario): server suo in `server/`, Cloudflare Worker `casellino` con database D1
  `casellino` (Europa), piano gratuito, separato dal Ricettario. La pagina resta su GitHub Pages e parla con il server
  con un gettone (`Authorization: Bearer`), senza cookie. La chiave `SEGRETO` sta solo su Cloudflare e, per non
  perderla, in `dati/segreto-server.txt`: se si perde, nessuno può più entrare con la sua password.
- **La password dimenticata si cambia con un codice per email** (Garadron, 11 novembre 2026; dal 16 novembre è l'unico
  modo): le email partono
  gratis da un Gmail nuovo solo per Casellino, con il programmino `tools/posta-google.gs` (copia con la chiave in
  `dati/posta-google.gs`; chiave e indirizzo su Cloudflare come `POSTA_SEGRETO` e `POSTA_INDIRIZZO`).
- **Gli account come in tutte le app** (Regola Mondiale del 16 novembre 2026, aggiornata lo stesso giorno): email
  obbligatoria e una sola per account, si entra con nome utente o email, niente codice di recupero (solo il codice per
  email), password più usate rifiutate, Supporto anche senza account (`/api/supporto`, al Gmail di Casellino con il
  «rispondi a»), informativa sulla privacy in `app/privacy.html` (si aggiorna, con la data, quando cambiano i dati
  raccolti o i servizi usati).
- **Si entra sempre con l'account** (Garadron, 26 novembre 2026: «Deve sempre loggare»), v0.49.0. Dal 30 novembre 2026
  è anche la Regola Mondiale «Il login è la prima pagina»: senza accesso il Casellario Digitale mostra solo il
  riquadro d'accesso, perché i giri sono dati di lavoro e su un telefono o un computer in comune non li deve vedere
  nessun altro. Il lavoro tenuto sul dispositivo dopo «Esci» lo ritrova solo lo stesso account. L'anteprima per
  l'azienda resta senza accesso.
- **Le novità** (Garadron, 26 novembre 2026): ogni versione con qualcosa di nuovo da vedere aggiunge in cima a `NEWS`
  (`app/src/ui.js`) una o due righe essenziali; compaiono una volta sola appena si entra, e restano in «🆕 Novità».
- **Le condizioni d'uso si accettano una volta** (Regola Mondiale del 28 novembre 2026), v0.51.0: **dai 18 anni**,
  perché il Casellario Digitale è un'app di lavoro. Le condizioni sono in `app/condizioni.html`; la versione è `TERMS` in
  `app/src/ui.js` e in `server/src/worker.js` (vanno cambiate insieme, e solo per un cambiamento importante, con
  `TERMS_CHANGES` che dice che cosa è cambiato). Le carte in regola: `docs/CARTE-IN-REGOLA.md`.
- **Il tutorial tiene con sé** (Regola Mondiale del 30 novembre 2026), v0.52.0: ogni pagina che parla di un tasto
  vero lo dice in `TARGETS` (`tools/tutorial.py`); la prova in Edge è `tests/prova_tutorial_edge.py`.
- **Il centro** (Garadron, 3 dicembre 2026, detto nella chat di Archivista), v0.54.0: i casellari finiti di tutte le
  zone si mandano al centro; ruoli postino, caposquadra, direttore, dati solo con un codice di chi sta sopra (il
  direttore lo riceve dall'autore: `tools/codice_direttore.py`). **Decide il postino** (Garadron, 3 dicembre 2026, v0.56.0):
  i capi di solito chiedono le modifiche con un messaggio; correggono solo per aiutare (la correzione arriva come
  avviso e il postino sceglie) o preparano una zona senza postino, che chi arriva prende. Il suo lavoro non si
  sovrascrive mai da solo. La qualità (MQ) per ora resta fuori.
- **Le foto di citofoni e cassette, sbloccate nella versione di prova** (Garadron, 11 dicembre 2026: «visto che siamo
  comunque nella versione di prova, sblocca le foto»), v0.63.0: solo sul dispositivo, per account, mai lette dal
  programma. Nella versione per l'azienda resta da chiedere il suo sì sulla privacy.
- **La zona baricentrica** (Garadron, 11 dicembre 2026), v0.63.0: due maniere da scegliere, la banda sopra come nelle
  linee guida aziendali o i civici colorati chiari come nel suo ufficio (la riga delle vie resta del suo colore); il
  colore di ogni zona lo sceglie l'ufficio.
- **Le icone** (v0.51.0, skill `unslop`): nell'interfaccia le emoji si scrivono come sempre, ma `app/src/icone.js` le
  disegna come icone a linea (Lucide). Un'emoji nuova senza disegno resta emoji: va aggiunta lì.
- **La proposta all'azienda** (Garadron, 12 novembre 2026): un'anteprima privata con i colori, il logo, le parole e
  il nome ufficiale del programma scelti per l'azienda (`python tools/build.py --anteprima`, tutto in
  nella cartella `Proposta per l'azienda/`, mai su GitHub). Il programma pubblico resta il Casellario Digitale, senza il nome, il logo e i colori dell'azienda, finché
  l'azienda non dà il suo sì per iscritto.
  Garadron, 24 novembre 2026: il Casellario Digitale diventerà l'app ufficiale che presenta all'azienda come suo progetto; a ogni
  novità importante si aggiornano anche documentazione, slide, mappa concettuale e anteprima della proposta.
- La mappa per ora mostra un indirizzo alla volta su Google Maps; il percorso intero verrà dopo (gratis, OpenStreetMap).

## Come si lavora

1. Guardare le foto e capire com'è fatto il casellario: quante caselle, in che ordine, come si dividono i civici (pari e
   dispari, intervalli, numeri con lettera o barra).
2. Proporre a Garadron, in poche righe, come funziona una novità, prima di scriverla.
3. Costruirla un pezzo alla volta, provando il file Excel stampato con lui.
