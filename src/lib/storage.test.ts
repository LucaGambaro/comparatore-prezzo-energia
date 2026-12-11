import { z } from 'zod';
import { leggiStorage, scriviStorage } from './storage';

const schema = z.object({ n: z.number() });

afterEach(() => {
  window.localStorage.clear();
  vi.restoreAllMocks();
});

describe('storage', () => {
  it('restituisce il predefinito se la chiave manca', () => {
    expect(leggiStorage('k', schema, { n: 1 })).toEqual({ n: 1 });
  });

  it('scrive e rilegge un valore valido', () => {
    expect(scriviStorage('k', { n: 5 })).toBe(true);
    expect(leggiStorage('k', schema, { n: 1 })).toEqual({ n: 5 });
  });

  it('restituisce il predefinito se il valore non passa lo schema', () => {
    window.localStorage.setItem('k', JSON.stringify({ n: 'x' }));
    expect(leggiStorage('k', schema, { n: 1 })).toEqual({ n: 1 });
  });

  it('restituisce il predefinito se il JSON è rotto', () => {
    window.localStorage.setItem('k', '{rotto');
    expect(leggiStorage('k', schema, { n: 1 })).toEqual({ n: 1 });
  });

  it('restituisce false se la scrittura fallisce', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });
    expect(scriviStorage('k', { n: 1 })).toBe(false);
  });
});
