import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { CampoTesto, NumeroInput } from './CampoDecimale';

describe('CampoTesto', () => {
  it('mostra etichetta, unità, aiuto ed errore collegati al campo', () => {
    render(
      <CampoTesto id="x" etichetta="Spread" unita="€/kWh" valore="1" onCambia={() => {}} aiuto="Aiuto" errore="Errore" />,
    );
    const campo = screen.getByLabelText(/Spread/);
    expect(campo).toHaveAttribute('aria-invalid', 'true');
    expect(campo).toHaveAccessibleDescription('Aiuto Errore');
    expect(screen.getByText('(€/kWh)')).toBeInTheDocument();
  });

  it('non ha descrizione né errore se non servono', () => {
    render(<CampoTesto id="x" etichetta="Nome" valore="" onCambia={() => {}} />);
    const campo = screen.getByLabelText('Nome');
    expect(campo).not.toHaveAttribute('aria-invalid');
    expect(campo).not.toHaveAttribute('aria-describedby');
  });

  it('chiama onCambia con il testo scritto', async () => {
    const onCambia = vi.fn();
    render(<CampoTesto id="x" etichetta="Nome" valore="" onCambia={onCambia} />);
    await userEvent.type(screen.getByLabelText('Nome'), 'a');
    expect(onCambia).toHaveBeenCalledWith('a');
  });
});

describe('NumeroInput', () => {
  function Prova({ iniziale }: { iniziale: number }) {
    const [valore, setValore] = useState(iniziale);
    return (
      <>
        <NumeroInput id="n" etichetta="PUN" valore={valore} onCambia={setValore} />
        <button type="button" onClick={() => setValore(0.5)}>
          reset
        </button>
        <output>{valore}</output>
      </>
    );
  }

  it('salva solo i numeri validi e accetta la virgola', async () => {
    render(<Prova iniziale={0.1} />);
    const campo = screen.getByLabelText('PUN');
    await userEvent.clear(campo);
    await userEvent.type(campo, '0,25');
    expect(screen.getByRole('status')).toHaveTextContent('0.25');
  });

  it('torna all’ultimo valore valido al blur', async () => {
    render(<Prova iniziale={0.1} />);
    const campo = screen.getByLabelText('PUN');
    await userEvent.clear(campo);
    await userEvent.type(campo, 'abc');
    expect(screen.getByRole('status')).toHaveTextContent('0.1');
    await userEvent.tab();
    expect(campo).toHaveValue('0,1');
  });

  it('aggiorna il testo quando il valore cambia da fuori', async () => {
    render(<Prova iniziale={0.1} />);
    await userEvent.click(screen.getByRole('button', { name: 'reset' }));
    expect(screen.getByLabelText('PUN')).toHaveValue('0,5');
  });
});
