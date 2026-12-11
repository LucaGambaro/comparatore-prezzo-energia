import { impostazioniSchema } from '../schemas';
import { DATI_ESEMPIO, IMPOSTAZIONI_PREDEFINITE } from './predefiniti';
import { mesiDatiSchema } from '../schemas';

describe('predefiniti', () => {
  it('ha il CdispD della bolletta di riferimento', () => {
    expect(IMPOSTAZIONI_PREDEFINITE.cdispd).toBe(0.014642);
  });

  it('ha impostazioni e dati di esempio validi', () => {
    expect(impostazioniSchema.safeParse(IMPOSTAZIONI_PREDEFINITE).success).toBe(true);
    expect(mesiDatiSchema.safeParse(DATI_ESEMPIO).success).toBe(true);
  });

  it('accetta un CdispD negativo ma non un testo', () => {
    expect(impostazioniSchema.safeParse({ cdispd: -0.01 }).success).toBe(true);
    expect(impostazioniSchema.safeParse({ cdispd: 'x' }).success).toBe(false);
  });
});
