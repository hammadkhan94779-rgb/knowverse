import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './styles/tokens.css';
import './styles/global.css';
import './styles/layout.css';
import './styles/pages.css';
import { AppRoot } from './app/AppRoot';

const baseUrl = import.meta.env.BASE_URL || '/';
const basename = baseUrl === '/' ? undefined : baseUrl.replace(/\/+$/, '');

const rootEl = document.getElementById('root')!;
const app = (
  <StrictMode>
    <BrowserRouter basename={basename}>
      <AppRoot />
    </BrowserRouter>
  </StrictMode>
);

// Use hydrateRoot when serving build-time prerendered HTML, otherwise clean client mount
if (rootEl.hasChildNodes() && !rootEl.innerHTML.includes('<!--ssr-outlet-->')) {
  hydrateRoot(rootEl, app);
} else {
  createRoot(rootEl).render(app);
}

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${baseUrl}sw.js`).catch(() => {
      // Service worker registration optional if blocked by preview environment
    });
  });
}
