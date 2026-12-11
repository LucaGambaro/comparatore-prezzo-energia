import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { dinamica, fissa } from '../test/fixture';
import { OffertePanel } from './OffertePanel';

function monta(offerte = [fissa, dinamica]) {
  const azioni = { onAggiungi: vi.fn(), onModifica: vi.fn(), onElimina: vi.fn() };
  render(<OffertePanel offerte={offerte} {...azioni} />);
  return azioni;
}

describe('OffertePanel', () => {
  it('mostra lo stato vuoto', () => {
    monta([]);
    expect(screen.getByText(/Nessuna offerta/)).toBeInTheDocument();
  });

  it('descrive offerte fisse e dinamiche', () => {
    monta();
    expect(screen.getByText('Fissa Casa')).toBeInTheDocument();
    expect(screen.getByText(/F1 0,200 · F2 0,180 · F3 0,150 €\/kWh/)).toBeInTheDocument();
    expect(screen.getByText(/PUN \+ 0,020 €\/kWh/)).toBeInTheDocument();
    expect(screen.getByText('Fisso')).toBeInTheDocument();
    expect(screen.getByText('Dinamico')).toBeInTheDocument();
  });

  it('aggiunge una offerta dal modulo', async () => {
    const { onAggiungi } = monta([]);
    await userEvent.type(screen.getByLabelText('Nome del fornitore'), 'Nuova');
    await userEvent.click(screen.getByRole('radio', { name: /Dinamico/ }));
    await userEvent.type(screen.getByLabelText(/Spread/), '0,01');
    await userEvent.type(screen.getByLabelText(/Commercializzazione/), '5');
    await userEvent.click(screen.getByRole('button', { name: 'Aggiungi offerta' }));
    expect(onAggiungi).toHaveBeenCalledWith({ tipo: 'dinamico', nome: 'Nuova', spread: 0.01, commercializzazione: 5 });
  });

  it('modifica una offerta e nasconde il modulo di creazione', async () => {
    const { onModifica } = monta();
    await userEvent.click(screen.getByRole('button', { name: 'Modifica Fissa Casa' }));
    expect(screen.queryByText('Nuova offerta')).not.toBeInTheDocument();
    const nome = screen.getByLabelText('Nome del fornitore');
    await userEvent.clear(nome);
    await userEvent.type(nome, 'Rinominata');
    await userEvent.click(screen.getByRole('button', { name: 'Salva modifiche' }));
    expect(onModifica).toHaveBeenCalledWith('a', expect.objectContaining({ nome: 'Rinominata', tipo: 'fisso' }));
    expect(screen.getByText('Nuova offerta')).toBeInTheDocument();
  });

  it('annulla la modifica', async () => {
    const { onModifica } = monta();
    await userEvent.click(screen.getByRole('button', { name: 'Modifica Fissa Casa' }));
    await userEvent.click(screen.getByRole('button', { name: 'Annulla' }));
    expect(onModifica).not.toHaveBeenCalled();
    expect(screen.getByText('Nuova offerta')).toBeInTheDocument();
  });

  it('chiede conferma prima di eliminare', async () => {
    const { onElimina } = monta();
    await userEvent.click(screen.getByRole('button', { name: 'Elimina Fissa Casa' }));
    expect(onElimina).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Conferma eliminazione di Fissa Casa' }));
    expect(onElimina).toHaveBeenCalledWith('a');
    expect(screen.queryByRole('button', { name: /Conferma eliminazione/ })).not.toBeInTheDocument();
  });

  it('annulla l’eliminazione', async () => {
    const { onElimina } = monta();
    await userEvent.click(screen.getByRole('button', { name: 'Elimina Fissa Casa' }));
    await userEvent.click(screen.getByRole('button', { name: 'Annulla' }));
    expect(onElimina).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Elimina Fissa Casa' })).toBeInTheDocument();
  });
});
