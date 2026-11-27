import type { VehicleCatalog } from '../types';

export const RETOMAS_HOST = 'casadasretomas.norteauto.pt';

export function detectCatalog(location: Location = window.location): VehicleCatalog {
  const host = location.hostname.toLowerCase();
  if (host === RETOMAS_HOST || host.startsWith('casadasretomas.')) {
    return 'retomas';
  }
  const path = location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/retomas') return 'retomas';
  return 'stand';
}

export function retomasHref(location: Location = window.location): string {
  const host = location.hostname.toLowerCase();
  if (host === RETOMAS_HOST || host.startsWith('casadasretomas.')) {
    return `${location.origin}/`;
  }
  return `${location.origin}/retomas`;
}

export function standHref(location: Location = window.location): string {
  const host = location.hostname.toLowerCase();
  if (host === RETOMAS_HOST || host.startsWith('casadasretomas.')) {
    return 'https://www.norteauto.pt';
  }
  return `${location.origin}/`;
}
