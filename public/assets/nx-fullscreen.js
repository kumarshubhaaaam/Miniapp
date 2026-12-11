// Fullscreen that also works inside the Telegram Mini App.
//
// Telegram's in-app browser often has no element Fullscreen API, so the old button was
// disabled / did nothing. Order tried here:
//   1. real browser fullscreen on the player box (desktop, Android Chrome, some WebViews)
//   2. iPhone native <video> fullscreen (webkitEnterFullscreen)
//   3. "page fullscreen": the player box covers the whole screen (CSS, works everywhere)
//      and, inside Telegram, Telegram's own fullscreen (hides its header) + landscape lock.
import {c as wrap, r as react} from './createLucideIcon-tMDatneP.js';
const R = wrap(react(), 1);

export function tgApp() {
  try {
    const app = window.Telegram && window.Telegram.WebApp;
    return app && app.initData ? app : null;
  } catch {
    return null;
  }
}

const realElement = () => document.fullscreenElement || document.webkitFullscreenElement || null;

export function useFullscreen(boxRef, videoRef) {
  const [real, setReal] = R.useState(false);
  const [pseudo, setPseudo] = R.useState(false);
  const [error, setError] = R.useState('');

  R.useEffect(() => {
    const sync = () => setReal(!!boxRef.current && realElement() === boxRef.current);
    document.addEventListener('fullscreenchange', sync);
    document.addEventListener('webkitfullscreenchange', sync);
    return () => {
      document.removeEventListener('fullscreenchange', sync);
      document.removeEventListener('webkitfullscreenchange', sync);
    };
  }, []);

  R.useEffect(() => {
    document.documentElement.classList.toggle('nx-fs-lock', pseudo);
    return () => document.documentElement.classList.remove('nx-fs-lock');
  }, [pseudo]);

  const exit = R.useCallback(async () => {
    try {
      if (realElement()) await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    } catch {}
    setPseudo(false);
    try {
      const t = tgApp();
      if (t && t.isFullscreen && t.exitFullscreen) t.exitFullscreen();
    } catch {}
    try {
      screen.orientation && screen.orientation.unlock && screen.orientation.unlock();
    } catch {}
  }, []);

  const enter = R.useCallback(async () => {
    setError('');
    const box = boxRef.current;
    if (!box) return;
    // 1. real fullscreen
    try {
      const request = box.requestFullscreen || box.webkitRequestFullscreen;
      if (request && (document.fullscreenEnabled || document.webkitFullscreenEnabled)) {
        await request.call(box);
        try {
          screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {});
        } catch {}
        return;
      }
    } catch {}
    // 2. iPhone native video fullscreen
    try {
      const video = videoRef && videoRef.current;
      if (video && video.webkitEnterFullscreen) {
        video.webkitEnterFullscreen();
        return;
      }
    } catch {}
    // 3. page fullscreen (+ Telegram fullscreen)
    setPseudo(true);
    try {
      const t = tgApp();
      if (t) {
        if (t.disableVerticalSwipes) t.disableVerticalSwipes();
        if (t.isVersionAtLeast && t.isVersionAtLeast('8.0') && t.requestFullscreen && !t.isFullscreen) t.requestFullscreen();
      }
    } catch {}
    try {
      screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {});
    } catch {}
  }, []);

  // Back button (Telegram) and Escape key leave page-fullscreen instead of closing the app.
  R.useEffect(() => {
    if (!pseudo) return undefined;
    const onKey = (event) => event.key === 'Escape' && exit();
    document.addEventListener('keydown', onKey);
    const t = tgApp();
    try {
      if (t && t.BackButton) {
        t.BackButton.onClick(exit);
        t.BackButton.show();
      }
    } catch {}
    return () => {
      document.removeEventListener('keydown', onKey);
      try {
        if (t && t.BackButton) {
          t.BackButton.offClick(exit);
          t.BackButton.hide();
        }
      } catch {}
    };
  }, [pseudo, exit]);

  R.useEffect(() => () => { try { const t = tgApp(); if (t && t.isFullscreen && t.exitFullscreen) t.exitFullscreen(); } catch {} }, []);

  const full = real || pseudo;
  return {full, pseudo, error, className: pseudo ? ' nx-pseudo-fs' : '', toggle: () => (full ? exit() : enter()), exit};
}
