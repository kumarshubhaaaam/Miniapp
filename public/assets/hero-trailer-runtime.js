// Official YouTube IFrame API. The image remains underneath until PLAYING.
const YT_ORIGIN = 'https://www.youtube.com';
const VIDEO_KEY = /^[A-Za-z0-9_-]{11}$/;
let apiPromise;

export function validTrailerKey(key) {
  return typeof key === 'string' && VIDEO_KEY.test(key);
}

// Touch browsers may surface their own playback overlay even with controls=0.
// Keep the artwork on those devices instead of covering the provider's UI.
export function supportsHeroTrailer(win, nav) {
  return win.matchMedia('(min-width: 768px)').matches &&
    win.matchMedia('(hover: hover) and (pointer: fine)').matches &&
    !win.matchMedia('(any-pointer: coarse)').matches &&
    !(nav.maxTouchPoints > 0) &&
    !win.matchMedia('(prefers-reduced-motion: reduce)').matches && !nav.connection?.saveData;
}

export function loadYouTubeAPI() {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (apiPromise) return apiPromise;
  apiPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    const previous = window.onYouTubeIframeAPIReady;
    let settled = false;
    const finish = (error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      script.onerror = null;
      if (window.onYouTubeIframeAPIReady === ready) window.onYouTubeIframeAPIReady = previous;
      if (error) { script.remove(); reject(error); }
      else resolve(window.YT);
    };
    const ready = () => {
      try { if (typeof previous === 'function') previous(); } catch (_) { /* unrelated callback */ }
      if (window.YT?.Player) finish();
      else finish(new Error('YouTube API unavailable'));
    };
    const timer = setTimeout(() => finish(new Error('YouTube API timeout')), 10000);
    window.onYouTubeIframeAPIReady = ready;
    script.src = `${YT_ORIGIN}/iframe_api`;
    script.async = true;
    script.referrerPolicy = 'strict-origin-when-cross-origin';
    script.onerror = () => finish(new Error('YouTube API failed'));
    document.head.append(script);
  }).catch(error => { apiPromise = undefined; throw error; });
  return apiPromise;
}

export function startHeroTrailer({ host, videoKey, getMuted, onVisible, getAPI = loadYouTubeAPI, timeout = 12000 }) {
  let active = true, player, frame, timer, shown = false;
  function dispose(notify = true) {
    if (!active) return;
    active = false;
    clearTimeout(timer);
    // Hide synchronously on failure, not after a React update or fade.
    host.style.visibility = 'hidden';
    try { player?.destroy(); } catch (_) { /* remove even if the API failed */ }
    frame?.remove();
    if (notify) onVisible(false);
  }
  function setMuted(muted) {
    if (!active || !player) return;
    try { muted ? player.mute() : player.unMute(); } catch (_) { /* not ready */ }
  }
  const controller = { stop: () => dispose(false), setMuted };
  host.style.visibility = 'hidden';
  if (!validTrailerKey(videoKey)) { dispose(); return controller; }
  timer = setTimeout(() => dispose(), timeout);
  Promise.resolve().then(getAPI).then(YT => {
    if (!active) return;
    const params = new URLSearchParams({ autoplay:'1', start:'15', mute:'1', controls:'0', disablekb:'1', fs:'0', loop:'1', playlist:videoKey, playsinline:'1', rel:'0', enablejsapi:'1', origin:window.location.origin });
    frame = document.createElement('iframe');
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.title = 'Official trailer';
    frame.tabIndex = -1;
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation');
    frame.setAttribute('allow', 'autoplay; encrypted-media');
    frame.className = 'absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 border-0 scale-[1.18]';
    Object.assign(frame.style, {pointerEvents:'none',width:'100vw',height:'56.25vw',minHeight:'100%',minWidth:'177.78vh'});
    frame.src = `https://www.youtube-nocookie.com/embed/${videoKey}?${params}`;
    // Loading an iframe document is not proof that the video is playable.
    frame.addEventListener('error', () => dispose(), {once:true});
    host.append(frame);
    const candidate = new YT.Player(frame, {events:{
      onReady(event) {
        if (!active) return;
        try { event.target.mute(); const duration = event.target.getDuration?.(); if (duration > 0 && duration <= 15) event.target.seekTo?.(0, true); event.target.playVideo(); } catch (_) { dispose(); }
      },
      onStateChange(event) {
        if (!active) return;
        if (event.data === 1) { // YT.PlayerState.PLAYING
          clearTimeout(timer);
          if (!shown) {
            shown = true;
            host.style.visibility = 'visible';
            onVisible(true);
            try { if (!getMuted()) event.target.unMute(); } catch (_) { /* stay muted */ }
          }
        } else if (event.data === 2 || event.data === 0) {
          // A paused or ended embed can show a splash/error UI. Return to the artwork.
          if (shown) dispose();
        }
      },
      onError() { dispose(); },
      onAutoplayBlocked() { dispose(); }
    }});
    player = candidate;
    if (!active) { try { candidate.destroy(); } catch (_) {} }
  }).catch(() => dispose());
  return controller;
}
