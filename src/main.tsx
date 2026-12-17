import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AppShell } from './app/App';
import './index.css';
import { StudioProvider } from './store/StudioProvider';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StudioProvider>
      <AppShell />
    </StudioProvider>
  </StrictMode>
);
