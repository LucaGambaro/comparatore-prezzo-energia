const euro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' });
const kwh = new Intl.NumberFormat('it-IT', { maximumFractionDigits: 1 });
const prezzo = new Intl.NumberFormat('it-IT', { minimumFractionDigits: 3, maximumFractionDigits: 4 });
const meseBreve = new Intl.DateTimeFormat('it-IT', { month: 'short', year: 'numeric', timeZone: 'UTC' });

export function formatEuro(valore: number): string {
  return euro.format(valore);
}

export function formatKwh(valore: number): string {
  return kwh.format(valore);
}

export function formatPrezzo(valore: number): string {
  return prezzo.format(valore);
}

/** Da `2026-03` a `mar 2026`. */
export function formatMese(mese: string): string {
  const [anno, numero] = mese.split('-').map(Number);
  return meseBreve.format(new Date(Date.UTC(anno, numero - 1, 1)));
}

/** Testo del tooltip del grafico. I numeri diventano euro. */
export function formatValoreTooltip(valore: number | string | readonly (number | string)[] | undefined): string {
  return typeof valore === 'number' ? formatEuro(valore) : String(valore ?? '');
}
