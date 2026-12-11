import { formatEuro, formatKwh, formatMese, formatPrezzo, formatValoreTooltip } from './formato';

const normalizza = (testo: string): string => testo.replace(/\s/g, ' ');

describe('formato', () => {
  it('formatta gli euro in italiano', () => {
    expect(normalizza(formatEuro(12345.5))).toBe('12.345,50 €');
  });

  it('formatta i kWh con al massimo un decimale', () => {
    expect(formatKwh(122.55)).toBe('122,6');
    expect(formatKwh(12000)).toBe('12.000');
  });

  it('formatta i prezzi con almeno tre decimali', () => {
    expect(formatPrezzo(0.12)).toBe('0,120');
    expect(formatPrezzo(0.12345)).toBe('0,1235');
  });

  it('formatta il mese in forma breve', () => {
    expect(formatMese('2026-03')).toBe('mar 2026');
  });

  it('formatta il valore del tooltip', () => {
    expect(normalizza(formatValoreTooltip(5))).toBe('5,00 €');
    expect(formatValoreTooltip('testo')).toBe('testo');
    expect(formatValoreTooltip(undefined)).toBe('');
  });
});
