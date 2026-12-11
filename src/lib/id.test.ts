import { nuovoId } from './id';

describe('nuovoId', () => {
  it('crea id diversi', () => {
    expect(nuovoId()).not.toBe(nuovoId());
  });
});
