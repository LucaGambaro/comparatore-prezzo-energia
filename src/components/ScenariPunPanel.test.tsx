import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SCENARI_PUN_PREDEFINITI } from '../data/predefiniti';
import { ScenariPunPanel } from './ScenariPunPanel';

describe('ScenariPunPanel', () => {
  it('mostra i valori e lo scenario attivo', () => {
    render(
      <ScenariPunPanel scenari={SCENARI_PUN_PREDEFINITI} attivo="alto" onCambiaScenari={() => {}} onCambiaAttivo={() => {}} />,
    );
    expect(screen.getByLabelText('PUN basso F1')).toHaveValue('0,09');
    expect(screen.getByLabelText('PUN alto F3')).toHaveValue('0,15');
    expect(screen.getByRole('radio', { name: 'Alto' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Medio' })).not.toBeChecked();
  });

  it('cambia lo scenario attivo', async () => {
    const onCambiaAttivo = vi.fn();
    render(
      <ScenariPunPanel scenari={SCENARI_PUN_PREDEFINITI} attivo="medio" onCambiaScenari={() => {}} onCambiaAttivo={onCambiaAttivo} />,
    );
    await userEvent.click(screen.getByRole('radio', { name: 'Basso' }));
    expect(onCambiaAttivo).toHaveBeenCalledWith('basso');
  });

  it('modifica un solo PUN e lascia gli altri uguali', async () => {
    const onCambiaScenari = vi.fn();
    render(
      <ScenariPunPanel scenari={SCENARI_PUN_PREDEFINITI} attivo="medio" onCambiaScenari={onCambiaScenari} onCambiaAttivo={() => {}} />,
    );
    const campo = screen.getByLabelText('PUN medio F2');
    await userEvent.clear(campo);
    await userEvent.type(campo, '1');
    expect(onCambiaScenari).toHaveBeenLastCalledWith({
      ...SCENARI_PUN_PREDEFINITI,
      medio: { ...SCENARI_PUN_PREDEFINITI.medio, F2: 1 },
    });
  });
});
