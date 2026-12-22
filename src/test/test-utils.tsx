import { render, waitFor } from '@testing-library/react'
import type { createMemoryRouter } from 'react-router-dom';
import { Provider as ChakraProvider } from "@/components/ui/provider";

// `wrapper` membuat provider tetap terpasang saat `rerender`.
export const renderWithProviders = (ui: React.ReactElement) => render(ui, { wrapper: ChakraProvider });

/** Tunggu halaman `lazy` pada URL awal selesai dimuat, supaya langsung tampil saat dirender. */
export const waitForRouter = (router: ReturnType<typeof createMemoryRouter>) =>
  waitFor(() => {
    if (!router.state.initialized) throw new Error("Router belum siap");
  });
