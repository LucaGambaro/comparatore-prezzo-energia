import { FileUp, FlaskConical } from 'lucide-react';
import { useId, useState, type ChangeEvent } from 'react';
import { DATI_ESEMPIO } from '../data/predefiniti';
import { formatKwh, formatMese } from '../lib/formato';
import { parseDati } from '../lib/parseData';
import { sommaPrelievo, totaleFasce } from '../lib/report';
import { FASCE, type MeseDati } from '../types';

interface Props {
  mesi: MeseDati[];
  onCarica: (mesi: MeseDati[]) => void;
}

export function DatiPanel({ mesi, onCarica }: Props) {
  const idTitolo = useId();
  const idFile = useId();
  const [errori, setErrori] = useState<string[]>([]);
  const [nomeFile, setNomeFile] = useState<string | null>(null);
  const totali = sommaPrelievo(mesi);

  async function leggiFile(evento: ChangeEvent<HTMLInputElement>) {
    const file = evento.target.files?.[0];
    if (!file) return;
    const risultato = parseDati(await file.text());
    if (risultato.ok) {
      setErrori([]);
      setNomeFile(file.name);
      onCarica(risultato.mesi);
    } else {
      setErrori(risultato.errori);
    }
    // Permette di caricare di nuovo lo stesso file.
    evento.target.value = '';
  }

  function usaEsempio() {
    setErrori([]);
    setNomeFile(null);
    onCarica(DATI_ESEMPIO);
  }

  return (
    <section className="pannello" aria-labelledby={idTitolo}>
      <h2 id={idTitolo}>Dati di prelievo</h2>
      <p className="aiuto">
        Carica un file JSON o CSV con i kWh prelevati dalla rete in ogni mese, per F1, F2 e F3.
      </p>

      <div className="azioni">
        <label className="bottone bottone-primario" htmlFor={idFile}>
          <FileUp aria-hidden="true" size={18} />
          Carica file
        </label>
        <input
          id={idFile}
          className="solo-lettori"
          type="file"
          accept=".json,.csv,application/json,text/csv"
          onChange={leggiFile}
        />
        <button type="button" className="bottone" onClick={usaEsempio}>
          <FlaskConical aria-hidden="true" size={18} />
          Usa dati di esempio
        </button>
      </div>

      {nomeFile ? <p className="stato">File caricato: {nomeFile}</p> : null}

      {errori.length > 0 ? (
        <div className="riepilogo-errori" role="alert">
          <p>Il file non è stato caricato:</p>
          <ul>
            {errori.map((errore) => (
              <li key={errore}>{errore}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {mesi.length === 0 ? (
        <p className="vuoto">Nessun dato caricato.</p>
      ) : (
        <div className="tabella-scroll">
          <table>
            <caption>Prelievo dalla rete in kWh</caption>
            <thead>
              <tr>
                <th scope="col">Mese</th>
                {FASCE.map((fascia) => (
                  <th key={fascia} scope="col" className="num">
                    {fascia}
                  </th>
                ))}
                <th scope="col" className="num">
                  Totale
                </th>
              </tr>
            </thead>
            <tbody>
              {mesi.map((mese) => (
                <tr key={mese.mese}>
                  <th scope="row">{formatMese(mese.mese)}</th>
                  {FASCE.map((fascia) => (
                    <td key={fascia} className="num">
                      {formatKwh(mese.prelievo[fascia])}
                    </td>
                  ))}
                  <td className="num">{formatKwh(totaleFasce(mese.prelievo))}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">Totale</th>
                {FASCE.map((fascia) => (
                  <td key={fascia} className="num">
                    {formatKwh(totali[fascia])}
                  </td>
                ))}
                <td className="num">{formatKwh(totaleFasce(totali))}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </section>
  );
}
