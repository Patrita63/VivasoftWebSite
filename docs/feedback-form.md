# Questionario VivaLearning

La pagina `/it-IT/FeedbackForm` presenta un questionario per dispositivi mobili e invia il JSON a `info@vivasoft.it` tramite l'endpoint server `/api/feedback-form` e Resend. Il frontend non accede al database. Il sito deve eseguire le API Next.js sul server: la sola esportazione statica non è sufficiente. La form contatti preesistente non è modificata.

## Configurazione server

Impostare sul server, senza aggiungere credenziali al repository:

- `FEEDBACK_COURSE_LABEL`: codice mostrato nella pagina (es. `MD-102`).
- `FEEDBACK_COURSE_TITLE`: titolo del corso mostrato nella pagina.
- `FEEDBACK_COURSE_CODE`: codice comunicato dal trainer ai discenti. Usare un valore non banale, modificarlo a fine raccolta.
- `FEEDBACK_SESSION_DATE`: data della giornata a cui associare i feedback, in formato `AAAA-MM-GG`. Per il recupero del primo giorno rimane la data del primo giorno.
- `FEEDBACK_RESEND_API_KEY` e `FEEDBACK_RESEND_MAIL_FROM`: configurazione server dell'invio Resend. Usare una nuova chiave, distinta da quelle esposte nei file tracciati. Non usare le vecchie chiavi per il questionario.

Non usare `NEXT_PUBLIC_` per chiavi o password. Non salvare i valori veri in file tracciati. Non esporre o stampare i segreti.

## Funzionamento

L'API richiede e-mail, codice corso, otto punteggi (0 rappresenta N/A), ritmo e due commenti opzionali. Il JSON è allegato all'e-mail; il servizio di invio deve accettare la richiesta perché la pagina mostri la conferma. L'accettazione dell'API non dimostra l'effettiva consegna nella casella. L'identificativo univoco impedisce invii ripetuti dello stesso tentativo entro i limiti di Resend; l'importazione locale rileva anche i duplicati per e-mail e sessione. L'e-mail dichiarata non è verificata con un codice di posta. L'identità e le risposte sono visibili a chi riceve l'allegato.

Il rate limit in memoria è per processo e non sostituisce le protezioni del servizio di hosting. Assicurarsi che siano attive la configurazione HTTPS e le limitazioni adatte al server. Impostare `FEEDBACK_COURSE_CODE` vuoto o rimuoverlo per chiudere l'invio.

## Prima dell'uso

Pubblicare tramite la normale procedura del sito, senza sostituire le configurazioni esistenti. Con dati di prova verificare la form, codice errato, mancata configurazione, N/A, invio a `info@vivasoft.it` e presenza dell'allegato; successivamente verificare l'importazione nella console VivaLearning. Controllare anche il caso in cui Resend non riesca a inviare. Le funzionalità Next.js e le regole del provider hosting vanno verificate nell'ambiente effettivamente pubblicato.

La conferma dopo Ctrl+F5 è salvata nel browser, separata per corso, data ed e-mail, solo dopo l'accettazione dell'invio. Un secondo discente può usare lo stesso browser; un dispositivo diverso non condivide la conferma. La pagina non richiede accesso diretto al database locale.
