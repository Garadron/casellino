# Punti aperti

Ogni punto resta qui finché Garadron non l'ha fatto o non ha risposto. I punti sulla sua zona sono in
`dati/PROMEMORIA-privato.md` (fuori da GitHub).

## Da fare


0. **Provare il dettato sul telefono** (v0.48.0) su una fila della sua zona, in silenzio: dire quali frasi capisce
   male o quali parole preferisce, e le si aggiunge.
0. **Un'idea da ricordare** (Garadron, 26 novembre 2026): «mi devo ricordare una cosa, mi sono dimenticato, che
   potremmo magari pure aggiungere». Chiedergliela alla prossima sessione.
0. **Prima di proporre il Casellario Digitale all'azienda: un parere sul contratto** (Archivista per Garadron, 24 novembre 2026).
   Un programma fatto da un dipendente può essere del datore di lavoro (art. 12-bis legge 633/1941): le domande da
   fare a un avvocato o all'ufficio legale del sindacato sono nella cartella privata della proposta («Prima di
   proporlo - il contratto e i diritti.md»). Fino alla risposta si mostra, non si consegna.
0. **Il programmino di Google** (il server è pubblicato dal 25 novembre 2026): Garadron lo aggiorna con
   `dati/posta-google.gs` come nuova versione, perché le risposte del Supporto tornino a chi ha scritto, e lo
   rinomina «Posta di Casellino». I passi sono nella chat del 25 novembre 2026.
1. **Prova di stampa** del PDF (A4 orizzontale, «dimensioni reali / 100%») appoggiata alle caselle del mobile vero:
   larghezza delle caselle, caselle oblique, colori scuri. Se non combacia, si aggiunge una regolazione della larghezza
   nel PDF (proposta, non fatta).
2. Completare le prove con data: ogni tanto `python tools/prova_con_data.py --aggiorna prove/impronte-v<versione>.txt`
   (la conferma arriva da sola, gratis) e salvare.
3. **Guida privata con le foto vere** pronta: `dati/Guida foto - zona 2 (privata).pdf`, da mandare ai colleghi (non
   pubblicarla: logo, indirizzo del centro, targa). Garadron dice se la guida pubblica resta con i disegni.
4. **La proposta all'azienda** (3 dicembre 2026): i testi per le caselle della piattaforma delle idee sono nella
   cartella privata («Testi per la piattaforma delle idee.md»), da correggere insieme; si inviano solo dopo il parere
   (punto qui sopra). Garadron dice il nome esatto del ruolo della qualità («MQ») e, se può, copia le caselle del
   modulo. Documentazione, slide e mappa concettuale sono ancora alla v0.41.0: si rifanno con il centro, i
   nominativi, il tutorial e le condizioni appena i testi sono decisi.
5. **Il centro da provare** (v0.54.0): per creare un centro di prova, `python tools/codice_direttore.py "Nome
   Cognome"` dà il codice da direttore; poi Altro → 🏢 Il centro. Garadron dice se i ruoli e le correzioni vanno bene:
   li fa provare ai suoi capi. **Chi riceve i codici da caposquadra, direttore e qualità** si decide dopo, con
   l'azienda: sono i suoi elenchi a dire chi ha quale ruolo (Garadron, 3 dicembre 2026). Fino ad allora i codici li dà
   l'autore. **Idea di Garadron (4 dicembre 2026): i codici dei posti.** Un codice parlante per ogni posto del
   centro: la sigla del centro, poi 00 per l'ufficio (001 direttore, 002 caposquadra, 003 qualità), 01-13 le zone,
   14-16 le linee mercato, 17-26 le linee business. Proposta di Claude, in attesa del sì: l'account resta della
   persona, il codice è del posto (il casellario appartiene alla zona e passa a chi arriva), l'invito usa e getta si fa
   per un posto preciso; la matricola no, finché l'azienda non dà il suo accesso aziendale. Da chiedere: se il centro
   ha già un codice ufficiale da usare come sigla.
6. **Il corso di formazione** (3 dicembre 2026), nella cartella privata della proposta: da leggere (con i quiz e il
   test finale), da ascoltare e video, 9 capitoli, 13 minuti più i quiz. Garadron lo guarda e dice che cosa cambiare;
   si rifà con `fai_corso.py --da-capo` a ogni versione nuova che cambia qualcosa di visibile. Nel corso gli esempi
   sono inventati, come nei libri di scuola. Accanto, nella cartella privata, la sintesi del progetto in una pagina e
   il video di due minuti (`fai_sintesi.py`, `fai_video_breve.py`).
7. **Le foto di citofoni e cassette** (v0.55.0): bloccate finché l'azienda non dà il suo sì sulla privacy; i
   nominativi scritti a mano restano solo sul dispositivo. Quando si sbloccano: le foto nello spazio del centro, la
   lettura dei nominativi, la data dell'ultima foto, il ruolo della qualità.
8. **Segnali sui civici e avvisi** (idea di una ex direttrice, 4 dicembre 2026, in attesa del sì di Garadron): come le
   alette di carta, un segnale sul civico, blu per la posta da inoltrare e le ditte chiuse, rosso per i pericoli (per
   esempio un cane), più le cassette da vuotare e quelle modulari; si vedono nelle strisce e si stampano. Quando un
   civico riceve un segnale nuovo, il postino della zona riceve un avviso per aggiornare l'aletta. Privacy: i pericoli
   riguardano il civico e possono andare nel centro; quello che riguarda persone o ditte resta sul dispositivo.

## Più avanti (solo cose gratuite)

1. Lettura delle foto (v0.40.0 all'83% sulle 6 strisce di prova, era al 59%): trovare la striscia anche senza rettangolo o con
   tanto mobile intorno, le caselle doppie con numeri piccoli, lo scritto a mano. Più strisce di prova con i numeri
   giusti (in `dati/prova-lettura/`) aiutano a misurare.
2. Note dal telefono: il bot non le mette nel repository pubblico (giusto); se servono note solo per Casellario Digitale, un
   repository privato apposta per le note.
