import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { AppRoot } from './app/AppRoot';

export function render(url: string, basename?: string): string {
  const normalizedBase =
    basename && basename !== '/' ? basename.replace(/\/+$/, '') : undefined;
  const cleanUrl = url.startsWith('/') ? url : `/${url}`;
  const location = normalizedBase
    ? cleanUrl === '/'
      ? `${normalizedBase}/`
      : `${normalizedBase}${cleanUrl}`
    : cleanUrl;

  return renderToString(
    <StrictMode>
      <StaticRouter basename={normalizedBase} location={location}>
        <AppRoot />
      </StaticRouter>
    </StrictMode>,
  );
}
