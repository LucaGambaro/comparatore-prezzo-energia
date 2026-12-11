import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';
import type { ZodType } from 'zod';
import { leggiStorage, scriviStorage } from '../lib/storage';

/** Come `useState`, ma salva il valore nel localStorage e lo controlla con lo schema alla lettura. */
export function usePersistentState<T extends object>(
  chiave: string,
  schema: ZodType<T>,
  predefinito: T,
): [T, Dispatch<SetStateAction<T>>] {
  const [valore, setValore] = useState<T>(() => leggiStorage(chiave, schema, predefinito));

  useEffect(() => {
    // Se il salvataggio fallisce, i dati restano solo in memoria.
    scriviStorage(chiave, valore);
  }, [chiave, valore]);

  return [valore, setValore];
}
