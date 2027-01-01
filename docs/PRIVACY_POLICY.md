# Informativa sulla Privacy — Heardle.it

> **BOZZA DA COMPLETARE E VERIFICARE — non pubblicare come informativa
> definitiva finché non sono stati completati i campi indicati e verificati i
> servizi, i cookie e i consensi effettivi.** Questo testo è una bozza
> informativa tecnica e non costituisce consulenza legale.
>
> Ultimo aggiornamento: 1 gennaio 2027.

## 1. Titolare del trattamento

Il sito e il progetto sono identificati con il nome **Heardle.it**.

- **Titolare:** [DA COMPLETARE: nome e cognome o ragione sociale completa e
  forma giuridica. “Heardle” è il nome del progetto, non un'identificazione
  legale sufficiente.]
- **Indirizzo postale:** [DA COMPLETARE: indirizzo completo del titolare.
  `https://heardle.it/` è l'indirizzo del sito, non un indirizzo postale.]
- **Contatto privacy:** [DA VERIFICARE: `heardleita@gmail.com`]
- **Sito:** [https://heardle.it/](https://heardle.it/)

## 2. Ambito e dati trattati

Questa informativa riguarda l'uso di Heardle.it, dei giochi e delle relative
funzioni. La [Cookie Policy](./COOKIE_POLICY.md) descrive separatamente cookie
e tecnologie di archiviazione sul dispositivo.

### Dati del profilo e della classifica

Per partecipare al gioco giornaliero il client crea un identificativo casuale
e salva nel database Firebase il profilo di gioco. Il codice utilizza
nickname, identificativo, punteggio e timestamp di aggiornamento. Il nickname
è scelto dall'utente; si consiglia di usare uno pseudonimo e di non inserire
dati personali o informazioni sensibili. La classifica legge i profili dal
database e mostra i punteggi/nickname. La possibilità di leggere tutti i
profili dipende dalle regole del database, che devono essere verificate dal
titolare.

### Progressi e dati sul dispositivo

Il browser conserva informazioni necessarie a mantenere lo stato della
partita, come data, tentativi, risposte e progressi, oltre a identificativo e
preferenze tecniche. L'applicazione usa `localStorage`; non è stata individuata
una scadenza generale per questi dati. L'utente può cancellarli dalle
impostazioni del browser, perdendo i progressi locali.

### Query e contenuti musicali

Quando si usa la ricerca, il testo digitato e i parametri necessari alla
ricerca vengono inviati a Spotify. Il sito comunica inoltre con Spotify,
SoundCloud e un proxy audio ospitato su Render per ricerca, metadati e
riproduzione. I dati raccolti e conservati da questi fornitori sono regolati
dalle rispettive informative.

### Dati tecnici

Il caricamento della pagina, di script, player e contenuti esterni comporta
richieste ai rispettivi fornitori. Questi possono ricevere dati tecnici quali
indirizzo IP, informazioni sul browser e dettagli della richiesta. Tipi di
log, retention e ulteriori destinatari non sono ricostruibili dal solo codice
e sono [DA VERIFICARE] con i fornitori.

## 3. Finalità e basi giuridiche

Le basi giuridiche sotto riportate sono una proposta da confermare dal
titolare rispetto alle modalità effettive del servizio.

| Finalità | Dati principali | Base giuridica da confermare |
| --- | --- | --- |
| Fornire i giochi, mantenere il profilo e registrare il punteggio | Nickname, identificativo, punteggio, timestamp | Esecuzione del servizio richiesto (art. 6(1)(b) GDPR), se applicabile; verificare necessità e modalità di accesso. |
| Salvare progressi e preferenze sul dispositivo | Stato di gioco e chiavi tecniche in `localStorage` | Funzionalità richiesta dal gioco; verificare l'eventuale esenzione dal consenso per ciascuna tecnologia di memorizzazione. |
| Ricercare e riprodurre i brani richiesti | Query, identificativi e metadati dei brani | Fornitura della funzione richiesta dall'utente; dettagli e basi presso i provider da verificare. |
| Misurare l'utilizzo del sito | Eventi analytics e dati tecnici | [DA VERIFICARE]. Se gli strumenti non sono strettamente necessari, configurare e raccogliere il consenso preventivo richiesto. |
| Mostrare pubblicità | Dati tecnici e identificatori eventualmente usati dai partner pubblicitari | [DA VERIFICARE]. Per strumenti non necessari, configurare e raccogliere il consenso preventivo richiesto. |
| Sicurezza e funzionamento dell'infrastruttura | Dati tecnici e log dei provider | [DA COMPLETARE: finalità, base giuridica, necessità e retention applicabili]. |

Nel sorgente sono inclusi script Google Analytics, SoundCloud e TheMoneytizer,
oltre a Firebase Analytics quando configurata. CookieYes è presente come
strumento di consenso, ma la sola presenza dello script non dimostra che
analytics e pubblicità siano bloccati prima del consenso. L'effettiva
configurazione e il comportamento devono essere verificati prima della
pubblicazione.

## 4. Natura del conferimento

Il nickname è richiesto dal flusso di gioco per creare o usare il profilo e
mostrare il punteggio. Le informazioni di partita vengono salvate sul
dispositivo per mantenere i progressi. Le richieste a Spotify avvengono quando
si usa la ricerca. Il consenso a eventuali strumenti non necessari deve
restare libero e revocabile; il titolare deve confermare che il gioco resti
utilizzabile quando tali strumenti sono rifiutati.

## 5. Modalità del trattamento e sicurezza

Il client invia i dati del profilo a Firebase Realtime Database e interroga
servizi esterni per musica, analytics e pubblicità. Le informazioni di gioco
sono inoltre conservate localmente nel browser.

Le regole di accesso Firebase, la regione del database e le misure di sicurezza
configurate presso i fornitori non sono contenute nel repository. Sono
[DA VERIFICARE] dal titolare; questa bozza non attesta specifiche misure di
cifratura, controllo accessi o sicurezza dei provider.

## 6. Destinatari e fornitori

In base al codice, i dati o le richieste possono coinvolgere:

- **Google/Firebase:** database Realtime Database e, se configurata, Firebase
  Analytics;
- **Spotify:** API, ricerca, metadati e player;
- **SoundCloud:** API/player e contenuti incorporati;
- **Render:** proxy audio;
- **CookieYes:** strumento di gestione del consenso;
- **TheMoneytizer:** script pubblicitari;
- **GitHub Pages:** hosting statico e distribuzione del sito;
- **WhatsApp:** solo se l'utente attiva la condivisione.

Ruolo privacy, accordi, subfornitori e accesso effettivo ai dati sono
[DA VERIFICARE] nei contratti e nelle configurazioni. La presenza di un servizio
non basta a stabilire se sia responsabile del trattamento o titolare autonomo.

## 7. Trasferimenti fuori dallo Spazio Economico Europeo

Regioni di trattamento, subfornitori e meccanismi di trasferimento
internazionale non sono determinabili dal repository. Il titolare deve
verificare i servizi effettivamente utilizzati, gli accordi applicabili e le
garanzie previste prima di indicare se avvengono trasferimenti fuori dallo
Spazio Economico Europeo.

## 8. Periodi di conservazione

Il titolare ha indicato che un job esterno Firebase elimina i profili dopo una
settimana di inattività. Il job non è presente nel repository: la regola, il
criterio di inattività e la cancellazione di backup/copie sono
**[DA VERIFICARE]**. Nel codice `timestamp` viene scritto alla creazione del
profilo e aggiornato in alcune operazioni sul punteggio, non a ogni visita.

I dati salvati in `localStorage` restano sul dispositivo fino a
sovrascrittura, rimozione da parte dell'applicazione o cancellazione da parte
dell'utente; non è impostata una scadenza generale. I tempi di conservazione
di log, dati analytics, cookie e dati dei provider sono
**[DA COMPLETARE]** con i rispettivi fornitori.

## 9. Diritti dell'interessato

Nei casi previsti dal GDPR, è possibile chiedere al titolare accesso,
rettifica, cancellazione, limitazione del trattamento, portabilità e
opposizione, nonché revocare il consenso in qualsiasi momento, senza
pregiudicare la liceità del trattamento precedente alla revoca. Per esercitare
i diritti: [DA VERIFICARE: `heardleita@gmail.com`].

È possibile proporre reclamo al [Garante per la protezione dei dati
personali](https://www.garanteprivacy.it/).

## 10. Cookie e modifiche

Per i dettagli su cookie e strumenti simili consulta la
[Cookie Policy](./COOKIE_POLICY.md). La configurazione effettiva dei cookie e
della CMP deve essere verificata prima della pubblicazione.

Il titolare può aggiornare questa informativa. In caso di modifiche
sostanziali, la versione aggiornata sarà resa disponibile su questa pagina.

## Riferimenti

- [Regolamento (UE) 2016/679 — GDPR](https://eur-lex.europa.eu/eli/reg/2016/679/oj)
- [Garante — Cookie](https://www.garanteprivacy.it/temi/cookie)
- [Garante — Linee guida cookie e altri strumenti di tracciamento](https://www.garanteprivacy.it/home/docweb/-/docweb-display/docweb/9677876)

