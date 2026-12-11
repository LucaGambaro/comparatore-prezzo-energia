import { parseDati } from './parseData';

const mese = {
  mese: '2026-03',
  prelievo: { F1: 22, F2: 10, F3: 30 },
};

const INTESTAZIONE = 'mese,prelievo_F1,prelievo_F2,prelievo_F3';

describe('parseDati - JSON', () => {
  it('legge un elenco valido', () => {
    expect(parseDati(JSON.stringify([mese]))).toEqual({ ok: true, mesi: [mese] });
  });

  it('converte MM/YYYY in YYYY-MM e ordina i mesi', () => {
    const risultato = parseDati(
      JSON.stringify([{ ...mese, mese: '03/2026' }, { ...mese, mese: '01/2026' }]),
    );
    expect(risultato.ok && risultato.mesi.map((m) => m.mese)).toEqual(['2026-01', '2026-03']);
  });

  it('ignora il BOM iniziale', () => {
    expect(parseDati(`﻿${JSON.stringify([mese])}`).ok).toBe(true);
  });

  it('segnala JSON non valido', () => {
    expect(parseDati('[{')).toEqual({ ok: false, errori: ['Il file JSON non è valido'] });
  });

  it('segnala file vuoto', () => {
    expect(parseDati('  \n ')).toEqual({ ok: false, errori: ['Il file è vuoto'] });
  });

  it('segnala elenco vuoto', () => {
    expect(parseDati('[]')).toEqual({ ok: false, errori: ['Nessun mese trovato nel file'] });
  });

  it('segnala un oggetto al posto di un elenco', () => {
    const risultato = parseDati('{"mese":"2026-03"}');
    expect(risultato.ok).toBe(false);
    expect(!risultato.ok && risultato.errori[0]).toMatch(/^File: /);
  });

  it('indica mese e campo con valore non valido', () => {
    const risultato = parseDati(
      JSON.stringify([mese, { ...mese, mese: '2026-04', prelievo: { F1: -1, F2: 0, F3: 0 } }]),
    );
    expect(!risultato.ok && risultato.errori[0]).toMatch(/^Mese n\.2, prelievo\.F1: /);
  });

  it('rifiuta un mese con formato sbagliato', () => {
    const risultato = parseDati(JSON.stringify([{ ...mese, mese: 'marzo' }]));
    expect(!risultato.ok && risultato.errori[0]).toContain('Mese non valido');
  });

  it('ignora consumo e produzione se presenti nel JSON', () => {
    const completo = { ...mese, consumo: { F1: 1, F2: 1, F3: 1 }, produzione: { F1: 2, F2: 2, F3: 2 } };
    expect(parseDati(JSON.stringify([completo]))).toEqual({ ok: true, mesi: [mese] });
  });

  it('segnala i mesi duplicati', () => {
    const risultato = parseDati(JSON.stringify([mese, mese]));
    expect(risultato).toEqual({ ok: false, errori: ['Mesi duplicati: 2026-03'] });
  });
});

describe('parseDati - CSV', () => {
  it('legge un CSV con virgola', () => {
    const risultato = parseDati(`${INTESTAZIONE}\n2026-03,22,10,30`);
    expect(risultato).toEqual({ ok: true, mesi: [mese] });
  });

  it('legge un CSV con punto e virgola e decimali con virgola', () => {
    const csv = `${INTESTAZIONE.replaceAll(',', ';')}\r\n03/2026;22,5;10;30\r\n`;
    const risultato = parseDati(csv);
    expect(risultato.ok && risultato.mesi[0].prelievo.F1).toBe(22.5);
  });

  it('accetta intestazioni in minuscolo e con spazi', () => {
    const csv = `${INTESTAZIONE.toLowerCase().replaceAll(',', ' , ')}\n2026-03,22,10,30`;
    expect(parseDati(csv).ok).toBe(true);
  });

  it('segnala le colonne mancanti', () => {
    const risultato = parseDati('mese,prelievo_F1\n2026-03,1');
    expect(!risultato.ok && risultato.errori[0]).toContain('Colonne mancanti: prelievo_f2');
  });

  it('segnala le righe con numero di colonne sbagliato', () => {
    const risultato = parseDati(`${INTESTAZIONE}\n2026-03,1,2`);
    expect(risultato).toEqual({
      ok: false,
      errori: ["Riga 2: numero di colonne diverso dall'intestazione"],
    });
  });

  it('segnala celle vuote o non numeriche', () => {
    const risultato = parseDati(`${INTESTAZIONE}\n2026-03,,10,abc`);
    expect(!risultato.ok && risultato.errori).toHaveLength(2);
  });
});
