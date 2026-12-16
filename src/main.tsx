import "@/i18n/config";

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AppProviders } from './providers/index.tsx';
import { ThemeProvider } from "next-themes"

import App from './App.tsx';
import AppErrorBoundary from './components/layouts/AppErrorBoundary';
import './styles/index.css';

const renderApp = () =>
  createRoot(document.getElementById('root')!).render(
    <AppErrorBoundary>
      <AppProviders>
        <StrictMode>
          <ThemeProvider
            attribute="class"
            defaultTheme="light"
            enableSystem={false}
          >
            <App />
          </ThemeProvider>
        </StrictMode>
      </AppProviders>
    </AppErrorBoundary>
  );

// `import.meta.env.DEV` bernilai false saat build, jadi API tiruan tidak ikut ke production.
if (import.meta.env.DEV && import.meta.env.VITE_API_MOCK === 'true') {
  import('./mocks')
    .then(({ startMockApi }) => startMockApi())
    .catch((error) => console.error('[mock] API tiruan gagal aktif:', error))
    .finally(renderApp);
} else {
  renderApp();
}
