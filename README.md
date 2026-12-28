# VLVGEE — Concert Photography

Portfolio di Vincenzo Giuliano dedicato alla fotografia di concerti e ai film musicali. Il sito è statico e usa HTML, CSS e JavaScript.

## Pagine

- `index.html` — selezione di fotografie con rotazione automatica
- `archive.html` — Gallery delle fotografie
- `documentaries.html` — Films
- `about.html` — presentazione e contatti

## Avvio in locale

Dalla cartella `src` esegui:

```sh
python3 -m http.server 8000 --bind 0.0.0.0
```

Apri `http://localhost:8000` sul computer. Per vedere il sito da un iPhone sulla stessa rete Wi-Fi, apri `http://IP-DEL-COMPUTER:8000` in Safari. Sostituisci `IP-DEL-COMPUTER` con l’indirizzo locale del computer. Avvia il comando dalla cartella `src` per condividere i file del sito.

## Struttura

- `css/style.css` — stili e layout responsive
- `js/main.js` — interazioni e Gallery
- `js/home.js` — rotazione delle foto nell’index
- `js/link-actions.js` — gestione dei collegamenti
- `images/` — fotografie e risorse grafiche
- `images/home-selection/` — copie delle miniature per l’index
- `fonts/` — font locali e relative licenze

Per cambiare la selezione dell’index, modifica i percorsi e l’ordine delle immagini nel blocco `template` con ID `home-selection` in `index.html`. Le immagini possono essere conservate in `images/home-selection/`.

## Pubblicazione

Pubblica i file delle quattro pagine e le cartelle `css`, `js`, `images` e `fonts` su un hosting per siti statici. Non è richiesto un database. Configura HTTPS sul provider di hosting.

## Licenza

Il codice e i contenuti originali sono riservati come indicato in `LICENSE`. I font e gli eventuali componenti di terzi mantengono le rispettive licenze.
