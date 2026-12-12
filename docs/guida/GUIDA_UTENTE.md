# WT8 — Guida per chi la usa

*Versione dell'11/12/2026. Schermate con dati dimostrativi. Hai un problema o un dubbio? Scrivi a **operations@hqe.it**.*

> **Novità di dicembre 2026**
>
> - **Assegna:** per un periodo di prova la mail ai colleghi **non parte da sola**. L'app prepara una **bozza** e tu la invii da Gmail con un clic (§6).
> - **Bozze mail:** una nuova pagina raccoglie tutte le bozze (§6).
> - **Avviso «La connessione non è privata»:** come toglierlo una volta per tutte (§2).

---

## 1. Che cos'è

WT8 raccoglie in un solo posto le pratiche dei siti che gestiamo per i nostri clienti (ILIAD, TOWERNET, TIM/FIBERCOP, INWIT, FASTWEB-VODAFONE, LEONARDO) e sostituisce i fogli Excel dei team.

Ogni pratica ha una **scheda** divisa per gruppo di lavoro:

| Gruppo | Chi ne fa parte |
|---|---|
| **PM/Permessi** | PM e Permessi |
| **UT/PE** | Ufficio Tecnico e Progettazione Esecutiva |
| **AIE** | AIE |
| **DL** | Direzione Lavori |

Ogni gruppo compila i propri campi; i campi degli altri gruppi li vede in sola lettura. La scheda di ogni cliente ha i campi del suo foglio di lavoro.

## 2. Accedere

