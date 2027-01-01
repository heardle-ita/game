# Cookie Policy — Heardle.it

> **BOZZA DA COMPLETARE E VERIFICARE — non pubblicare come policy definitiva
> senza inventario runtime e verifica della configurazione CookieYes.** Questa
> analisi statica non costituisce consulenza legale.
>
> Ultimo aggiornamento: 1 gennaio 2027.

## 1. Titolare

- **Titolare:** [DA COMPLETARE: nome e cognome o ragione sociale completa;
  “Heardle” è il nome del progetto e non basta a identificare legalmente il
  titolare.]
- **Indirizzo postale:** [DA COMPLETARE: indirizzo completo. `https://heardle.it/`
  è l'indirizzo del sito, non un indirizzo postale.]
- **Contatto:** [DA VERIFICARE: `heardleita@gmail.com`]
- **Sito:** [https://heardle.it/](https://heardle.it/)

## 2. Cosa sono cookie e tecnologie simili

I cookie sono piccoli dati memorizzati dal browser. Il sito può inoltre
utilizzare archiviazione locale, cache e contenuti incorporati. Queste
tecnologie possono essere utilizzate per funzionalità tecniche, analytics o
pubblicità; finalità e obblighi di consenso dipendono dalla loro effettiva
configurazione.

## 3. Inventario dei cookie

La scansione statica del repository non ha individuato nomi o durate di cookie
impostati direttamente dal codice dell'applicazione. Non sono stati esaminati
i cookie effettivi in un browser; script, player e iframe esterni potrebbero
impostarli a runtime. Perciò non è corretto riportare qui nomi, durata,
fornitore o categoria non verificati.

| Cookie effettivamente osservati | Esito |
| --- | --- |
| Nessun cookie individuale verificato staticamente | Inventario runtime da completare: nome, dominio, prima/terza parte, finalità, categoria, durata e modalità di consenso. |

Nel sorgente è presente lo script CMP CookieYes. La sua configurazione può
contenere informazioni non disponibili nel repository; va controllata insieme
alla rilevazione dei cookie prima e dopo le scelte di consenso.

## 4. Archiviazione locale e cache

Queste tecnologie non sono cookie; sono riportate separatamente perché
conservano informazioni sul dispositivo.

| Chiave o tecnologia | Informazioni e uso osservato | Scadenza nel codice |
| --- | --- | --- |
| `Game` (`localStorage`) | Stato della partita, data, tentativi, risposte e progressi. | Nessuna scadenza generale individuata; può essere sovrascritta o rimossa dall'app/utente. |
| `uid` e `user` (`localStorage`) | Identificativo locale e nickname del profilo di gioco. | Nessuna scadenza impostata sul dispositivo. |
| `heardle.dailyStreak` (`localStorage`) | Data e conteggio della serie giornaliera. | Nessuna scadenza generale individuata. |
| `serverDate`, `version`, `firstTime` (`localStorage`) | Data del servizio e preferenze/stato tecnico. | Nessuna scadenza generale; alcune chiavi possono essere aggiornate o rimosse dall'app. |
| Cache del service worker | Asset precache e cache runtime di immagini PNG same-origin (fino a 50 voci). | Eviction gestita dal browser; il codice limita il numero di immagini, non definisce una durata massima. |

La cancellazione dei dati del sito dalle impostazioni del browser può
azzerare i progressi o richiedere di reinserire il nickname.

## 5. Servizi esterni

Il codice include o richiama i seguenti servizi. La tabella descrive le
integrazioni individuate, **non** afferma che ciascun servizio installi uno
specifico cookie.

| Servizio | Uso osservato | Verifiche necessarie |
| --- | --- | --- |
| CookieYes | CMP caricata nell'HTML iniziale. | Cookie della CMP, durata, categorie e log del consenso. |
| Google Analytics / Firebase Analytics | Script Analytics nell'HTML e inizializzazione Firebase Analytics se configurata. | Cookie/identificatori, eventi, retention e blocco prima del consenso. |
| TheMoneytizer | Script pubblicitari nell'HTML e caricamento da un componente React. | Cookie/identificatori, partner, finalità, categorie CMP e trasferimenti. |
| Spotify | API, ricerca e player/embed. | Cookie o storage di API/player, momento di caricamento e consenso applicabile. |
| SoundCloud | Player API e iframe. | Cookie/storage del player e momento di caricamento. |
| Render | Proxy audio. | Log e dati di connessione trattati dal servizio. |

Google Analytics, SoundCloud e TheMoneytizer sono inclusi nel documento HTML
iniziale. Nel codice esaminato non è visibile una condizione che attenda il
consenso; è necessario verificare se CookieYes li blocca automaticamente. In
caso contrario, la configurazione e il caricamento dovranno essere adeguati
prima di raccogliere dati non necessari.

## 6. Gestione delle preferenze

Puoi aprire o modificare le preferenze dal pulsante **Gestisci preferenze
cookie** presente nel footer della home o in questa pagina web.

CookieYes è già integrato nel sito. L'effettivo funzionamento del pulsante e
la possibilità di rifiutare, scegliere categorie e revocare il consenso
devono essere testati nel browser con la configurazione di produzione.

Puoi anche gestire o cancellare cookie e archiviazione locale attraverso le
impostazioni del browser. Le procedure dipendono dal browser e dalla
piattaforma.

## 7. Controlli da completare prima della pubblicazione

1. Rilevare in browser pulito i cookie e gli storage prima del consenso,
   dopo rifiuto, dopo consenso per categoria e dopo revoca.
2. Registrare per ogni cookie effettivo nome, dominio, fornitore, finalità,
   categoria, durata e necessità del consenso.
3. Verificare che analytics, pubblicità e contenuti non necessari non
   effettuino richieste prima del consenso richiesto.
4. Verificare il pulsante CookieYes di questa pagina e quello nel footer
   dell'hub.
5. Completare identità legale, indirizzo e contatto del titolare.
6. Confermare provider, trasferimenti e retention con contratti e impostazioni
   dei servizi.

## Riferimenti

- [Garante per la protezione dei dati personali — Cookie](https://www.garanteprivacy.it/temi/cookie)
- [Garante — Linee guida cookie e altri strumenti di tracciamento, 10 giugno 2021](https://www.garanteprivacy.it/home/docweb/-/docweb-display/docweb/9677876)
- [Regolamento (UE) 2016/679 — GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj)

