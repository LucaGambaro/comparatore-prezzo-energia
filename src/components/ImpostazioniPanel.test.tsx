import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IMPOSTAZIONI_PREDEFINITE } from '../data/predefiniti';
import { ImpostazioniPanel } from './ImpostazioniPanel';

describe('ImpostazioniPanel', () => {
  it('mostra il CdispD con la virgola e la descrizione', () => {
    render(<ImpostazioniPanel impostazioni={IMPOSTAZIONI_PREDEFINITE} onCambia={() => {}} />);
    const campo = screen.getByLabelText('Dispacciamento CdispD');
    expect(campo).toHaveValue('0,014642');
    expect(campo).toHaveAccessibleDescription(/Corrispettivo regolato/);
  });

  it('salva il nuovo valore', async () => {
    const onCambia = vi.fn();
    render(<ImpostazioniPanel impostazioni={IMPOSTAZIONI_PREDEFINITE} onCambia={onCambia} />);
    const campo = screen.getByLabelText('Dispacciamento CdispD');
    await userEvent.clear(campo);
    await userEvent.type(campo, '0,02');
    expect(onCambia).toHaveBeenLastCalledWith({ cdispd: 0.02 });
  });
});
