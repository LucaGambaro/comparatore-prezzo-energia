import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { aprile, dinamica, fissa, marzo } from '../test/fixture';
import { Confronto } from './Confronto';

const pun = { F1: 0.12, F2: 0.1, F3: 0.08 };

function monta(offerte = [fissa, dinamica], mesi = [marzo, aprile], cdispd = 0) {
  render(<Confronto mesi={mesi} offerte={offerte} pun={pun} scenario="medio" cdispd={cdispd} />);
}

describe('Confronto', () => {
  it('chiede i dati se mancano i mesi', () => {
    monta([fissa], []);
    expect(screen.getByText(/Carica i dati di prelievo/)).toBeInTheDocument();
  });

  it('chiede una offerta se mancano le offerte', () => {
    monta([], [marzo]);
    expect(screen.getByText(/Aggiungi almeno una offerta/)).toBeInTheDocument();
  });

  it('indica l’offerta migliore con il margine sulla seconda', () => {
    monta();
    // marzo: fissa 46,50 / dinamica 33,00. aprile: fissa 10×0,2+10×0,18+10×0,15+10 = 15,30 / dinamica 10×0,14+10×0,12+10×0,1+8 = 11,60
    const stato = screen.getByRole('status');
    expect(stato).toHaveTextContent('Conviene: Dinamica Web');
    expect(stato).toHaveTextContent('44,60');
    expect(stato).toHaveTextContent('17,20 € in meno di Fissa Casa');
    expect(stato).toHaveTextContent('2 mesi');
    expect(screen.getByText('Migliore')).toBeInTheDocument();
    expect(screen.getByText(/Scenario PUN in uso:/)).toHaveTextContent('medio');
  });

  it('non cita il margine con una sola offerta e usa il singolare', () => {
    monta([fissa], [marzo]);
    const stato = screen.getByRole('status');
    expect(stato).toHaveTextContent('Conviene: Fissa Casa con');
    expect(stato).toHaveTextContent('in 1 mese.');
    expect(stato).not.toHaveTextContent('in meno di');
  });

  it('mostra costi mensili e totali in euro', () => {
    monta();
    const tabella = screen.getByRole('table', { name: 'Costo mensile per offerta, in euro' });
    expect(within(tabella).getByRole('row', { name: /mar 2026/ })).toHaveTextContent('46,50');
    expect(within(tabella).getByRole('row', { name: /^Totale/ })).toHaveTextContent('61,80');
  });

  it('ordina per mese e per costo e aggiorna aria-sort', async () => {
    monta();
    const tabella = screen.getByRole('table', { name: 'Costo mensile per offerta, in euro' });
    const mesi = () =>
      within(tabella)
        .getAllByRole('rowheader')
        .map((cella) => cella.textContent)
        .filter((testo) => testo !== 'Totale');
    const colonnaMese = screen.getByRole('columnheader', { name: /^Mese/ });

    expect(colonnaMese).toHaveAttribute('aria-sort', 'ascending');
    expect(mesi()).toEqual(['mar 2026', 'apr 2026']);

    await userEvent.click(within(colonnaMese).getByRole('button'));
    expect(colonnaMese).toHaveAttribute('aria-sort', 'descending');
    expect(mesi()).toEqual(['apr 2026', 'mar 2026']);

    const colonnaFissa = screen.getByRole('columnheader', { name: /Fissa Casa/ });
    expect(colonnaFissa).toHaveAttribute('aria-sort', 'none');
    await userEvent.click(within(colonnaFissa).getByRole('button'));
    expect(colonnaFissa).toHaveAttribute('aria-sort', 'ascending');
    expect(mesi()).toEqual(['apr 2026', 'mar 2026']);
    await userEvent.click(within(colonnaFissa).getByRole('button'));
    expect(mesi()).toEqual(['mar 2026', 'apr 2026']);
  });

  it('include il dispacciamento nei costi', () => {
    // marzo: prelievo 200 kWh × 0,01 = 2 in più
    monta([fissa], [marzo], 0.01);
    expect(screen.getByRole('row', { name: /mar 2026/ })).toHaveTextContent('48,50');
  });

  it('mostra il grafico con la legenda', () => {
    monta();
    expect(screen.getByRole('img', { name: /Grafico a barre/ })).toBeInTheDocument();
    expect(within(screen.getByRole('list', { name: 'Offerte nel grafico' })).getByRole('button', { name: 'Fissa Casa' })).toBeInTheDocument();
  });
});
