import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatMese, formatValoreTooltip } from '../lib/formato';
import type { Offerta, RigaConfronto } from '../types';

/** Palette distinguibile anche senza vedere i colori rosso e verde. */
export const COLORI_OFFERTE = ['#0072B2', '#E69F00', '#009E73', '#CC79A7', '#56B4E9', '#D55E00'];

export function coloreOfferta(indice: number): string {
  return COLORI_OFFERTE[indice % COLORI_OFFERTE.length];
}

interface Props {
  righe: RigaConfronto[];
  offerte: Offerta[];
}

export function ConfrontoGrafico({ righe, offerte }: Props) {
  const [nascoste, setNascoste] = useState<ReadonlySet<string>>(new Set());

  function alterna(id: string) {
    setNascoste((corrente) => {
      const prossime = new Set(corrente);
      if (!prossime.delete(id)) prossime.add(id);
      return prossime;
    });
  }

  const dati = righe.map((riga) => ({ mese: formatMese(riga.mese), ...riga.costi }));

  return (
    <figure className="grafico">
      <figcaption>Costo mensile per offerta</figcaption>
      <ul className="legenda" aria-label="Offerte nel grafico">
        {offerte.map((offerta, indice) => (
          <li key={offerta.id}>
            <button
              type="button"
              className="legenda-voce"
              aria-pressed={!nascoste.has(offerta.id)}
              onClick={() => alterna(offerta.id)}
            >
              <span className="campione" style={{ background: coloreOfferta(indice) }} aria-hidden="true" />
              {offerta.nome}
            </button>
          </li>
        ))}
      </ul>
      <div
        className="grafico-area"
        role="img"
        aria-label="Grafico a barre del costo mensile per ogni offerta. I valori sono nella tabella di confronto."
      >
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={dati} margin={{ top: 8, right: 8, bottom: 8, left: 8 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--bordo)" />
            <XAxis dataKey="mese" tick={{ fill: 'var(--testo-secondario)', fontSize: 12 }} />
            <YAxis
              unit=" €"
              width={64}
              tick={{ fill: 'var(--testo-secondario)', fontSize: 12 }}
              label={{ value: '€ al mese', angle: -90, position: 'insideLeft', fill: 'var(--testo-secondario)' }}
            />
            <Tooltip formatter={formatValoreTooltip} />
            {offerte.map((offerta, indice) => (
              <Bar
                key={offerta.id}
                dataKey={offerta.id}
                name={offerta.nome}
                fill={coloreOfferta(indice)}
                hide={nascoste.has(offerta.id)}
                isAnimationActive={false}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </figure>
  );
}
