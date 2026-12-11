import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { dinamica, fissa } from '../test/fixture';
import { COLORI_OFFERTE, ConfrontoGrafico, coloreOfferta } from './ConfrontoGrafico';

const righe = [{ mese: '2026-03', costi: { a: 46.5, b: 33 } }];

describe('coloreOfferta', () => {
  it('assegna colori diversi e ricomincia dopo l’ultimo', () => {
    expect(coloreOfferta(0)).not.toBe(coloreOfferta(1));
    expect(coloreOfferta(COLORI_OFFERTE.length)).toBe(coloreOfferta(0));
  });
});

describe('ConfrontoGrafico', () => {
  it('ha una descrizione per i lettori di schermo e una voce di legenda per offerta', () => {
    render(<ConfrontoGrafico righe={righe} offerte={[fissa, dinamica]} />);
    expect(screen.getByRole('img', { name: /Grafico a barre/ })).toBeInTheDocument();
    expect(screen.getAllByRole('button')).toHaveLength(2);
  });

  it('nasconde e mostra una serie dalla legenda', async () => {
    render(<ConfrontoGrafico righe={righe} offerte={[fissa, dinamica]} />);
    const voce = screen.getByRole('button', { name: 'Fissa Casa' });
    expect(voce).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(voce);
    expect(voce).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(voce);
    expect(voce).toHaveAttribute('aria-pressed', 'true');
  });
});
