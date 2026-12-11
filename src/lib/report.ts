import { FASCE, type MeseDati, type PerFascia } from '../types';

export function totaleFasce(valori: PerFascia): number {
  return FASCE.reduce((somma, fascia) => somma + valori[fascia], 0);
}

/** Somma il prelievo in kWh per fascia su tutti i mesi. */
export function sommaPrelievo(mesi: MeseDati[]): PerFascia {
  return mesi.reduce<PerFascia>(
    (somma, mese) => ({
      F1: somma.F1 + mese.prelievo.F1,
      F2: somma.F2 + mese.prelievo.F2,
      F3: somma.F3 + mese.prelievo.F3,
    }),
    { F1: 0, F2: 0, F3: 0 },
  );
}
