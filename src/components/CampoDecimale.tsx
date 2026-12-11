import { useEffect, useState } from 'react';
import { leggiDecimale, scriviDecimale } from '../lib/numero';

interface CampoTestoProps {
  id: string;
  etichetta: string;
  valore: string;
  onCambia: (valore: string) => void;
  errore?: string;
  aiuto?: string;
  unita?: string;
}

/** Campo numerico controllato come testo, per accettare la virgola. */
export function CampoTesto({ id, etichetta, valore, onCambia, errore, aiuto, unita }: CampoTestoProps) {
  const descrizioni = [aiuto ? `${id}-aiuto` : '', errore ? `${id}-errore` : ''].filter(Boolean).join(' ');
  return (
    <div className="campo">
      <label htmlFor={id}>
        {etichetta}
        {unita ? <span className="unita"> ({unita})</span> : null}
      </label>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={valore}
        onChange={(evento) => onCambia(evento.target.value)}
        aria-invalid={errore ? true : undefined}
        aria-describedby={descrizioni || undefined}
      />
      {aiuto ? (
        <p id={`${id}-aiuto`} className="aiuto">
          {aiuto}
        </p>
      ) : null}
      {errore ? (
        <p id={`${id}-errore`} className="errore">
          {errore}
        </p>
      ) : null}
    </div>
  );
}

interface NumeroInputProps {
  id: string;
  etichetta: string;
  valore: number;
  onCambia: (valore: number) => void;
  /** Id di un testo che descrive il campo. */
  descrizioneId?: string;
}

/** Campo che salva solo numeri validi. Se il testo non è valido, torna all'ultimo valore al blur. */
export function NumeroInput({ id, etichetta, valore, onCambia, descrizioneId }: NumeroInputProps) {
  const [testo, setTesto] = useState(scriviDecimale(valore));

  useEffect(() => {
    setTesto((corrente) => (leggiDecimale(corrente) === valore ? corrente : scriviDecimale(valore)));
  }, [valore]);

  return (
    <input
      id={id}
      type="text"
      inputMode="decimal"
      autoComplete="off"
      aria-label={etichetta}
      aria-describedby={descrizioneId}
      value={testo}
      onChange={(evento) => {
        setTesto(evento.target.value);
        const numero = leggiDecimale(evento.target.value);
        if (!Number.isNaN(numero)) onCambia(numero);
      }}
      onBlur={() => setTesto(scriviDecimale(valore))}
    />
  );
}
