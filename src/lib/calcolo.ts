import { totaleFasce } from './report';
import { FASCE, type Confronto, type Fascia, type MeseDati, type Offerta, type PerFascia } from '../types';

function arrotonda(valore: number): number {
  return Math.round(valore * 100) / 100;
}

/** Prezzo in €/kWh di una offerta per una fascia. Le offerte dinamiche usano il PUN dello scenario. */
export function prezzoFascia(offerta: Offerta, pun: PerFascia, fascia: Fascia): number {
  return offerta.tipo === 'fisso' ? offerta.prezzi[fascia] : pun[fascia] + offerta.spread;
}

/** Costo in € di un mese: prelievo per fascia per prezzo, più dispacciamento e commercializzazione. */
export function costoMese(offerta: Offerta, mese: MeseDati, pun: PerFascia, cdispd: number): number {
  const energia = FASCE.reduce(
    (somma, fascia) => somma + mese.prelievo[fascia] * prezzoFascia(offerta, pun, fascia),
    0,
  );
  const dispacciamento = totaleFasce(mese.prelievo) * cdispd;
  return arrotonda(energia + dispacciamento + offerta.commercializzazione);
}

/** Costi mensili, totali e offerta più conveniente. */
export function calcolaConfronto(
  mesi: MeseDati[],
  offerte: Offerta[],
  pun: PerFascia,
  cdispd: number,
): Confronto {
  const righe = mesi.map((mese) => ({
    mese: mese.mese,
    costi: Object.fromEntries(offerte.map((offerta) => [offerta.id, costoMese(offerta, mese, pun, cdispd)])),
  }));

  const totali = Object.fromEntries(
    offerte.map((offerta) => [
      offerta.id,
      arrotonda(righe.reduce((somma, riga) => somma + riga.costi[offerta.id], 0)),
    ]),
  );

  const migliore =
    mesi.length === 0
      ? null
      : offerte.reduce<Offerta | null>(
          (corrente, offerta) =>
            corrente === null || totali[offerta.id] < totali[corrente.id] ? offerta : corrente,
          null,
        );

  return { righe, totali, migliore };
}

export interface Margine {
  secondo: Offerta;
  /** Euro risparmiati con la migliore rispetto alla seconda. */
  differenza: number;
}

/** Distanza in € tra la migliore offerta e la seconda. `null` se manca una delle due. */
export function margineVittoria(confronto: Confronto, offerte: Offerta[]): Margine | null {
  const { migliore, totali } = confronto;
  if (migliore === null) return null;
  const altre = offerte.filter((offerta) => offerta.id !== migliore.id);
  if (altre.length === 0) return null;
  const secondo = altre.reduce((corrente, offerta) =>
    totali[offerta.id] < totali[corrente.id] ? offerta : corrente,
  );
  return { secondo, differenza: arrotonda(totali[secondo.id] - totali[migliore.id]) };
}
