import { ArrowDown, ArrowUp, ArrowUpDown, Trophy } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import { calcolaConfronto, margineVittoria } from '../lib/calcolo';
import { formatEuro, formatMese } from '../lib/formato';
import { CHIAVE_MESE, ordinaRighe, prossimoOrdinamento, type Ordinamento } from '../lib/ordina';
import type { MeseDati, Offerta, PerFascia, ScenarioId } from '../types';
import { ConfrontoGrafico } from './ConfrontoGrafico';

interface Props {
  mesi: MeseDati[];
  offerte: Offerta[];
  pun: PerFascia;
  scenario: ScenarioId;
  /** CdispD in €/kWh. */
  cdispd: number;
}

function ariaSort(ordinamento: Ordinamento, chiave: string): 'ascending' | 'descending' | 'none' {
  if (ordinamento.chiave !== chiave) return 'none';
  return ordinamento.direzione === 'asc' ? 'ascending' : 'descending';
}

function IconaOrdine({ ordinamento, chiave }: { ordinamento: Ordinamento; chiave: string }) {
  if (ordinamento.chiave !== chiave) return <ArrowUpDown aria-hidden="true" size={14} />;
  return ordinamento.direzione === 'asc' ? (
    <ArrowUp aria-hidden="true" size={14} />
  ) : (
    <ArrowDown aria-hidden="true" size={14} />
  );
}

export function Confronto({ mesi, offerte, pun, scenario, cdispd }: Props) {
  const idTitolo = useId();
  const [ordinamento, setOrdinamento] = useState<Ordinamento>({ chiave: CHIAVE_MESE, direzione: 'asc' });

  const confronto = useMemo(() => calcolaConfronto(mesi, offerte, pun, cdispd), [mesi, offerte, pun, cdispd]);
  const righe = useMemo(() => ordinaRighe(confronto.righe, ordinamento), [confronto.righe, ordinamento]);
  const margine = margineVittoria(confronto, offerte);

  const intestazione = (
    <h2 id={idTitolo}>Confronto bollette</h2>
  );

  if (mesi.length === 0 || offerte.length === 0) {
    return (
      <section className="pannello" aria-labelledby={idTitolo}>
        {intestazione}
        <p className="vuoto">
          {mesi.length === 0
            ? 'Carica i dati di prelievo (o usa i dati di esempio) per vedere il confronto.'
            : 'Aggiungi almeno una offerta per vedere il confronto.'}
        </p>
      </section>
    );
  }

  const ordina = (chiave: string) => setOrdinamento((corrente) => prossimoOrdinamento(corrente, chiave));

  return (
    <section className="pannello" aria-labelledby={idTitolo}>
      {intestazione}

      {confronto.migliore ? (
        <p className="vincitore" role="status">
          <Trophy aria-hidden="true" size={20} />
          <span>
            Conviene: <strong>{confronto.migliore.nome}</strong> con {formatEuro(confronto.totali[confronto.migliore.id])} in{' '}
            {mesi.length} {mesi.length === 1 ? 'mese' : 'mesi'}
            {margine
              ? `, ${formatEuro(margine.differenza)} in meno di ${margine.secondo.nome}`
              : ''}
            .
          </span>
        </p>
      ) : null}
      <p className="aiuto">
        Energia, dispacciamento e commercializzazione, sul prelievo dalla rete. Scenario PUN in uso: <strong>{scenario}</strong>.
      </p>

      <div className="tabella-scroll">
        <table>
          <caption className="solo-lettori">Costo mensile per offerta, in euro</caption>
          <thead>
            <tr>
              <th scope="col" aria-sort={ariaSort(ordinamento, CHIAVE_MESE)}>
                <button type="button" className="ordina" onClick={() => ordina(CHIAVE_MESE)}>
                  Mese <IconaOrdine ordinamento={ordinamento} chiave={CHIAVE_MESE} />
                </button>
              </th>
              {offerte.map((offerta) => (
                <th key={offerta.id} scope="col" className="num" aria-sort={ariaSort(ordinamento, offerta.id)}>
                  <button type="button" className="ordina" onClick={() => ordina(offerta.id)}>
                    {offerta.nome} <IconaOrdine ordinamento={ordinamento} chiave={offerta.id} />
                  </button>
                  {confronto.migliore?.id === offerta.id ? (
                    <span className="tag tag-migliore">
                      <Trophy aria-hidden="true" size={12} /> Migliore
                    </span>
                  ) : null}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {righe.map((riga) => (
              <tr key={riga.mese}>
                <th scope="row">{formatMese(riga.mese)}</th>
                {offerte.map((offerta) => (
                  <td key={offerta.id} className="num">
                    {formatEuro(riga.costi[offerta.id])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Totale</th>
              {offerte.map((offerta) => (
                <td key={offerta.id} className="num totale">
                  {formatEuro(confronto.totali[offerta.id])}
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>

      <ConfrontoGrafico righe={confronto.righe} offerte={offerte} />
    </section>
  );
}
