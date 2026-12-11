import '@testing-library/jest-dom/vitest';

// jsdom non ha ResizeObserver. Recharts ne ha bisogno.
class ResizeObserverFinto {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}
globalThis.ResizeObserver = ResizeObserverFinto;

afterEach(() => {
  window.localStorage.clear();
});
