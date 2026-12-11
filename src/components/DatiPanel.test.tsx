import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { DATI_ESEMPIO } from '../data/predefiniti';
import { aprile, marzo } from '../test/fixture';
import { DatiPanel } from './DatiPanel';

function file(contenuto: string, nome = 'dati.json'): File {
  return new File([contenuto], nome, { type: 'application/json' });
}

describe('DatiPanel', () => {
  it('mostra lo stato vuoto senza dati', () => {
    render(<DatiPanel mesi={[]} onCarica={() => {}} />);
    expect(screen.getByText('Nessun dato caricato.')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });

  it('mostra il prelievo per mese con i totali', () => {
    render(<DatiPanel mesi={[marzo, aprile]} onCarica={() => {}} />);
    const tabella = screen.getByRole('table', { name: 'Prelievo dalla rete in kWh' });
    expect(within(tabella).getByRole('rowheader', { name: 'mar 2026' })).toBeInTheDocument();
    // marzo 100+50+50 = 200
    expect(within(tabella).getByRole('row', { name: /mar 2026/ })).toHaveTextContent('200');
    // totale F1: 100 + 10, totale generale 230
    const totale = within(tabella).getByRole('row', { name: /^Totale 110/ });
    expect(totale).toHaveTextContent('230');
  });

  it('carica un file valido', async () => {
    const onCarica = vi.fn();
    render(<DatiPanel mesi={[]} onCarica={onCarica} />);
    await userEvent.upload(screen.getByLabelText('Carica file'), file(JSON.stringify([marzo])));
    expect(onCarica).toHaveBeenCalledWith([marzo]);
    expect(await screen.findByText('File caricato: dati.json')).toBeInTheDocument();
  });

  it('mostra gli errori di un file non valido e non carica nulla', async () => {
    const onCarica = vi.fn();
    render(<DatiPanel mesi={[]} onCarica={onCarica} />);
    await userEvent.upload(screen.getByLabelText('Carica file'), file('[{'));
    expect(await screen.findByRole('alert')).toHaveTextContent('Il file JSON non è valido');
    expect(onCarica).not.toHaveBeenCalled();
  });

  it('toglie gli errori dopo un caricamento riuscito', async () => {
    render(<DatiPanel mesi={[]} onCarica={() => {}} />);
    const campo = screen.getByLabelText('Carica file');
    await userEvent.upload(campo, file('[{'));
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    await userEvent.upload(campo, file(JSON.stringify([marzo])));
    expect(await screen.findByText('File caricato: dati.json')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('non fa nulla se non c’è un file selezionato', async () => {
    const onCarica = vi.fn();
    render(<DatiPanel mesi={[]} onCarica={onCarica} />);
    await userEvent.upload(screen.getByLabelText('Carica file'), []);
    expect(onCarica).not.toHaveBeenCalled();
  });

  it('usa i dati di esempio', async () => {
    const onCarica = vi.fn();
    render(<DatiPanel mesi={[]} onCarica={onCarica} />);
    await userEvent.click(screen.getByRole('button', { name: /dati di esempio/ }));
    expect(onCarica).toHaveBeenCalledWith(DATI_ESEMPIO);
  });
});
