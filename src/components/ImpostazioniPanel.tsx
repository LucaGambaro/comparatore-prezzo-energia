import { useId } from 'react';
import type { Impostazioni } from '../types';
import { NumeroInput } from './CampoDecimale';

interface Props {
  impostazioni: Impostazioni;
  onCambia: (impostazioni: Impostazioni) => void;
}

export function ImpostazioniPanel({ impostazioni, onCambia }: Props) {
  const idTitolo = useId();
  const idCampo = useId();
  const idAiuto = useId();

  return (
    <section className="pannello" aria-labelledby={idTitolo}>
      <h2 id={idTitolo}>Costi uguali per tutti i fornitori</h2>
      <div className="campo">
        <label htmlFor={idCampo}>
          Dispacciamento CdispD <span className="unita">(€/kWh)</span>
        </label>
        <NumeroInput
          id={idCampo}
          etichetta="Dispacciamento CdispD"
          valore={impostazioni.cdispd}
          onCambia={(cdispd) => onCambia({ ...impostazioni, cdispd })}
          descrizioneId={idAiuto}
        />
        <p id={idAiuto} className="aiuto">
          Corrispettivo regolato, si somma a ogni offerta sui kWh prelevati. Lo trovi nella
          «Spesa per la materia energia» della bolletta.
        </p>
      </div>
    </section>
  );
}
