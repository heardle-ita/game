# Analisi privacy tecnica — Heardle.it

> **Stato: analisi statica; non è una valutazione legale.** Le informazioni
> contrassegnate come da verificare richiedono conferma del titolare e, dove
> necessario, dei fornitori prima della pubblicazione definitiva.
>
> Analisi del repository al 1 gennaio 2027. Non sono stati ispezionati un
> browser con strumenti di rete, la configurazione CookieYes, la console
> Firebase, i contratti con i fornitori, i relativi log o le impostazioni DNS
> e hosting effettivamente attive.

## 1. Ambito e metodo

È stato esaminato il codice applicativo e di deploy presente nel repository.
La workflow `.github/workflows/deploy.yml` compila l'app e la pubblica su GitHub
Pages con il dominio `heardle.it`. Non è presente nel repository un backend
applicativo proprietario; il client comunica direttamente con Firebase,
Spotify e altri servizi esterni.

Il titolare ha indicato che l'infrastruttura Firebase è ospitata nell'UE e che
un job esterno elimina i profili dopo una settimana di inattività. Queste
informazioni non sono verificabili dai file presenti: regione, job, log,
backup e regole del database richiedono conferma nella console e nei contratti
dei fornitori.

## 2. Dati e flussi individuati

| Dati / flusso | Evidenza nel codice | Osservazioni |
| --- | --- | --- |
| Nickname, identificativo, punteggio e timestamp | `src/services/firebaseRealtime.ts`, `src/components/player/PlayerContainer.tsx` | Il client crea un UID casuale di 16 caratteri, lo salva nel browser e lo usa come chiave in `users/{uid}` su Firebase Realtime Database. Il nickname è scelto dall'utente. Il timestamp è scritto alla creazione e aggiornato da alcune operazioni sul punteggio. |
| Classifica | `src/components/player/Scoreboard.jsx` | La classifica legge il nodo `users/` e costruisce sul client l'elenco degli utenti prima di mostrarne le posizioni migliori. La visibilità effettiva dipende dalle regole Realtime Database, non presenti nel repository. Verificare se il client può leggere tutti i profili e se tale accesso è intenzionale. |
| Stato della partita | `src/components/player/GameContext.js` | L'oggetto `Game` in `localStorage` contiene data, tentativi/risposte, progressione e stato di completamento. La logica esaminata lo salva sul dispositivo; non è stato individuato un invio di questo oggetto completo al backend. |
| Identità e preferenze locali | `src/services/firebaseRealtime.ts`, `src/components/header/ModalContext.js`, `src/services/dailyStreak.ts`, `src/App.tsx` | Chiavi osservate: `uid`, `user`, `firstTime`, `version`, `Game`, `serverDate` e `heardle.dailyStreak`. Non è impostata nel codice una scadenza generale per `localStorage`; alcune chiavi sono rimosse o aggiornate in circostanze specifiche. |
| Brani del giorno e data comune | `src/services/dataService.ts`, `src/services/firebaseRealtime.ts`, `src/services/function.ts` | Metadati del brano sono ricercati via Spotify e possono essere salvati nel database condiviso sotto `songs/`. Il timestamp in `tmp/lastUpdated` è un dato di servizio condiviso, non un'attività individuale. |
| Ricerca musicale | `src/services/spotifyService.ts`, `src/services/dataService.ts`, `src/services/chronoService.ts` | Le query di ricerca, che possono includere testo digitato dall'utente e riferimenti a artista/titolo, sono inviate direttamente alle API Spotify. La conservazione lato Spotify non è determinabile dal client. |
| Audio e contenuti incorporati | `src/services/function.ts`, `src/components/music/MusicPlayer.tsx`, `src/services/dataService.ts` | Il codice usa Spotify, SoundCloud e il proxy `serverspotify.onrender.com`; le richieste verso servizi esterni possono esporre dati tecnici di connessione. Il comportamento e i log dei provider non sono verificabili staticamente. |
| Analytics e pubblicità | `public/index.html`, `src/services/firebase.ts`, `src/components/TheMoneytizerAd.tsx` | L'HTML carica CookieYes, Google Analytics (`G-CDLP5D6VT1`), SoundCloud Player API e script TheMoneytizer. Firebase Analytics è inizializzata nel servizio Firebase quando configurata. Nel codice esaminato non è visibile un gate applicativo che condizioni tali script al consenso; può esistere un blocco automatico CookieYes, da verificare in runtime. |
| Condivisione | `src/components/player/GameResult.tsx` | L'utente può aprire WhatsApp per condividere il risultato. Il trasferimento avviene quando l'utente attiva la funzione. |
| Cache del service worker | `src/service-worker.js` | Precaching degli asset di build e cache runtime di PNG same-origin (massimo 50 voci). Non è stata individuata una cache di dati di profilo o partita. Le risorse possono restare nella cache del browser fino a scadenza/eviction o cancellazione. |

Nel repository non sono stati trovati usi diretti di `document.cookie`,
`sessionStorage` o `indexedDB` nell'applicazione. Questo **non** dimostra
l'assenza di cookie o storage impostati dagli script e dagli iframe di terze
parti: serve una rilevazione nel browser. `spotifyService.ts` aggiunge inoltre
un header HTTP `Cookie` alle richieste Spotify; i browser normalmente
proteggono questo header e il codice non prova che venga impostato un cookie
del sito.

