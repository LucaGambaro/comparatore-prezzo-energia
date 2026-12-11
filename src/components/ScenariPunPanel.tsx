import { useId } from 'react';
import { FASCE, SCENARI_ID, type ScenarioId, type ScenariPun } from '../types';
import { NumeroInput } from './CampoDecimale';

interface Props {
  scenari: ScenariPun;
  attivo: ScenarioId;
  onCambiaScenari: (scenari: ScenariPun) => void;
  onCambiaAttivo: (scenario: ScenarioId) => void;
}

const ETICHETTE: Record<ScenarioId, string> = { basso: 'Basso', medio: 'Medio', alto: 'Alto' };

export function ScenariPunPanel({ scenari, attivo, onCambiaScenari, onCambiaAttivo }: Props) {
  const idTitolo = useId();

  return (
    <section className="pannello" aria-labelledby={idTitolo}>
      <h2 id={idTitolo}>Scenari PUN</h2>
      <p className="aiuto">
        Il PUN medio in €/kWh per fascia. Lo usano solo le offerte dinamiche. Metti lo stesso valore
        in tutte le fasce per il caso semplice.
      </p>
      <div className="tabella-scroll">
        <table>
          <caption className="solo-lettori">PUN per scenario e fascia, in €/kWh</caption>
          <thead>
            <tr>
              <th scope="col">Scenario in uso</th>
              {FASCE.map((fascia) => (
                <th key={fascia} scope="col" className="num">
                  {fascia}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SCENARI_ID.map((scenario) => (
              <tr key={scenario}>
                <th scope="row">
                  <label className="radio">
                    <input
                      type="radio"
                      name="scenario-attivo"
                      checked={attivo === scenario}
                      onChange={() => onCambiaAttivo(scenario)}
                    />
                    {ETICHETTE[scenario]}
                  </label>
                </th>
                {FASCE.map((fascia) => (
                  <td key={fascia}>
                    <NumeroInput
                      id={`pun-${scenario}-${fascia}`}
                      etichetta={`PUN ${ETICHETTE[scenario].toLowerCase()} ${fascia}`}
                      valore={scenari[scenario][fascia]}
                      onCambia={(valore) =>
                        onCambiaScenari({ ...scenari, [scenario]: { ...scenari[scenario], [fascia]: valore } })
                      }
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
