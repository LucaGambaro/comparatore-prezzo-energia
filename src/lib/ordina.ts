import type { RigaConfronto } from '../types';

export const CHIAVE_MESE = '__mese__';

export interface Ordinamento {
  /** `CHIAVE_MESE` oppure l'id di una offerta. */
  chiave: string;
  direzione: 'asc' | 'desc';
}

/** Stessa colonna: inverte la direzione. Colonna nuova: parte da asc. */
export function prossimoOrdinamento(corrente: Ordinamento, chiave: string): Ordinamento {
  if (corrente.chiave !== chiave) return { chiave, direzione: 'asc' };
  return { chiave, direzione: corrente.direzione === 'asc' ? 'desc' : 'asc' };
}

export function ordinaRighe(righe: RigaConfronto[], ordinamento: Ordinamento): RigaConfronto[] {
  const segno = ordinamento.direzione === 'asc' ? 1 : -1;
  const confronta = (a: RigaConfronto, b: RigaConfronto): number =>
    ordinamento.chiave === CHIAVE_MESE
      ? a.mese.localeCompare(b.mese)
      : (a.costi[ordinamento.chiave] ?? 0) - (b.costi[ordinamento.chiave] ?? 0);
  return [...righe].sort((a, b) => segno * confronta(a, b));
}
