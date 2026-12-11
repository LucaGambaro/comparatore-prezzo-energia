import { offertaSenzaIdSchema } from '../schemas';
import { FASCE, type Fascia, type Offerta, type OffertaSenzaId } from '../types';
import { leggiDecimale, scriviDecimale } from './numero';

export interface BozzaOfferta {
  nome: string;
  tipo: 'fisso' | 'dinamico';
  prezzi: Record<Fascia, string>;
  spread: string;
  commercializzazione: string;
}

/** Messaggi di errore per campo. Le chiavi sono `nome`, `prezzi.F1`, `spread`, `commercializzazione`. */
export type ErroriBozza = Record<string, string>;

export type EsitoBozza =
  | { ok: true; offerta: OffertaSenzaId }
  | { ok: false; errori: ErroriBozza };

export function bozzaVuota(): BozzaOfferta {
  return {
    nome: '',
    tipo: 'fisso',
    prezzi: { F1: '', F2: '', F3: '' },
    spread: '',
    commercializzazione: '',
  };
}

export function bozzaDaOfferta(offerta: Offerta): BozzaOfferta {
  const base = { ...bozzaVuota(), nome: offerta.nome, commercializzazione: scriviDecimale(offerta.commercializzazione) };
  if (offerta.tipo === 'dinamico') {
    return { ...base, tipo: 'dinamico', spread: scriviDecimale(offerta.spread) };
  }
  return {
    ...base,
    tipo: 'fisso',
    prezzi: {
      F1: scriviDecimale(offerta.prezzi.F1),
      F2: scriviDecimale(offerta.prezzi.F2),
      F3: scriviDecimale(offerta.prezzi.F3),
    },
  };
}

function campiNumerici(bozza: BozzaOfferta): [string, string][] {
  const comuni: [string, string][] = [['commercializzazione', bozza.commercializzazione]];
  return bozza.tipo === 'fisso'
    ? [...FASCE.map((fascia): [string, string] => [`prezzi.${fascia}`, bozza.prezzi[fascia]]), ...comuni]
    : [['spread', bozza.spread], ...comuni];
}

/** Controlla la bozza del form e la trasforma in una offerta senza id. */
export function validaBozza(bozza: BozzaOfferta): EsitoBozza {
  const errori: ErroriBozza = {};
  const numeri = campiNumerici(bozza).map(([chiave, testo]) => {
    const numero = leggiDecimale(testo);
    if (Number.isNaN(numero)) errori[chiave] = 'Inserisci un numero';
    return numero;
  });

  const candidato =
    bozza.tipo === 'fisso'
      ? {
          tipo: bozza.tipo,
          nome: bozza.nome,
          prezzi: { F1: numeri[0], F2: numeri[1], F3: numeri[2] },
          commercializzazione: numeri[3],
        }
      : { tipo: bozza.tipo, nome: bozza.nome, spread: numeri[0], commercializzazione: numeri[1] };

  const risultato = offertaSenzaIdSchema.safeParse(candidato);
  if (!risultato.success) {
    risultato.error.issues.forEach((problema) => {
      const chiave = problema.path.join('.');
      if (!(chiave in errori)) errori[chiave] = problema.message;
    });
  }

  if (Object.keys(errori).length > 0 || !risultato.success) return { ok: false, errori };
  return { ok: true, offerta: risultato.data };
}
