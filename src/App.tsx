import { useCallback } from 'react';
import { Confronto } from './components/Confronto';
import { DatiPanel } from './components/DatiPanel';
import { OffertePanel } from './components/OffertePanel';
import { ImpostazioniPanel } from './components/ImpostazioniPanel';
import { ScenariPunPanel } from './components/ScenariPunPanel';
import {
  IMPOSTAZIONI_PREDEFINITE,
  MESI_PREDEFINITI,
  OFFERTE_PREDEFINITE,
  SCENARI_PUN_PREDEFINITI,
} from './data/predefiniti';
import { usePersistentState } from './hooks/usePersistentState';
import { nuovoId } from './lib/id';
import { impostazioniSchema, mesiDatiSchema, offerteSchema, scenarioSalvatoSchema, scenariPunSchema } from './schemas';
import type { MeseDati, Offerta, OffertaSenzaId, ScenarioId } from './types';

const CHIAVI = {
  mesi: 'usoEnergia.mesi',
  offerte: 'usoEnergia.offerte',
  scenari: 'usoEnergia.scenari',
  scenario: 'usoEnergia.scenario',
  impostazioni: 'usoEnergia.impostazioni',
};

export function App() {
  const [mesi, setMesi] = usePersistentState<MeseDati[]>(CHIAVI.mesi, mesiDatiSchema, MESI_PREDEFINITI);
  const [offerte, setOfferte] = usePersistentState<Offerta[]>(CHIAVI.offerte, offerteSchema, OFFERTE_PREDEFINITE);
  const [scenari, setScenari] = usePersistentState(CHIAVI.scenari, scenariPunSchema, SCENARI_PUN_PREDEFINITI);
  const [scenarioSalvato, setScenarioSalvato] = usePersistentState<{ id: ScenarioId }>(
    CHIAVI.scenario,
    scenarioSalvatoSchema,
    { id: 'medio' },
  );
  const scenario = scenarioSalvato.id;
  const [impostazioni, setImpostazioni] = usePersistentState(
    CHIAVI.impostazioni,
    impostazioniSchema,
    IMPOSTAZIONI_PREDEFINITE,
  );

  const aggiungi = useCallback(
    (offerta: OffertaSenzaId) => setOfferte((corrente) => [...corrente, { ...offerta, id: nuovoId() }]),
    [setOfferte],
  );
  const modifica = useCallback(
    (id: string, offerta: OffertaSenzaId) =>
      setOfferte((corrente) => corrente.map((esistente) => (esistente.id === id ? { ...offerta, id } : esistente))),
    [setOfferte],
  );
  const elimina = useCallback(
    (id: string) => setOfferte((corrente) => corrente.filter((offerta) => offerta.id !== id)),
    [setOfferte],
  );

  return (
    <>
      <a className="salta" href="#confronto">
        Vai al confronto
      </a>
      <header className="testata">
        <h1>Confronto offerte energia</h1>
        <p>Quale offerta conviene davvero sul tuo prelievo dalla rete.</p>
      </header>
      <main className="layout">
        <div className="colonna-input">
          <DatiPanel mesi={mesi} onCarica={setMesi} />
          <OffertePanel offerte={offerte} onAggiungi={aggiungi} onModifica={modifica} onElimina={elimina} />
          <ImpostazioniPanel impostazioni={impostazioni} onCambia={setImpostazioni} />
          <ScenariPunPanel
            scenari={scenari}
            attivo={scenario}
            onCambiaScenari={setScenari}
            onCambiaAttivo={(id) => setScenarioSalvato({ id })}
          />
        </div>
        <div id="confronto" className="colonna-risultati" tabIndex={-1}>
          <Confronto
            mesi={mesi}
            offerte={offerte}
            pun={scenari[scenario]}
            scenario={scenario}
            cdispd={impostazioni.cdispd}
          />
        </div>
      </main>
    </>
  );
}
