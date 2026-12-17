import { vi } from 'vitest';

Object.defineProperty(navigator, 'sendBeacon', {
  configurable: true,
  writable: true,
  value: vi.fn(() => true),
});
