import { mesiDatiSchema } from '../schemas';
import { FASCE, type RisultatoParsing } from '../types';

type JsonValue = string | number | boolean | null | JsonValue[] | { [chiave: string]: JsonValue };

type Esito<T> = { ok: true; valore: T } | { ok: false; errori: string[] };

const COLONNE_CSV = ['mese', ...FASCE.map((fascia) => `prelievo_${fascia.toLowerCase()}`)];

function fallito(errori: string[]): { ok: false; errori: string[] } {
  return { ok: false, errori };
}

function leggiJson(testo: string): Esito<JsonValue> {
  try {
    const valore: JsonValue = JSON.parse(testo);
    return { ok: true, valore };
  } catch {
    return fallito(['Il file JSON non è valido']);
  }
}

function leggiNumero(cella: string, separatore: string): number {
  const pulita = cella.trim();
  if (pulita === '') return Number.NaN;
  return Number(separatore === ';' ? pulita.replace(',', '.') : pulita);
}

function leggiCsv(testo: string): Esito<JsonValue> {
  const righe = testo.split(/\r?\n/).filter((riga) => riga.trim() !== '');
  const separatore = righe[0].includes(';') ? ';' : ',';
  const intestazioni = righe[0].split(separatore).map((cella) => cella.trim().toLowerCase());

  const mancanti = COLONNE_CSV.filter((colonna) => !intestazioni.includes(colonna));
  if (mancanti.length > 0) {
    return fallito([`Colonne mancanti: ${mancanti.join(', ')}`]);
  }

  const errori: string[] = [];
  const mesi: JsonValue[] = [];

  righe.slice(1).forEach((riga, indice) => {
    const celle = riga.split(separatore);
    if (celle.length !== intestazioni.length) {
      errori.push(`Riga ${indice + 2}: numero di colonne diverso dall'intestazione`);
      return;
    }
    const valore = (colonna: string): string => celle[intestazioni.indexOf(colonna)];
    mesi.push({
      mese: valore('mese').trim(),
      prelievo: Object.fromEntries(
        FASCE.map((fascia) => [
          fascia,
          leggiNumero(valore(`prelievo_${fascia.toLowerCase()}`), separatore),
        ]),
      ),
    });
  });

  return errori.length > 0 ? fallito(errori) : { ok: true, valore: mesi };
}

function descriviPercorso(percorso: readonly PropertyKey[]): string {
  const [primo, ...resto] = percorso;
  const mese = typeof primo === 'number' ? `Mese n.${primo + 1}` : 'File';
  return resto.length > 0 ? `${mese}, ${resto.map(String).join('.')}` : mese;
}

/** Legge un file JSON o CSV con i dati mensili e controlla ogni campo. */
export function parseDati(testo: string): RisultatoParsing {
  const pulito = testo.replace(/^﻿/, '').trim();
  if (pulito === '') return fallito(['Il file è vuoto']);

  const letto =
    pulito.startsWith('[') || pulito.startsWith('{') ? leggiJson(pulito) : leggiCsv(pulito);
  if (!letto.ok) return letto;

  const validato = mesiDatiSchema.safeParse(letto.valore);
  if (!validato.success) {
    return fallito(
      validato.error.issues.map((problema) => `${descriviPercorso(problema.path)}: ${problema.message}`),
    );
  }

  if (validato.data.length === 0) return fallito(['Nessun mese trovato nel file']);

  const visti = new Set<string>();
  const duplicati = validato.data
    .map((dato) => dato.mese)
    .filter((mese) => (visti.has(mese) ? true : (visti.add(mese), false)));
  if (duplicati.length > 0) {
    return fallito([`Mesi duplicati: ${[...new Set(duplicati)].join(', ')}`]);
  }

  const mesi = [...validato.data].sort((a, b) => a.mese.localeCompare(b.mese));
  return { ok: true, mesi };
}