## 3. Servizi terzi rilevati

| Servizio | Uso osservato | Da accertare |
| --- | --- | --- |
| GitHub Pages | Hosting statico e deploy con dominio `heardle.it` | Log, tempi di conservazione, eventuale CDN/fornitori ulteriori e accordi applicabili. |
| Firebase / Google | Realtime Database, Firebase Analytics e data di servizio | Regione effettiva del database, regole d'accesso, DPA, log, trasferimenti, configurazione Analytics. |
| Spotify | Token, ricerca, dati dei brani e contenuti audio incorporati | Ruolo, dati di telemetria, retention, trasferimenti e condizioni applicabili alle API. |
| SoundCloud | Player API e iframe audio | Cookie/storage installati, categorie, durata e trasferimenti. |
| Render | Proxy audio Spotify | Dati di richiesta e log, retention, regione e subfornitori. |
| Google Analytics | Script con ID `G-CDLP5D6VT1`; anche Firebase Analytics via configurazione | Gate prima del consenso, eventi raccolti, retention, regione e trasferimenti. |
| TheMoneytizer | Script pubblicitari nell'HTML e componente React | Cookie/identificatori, profiling, partner, categorie CMP, trasferimenti e retention. |
| CookieYes | Script CMP caricato nell'HTML | Configurazione, log del consenso, categorie e blocco automatico prima del consenso. |
| WhatsApp | Link di condivisione attivato dall'utente | Informativa del provider e trattamento dopo l'apertura del servizio. |

La presenza di un fornitore nel codice non determina da sola il suo ruolo
privacy (responsabile, titolare autonomo o contitolare): va verificato nei
contratti e nelle impostazioni reali.

## 4. Cookie e consenso: punti non verificati

- Non è possibile produrre un inventario affidabile di cookie, nomi, durata o
  categorie dalla sola analisi statica.
- CookieYes è caricato, ma non sono incluse nel repository le sue
  configurazioni. Verificare da una sessione nuova se GA, Firebase Analytics,
  TheMoneytizer, Spotify e SoundCloud vengono bloccati prima del consenso e
  cosa accade dopo rifiuto, accettazione e revoca.
- Gli script Google Analytics, SoundCloud e TheMoneytizer sono inclusi
  nell'HTML iniziale senza un gate esplicito visibile nel sorgente. Non
  assumere che la CMP li blocchi correttamente senza una prova runtime.
- Eseguire una scansione in browser almeno prima del consenso, dopo rifiuto,
  dopo consenso selettivo e dopo revoca; includere cookie, local/session
  storage, richieste di rete, iframe e navigazione.

## 5. Conservazione e sicurezza: limiti dell'evidenza

Il titolare ha confermato una cancellazione esterna dei profili Firebase dopo
sette giorni di inattività. Nel codice non c'è il job di cancellazione: il
campo `timestamp` è creato con il profilo e aggiornato quando viene aggiornato
il punteggio, ma non a ogni visita. Confermare la definizione di inattività,
l'effettiva cancellazione, i backup e le copie presso i provider prima di
descrivere la regola come garantita.

Non sono presenti nel repository le regole Firebase né impostazioni di
autenticazione/autorizzazione verificabili. Dal client si osserva una lettura
del nodo `users/` per la classifica: verificare immediatamente l'accesso
effettivo e limitare i dati esposti a quelli necessari. Non è possibile
dedurre dal codice cifratura a riposo, retention dei log, controlli di accesso
server-side, procedure di incident response o misure contrattuali dei
fornitori.

## 6. Dati da completare prima della pubblicazione

1. Identità legale completa del titolare e indirizzo postale. Il brand
   “Heardle” e l'URL `https://heardle.it/` non identificano una persona o
   ragione sociale né costituiscono un indirizzo postale.
2. Conferma che `heardleita@gmail.com` sia il contatto per richieste privacy e
   che sia monitorato.
3. Conferma della regione Firebase, delle regole, dei provider con accesso ai
   dati e dei relativi accordi/trasferimenti.
4. Evidenza e specifica del job che cancella i profili dopo sette giorni,
   inclusi il criterio di inattività, backup e log.
5. Inventario cookie/storage runtime completo e classificazione/durata in
   CookieYes.
6. Test documentato del blocco preventivo e della revoca del consenso per
   analytics, pubblicità, embed e altri strumenti non necessari.
7. Tempi di conservazione e basi giuridiche definitivi per ciascuna finalità.
8. Verifica dei log e della retention di GitHub Pages, Spotify, SoundCloud,
   Google/Firebase, TheMoneytizer, CookieYes e Render.

## 7. Riferimenti normativi

- [Regolamento (UE) 2016/679 — GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj)
- [Garante per la protezione dei dati personali — Cookie](https://www.garanteprivacy.it/temi/cookie)
- [Garante — Linee guida cookie e altri strumenti di tracciamento, 10 giugno 2021](https://www.garanteprivacy.it/home/docweb/-/docweb-display/docweb/9677876)

