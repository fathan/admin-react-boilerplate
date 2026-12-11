import '@testing-library/jest-dom';

// jsdom tidak punya ResizeObserver; dibutuhkan oleh positioning (floating-ui)
// milik Chakra Tooltip/Popover/Menu.
if (typeof globalThis.ResizeObserver === 'undefined') {
  globalThis.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
}