/** Crea un id corto e unico per una nuova offerta. */
export function nuovoId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
