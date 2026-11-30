import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

async function start() {
  if (import.meta.env.VITE_USE_MOCK === 'true') await import('./mocks');
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void start();
