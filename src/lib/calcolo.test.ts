import type { MeseDati, Offerta } from '../types';
import { calcolaConfronto, costoMese, margineVittoria, prezzoFascia } from './calcolo';

const mese: MeseDati = {
  mese: '2026-03',
  prelievo: { F1: 100, F2: 50, F3: 50 },
};

const fissa: Offerta = {
  id: 'a',
  tipo: 'fisso',
  nome: 'Fissa',
  prezzi: { F1: 0.2, F2: 0.18, F3: 0.15 },
  commercializzazione: 10,
};

const dinamica: Offerta = {
  id: 'b',
  tipo: 'dinamico',
  nome: 'Dinamica',
  spread: 0.02,
  commercializzazione: 8,
};

const pun = { F1: 0.12, F2: 0.1, F3: 0.08 };

describe('prezzoFascia', () => {
  it('usa il prezzo della fascia per le offerte fisse', () => {
    expect(prezzoFascia(fissa, pun, 'F2')).toBe(0.18);
  });

  it('somma PUN e spread per le offerte dinamiche', () => {
    expect(prezzoFascia(dinamica, pun, 'F1')).toBeCloseTo(0.14);
  });
});

describe('costoMese', () => {
  it('calcola prelievo × prezzo più commercializzazione (fisso)', () => {
    // 100×0.20 + 50×0.18 + 50×0.15 + 10 = 46.5
    expect(costoMese(fissa, mese, pun, 0)).toBe(46.5);
  });

  it('calcola il costo di una offerta dinamica con il PUN', () => {
    // 100×0.14 + 50×0.12 + 50×0.10 + 8 = 33
    expect(costoMese(dinamica, mese, pun, 0)).toBe(33);
  });

  it('con prelievo zero paga solo la commercializzazione', () => {
    const senzaPrelievo = { ...mese, prelievo: { F1: 0, F2: 0, F3: 0 } };
    expect(costoMese(fissa, senzaPrelievo, pun, 0)).toBe(10);
  });

  it('aggiunge il dispacciamento sui kWh prelevati, uguale per ogni offerta', () => {
    // prelievo 200 kWh × 0,015 = 3
    expect(costoMese(fissa, mese, pun, 0.015)).toBe(49.5);
    expect(costoMese(dinamica, mese, pun, 0.015)).toBe(36);
  });

  it('accetta un dispacciamento negativo', () => {
    expect(costoMese(fissa, mese, pun, -0.01)).toBe(44.5);
  });

  it('arrotonda ai centesimi', () => {
    const strana: Offerta = { ...fissa, prezzi: { F1: 0.1234, F2: 0, F3: 0 }, commercializzazione: 0 };
    expect(costoMese(strana, mese, pun, 0)).toBe(12.34);
  });
});

describe('calcolaConfronto', () => {
  const marzo = mese;
  const aprile: MeseDati = { ...mese, mese: '2026-04' };

  it('calcola righe, totali e offerta migliore', () => {
    const confronto = calcolaConfronto([marzo, aprile], [fissa, dinamica], pun, 0);
    expect(confronto.righe).toEqual([
      { mese: '2026-03', costi: { a: 46.5, b: 33 } },
      { mese: '2026-04', costi: { a: 46.5, b: 33 } },
    ]);
    expect(confronto.totali).toEqual({ a: 93, b: 66 });
    expect(confronto.migliore).toBe(dinamica);
  });

  it('il dispacciamento comune cambia i totali ma non l’offerta migliore', () => {
    const senza = calcolaConfronto([marzo], [fissa, dinamica], pun, 0);
    const con = calcolaConfronto([marzo], [fissa, dinamica], pun, 0.02);
    expect(con.totali).toEqual({ a: 50.5, b: 37 });
    expect(con.migliore).toBe(senza.migliore);
  });

  it('cambia vincitore al cambiare del PUN', () => {
    const punAlto = { F1: 0.3, F2: 0.3, F3: 0.3 };
    expect(calcolaConfronto([marzo], [fissa, dinamica], punAlto, 0).migliore).toBe(fissa);
  });

  it('in caso di parità sceglie la prima offerta', () => {
    const copia = { ...fissa, id: 'c' };
    expect(calcolaConfronto([marzo], [fissa, copia], pun, 0).migliore).toBe(fissa);
  });

  it('non ha offerta migliore senza mesi', () => {
    const confronto = calcolaConfronto([], [fissa], pun, 0);
    expect(confronto.migliore).toBeNull();
    expect(confronto.totali).toEqual({ a: 0 });
  });

  it('non ha offerta migliore senza offerte', () => {
    expect(calcolaConfronto([marzo], [], pun, 0)).toEqual({ righe: [{ mese: '2026-03', costi: {} }], totali: {}, migliore: null });
  });
});

describe('margineVittoria', () => {
  const altra: Offerta = { ...fissa, id: 'c', nome: 'Altra', commercializzazione: 20 };

  it('calcola la distanza dalla seconda offerta', () => {
    const offerte = [fissa, dinamica, altra];
    const confronto = calcolaConfronto([mese], offerte, pun, 0);
    // totali: a 46.5, b 33, c 56.5 -> migliore b, seconda a
    expect(margineVittoria(confronto, offerte)).toEqual({ secondo: fissa, differenza: 13.5 });
  });

  it('non ha margine con una sola offerta', () => {
    const confronto = calcolaConfronto([mese], [fissa], pun, 0);
    expect(margineVittoria(confronto, [fissa])).toBeNull();
  });

  it('non ha margine senza migliore', () => {
    const confronto = calcolaConfronto([], [fissa, dinamica], pun, 0);
    expect(margineVittoria(confronto, [fissa, dinamica])).toBeNull();
  });
});