1. Apri l'indirizzo dell'app: **https://172.16.1.116:8443** (usa Chrome o Edge e salvalo tra i preferiti).
2. Inserisci email e password, poi **Accedi**.
3. La prima volta ricevi una mail di **invito**: apri il link e scegli la tua password (il link vale 24 ore; se è scaduto, chiedi all'amministratore di reinviarlo).
4. Password dimenticata: dalla pagina di accesso, **Password dimenticata?**, e segui il link che ricevi via mail.

Se l'amministratore ti ha dato una password provvisoria, al primo accesso devi cambiarla: finché non lo fai vedi solo la pagina di cambio password.

Vedi solo i clienti su cui lavori. Se ti manca un cliente o un gruppo, scrivi a operations@hqe.it.

![Cambio password obbligato](img/11-cambio-password-obbligato.png)

![Accesso](img/01-login.png)

### L'avviso «La connessione non è privata»

Se aprendo l'app il browser mostra **«La connessione non è privata»**, oppure nella barra dell'indirizzo compare **«Non sicuro»**, il tuo PC non conosce ancora il certificato dell'app. Non è un pericolo: l'app è interna all'azienda. Si risolve **una volta sola**, in due minuti e senza permessi speciali:

1. Prendi il file **PracticeHub-radice.crt** che ti è stato condiviso, insieme alle istruzioni, e copialo sul Desktop.
2. Fai doppio clic sul file → **Installa certificato...**
3. Scegli **Utente corrente** → **Avanti**.
4. Scegli **Colloca tutti i certificati nel seguente archivio** → **Sfoglia...**
5. Seleziona **Autorità di certificazione radice attendibili** → **OK** → **Avanti** → **Fine**. Questo è il passo più importante: se scegli un altro archivio, l'avviso resta.
6. Alla domanda di Windows rispondi **Sì**. Deve comparire «Importazione completata».
7. **Riavvia il PC**, oppure chiudi del tutto il browser, e riapri l'app.

Se l'avviso resta, vedi le Domande frequenti (§14).

## 3. L'elenco delle pratiche

Nella barra a sinistra scegli **un cliente** oppure **Tutti i clienti**.

- **Cerca** per Codice Sito, Nome Sito o Codice G7.
- **Filtra** per cliente, Stato attività e **data di creazione** ("Creata dal" / "Creata fino al"); **Ordina per** sceglie l'ordine (di solito prima le pratiche aperte).
- **Anche non assegnate**: di solito vedi le pratiche su cui il tuo gruppo è stato attivato; con questa opzione vedi tutte quelle del cliente (in sola lettura quelle non tue).
- Le colonne mostrano stato, avanzamento per gruppo (barre) e, in rosso accanto al Codice Sito, gli **alert aperti**.
- **Esporta CSV**: scarica in un file per Excel le pratiche che stai vedendo, con i filtri attivi (serve scegliere un cliente).
- **Aprire sempre la stessa vista**: imposta i filtri e salva la pagina nei **preferiti** del browser; il preferito riapre esattamente quella vista.
- **Condividere un elenco filtrato**: i filtri finiscono nell'indirizzo della pagina; copialo e mandalo a un collega, che vedrà lo stesso elenco (sempre con i propri permessi). Cliccando un cliente nel menu a sinistra l'elenco si apre senza gli altri filtri: per cambiare cliente tenendo i filtri usa il campo **Cliente** della barra dei filtri.

Le pratiche archiviate non sono nell'elenco: le trovi in **Archivio** (§9).

![Elenco pratiche con i filtri](img/02-elenco-pratiche.png)

## 4. Creare una pratica (PM e amministratori)

1. **Nuova pratica**.
2. Compila i campi obbligatori: **Codice G7, Codice Sito, Nome Sito, Committente, Cliente Finale**.
3. Il cliente (template) si sceglie da solo in base a Cliente Finale e Committente; se la combinazione non basta, scegli tu fra quelli proposti.
4. Se esiste già una pratica con gli stessi dati, compare un **avviso** con il collegamento per aprirla: puoi crearne comunque un'altra spuntando la conferma.
5. **Crea pratica**: si apre la scheda. Lo Stato attività è **CREATA**.

![Nuova pratica](img/03c-nuova-pratica-compilata.png)
![Avviso di pratica già esistente](img/03b-nuova-pratica-avviso-doppione.png)

## 5. La scheda della pratica

### In alto
- **Intestazione**: Codice Sito, Nome Sito, Stato attività, cliente, Codice G7, iterazione, eventuale pratica d'origine.
- **Comandi** (compaiono solo quelli che puoi usare): Assegna, Stato attività, Altre azioni (Archivia, Ripristina, Rilavorazione, Ripresentazione totale, Cancella).
- **Alert aperti** (riquadro rosso), vedi §7.
- **Note Operative**: ogni gruppo ha la **sua** nota, che vede e modifica solo il proprio gruppo; PM leader e amministratori le vedono tutte.
- **Fatturabile** e **Fatturato** (li modificano PM e amministratori). Fatturabile diventa **SÌ** da solo 30 giorni dopo l'Ottenimento Permessi se l'ultimo esito ARPA è Positivo; se lo imposti a mano, il calcolo automatico si ferma; un nuovo esito ARPA Negativo lo riporta comunque a NO.

![Intestazione della scheda, Note Operative e Fatturabile](img/04a-scheda-intestazione.png)

### Le sezioni
- Le sezioni sono raggruppate per gruppo e si aprono e chiudono; a sinistra c'è l'**indice** con i contatori di compilazione e un punto rosso dove ci sono alert. In fondo all'indice, separate dai gruppi, ci sono **Commenti (n)** e **Storico**: un clic porta al riquadro. L'indice resta visibile anche con lo zoom del browser al 200%.
- Un campo con il **lucchetto** non è modificabile da te; il motivo è scritto sotto (per esempio "Compilato da UT/PE", "Il tuo gruppo non ha ancora ricevuto l'Assegna", "Calcolato: …").
- Alcuni campi **compaiono solo in certe condizioni** (per esempio i campi AIE solo se AIE = SÌ). Se nascondi un campo cambiando la condizione, il suo valore resta salvato e ricompare.
- **Incarico / Lavorazione guida la scheda.** In ILIAD e INWIT, con Caratterizzazione, Progetto Esecutivo, Verifica Statica, Caratterizzazione + VS o PE + VS restano solo le sezioni e i campi che servono a quel lavoro (per esempio con Caratterizzazione: Core, Dati secondari e in Fase Preliminare data assegnazione, sopralluogo e i campi della caratterizzazione); le sezioni rimaste senza campi spariscono anche dall'indice. In FASTWEB-VODAFONE con Applicabilità restano Core, Applicabilità e Invio applicabilità. Altri campi dipendono da Incarico in tutti i clienti (per esempio Progetto, Invio AS/VS). Con Incarico vuoto, **Altro** o un valore nuovo si vede tutto.
- **Nessuna data**: sotto ogni data che si compila a mano c'è il comando **Nessuna data**. Serve quando quella data non ci sarà: il campo conta come compilato e il lavoro va avanti senza scrivere una data finta. **Annulla** lo toglie. Non c'è sui campi calcolati (Forecast).
- I **riquadri incorniciati** (pop-up) mostrano in sola lettura dati di un altro gruppo utili al tuo lavoro.
- Alcuni dati si **ripetono** (Tenant, Integrazioni, Enti, ODA, cicli ARPA): usa **Aggiungi** per una nuova riga.
- La **tabella Vincoli** ha sempre le stesse 11 voci: per ognuna scegli lo stato e, se serve, l'ente. Se un vincolo è **Presente**, nasce da sola la voce corrispondente nel gruppo Enti.
- **Regione → Provincia → Comune**: scegli nell'ordine; cambiando la Regione, Provincia e Comune si svuotano.
- Alcuni campi si **calcolano da soli** (per esempio Forecast Geologica, Tipologia attività PE). In TOWERNET, INWIT e LEONARDO il **Forecast Ottenimento Permessi** si calcola dal Protocollo; quando salvi per la prima volta un Invio integrazione, se mancano al massimo 15 giorni al forecast, si sposta in avanti di tanti giorni quanti ne separano Richiesta e Invio. Se lo correggi a mano, da quel momento il calcolo si ferma. Quando l'app ricalcola una data te lo dice con un messaggio.

![Indice e sezione aperta](img/04c-scheda-sezione-aperta.png)
![Campi in sola lettura con il motivo](img/04g-scheda-campi-sola-lettura.png)
![Gruppo ripetibile](img/04e-scheda-gruppo-ripetibile.png)
![Tabella Vincoli](img/04f-scheda-tabella-vincoli.png)

### Salvare
- Le modifiche si accumulano nella barra in basso: **N modifiche non salvate · Annulla · Salva**.
- Se un collega ha salvato la stessa pratica nel frattempo, l'app ricarica i dati e **conserva le tue modifiche non salvate**, così puoi riprovare.
- Aggiungere o togliere una riga si salva subito.

![Barra delle modifiche non salvate](img/04h-scheda-barra-modifiche-non-salvate.png)

### Lo storico
In fondo alla scheda: **Modifiche ai campi** (valore vecchio → nuovo, chi e quando; "Sistema" per i calcoli automatici, "Import" per i dati importati) e **Attività** (Assegna, cambi di stato, alert…).

![Storico delle modifiche ai campi](img/04i-scheda-storico-modifiche-campi.png)

### I commenti
- In fondo alla scheda, sopra lo storico, c'è il riquadro **Commenti**; nell'intestazione il segno "**n commenti**" ci porta. Li legge **chiunque vede la pratica**: servono a coordinarsi fra gruppi. Per le cose interne del tuo gruppo usa la tua **Nota Operativa**.
- Scrivi nel campo e premi **Invia** (o Ctrl+Invio). Testo semplice: vai a capo per un nuovo paragrafo, inizia la riga con "- " per un elenco.
- **Menzioni:** scrivi **@** e scegli dal menu un gruppo (es. **@UT/PE**), **@tutti** (chi lavora su quel cliente) o una persona. Chi è menzionato riceve una **notifica** e una **mail** con il collegamento (la mail non contiene il testo del commento).
- **Rispondi** apre una risposta sotto il commento. Puoi **modificare** i tuoi commenti (compare "modificato") ed **eliminarli**; un amministratore può eliminare qualunque commento. Resta la scritta "Commento eliminato da …" e le risposte non spariscono.
- I commenti appartengono all'iterazione in cui sono scritti; con **Tutte le iterazioni** vedi anche quelli delle precedenti. Su pratiche archiviate o iterazioni passate si possono solo leggere.
- Aprendo la notifica di una menzione, la scheda si apre sul commento e lo evidenzia per qualche secondo.

![Commenti con menzione e risposta](img/04k-scheda-commenti.png)
![Il menu delle menzioni](img/04l-scheda-commenti-menzione.png)

## 6. Assegnare la pratica ad altri gruppi

L'Assegna la possono fare i PM, gli utenti del ruolo Permessi e l'amministratore. Serve a far lavorare sulla pratica altri gruppi (AIE, UT/PE, DL) e ad avvisarli.

> **Periodo di prova (da dicembre 2026).** Per ora la mail ai colleghi **non parte da sola**: l'app ti prepara una **bozza** già pronta e tu la invii da Gmail. Dopo un mese si guarda com'è andata e si decide se tornare all'invio automatico.

### Come si assegna

1. Compila e **salva** prima i campi di assegnazione nella sezione PM, per esempio **Data assegnazione** e le note di assegnazione. **Data assegnazione la scrivi tu**: l'app non la compila da sola.
2. Premi **Assegna** in alto nella scheda.
3. Spunta uno o più gruppi: **AIE**, **UT/PE**, **DL**.
4. Compila le due caselle che servono per la mail:
   - **Lavorazione**: cosa stai assegnando, per esempio *la VS* o *il PE*. È obbligatoria: finché è vuota il pulsante Assegna resta grigio.
   - **Forecast**: la data prevista, scritta come gg/mm/aaaa oppure scelta dal calendario accanto. È obbligatoria.
5. Se vuoi, scrivi una **Nota**: la vedono i colleghi nella notifica dell'app, ma **non** finisce nella mail.
6. Premi **Assegna**.

Cosa succede subito dopo:

- Tutti i colleghi dei gruppi scelti, per quel cliente, ricevono una **notifica** nella campanella e da quel momento possono lavorare sulle loro sezioni. Assegnando UT/PE viene avvisato anche il gruppo DL, per conoscenza.
- Assegnando UT/PE, i campi **Incarico VS/AS** e **Incarico PE**, se sono vuoti, prendono da soli la data di oggi.
- Si apre la finestra **Bozza della mail** (vedi sotto).
- Chi assegna non perde nulla: tutti continuano a lavorare sulla pratica.

![Finestra Assegna (schermata precedente al periodo di prova: oggi ci sono anche le caselle Lavorazione e Forecast)](img/05a-finestra-assegna.png)

### Inviare la mail dalla bozza

Dopo l'Assegna si apre la finestra **Bozza della mail**. Contiene:

- **A:** i colleghi a cui va la mail. **Cc:** chi è avvisato per conoscenza, per esempio il DL quando assegni a UT/PE.
- **Oggetto**, per esempio: *MI001 Milano Centro - Assegnazione la VS Inwit*
- **Testo**, per esempio:

  > Ciao,\
  > la presente per assegnarti la VS del sito MI001 Milano Centro Inwit.
  >
  > Il forecast è 20/12/2026.
  >
  > Apri la pratica: (collegamento alla pratica)
  >
  > Grazie

La lavorazione che scrivi compare due volte, nell'oggetto e nel testo: scrivila in modo che si legga bene in tutte e due le frasi.

Per inviarla:

1. Premi **Apri in Gmail**. Si apre un nuovo messaggio di Gmail con destinatari, oggetto e testo già compilati. Devi essere entrato nel tuo account Google aziendale nello stesso browser.
2. Controlla il messaggio. Se serve, aggiungi o togli destinatari, o correggi il testo.
3. Premi **Invia** in Gmail.
4. Torna nell'app e segna l'**esito**:
   - **L'ho inviata**. Se hai dovuto correggere qualcosa, spunta **Ho dovuto cambiare i destinatari** e/o **Ho dovuto cambiare il testo**.
   - **Non l'ho inviata**, se per qualche motivo non serviva.
   - Nel **Commento** puoi scrivere cosa hai cambiato o perché non l'hai inviata.
5. Premi **Salva l'esito**.

Altri pulsanti:

- **Copia**: copia la mail (destinatari, oggetto e testo) da incollare dove vuoi.
- **Apri la pratica**: torna alla scheda.

**Segnare l'esito è importante**: alla fine della prova i conteggi servono a decidere se la mail automatica è affidabile. Se ti sei sbagliato, **Correggi l'esito** lo cambia.

### La pagina Bozze mail

Nel menu a sinistra, la voce **Bozze mail** raccoglie tutte le bozze, dalla più recente. Le vedono tutti; l'esito lo segna solo chi ha fatto l'Assegna, oppure un amministratore.

- In alto i **conteggi**: totale, da inviare, inviate a mano, non inviate, con destinatari cambiati, con testo cambiato.
- **Esito** filtra le bozze (Tutte, Da inviare, Inviate a mano, Non inviate).
- **Solo quelle delle mie Assegna** mostra solo le tue.

Se hai chiuso la finestra della bozza senza inviarla, la ritrovi qui tra quelle **Da inviare**.

## 7. Alert, notifiche e promemoria

- Gli **alert** segnalano scadenze del flusso (per esempio sopralluogo non fatto 7 giorni lavorativi dopo la Data assegnazione, Forecast UT a 2 giorni senza Invio AS/VS, Forecast Permessi superato). Si contano **giorni lavorativi** (festività nazionali escluse). Se una scadenza è già passata quando salvi, l'alert si apre subito; altrimenti lo apre il controllo delle **09:00**.
- Le notifiche degli alert vanno ai **PM leader** del cliente e ai **team leader del gruppo** competente; gli altri vedono l'alert nella scheda e nell'elenco.
- Un alert **si chiude da solo** quando compili il campo che lo risolve (anche con **Nessuna data**). Un alert su un campo che la scheda nasconde (per esempio perché Incarico / Lavorazione lo esclude) non si apre e, se era aperto, si chiude; ricompare se il campo torna visibile. Alcuni si chiudono **a mano** (pulsante **Chiudi**, per i team leader competenti e gli amministratori): per esempio "Offerta → ODA" quando sono arrivati tutti gli ODA previsti.
- **Pratica KO**: compare l'alert "decidere se è fatturabile"; si chiude **solo** decidendo Fatturabile (SÌ o NO) in cima alla scheda.
- La **campanella** mostra le notifiche (Assegna, alert, promemoria, menzioni nei commenti); il clic porta al punto della pratica. **Leggere una notifica non chiude l'alert.**
- Due alert (Forecast UT, Forecast AIE) arrivano anche **via mail**, agli stessi destinatari, solo nei giorni lavorativi dalle 09:00.

![Alert aperti nella scheda](img/06a-pannello-alert.png)
![Campanella delle notifiche](img/06b-campanella-notifiche.png)

## 8. Stato attività

- Lo stato cambia **da solo** quando si compilano i campi che lo determinano: Data assegnazione → ASSEGNATO, Protocollo → PROTOCOLLATO, nuova Richiesta integrazione → INTEGRAZIONE RICHIESTA, Data FL → REALIZZATO; in TOWERNET e INWIT anche AUTORIZZATO / DINIEGATO / TAR / KO dall'Autorizzazione finale, compilata insieme alla sua data.
- PM e amministratori possono impostarlo **a mano** (**Stato attività**): resta così finché un nuovo evento automatico non riprende il controllo.
- **Completare** la pratica significa impostare **TERMINATO**.

![Finestra Stato attività](img/05b-finestra-stato-attivita.png)

## 9. Archivio, ripresentazione, rilavorazione, cancellazione

- **Archivia** (PM, DL, amministratori; solo con stato TERMINATO o KO): la pratica va in **Archivio**, diventa di sola lettura e i suoi alert si fermano. **Ripristina** (PM, amministratori) la riporta nell'elenco; lo stato non cambia.
- **Ripresentazione totale** (PM leader, amministratori): apre una **nuova iterazione** della stessa pratica. Core e Dati Secondari restano (tranne Codice G7, ODA, Note ODA, Stato ODA), le sezioni operative ripartono vuote, Note Operative restano, Fatturabile torna NO e Fatturato si azzera; lo stato riparte da CREATA. Le iterazioni precedenti restano consultabili in sola lettura dal selettore "Iterazione n".
- **Rilavorazione** (PM, amministratori): crea una **nuova pratica collegata** a questa, con il Core copiato (senza ODA); la pratica d'origine resta com'è.
- **Cancella** (PM, amministratori): solo pratiche ancora in CREATA e **mai ripresentate**. È definitiva: per sicurezza si scrive il Codice Sito.

![Menu Altre azioni](img/05c-menu-altre-azioni.png)
![Pratica archiviata](img/07b-archivio-scheda-sola-lettura.png)

## 10. Statistiche e carichi di lavoro

- **Statistiche** (PM e amministratori): pratiche attive, per stato, cliente, gruppo e assegnatario; alert aperti e scaduti; scadenze dei prossimi 7 giorni; pratiche terminate e KO nel periodo; tempo medio dalla Data assegnazione a TERMINATO.
- **Carichi di lavoro**: per persona e gruppo; i team leader vedono il proprio gruppo, PM e amministratori tutti. Gli elenchi sono in ordine di nome: non sono classifiche.

![Statistiche](img/08a-statistiche.png)
![Carichi di lavoro](img/08c-carichi-di-lavoro.png)

## 11. Configurazione (team leader e amministratori)

- **Liste**: i valori dei menu a tendina del tuo gruppo e cliente. Puoi aggiungere voci, riordinarle, correggerne l'etichetta, disattivarle. Una voce già usata in una pratica **non si cancella**: si disattiva.
- **Soglie alert** (amministratori): i giorni di ogni regola per cliente; valgono per gli alert non ancora emessi.
- **Utenti** (amministratori): invito, modifica delle appartenenze (cliente, gruppo, ruolo, team leader), disattivazione, **Reinvia invito**. Ogni cliente in uso deve avere almeno un **PM leader**. Deve restare sempre almeno un **amministratore attivo**. La casella **Direzione** dà a una persona la pagina Andamento e le Statistiche di tutti i clienti (§13).
- **Assistente AI** (amministratori): interruttore **Assistente attivo per tutti** (vale subito) e **limiti per persona**: domande al giorno (1–100, iniziale 30) e al minuto (1–10, iniziale 4). Ogni modifica è registrata.
- **Soglie alert → Andamento** (amministratori): dopo quanti giorni nello stesso stato una pratica è «ferma» (1–365, iniziale 30; §13).
- **Import** (PM e team leader, per i loro gestori; amministratori per tutti): scegli il **gestore** (se ne hai uno solo è già scelto), carica un file Excel (.xlsx), controlla l'**anteprima** (cosa verrebbe creato, aggiornato o rilavorato; i campi già compilati **non vengono mai sovrascritti**), scegli la pratica giusta per le righe ambigue, poi **Conferma**.
  - **Scarica modello:** scelto il gestore, il pulsante scarica il file Excel vuoto di quel gestore, con le colonne giuste già nell'ordine giusto. Compila il foglio **Dati** (una riga per pratica, dalla riga 2) senza toccare la prima riga. Il foglio **Istruzioni** spiega ogni colonna (tipo, se è obbligatoria, come scriverla); il foglio **Elenchi** riporta le voci ammesse nei campi a elenco.
  - **Un modello per gestore:** un file preparato per un gestore non va caricato su un altro. Servono sempre **Codice G7**, **Codice Sito** e **Nome Sito**; le altre colonne si possono lasciare vuote o cancellare.
  - Alcune intestazioni cominciano con un codice (es. `F056 Assegnazione AIE`): succede quando due campi hanno lo stesso nome. Vanno lasciate così.

![Configurazione delle liste](img/09a-configurazione-liste.png)
![Gestione utenti](img/09c-configurazione-utenti.png)
![Assistente AI in Configurazione](img/09e-configurazione-assistente-ai.png)
![Anteprima dell'import](img/10b-import-anteprima.png)

## 12. L'assistente AI

L'assistente risponde a domande in italiano sulle pratiche **che puoi già vedere**. È in **sola lettura**: non modifica nulla.

- **Aprirlo:** pulsante **Chiedi** accanto alla campanella (o Ctrl+K). Si apre un pannello a destra che resta aperto mentre navighi; **Apri a tutta pagina** lo mostra a tutta larghezza. Se l'amministratore l'ha spento, vedi "Assistente disattivato dall'amministratore."
- **Chiedere:** scrivi e premi Invio. Sopra il campo vedi il **contesto** (la pratica o l'elenco della pagina in cui sei): la domanda si riferisce a quello; puoi toglierlo con la X. Con il pannello vuoto trovi le **domande suggerite** per il tuo ruolo: un clic le mette nel campo, puoi modificarle prima di inviarle.
- Esempi: "Quali pratiche ILIAD hanno il Forecast Ottenimento Permessi entro fine mese?", "Le mie consegne previste entro venerdì.", e sulla scheda "Riassumi questa pratica." o "Perché non è avanzata, dalle note visibili?".
- **Leggere la risposta:** il testo compare man mano. I numeri tra riquadri e l'elenco **FONTI** aprono la pratica, l'elenco o le statistiche da cui viene l'informazione; le cifre in **DATI DELL'APP** sono calcolate dall'app, non dall'AI. In fondo trovi l'ora in cui sono stati letti i dati. **Le risposte possono contenere errori: verifica sulla scheda.**
- Se non ci sono dati sufficienti l'assistente lo dice ("Non trovo dati per rispondere.", "Serve una precisazione: rispondi qui sotto."); con **Interrompi** fermi una risposta.
- **Limiti:** ognuno ha un numero di domande al giorno (il contatore, es. "12/30 oggi", è sotto il campo; riparte a mezzanotte) e al minuto.
- **Conversazione:** fino a 8 domande; **Nuova conversazione** ricomincia. Non c'è uno storico: chiudendo il browser o dopo circa 15 minuti di inattività la conversazione si perde.
- Se l'assistente non è disponibile, il resto dell'app funziona normalmente.
- Una risposta sbagliata? Mandala con una schermata a **operations@hqe.it**.

![Domande suggerite nel pannello dell'assistente](img/12b-assistente-domande-suggerite.png)
![Una risposta con fonti e dati dell'app](img/12a-assistente-pannello-risposta.png)

## 13. Andamento (amministratori e Direzione)

La pagina **Andamento** serve a capire come procede il lavoro e dove si blocca, anche nel lungo periodo. Risponde a tre domande: **dove si fermano le pratiche**, **il lavoro tiene il passo**, **come va nel tempo**. Parla sempre di **stati, gruppi e clienti, mai di persone**: non ci sono classifiche (il carico per persona resta in Statistiche).

**Chi la vede.** Gli amministratori e chi ha la casella **Direzione** (Configurazione → Utenti). Direzione **si aggiunge** al lavoro normale: un team leader con Direzione resta team leader e in più vede Andamento, le Statistiche e i Carichi di lavoro di tutti i clienti e gruppi; l'assistente gli risponde anche su questi dati. Chi ha solo Direzione, senza gruppi, entra direttamente su Andamento, vede solo Andamento, Notifiche e Statistiche e non modifica niente.

**Filtri.** In alto: **Cliente**, **Da / A**, **Periodo** (mese, trimestre, anno), **Passo** (settimana o mese) e **Confronto** (periodo precedente o stesso periodo dell'anno prima). I filtri finiscono nell'indirizzo: salvando la pagina nei preferiti si salva la vista. Sotto i filtri, **"Dati dal …"** dice da quando ci sono dati.

**I sei numeri in alto:** Attive ora, Entrate, Uscite, Arretrato (quanto è cambiato nel periodo), Ferme oltre la soglia, Tempo mediano delle pratiche terminate. Sotto ognuno, in piccolo, il confronto scritto.

> **Mediana e media.** La mediana è il valore «di mezzo»: metà delle pratiche ci mette meno, metà di più. Non si lascia trascinare da poche pratiche lunghissime, per questo è il numero principale; la media è accanto.

**Dove si fermano le pratiche**

- **Tempo per Stato attività:** per ogni stato, mediana, media, passaggi e pratiche ancora lì. Lo stato in cui le pratiche restano di più ha l'etichetta **PIÙ LENTO** e una frase sopra la tabella: è il primo candidato a collo di bottiglia, non una sentenza. Vale solo con almeno 5 passaggi; con meno, i valori sono grigi con l'asterisco ("poco indicativo"). **"Per data del fatto"** confronta il tempo con la data scritta nel campo: se è molto diverso, le date vengono inserite in ritardo.
- **Attese esterne e sospensioni:** DINIEGATO, TAR e STAND-BY hanno un riquadro a parte. Si vede quanto pesano, ma non sono mai «più lento» e non entrano nei tempi del lavoro operativo.
- **Tempo per gruppo** (UT/PE, AIE, DL): **tempo per partire** (dall'Assegna alla prima modifica del gruppo) e **tempo per la prima consegna** (dall'Assegna alla prima attività del gruppo completata). I tempi di PM/Permessi sono quelli degli stati.
- **Pratiche ferme:** le pratiche nello stesso stato da più della soglia (iniziale 30 giorni), per stato e per cliente, dalla più ferma. Il codice apre la scheda solo se quella pratica la puoi già vedere. Le pratiche ferme dall'import e quelle senza una data d'ingresso nello stato sono indicate a parte, mai nascoste.

![Riepilogo di Andamento](img/13a-andamento-riepilogo.png)
![Tempo per Stato attività con PIÙ LENTO](img/13b-andamento-tempo-stati.png)
![Attese esterne e sospensioni](img/13c-andamento-attese-esterne.png)
![Tempo per gruppo](img/13e-andamento-gruppi.png)
![Pratiche ferme](img/13f-andamento-ferme.png)

**Il lavoro tiene il passo?** Due grafici sugli stessi mesi: entrate e uscite, e sotto l'arretrato a fine mese. Se per mesi le uscite restano sotto le entrate, l'arretrato sale. Sotto c'è il conto intero ("123 all'inizio + 42 entrate … − 7 archiviate = 128 alla fine"); **Mostra come tabella** dà gli stessi numeri.

![Entrate, uscite e arretrato](img/13g-andamento-flussi.png)

**Rilavorazioni e scadenze.** Quante pratiche vengono rilavorate o ripresentate, da quali stati, e i **ritorni a uno stato precedente** (dove nasce il lavoro rifatto). Per le scadenze: attività completate entro o oltre il forecast, forecast rinviati, forecast già passati senza completamento, e gli alert (aperti, chiusi, scaduti, ripetuti, tempo di chiusura).

![Scadenze e alert](img/13j-andamento-scadenze.png)

**Nel tempo.** Sotto i tempi per stato e le rilavorazioni c'è la **serie mese per mese**; con il **Confronto** si guarda il periodo prima o l'anno prima.

**Excel.** Ogni tabella ha il suo **Esporta CSV**; per le ferme il file le contiene tutte.

**Da sapere**

- I tempi contano **dal giorno della partenza**: nei primi mesi molti stati avranno pochi dati (valori grigi). Il tempo prima di un import non si conosce.
- Giorni di **calendario**, non lavorativi.
- I numeri si aggiornano **entro 5 minuti**.

![Il menu di chi ha solo Direzione](img/13m-andamento-menu-direzione.png)
![La casella Direzione in Configurazione → Utenti](img/09f-configurazione-utenti-direzione.png)

## 14. Domande frequenti

- **Non riesco a modificare un campo.** Guarda il motivo sotto il lucchetto: spesso il tuo gruppo non ha ancora ricevuto l'Assegna, o il campo è di un altro gruppo.
- **Un menu è vuoto.** Chiedi al team leader del tuo gruppo di aggiungere i valori in Configurazione → Liste.
- **Ho salvato ma dice che qualcuno ha modificato la pratica.** Un collega ha salvato prima di te: i dati sono stati ricaricati e le tue modifiche non salvate sono ancora lì; controlla e salva di nuovo.
- **Ho letto la notifica ma l'alert è ancora lì.** È normale: l'alert si chiude compilando il campo indicato (o a mano, dove previsto).
- **Ho assegnato ma la mail non è arrivata ai colleghi.** Nel periodo di prova la mail non parte da sola: va inviata dalla bozza con **Apri in Gmail** (§6). Se hai chiuso la finestra, la bozza è in **Bozze mail**, tra quelle **Da inviare**.
- **«Apri in Gmail» non si apre o è grigio.** Se è grigio, la bozza non ha destinatari: nessun collega attivo dei gruppi scelti lavora su quel cliente. Se si apre la pagina di accesso di Google, entra con il tuo account aziendale e riprova. In alternativa usa **Copia** e incolla la mail in un nuovo messaggio.
- **Vedo ancora «Non sicuro» o «La connessione non è privata».** Controlla queste cose, nell'ordine:
  1. Stai usando l'indirizzo giusto, **https://172.16.1.116:8443**.
  2. Hai installato il certificato scegliendo **Autorità di certificazione radice attendibili** (§2). Se non sei sicuro, ripeti l'installazione.
  3. Hai riavviato il PC.
  4. Usi Chrome o Edge: Firefox non usa i certificati di Windows.

  Se l'avviso resta, clicca su «Non sicuro» → «Il certificato non è valido» e manda una foto della finestra a **operations@hqe.it**.
- **Altri problemi:** scrivi a **operations@hqe.it** indicando la pratica (Codice Sito) e cosa stavi facendo.
