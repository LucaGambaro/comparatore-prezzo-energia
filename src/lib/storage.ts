import type { ZodType } from 'zod';

/** Legge un valore salvato. Se manca o non è valido, restituisce il valore predefinito. */
export function leggiStorage<T>(chiave: string, schema: ZodType<T>, predefinito: T): T {
  try {
    const grezzo = window.localStorage.getItem(chiave);
    if (grezzo === null) return predefinito;
    const risultato = schema.safeParse(JSON.parse(grezzo));
    return risultato.success ? risultato.data : predefinito;
  } catch {
    return predefinito;
  }
}

/** Salva un valore. Restituisce `false` se il browser rifiuta la scrittura. */
export function scriviStorage(chiave: string, valore: object): boolean {
  try {
    window.localStorage.setItem(chiave, JSON.stringify(valore));
    return true;
  } catch {
    return false;
  }
}
