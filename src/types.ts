export const FASCE = ['F1', 'F2', 'F3'] as const;
export type Fascia = (typeof FASCE)[number];

/** Un valore numerico per ogni fascia oraria. */
export type PerFascia = Record<Fascia, number>;

/** Dati mensili in kWh. `prelievo` è l'energia prelevata dalla rete, cioè quella che si paga. */
export interface MeseDati {
  /** Formato `YYYY-MM`. */
  mese: string;
  prelievo: PerFascia;
}

export const SCENARI_ID = ['basso', 'medio', 'alto'] as const;
export type ScenarioId = (typeof SCENARI_ID)[number];

/** PUN (€/kWh) per fascia, per ogni scenario. */
export type ScenariPun = Record<ScenarioId, PerFascia>;

/** Impostazioni comuni a tutti i fornitori. */
export interface Impostazioni {
  /** Corrispettivo di dispacciamento CdispD in €/kWh, regolato e uguale per tutti. */
  cdispd: number;
}

export interface OffertaFissa {
  id: string;
  tipo: 'fisso';
  nome: string;
  /** €/kWh per fascia. */
  prezzi: PerFascia;
  /** €/mese. */
  commercializzazione: number;
}

export interface OffertaDinamica {
  id: string;
  tipo: 'dinamico';
  nome: string;
  /** €/kWh, sommato al PUN dello scenario. */
  spread: number;
  /** €/mese. */
  commercializzazione: number;
}

export type Offerta = OffertaFissa | OffertaDinamica;

export type OffertaSenzaId = Omit<OffertaFissa, 'id'> | Omit<OffertaDinamica, 'id'>;

export interface RigaConfronto {
  mese: string;
  /** Costo in € per id offerta. */
  costi: Record<string, number>;
}

export interface Confronto {
  righe: RigaConfronto[];
  totali: Record<string, number>;
  /** Offerta con il totale più basso, `null` se non ci sono dati o offerte. */
  migliore: Offerta | null;
}

export type RisultatoParsing =
  | { ok: true; mesi: MeseDati[] }
  | { ok: false; errori: string[] };
