import type { Offerta } from '../types';
import { bozzaDaOfferta, bozzaVuota, validaBozza } from './offertaForm';

const fissa: Offerta = {
  id: 'a',
  tipo: 'fisso',
  nome: 'Fissa',
  prezzi: { F1: 0.2, F2: 0.18, F3: 0.15 },
  commercializzazione: 10.5,
};
const dinamica: Offerta = { id: 'b', tipo: 'dinamico', nome: 'Dinamica', spread: 0.02, commercializzazione: 8 };

describe('bozze', () => {
  it('crea una bozza vuota di tipo fisso', () => {
    expect(bozzaVuota().tipo).toBe('fisso');
  });

  it('crea una bozza da una offerta fissa con la virgola', () => {
    const bozza = bozzaDaOfferta(fissa);
    expect(bozza.prezzi).toEqual({ F1: '0,2', F2: '0,18', F3: '0,15' });
    expect(bozza.commercializzazione).toBe('10,5');
    expect(bozza.tipo).toBe('fisso');
  });

  it('crea una bozza da una offerta dinamica', () => {
    const bozza = bozzaDaOfferta(dinamica);
    expect(bozza).toMatchObject({ tipo: 'dinamico', spread: '0,02', commercializzazione: '8' });
  });
});

describe('validaBozza', () => {
  it('accetta una offerta fissa valida', () => {
    expect(validaBozza(bozzaDaOfferta(fissa))).toEqual({
      ok: true,
      offerta: { tipo: 'fisso', nome: 'Fissa', prezzi: fissa.tipo === 'fisso' ? fissa.prezzi : undefined, commercializzazione: 10.5 },
    });
  });

  it('accetta una offerta dinamica valida e ignora i prezzi', () => {
    const risultato = validaBozza({ ...bozzaDaOfferta(dinamica), prezzi: { F1: 'x', F2: '', F3: '' } });
    expect(risultato).toEqual({
      ok: true,
      offerta: { tipo: 'dinamico', nome: 'Dinamica', spread: 0.02, commercializzazione: 8 },
    });
  });

  it('accetta uno spread negativo', () => {
    expect(validaBozza({ ...bozzaDaOfferta(dinamica), spread: '-0,01' }).ok).toBe(true);
  });

  it('segnala tutti i campi vuoti di una offerta fissa', () => {
    const risultato = validaBozza(bozzaVuota());
    expect(risultato).toEqual({
      ok: false,
      errori: {
        nome: 'Il nome è obbligatorio',
        'prezzi.F1': 'Inserisci un numero',
        'prezzi.F2': 'Inserisci un numero',
        'prezzi.F3': 'Inserisci un numero',
        commercializzazione: 'Inserisci un numero',
      },
    });
  });

  it('segnala spread e commercializzazione mancanti nelle dinamiche', () => {
    const risultato = validaBozza({ ...bozzaVuota(), tipo: 'dinamico', nome: 'X' });
    expect(risultato).toEqual({
      ok: false,
      errori: { spread: 'Inserisci un numero', commercializzazione: 'Inserisci un numero' },
    });
  });

  it('rifiuta la commercializzazione negativa', () => {
    const risultato = validaBozza({ ...bozzaDaOfferta(fissa), commercializzazione: '-1' });
    expect(risultato).toEqual({
      ok: false,
      errori: { commercializzazione: 'Il valore non può essere negativo' },
    });
  });
});
