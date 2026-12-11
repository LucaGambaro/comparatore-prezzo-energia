/** Legge un numero scritto con virgola o punto. Restituisce `NaN` se il testo non è un numero. */
export function leggiDecimale(testo: string): number {
  const pulito = testo.trim().replace(',', '.');
  if (pulito === '') return Number.NaN;
  const numero = Number(pulito);
  return Number.isFinite(numero) ? numero : Number.NaN;
}

/** Scrive un numero con la virgola decimale. */
export function scriviDecimale(numero: number): string {
  return String(numero).replace('.', ',');
}
