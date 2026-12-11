import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { dinamica, fissa } from '../test/fixture';
import { OffertaForm } from './OffertaForm';

describe('OffertaForm', () => {
  it('salva una offerta fissa e svuota il modulo', async () => {
    const onSalva = vi.fn();
    render(<OffertaForm onSalva={onSalva} />);
    await userEvent.type(screen.getByLabelText('Nome del fornitore'), 'Luce Srl');
    await userEvent.type(screen.getByLabelText(/Prezzo F1/), '0,21');
    await userEvent.type(screen.getByLabelText(/Prezzo F2/), '0,19');
    await userEvent.type(screen.getByLabelText(/Prezzo F3/), '0,16');
    await userEvent.type(screen.getByLabelText(/Commercializzazione/), '9,5');
    await userEvent.click(screen.getByRole('button', { name: 'Aggiungi offerta' }));
    expect(onSalva).toHaveBeenCalledWith({
      tipo: 'fisso',
      nome: 'Luce Srl',
      prezzi: { F1: 0.21, F2: 0.19, F3: 0.16 },
      commercializzazione: 9.5,
    });
    expect(screen.getByLabelText('Nome del fornitore')).toHaveValue('');
  });

  it('salva una offerta dinamica', async () => {
    const onSalva = vi.fn();
    render(<OffertaForm onSalva={onSalva} />);
    await userEvent.type(screen.getByLabelText('Nome del fornitore'), 'Dyn');
    await userEvent.click(screen.getByRole('radio', { name: /Dinamico/ }));
    expect(screen.queryByLabelText(/Prezzo F1/)).not.toBeInTheDocument();
    await userEvent.type(screen.getByLabelText(/Spread/), '0,015');
    await userEvent.type(screen.getByLabelText(/Commercializzazione/), '8');
    await userEvent.click(screen.getByRole('button', { name: 'Aggiungi offerta' }));
    expect(onSalva).toHaveBeenCalledWith({ tipo: 'dinamico', nome: 'Dyn', spread: 0.015, commercializzazione: 8 });
  });

  it('può tornare al prezzo fisso dopo il dinamico', async () => {
    render(<OffertaForm onSalva={() => {}} />);
    await userEvent.click(screen.getByRole('radio', { name: /Dinamico/ }));
    await userEvent.click(screen.getByRole('radio', { name: /Fisso/ }));
    expect(screen.getByLabelText(/Prezzo F1/)).toBeInTheDocument();
  });

  it('mostra gli errori sotto i campi e sposta il focus sul primo', async () => {
    const onSalva = vi.fn();
    render(<OffertaForm onSalva={onSalva} />);
    await userEvent.click(screen.getByRole('button', { name: 'Aggiungi offerta' }));
    expect(onSalva).not.toHaveBeenCalled();
    expect(screen.getByText('Il nome è obbligatorio')).toBeInTheDocument();
    expect(screen.getAllByText('Inserisci un numero')).toHaveLength(4);
    expect(screen.getByLabelText('Nome del fornitore')).toHaveFocus();
    expect(screen.getByLabelText('Nome del fornitore')).toHaveAccessibleDescription('Il nome è obbligatorio');
  });

  it('toglie gli errori dopo un invio corretto', async () => {
    render(<OffertaForm iniziale={fissa} onSalva={() => {}} />);
    await userEvent.clear(screen.getByLabelText(/Prezzo F1/));
    await userEvent.click(screen.getByRole('button', { name: 'Salva modifiche' }));
    expect(screen.getByText('Inserisci un numero')).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText(/Prezzo F1/), '0,2');
    await userEvent.click(screen.getByRole('button', { name: 'Salva modifiche' }));
    expect(screen.queryByText('Inserisci un numero')).not.toBeInTheDocument();
  });

  it('precompila una offerta da modificare e non svuota dopo il salvataggio', async () => {
    const onSalva = vi.fn();
    const onAnnulla = vi.fn();
    render(<OffertaForm iniziale={dinamica} onSalva={onSalva} onAnnulla={onAnnulla} />);
    expect(screen.getByLabelText('Nome del fornitore')).toHaveValue('Dinamica Web');
    expect(screen.getByLabelText(/Spread/)).toHaveValue('0,02');
    await userEvent.click(screen.getByRole('button', { name: 'Salva modifiche' }));
    expect(onSalva).toHaveBeenCalled();
    expect(screen.getByLabelText('Nome del fornitore')).toHaveValue('Dinamica Web');
    await userEvent.click(screen.getByRole('button', { name: 'Annulla' }));
    expect(onAnnulla).toHaveBeenCalled();
  });

  it('non mostra Annulla senza onAnnulla', () => {
    render(<OffertaForm onSalva={() => {}} />);
    expect(screen.queryByRole('button', { name: 'Annulla' })).not.toBeInTheDocument();
  });
});
