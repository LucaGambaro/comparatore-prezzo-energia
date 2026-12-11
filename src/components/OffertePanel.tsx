import { Pencil, Trash2 } from 'lucide-react';
import { useId, useState } from 'react';
import { formatEuro, formatPrezzo } from '../lib/formato';
import { FASCE, type Offerta, type OffertaSenzaId } from '../types';
import { OffertaForm } from './OffertaForm';

interface Props {
  offerte: Offerta[];
  onAggiungi: (offerta: OffertaSenzaId) => void;
  onModifica: (id: string, offerta: OffertaSenzaId) => void;
  onElimina: (id: string) => void;
}

function descrizione(offerta: Offerta): string {
  const prezzi =
    offerta.tipo === 'fisso'
      ? FASCE.map((fascia) => `${fascia} ${formatPrezzo(offerta.prezzi[fascia])}`).join(' · ')
      : `PUN + ${formatPrezzo(offerta.spread)}`;
  return `${prezzi} €/kWh · ${formatEuro(offerta.commercializzazione)}/mese`;
}

export function OffertePanel({ offerte, onAggiungi, onModifica, onElimina }: Props) {
  const idTitolo = useId();
  const [inModifica, setInModifica] = useState<string | null>(null);
  const [daConfermare, setDaConfermare] = useState<string | null>(null);

  return (
    <section className="pannello" aria-labelledby={idTitolo}>
      <h2 id={idTitolo}>Offerte dei fornitori</h2>

      {offerte.length === 0 ? (
        <p className="vuoto">Nessuna offerta. Aggiungine una con il modulo qui sotto.</p>
      ) : (
        <ul className="lista-offerte">
          {offerte.map((offerta) => (
            <li key={offerta.id}>
              {inModifica === offerta.id ? (
                <OffertaForm
                  iniziale={offerta}
                  onAnnulla={() => setInModifica(null)}
                  onSalva={(modificata) => {
                    onModifica(offerta.id, modificata);
                    setInModifica(null);
                  }}
                />
              ) : (
                <div className="offerta">
                  <div>
                    <p className="offerta-nome">
                      {offerta.nome}
                      <span className="tag">{offerta.tipo === 'fisso' ? 'Fisso' : 'Dinamico'}</span>
                    </p>
                    <p className="aiuto">{descrizione(offerta)}</p>
                  </div>
                  <div className="azioni">
                    <button
                      type="button"
                      className="bottone-icona"
                      aria-label={`Modifica ${offerta.nome}`}
                      onClick={() => setInModifica(offerta.id)}
                    >
                      <Pencil aria-hidden="true" size={18} />
                    </button>
                    {daConfermare === offerta.id ? (
                      <>
                        <button
                          type="button"
                          className="bottone bottone-pericolo"
                          onClick={() => {
                            onElimina(offerta.id);
                            setDaConfermare(null);
                          }}
                        >
                          Conferma eliminazione di {offerta.nome}
                        </button>
                        <button type="button" className="bottone" onClick={() => setDaConfermare(null)}>
                          Annulla
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        className="bottone-icona"
                        aria-label={`Elimina ${offerta.nome}`}
                        onClick={() => setDaConfermare(offerta.id)}
                      >
                        <Trash2 aria-hidden="true" size={18} />
                      </button>
                    )}
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {inModifica === null ? (
        <>
          <h3>Nuova offerta</h3>
          <OffertaForm onSalva={onAggiungi} />
        </>
      ) : null}
    </section>
  );
}
