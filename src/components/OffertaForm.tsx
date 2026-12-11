import { useEffect, useRef, useState, type FormEvent } from 'react';
import { bozzaDaOfferta, bozzaVuota, validaBozza, type BozzaOfferta, type ErroriBozza } from '../lib/offertaForm';
import { FASCE, type Offerta, type OffertaSenzaId } from '../types';
import { CampoTesto } from './CampoDecimale';

interface Props {
  /** Offerta da modificare. Senza questa, il form crea una offerta nuova. */
  iniziale?: Offerta;
  onSalva: (offerta: OffertaSenzaId) => void;
  onAnnulla?: () => void;
}

export function OffertaForm({ iniziale, onSalva, onAnnulla }: Props) {
  const modulo = useRef<HTMLFormElement>(null);
  const [bozza, setBozza] = useState<BozzaOfferta>(() => (iniziale ? bozzaDaOfferta(iniziale) : bozzaVuota()));
  const [errori, setErrori] = useState<ErroriBozza>({});

  useEffect(() => {
    // Dopo un invio non valido, sposta il focus sul primo campo con errore.
    modulo.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [errori]);

  function invia(evento: FormEvent) {
    evento.preventDefault();
    const esito = validaBozza(bozza);
    if (!esito.ok) {
      setErrori(esito.errori);
      return;
    }
    setErrori({});
    onSalva(esito.offerta);
    if (!iniziale) setBozza(bozzaVuota());
  }

  return (
    <form ref={modulo} onSubmit={invia} noValidate className="modulo">
      <CampoTesto
        id="offerta-nome"
        etichetta="Nome del fornitore"
        valore={bozza.nome}
        onCambia={(nome) => setBozza({ ...bozza, nome })}
        errore={errori.nome}
      />

      <fieldset>
        <legend>Tipo di prezzo</legend>
        <label className="radio">
          <input
            type="radio"
            name="tipo"
            checked={bozza.tipo === 'fisso'}
            onChange={() => setBozza({ ...bozza, tipo: 'fisso' })}
          />
          Fisso per fascia
        </label>
        <label className="radio">
          <input
            type="radio"
            name="tipo"
            checked={bozza.tipo === 'dinamico'}
            onChange={() => setBozza({ ...bozza, tipo: 'dinamico' })}
          />
          Dinamico (PUN + spread)
        </label>
      </fieldset>

      {bozza.tipo === 'fisso' ? (
        <div className="griglia-3">
          {FASCE.map((fascia) => (
            <CampoTesto
              key={fascia}
              id={`offerta-prezzo-${fascia}`}
              etichetta={`Prezzo ${fascia}`}
              unita="€/kWh"
              valore={bozza.prezzi[fascia]}
              onCambia={(valore) => setBozza({ ...bozza, prezzi: { ...bozza.prezzi, [fascia]: valore } })}
              errore={errori[`prezzi.${fascia}`]}
            />
          ))}
        </div>
      ) : (
        <CampoTesto
          id="offerta-spread"
          etichetta="Spread"
          unita="€/kWh"
          valore={bozza.spread}
          onCambia={(spread) => setBozza({ ...bozza, spread })}
          errore={errori.spread}
          aiuto="Si somma al PUN dello scenario scelto."
        />
      )}

      <CampoTesto
        id="offerta-commercializzazione"
        etichetta="Commercializzazione"
        unita="€/mese"
        valore={bozza.commercializzazione}
        onCambia={(commercializzazione) => setBozza({ ...bozza, commercializzazione })}
        errore={errori.commercializzazione}
      />

      <div className="azioni">
        <button type="submit" className="bottone bottone-primario">
          {iniziale ? 'Salva modifiche' : 'Aggiungi offerta'}
        </button>
        {onAnnulla ? (
          <button type="button" className="bottone" onClick={onAnnulla}>
            Annulla
          </button>
        ) : null}
      </div>
    </form>
  );
}
