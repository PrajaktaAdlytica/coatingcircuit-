import React, { useEffect, useRef } from "react";

export function initialEntry() {
  if (typeof window === "undefined" || location.hash || window.scrollY > 0) return "ready";
  const navigation = performance.getEntriesByType("navigation")[0];
  if (navigation?.type === "back_forward" || navigator.connection?.saveData) return "ready";
  return "liquid";
}

// Cue the actual page from decoded frames. A slow start also delays the reveal.
export function LiquidMirror({ setEntry }) {
  const film = useRef(null);
  useEffect(() => {
    const video = film.current;
    let frame;
    let expired = false;
    let phase = "liquid";
    let timeout;

    function finish(state = "ready") {
      if (expired) return;
      expired = true;
      clearTimeout(timeout);
      setEntry(state);
    }

    function cue() {
      if (expired) return;
      const t = video.currentTime;
      const next = t >= 3.81 ? "landing" : t >= 3.03 ? "symbol" : "liquid";
      if (phase !== next) {
        phase = next;
        setEntry(next);
      }
      if (video.ended) finish("arrived");
      else frame = requestAnimationFrame(cue);
    }

    function watchPlayback() {
      clearTimeout(timeout);
      timeout = setTimeout(() => finish(), 1900);
    }

    function skip() { finish(); }
    function scroll() { if (window.scrollY > 2) skip(); }
    function key(event) {
      if (["Escape", "Tab", "Enter", " ", "ArrowDown", "PageDown", "End"].includes(event.key)) skip();
    }
    function hide() { if (document.hidden) skip(); }
    function complete() { finish("arrived"); }

    video.muted = true;
    video.addEventListener("timeupdate", watchPlayback);
    video.addEventListener("error", skip);
    video.addEventListener("ended", complete);
    window.addEventListener("keydown", key);
    window.addEventListener("pointerdown", skip, { passive: true });
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("hashchange", skip);
    document.addEventListener("visibilitychange", hide);
    watchPlayback();
    video.play().catch(skip);
    frame = requestAnimationFrame(cue);

    return () => {
      expired = true;
      clearTimeout(timeout);
      cancelAnimationFrame(frame);
      video.removeEventListener("timeupdate", watchPlayback);
      video.removeEventListener("error", skip);
      video.removeEventListener("ended", complete);
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("hashchange", skip);
      document.removeEventListener("visibilitychange", hide);
      video.pause();
    };
  }, [setEntry]);

  return <video ref={film} className="liquid-mirror" aria-hidden="true"
    muted playsInline disablePictureInPicture preload="auto"
    poster="/media/liquid-mirror.jpg" src="/media/liquid-mirror.mp4" />;
}
