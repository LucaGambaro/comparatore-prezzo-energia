# Confronto offerte energia

Dashboard personale (React + Vite + TypeScript) per capire quale offerta energia conviene: prezzo fisso per fascia oraria oppure dinamico (PUN + spread). Gira solo nel browser: i dati non escono dal computer e restano nel `localStorage`.

## Avvio

```bash
npm install
npm run dev        # sviluppo
npm test           # test
npm run test:coverage
npm run build      # controllo tipi + build
```

## Come si usa

1. **Dati di prelievo**: carica un file JSON o CSV (o usa i dati di esempio). Il report mostra il prelievo dalla rete per mese e fascia.
2. **Offerte**: aggiungi i fornitori. Fisso: prezzo F1/F2/F3 (€/kWh) e commercializzazione (€/mese). Dinamico: spread (€/kWh) e commercializzazione (€/mese).
3. **Costi uguali per tutti**: il dispacciamento CdispD (€/kWh), regolato e uguale per tutti i fornitori. Il valore iniziale è 0,014642 e si applica a ogni offerta sui kWh prelevati.
4. **Scenari PUN**: imposta il PUN medio (€/kWh) per F1/F2/F3 in tre scenari (basso, medio, alto) e scegli quello in uso. Vale per tutte le offerte dinamiche. Per il caso semplice usa lo stesso valore in tutte le fasce.
5. **Confronto**: tabella mese × offerta con totale, offerta che conviene, margine sulla seconda e grafico a barre.

## Formato dei dati (kWh prelevati dalla rete, per mese)

Serve solo il **prelievo**. Eventuali altri campi nel JSON (per esempio `consumo`, `produzione`) vengono ignorati.

JSON:

```json
[
  { "mese": "2026-03", "prelievo": { "F1": 22, "F2": 76, "F3": 122 } },
  { "mese": "2026-04", "prelievo": { "F1": 7, "F2": 50, "F3": 68 } }
]
```

CSV (separatore `,` o `;`; con `;` i decimali possono avere la virgola):

```csv
mese,prelievo_F1,prelievo_F2,prelievo_F3
2026-03,22,76,122
```

Il mese può essere `YYYY-MM` oppure `MM/YYYY`. I mesi duplicati e i valori negativi sono errori.

## Calcolo

Per ogni mese: `somma su F1..F3 (prelievo × prezzo) + prelievo totale × CdispD + commercializzazione`. Per le offerte dinamiche il prezzo di fascia è `PUN(scenario, fascia) + spread`. Si paga solo il **prelievo dalla rete**. Il confronto include solo energia, dispacciamento e commercializzazione, cioè la «Spesa per la materia energia» della bolletta: trasporto, oneri e imposte sono uguali per tutti i fornitori. Ogni costo mensile è arrotondato al centesimo.

## Pubblicazione (GitHub Pages)

Ad ogni push su `main` la GitHub Action `.github/workflows/deploy.yml` esegue i test, costruisce l'app (`npm run build`) e la pubblica su GitHub Pages.
In `vite.config.ts` è impostato `base: './'` (percorsi relativi), necessario perché il sito vive sotto il sottopercorso `/comparatore-prezzo-energia/`.
Prima del primo deploy: **Settings → Pages → Source: GitHub Actions**.

## Struttura

- `src/types.ts`, `src/schemas.ts`: tipi e schemi zod
- `src/lib/`: parsing (`parseData`), calcolo (`calcolo`), report, ordinamento, form, formato, storage
- `src/components/`: pannelli UI (nessuna logica di calcolo)
- `src/hooks/usePersistentState.ts`: stato salvato nel `localStorage`
- `src/data/predefiniti.ts`: valori iniziali e dati di esempio
