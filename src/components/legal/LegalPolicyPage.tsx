import "./LegalPolicyPage.css";
import CookiePreferencesButton from "./CookiePreferencesButton";

interface LegalPolicyPageProps {
  policy: "privacy" | "cookies";
  onBack: () => void;
}

function LegalPolicyPage({ policy, onBack }: LegalPolicyPageProps) {
  const isPrivacy = policy === "privacy";

  return (
    <main className="legal-page">
      <button className="legal-back" type="button" onClick={onBack}>
        ← Torna ai giochi
      </button>

      <article className="legal-document">
        {/*
        <p className="legal-status">
          Bozza informativa: le parti indicate come da completare o verificare
          richiedono conferma prima della pubblicazione definitiva.
        </p> */}
        <h1>{isPrivacy ? "Informativa Privacy" : "Cookie Policy"}</h1>
        <p className="legal-updated">Ultimo aggiornamento: 1 gennaio 2027</p>

        {isPrivacy ? (
          <>
            <section>
              <h2>1. Titolare del trattamento</h2>
              <p>
                Il progetto è identificato con il nome Heardle.it.{" "}
                {/* [DA COMPLETARE: nome e cognome o ragione sociale e indirizzo
                  postale del titolare]
                */ }
                . Per richieste privacy:{" "}
                <a href="mailto:heardleita@gmail.com">heardleita@gmail.com</a>.
                Sito: <a href="https://heardle.it/">heardle.it</a>.
              </p>
            </section>

            <section>
              <h2>2. Dati trattati</h2>
              <ul>
                <li>
                  Profilo di gioco: nickname scelto dall’utente, identificativo
                  casuale, punteggio e data di aggiornamento, conservati nel
                  database Firebase per la classifica.
                </li>
                <li>
                  Progressi e preferenze di gioco salvati nel browser tramite
                  archiviazione locale, inclusi tentativi, risposte, data del
                  gioco, progressione e serie giornaliera.
                </li>
                <li>
                  Testo cercato per identificare un brano, inviato ai servizi
                  Spotify quando si usa la ricerca.
                </li>
                <li>
                  Dati tecnici di connessione eventualmente trattati dai
                  fornitori di hosting, analytics, pubblicità, audio e
                  strumenti di consenso. Tipi e tempi dei relativi log devono
                  essere verificati presso i fornitori.
                </li>
              </ul>
              <p>
                Non inserire nel nickname informazioni personali o dati
                particolari. Il codice esaminato non mostra un sistema di
                autenticazione nominativo.
              </p>
            </section>

            <section>
              <h2>3. Finalità e basi giuridiche</h2>
              <ul>
                <li>
                  Erogare le partite, salvare nickname e punteggio e mostrare
                  la classifica: base giuridica e necessità contrattuale da
                  confermare in base alle modalità effettive di accesso.
                </li>
                <li>
                  Mantenere i progressi sul dispositivo: archiviazione locale
                  funzionale al gioco; necessità e regime di consenso da
                  verificare per ciascuna chiave.
                </li>
                <li>
                  Ricercare i brani richiesti: invio della query a Spotify per
                  fornire la funzione selezionata dall’utente.
                </li>
                <li>
                  Analytics e pubblicità: se non strettamente necessari,
                  richiedono la base giuridica e il consenso applicabili.
                  L’effettivo blocco prima del consenso deve essere verificato
                  nella configurazione CookieYes.
                </li>
              </ul>
              <p>
                Le basi giuridiche definitive e l’eventuale bilanciamento del
                legittimo interesse devono essere completati dal titolare.
              </p>
            </section>

            <section>
              <h2>4. Servizi esterni e destinatari</h2>
              <p>
                Il sito utilizza servizi Google/Firebase, Spotify, SoundCloud,
                CookieYes, TheMoneytizer e un proxy audio ospitato su Render.
                I contenuti incorporati o la condivisione volontaria possono
                inoltre coinvolgere Spotify, SoundCloud, WhatsApp o altri
                servizi scelti dall’utente. Ruoli, accordi, regioni di
                trattamento e trasferimenti internazionali non sono
                determinabili dal solo codice e devono essere verificati.
              </p>
            </section>

            <section>
              <h2>5. Conservazione</h2>
              <p>
                Il titolare ha indicato che un job esterno elimina i profili
                Firebase dopo una settimana di inattività. Il job non è
                presente nel repository: va verificato cosa definisce
                “inattività” e se la cancellazione include copie di backup.
                Nel codice la data del profilo è aggiornata alla creazione e
                in alcune operazioni sul punteggio.
              </p>
              <p>
                I dati salvati nel browser restano fino alla loro
                sovrascrittura o alla cancellazione manuale dell’archiviazione
                del sito. I tempi di conservazione dei log e dei dati dei
                fornitori non sono verificabili dal codice.
              </p>
            </section>

            <section>
              <h2>6. Diritti e reclami</h2>
              <p>
                Nei casi previsti dal GDPR è possibile chiedere accesso,
                rettifica, cancellazione, limitazione, opposizione e
                portabilità, nonché revocare il consenso senza pregiudicare i
                trattamenti precedenti. Scrivi a{" "}
                <a href="mailto:heardleita@gmail.com">heardleita@gmail.com</a>.
                È inoltre possibile proporre reclamo al Garante per la
                protezione dei dati personali.
              </p>
            </section>
          </>
        ) : (
          <>
            <section>
              <h2>1. Cookie e strumenti simili</h2>
              <p>
                Questa pagina descrive cookie, archiviazione locale e strumenti
                di terze parti. Il repository non contiene impostazioni
                direttamente leggibili per creare cookie tramite{" "}
                <code>document.cookie</code>; ciò non esclude cookie impostati
                a runtime dai servizi esterni.
              </p>
            </section>

            <section>
              <h2>2. Inventario dei cookie</h2>
              <p>
                I nomi, le finalità, le categorie e le durate dei cookie
                effettivamente installati non sono stati verificati in un
                browser. Per questo motivo non vengono indicati nomi o durate
                ipotetici. L’inventario deve essere completato con una
                rilevazione runtime, anche dopo aver rifiutato e accettato le
                diverse categorie di consenso.
              </p>
              <div className="legal-table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Nome</th>
                      <th>Fornitore e finalità</th>
                      <th>Durata e categoria</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Nessun cookie individuale verificato staticamente</td>
                      <td>
                        I servizi di terze parti elencati sotto potrebbero
                        utilizzare cookie o tecnologie equivalenti.
                      </td>
                      <td>
                        Da rilevare nel browser e confermare nella
                        configurazione CookieYes.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section>
              <h2>3. Archiviazione nel browser</h2>
              <p>
                Il sito salva alcune informazioni in <code>localStorage</code>.
                Questa tecnologia non è un cookie, ma memorizza dati sul
                dispositivo.
              </p>
              <ul>
                <li>
                  <code>Game</code>: data, tentativi, risposte e progressi
                  della partita.
                </li>
                <li>
                  <code>uid</code> e <code>user</code>: identificativo locale e
                  informazioni del profilo di gioco.
                </li>
                <li>
                  <code>heardle.dailyStreak</code>, <code>serverDate</code>,{" "}
                  <code>version</code> e <code>firstTime</code>: stato della
                  serie giornaliera, data o preferenze tecniche.
                </li>
              </ul>
              <p>
                È inoltre presente un service worker che memorizza risorse
                statiche e immagini per il funzionamento e le prestazioni del
                sito; il browser può rimuovere tali cache.
              </p>
            </section>

            <section>
              <h2>4. Servizi di terze parti</h2>
              <p>
                Nel codice sono presenti strumenti CookieYes, Google
                Analytics/Firebase Analytics, TheMoneytizer, Spotify,
                SoundCloud e un proxy audio su Render. Il caricamento di un
                servizio può comunicare al relativo fornitore dati tecnici
                come l’indirizzo IP e informazioni del browser. Le tecnologie
                effettivamente usate e le relative categorie devono essere
                verificate nella configurazione e nel browser.
              </p>
            </section>

            <section>
              <h2>5. Gestione del consenso</h2>
              <p>
                Per gestire o modificare le preferenze, usa il pulsante qui
                sotto o quello presente nel footer della pagina principale.
                CookieYes è integrato nel sito, ma il repository non permette
                di verificare le categorie configurate né che analytics e
                pubblicità siano bloccati fino al consenso.
              </p>
              <CookiePreferencesButton className="legal-cookie-button" />
              <p>
                Puoi anche gestire o cancellare cookie e archiviazione locale
                dalle impostazioni del browser. La cancellazione dei dati
                locali può azzerare i progressi di gioco sul dispositivo.
              </p>
            </section>
          </>
        )}

        <p className="legal-contact">
          Domande o richieste:{" "}
          <a href="mailto:heardleita@gmail.com">heardleita@gmail.com</a>.
        </p>
      </article>
    </main>
  );
}

export default LegalPolicyPage;
