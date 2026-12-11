import type { MeseDati } from '../types';
import { sommaPrelievo, totaleFasce } from './report';

const mesi: MeseDati[] = [
  { mese: '2026-01', prelievo: { F1: 9, F2: 18, F3: 27 } },
  { mese: '2026-02', prelievo: { F1: 1, F2: 1, F3: 1 } },
];

describe('report', () => {
  it('somma il prelievo per fascia', () => {
    expect(sommaPrelievo(mesi)).toEqual({ F1: 10, F2: 19, F3: 28 });
  });

  it('restituisce zeri senza mesi', () => {
    expect(sommaPrelievo([])).toEqual({ F1: 0, F2: 0, F3: 0 });
  });

  it('somma le tre fasce', () => {
    expect(totaleFasce({ F1: 1, F2: 2, F3: 3 })).toBe(6);
  });
});
