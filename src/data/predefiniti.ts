import type { Impostazioni, MeseDati, Offerta, ScenariPun } from '../types';

/** Valori di esempio per il PUN in €/kWh. L'utente può modificarli. */
export const SCENARI_PUN_PREDEFINITI: ScenariPun = {
  basso: { F1: 0.09, F2: 0.09, F3: 0.09 },
  medio: { F1: 0.12, F2: 0.12, F3: 0.12 },
  alto: { F1: 0.15, F2: 0.15, F3: 0.15 },
};

/** CdispD preso da una bolletta reale. L'utente può modificarlo. */
export const IMPOSTAZIONI_PREDEFINITE: Impostazioni = { cdispd: 0.014642 };

export const OFFERTE_PREDEFINITE: Offerta[] = [];

export const MESI_PREDEFINITI: MeseDati[] = [];

export const DATI_ESEMPIO: MeseDati[] = [
  { mese: '2026-01', prelievo: { F1: 82, F2: 68, F3: 150 } },
  { mese: '2026-02', prelievo: { F1: 45, F2: 55, F3: 140 } },
  { mese: '2026-03', prelievo: { F1: 30, F2: 10, F3: 30 } },
];
