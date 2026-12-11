import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';

async function aggiungiFissa(nome: string, prezzo: string, commercializzazione: string) {
  await userEvent.type(screen.getByLabelText('Nome del fornitore'), nome);
  for (const fascia of ['F1', 'F2', 'F3']) {
    await userEvent.type(screen.getByLabelText(new RegExp(`Prezzo ${fascia}`)), prezzo);
  }
  await userEvent.type(screen.getByLabelText(/Commercializzazione/), commercializzazione);
  await userEvent.click(screen.getByRole('button', { name: 'Aggiungi offerta' }));
}

describe('App', () => {
  it('parte vuota e guida l’utente', () => {
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Confronto offerte energia' })).toBeInTheDocument();
    expect(screen.getByText(/Carica i dati di prelievo/)).toBeInTheDocument();
  });

  it('confronta due offerte sui dati di esempio e cambia scenario', async () => {
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: /dati di esempio/ }));
    await aggiungiFissa('Fissa', '0,2', '10');

    await userEvent.type(screen.getByLabelText('Nome del fornitore'), 'Dinamica');
    await userEvent.click(screen.getByRole('radio', { name: /Dinamico/ }));
    await userEvent.type(screen.getByLabelText(/Spread/), '0,02');
    await userEvent.type(screen.getByLabelText(/Commercializzazione/), '8');
    await userEvent.click(screen.getByRole('button', { name: 'Aggiungi offerta' }));

    // Prelievo esempio: 300, 240 e 70 kWh nei tre mesi, CdispD 0,014642 €/kWh.
    // Dinamica, scenario medio (0,14 €/kWh): 54,39 + 45,11 + 18,82 = 118,32.
    // Fissa a 0,2: 74,39 + 61,51 + 25,02 = 160,92.
    const stato = screen.getByRole('status');
    expect(stato).toHaveTextContent('Conviene: Dinamica');
    expect(stato).toHaveTextContent('118,32');
    expect(stato).toHaveTextContent('42,60 € in meno di Fissa');

    // Scenario alto (0,17 €/kWh): 63,39 + 52,31 + 20,92 = 136,62.
    await userEvent.click(screen.getByRole('radio', { name: 'Alto' }));
    expect(screen.getByRole('status')).toHaveTextContent('136,62');

    // Con PUN alto a 0,30 la fissa torna conveniente.
    for (const fascia of ['F1', 'F2', 'F3']) {
      const campo = screen.getByLabelText(`PUN alto ${fascia}`);
      await userEvent.clear(campo);
      await userEvent.type(campo, '0,3');
    }
    expect(screen.getByRole('status')).toHaveTextContent('Conviene: Fissa');
  });

  it('cambia i totali quando si modifica il dispacciamento', async () => {
    render(<App />);
    expect(screen.getByLabelText('Dispacciamento CdispD')).toHaveValue('0,014642');
    await userEvent.click(screen.getByRole('button', { name: /dati di esempio/ }));
    await aggiungiFissa('Fissa', '0,2', '10');
    // Con CdispD 0: 610 × 0,2 + 30 = 152 (mesi: 70 + 58 + 24).
    const campo = screen.getByLabelText('Dispacciamento CdispD');
    await userEvent.clear(campo);
    await userEvent.type(campo, '0');
    expect(screen.getByRole('status')).toHaveTextContent('152,00');
  });

  it('modifica ed elimina una offerta', async () => {
    render(<App />);
    await userEvent.click(screen.getByRole('button', { name: /dati di esempio/ }));
    await aggiungiFissa('Fissa', '0,2', '10');

    await userEvent.click(screen.getByRole('button', { name: 'Modifica Fissa' }));
    const nome = screen.getByLabelText('Nome del fornitore');
    await userEvent.clear(nome);
    await userEvent.type(nome, 'Rinominata');
    await userEvent.click(screen.getByRole('button', { name: 'Salva modifiche' }));
    expect(screen.getByRole('status')).toHaveTextContent('Conviene: Rinominata');

    await userEvent.click(screen.getByRole('button', { name: 'Elimina Rinominata' }));
    await userEvent.click(screen.getByRole('button', { name: /Conferma eliminazione/ }));
    expect(screen.getByText(/Aggiungi almeno una offerta/)).toBeInTheDocument();
  });

  it('ricorda dati, offerte e scenario dopo il ricaricamento', async () => {
    const primo = render(<App />);
    await userEvent.click(screen.getByRole('button', { name: /dati di esempio/ }));
    await aggiungiFissa('Fissa', '0,2', '10');
    await userEvent.click(screen.getByRole('radio', { name: 'Basso' }));
    const cdispd = screen.getByLabelText('Dispacciamento CdispD');
    await userEvent.clear(cdispd);
    await userEvent.type(cdispd, '0,02');
    primo.unmount();

    render(<App />);
    const confronto = screen.getByRole('region', { name: 'Confronto bollette' });
    expect(within(confronto).getByRole('status')).toHaveTextContent('Conviene: Fissa');
    expect(screen.getByRole('radio', { name: 'Basso' })).toBeChecked();
    expect(screen.getByLabelText('Dispacciamento CdispD')).toHaveValue('0,02');
  });
});
