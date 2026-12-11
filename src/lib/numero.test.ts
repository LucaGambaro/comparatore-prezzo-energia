import { leggiDecimale, scriviDecimale } from './numero';

describe('numero', () => {
  it('legge virgola e punto', () => {
    expect(leggiDecimale('0,12')).toBe(0.12);
    expect(leggiDecimale(' 0.12 ')).toBe(0.12);
  });

  it('restituisce NaN per testo vuoto o non numerico', () => {
    expect(leggiDecimale('')).toBeNaN();
    expect(leggiDecimale('abc')).toBeNaN();
    expect(leggiDecimale('Infinity')).toBeNaN();
  });

  it('scrive con la virgola', () => {
    expect(scriviDecimale(0.12)).toBe('0,12');
    expect(scriviDecimale(5)).toBe('5');
  });
});
