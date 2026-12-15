import { lazy } from 'react';

// A tab that loaded an older build asks for hashed chunk files that a newer deployment replaced. Reload once to pick up the new build
// instead of leaving a blank screen. The guard prevents reload loops when the network is actually down.
const KEY = 'chunkReloadAt';
export const reloadOnce = () => {
  try {
    if (Date.now() - Number(sessionStorage.getItem(KEY) || 0) < 30000) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch { /* storage unavailable: fall through to a single reload attempt */ }
  window.location.reload();
  return true;
};
export const lazyWithReload = (factory) => lazy(() => factory().catch((err) => {
  if (reloadOnce()) return new Promise(() => {});   // page is reloading
  throw err;
}));
