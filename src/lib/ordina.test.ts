import type { RigaConfronto } from '../types';
import { CHIAVE_MESE, ordinaRighe, prossimoOrdinamento } from './ordina';

const righe: RigaConfronto[] = [
  { mese: '2026-02', costi: { a: 30 } },
  { mese: '2026-01', costi: { a: 50 } },
  { mese: '2026-03', costi: { a: 10 } },
];

describe('ordinaRighe', () => {
  it('ordina per mese', () => {
    const asc = ordinaRighe(righe, { chiave: CHIAVE_MESE, direzione: 'asc' });
    expect(asc.map((r) => r.mese)).toEqual(['2026-01', '2026-02', '2026-03']);
    const desc = ordinaRighe(righe, { chiave: CHIAVE_MESE, direzione: 'desc' });
    expect(desc.map((r) => r.mese)).toEqual(['2026-03', '2026-02', '2026-01']);
  });

  it('ordina per costo di una offerta senza modificare l’elenco originale', () => {
    const ordinate = ordinaRighe(righe, { chiave: 'a', direzione: 'asc' });
    expect(ordinate.map((r) => r.costi.a)).toEqual([10, 30, 50]);
    expect(righe[0].mese).toBe('2026-02');
  });

  it('tratta come zero un costo mancante', () => {
    const ordinate = ordinaRighe(righe, { chiave: 'x', direzione: 'asc' });
    expect(ordinate).toHaveLength(3);
  });
});

describe('prossimoOrdinamento', () => {
  it('inverte la direzione sulla stessa colonna', () => {
    expect(prossimoOrdinamento({ chiave: 'a', direzione: 'asc' }, 'a')).toEqual({ chiave: 'a', direzione: 'desc' });
    expect(prossimoOrdinamento({ chiave: 'a', direzione: 'desc' }, 'a')).toEqual({ chiave: 'a', direzione: 'asc' });
  });

  it('parte da asc su una colonna nuova', () => {
    expect(prossimoOrdinamento({ chiave: 'a', direzione: 'desc' }, 'b')).toEqual({ chiave: 'b', direzione: 'asc' });
  });
});
