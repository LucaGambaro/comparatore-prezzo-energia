import { act, renderHook } from '@testing-library/react';
import { z } from 'zod';
import { usePersistentState } from './usePersistentState';

const schema = z.object({ n: z.number() });

describe('usePersistentState', () => {
  it('parte dal valore predefinito', () => {
    const { result } = renderHook(() => usePersistentState('k', schema, { n: 1 }));
    expect(result.current[0]).toEqual({ n: 1 });
  });

  it('salva i cambi e li rilegge al montaggio successivo', () => {
    const primo = renderHook(() => usePersistentState('k', schema, { n: 1 }));
    act(() => primo.result.current[1]({ n: 7 }));
    expect(JSON.parse(window.localStorage.getItem('k') ?? 'null')).toEqual({ n: 7 });
    primo.unmount();

    const secondo = renderHook(() => usePersistentState('k', schema, { n: 1 }));
    expect(secondo.result.current[0]).toEqual({ n: 7 });
  });

  it('ignora un valore salvato non valido', () => {
    window.localStorage.setItem('k', JSON.stringify({ n: 'x' }));
    const { result } = renderHook(() => usePersistentState('k', schema, { n: 1 }));
    expect(result.current[0]).toEqual({ n: 1 });
  });
});
