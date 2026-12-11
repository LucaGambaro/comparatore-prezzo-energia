import type { MeseDati, Offerta } from '../types';

export const marzo: MeseDati = {
  mese: '2026-03',
  prelievo: { F1: 100, F2: 50, F3: 50 },
};

export const aprile: MeseDati = {
  ...marzo,
  mese: '2026-04',
  prelievo: { F1: 10, F2: 10, F3: 10 },
};

export const fissa: Offerta = {
  id: 'a',
  tipo: 'fisso',
  nome: 'Fissa Casa',
  prezzi: { F1: 0.2, F2: 0.18, F3: 0.15 },
  commercializzazione: 10,
};

export const dinamica: Offerta = {
  id: 'b',
  tipo: 'dinamico',
  nome: 'Dinamica Web',
  spread: 0.02,
  commercializzazione: 8,
};
