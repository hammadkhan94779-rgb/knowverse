import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './styles/tokens.css';
import './styles/global.css';
import './styles/layout.css';
import './styles/pages.css';
import './styles/cosmic.css';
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

// Only hydrate when the served prerendered HTML matches the active route (prevents #418 on SPA fallbacks)
const rawPath = window.location.pathname;
const stripped =
  basename && rawPath.startsWith(basename) ? rawPath.slice(basename.length) : rawPath;
const normalizedPath = stripped === '' || stripped === '/' ? '/' : stripped.replace(/\/+$/, '');
const ssrRoute = rootEl.dataset.ssrRoute;
const canHydrate =
  rootEl.hasChildNodes() &&
  !rootEl.innerHTML.includes('<!--ssr-outlet-->') &&
  (!ssrRoute || ssrRoute === normalizedPath);

if (canHydrate) {
  hydrateRoot(rootEl, app);
} else {
  rootEl.innerHTML = '';
  createRoot(rootEl).render(app);
}

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${baseUrl}sw.js`).catch(() => {
      // Service worker registration optional if blocked by preview environment
    });
  });
}
