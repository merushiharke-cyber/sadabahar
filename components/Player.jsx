"use client";

import { useEffect, useRef, useState } from "react";

const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const Icon = ({ d }) => <svg viewBox="0 0 24 24" className="h-5 w-5 fill-current"><path d={d} /></svg>;
const PLAY = "M8 5v14l11-7z", PAUSE = "M6 5h4v14H6zm8 0h4v14h-4z";
const PREV = "M6 6h2v12H6zm3.5 6 8.5 6V6z", NEXT = "M16 6h2v12h-2zM6 18l8.5-6L6 6z";
const VOL = "M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4z", MUTE = "M16.5 12 20 8.5 18.5 7 15 10.5 11.5 7 10 8.5 13.5 12 10 15.5 11.5 17 15 13.5 18.5 17 20 15.5zM3 9v6h4l5 5V4L7 9z";

// Loads YouTube's official IFrame Player API once for the whole page.
let ytPromise = null;
function loadYouTubeApi() {
  if (window.YT?.Player) return Promise.resolve(window.YT);

  if (!ytPromise) {
    ytPromise = new Promise((resolve) => {
      const previous = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        previous?.();
        resolve(window.YT);
      };

      const script = document.createElement("script");
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      document.head.appendChild(script);
    });
  }

  return ytPromise;
}

// Plays a YouTube playlist with the official embedded player.
// The video stays visible (YouTube requires this), and we add our own controls around it.
export default function Player({ playlist, onPlayingChange }) {
  const mountRef = useRef(null);
  const ytRef = useRef(null);
  const errorsInRow = useRef(0);

  // The video player is only created after the visitor taps play.
  const [started, setStarted] = useState(false);
  const autoplay = useRef(false);

  const [status, setStatus] = useState(playlist ? "idle" : "missing");
  const [playing, setPlaying] = useState(false);
  const [meta, setMeta] = useState({ title: "", author: "" });
  const [t, setT] = useState(0);
  const [dur, setDur] = useState(0);
  const [muted, setMuted] = useState(false);

  const readMeta = (p) => {
    try {
      const d = p.getVideoData?.();
      if (d?.title) setMeta({ title: d.title, author: d.author || "" });
    } catch {}
  };

  // Create (or re-create) the player whenever the playlist changes, e.g. a new country.
  useEffect(() => {
    if (!playlist) {
      setStatus("missing");
      return;
    }

    if (!started) {
      setStatus("idle");
      return;
    }

    let cancelled = false;
    setStatus("loading");
    setPlaying(false);
    setMeta({ title: "", author: "" });
    setT(0);
    setDur(0);
    errorsInRow.current = 0;

    loadYouTubeApi().then((YT) => {
      if (cancelled || !mountRef.current) return;

      // YouTube replaces the element it is given, so give it a fresh one each time.
      const el = document.createElement("div");
      mountRef.current.innerHTML = "";
      mountRef.current.appendChild(el);

      ytRef.current = new YT.Player(el, {
        host: "https://www.youtube-nocookie.com",
        width: "100%",
        height: "100%",
        playerVars: {
          listType: "playlist",
          list: playlist,
          playsinline: 1,
          rel: 0,
          controls: 0, // we draw our own; set to 1 to also show YouTube's controls
          disablekb: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: (e) => {
            if (cancelled) return;
            try { e.target.setLoop(true); } catch {}
            setStatus("ready");
            if (autoplay.current) {
              autoplay.current = false;
              try { e.target.playVideo(); } catch {}
            }
            readMeta(e.target);
            setTimeout(() => readMeta(e.target), 1000);
          },
          onStateChange: (e) => {
            const s = e.data; // 1 playing, 2 paused, 3 buffering, 0 ended, 5 cued
            if (s === 1) errorsInRow.current = 0;
            setPlaying(s === 1 || s === 3);
            readMeta(e.target);
          },
          onError: (e) => {
            // 100 removed/private, 101/150 embedding disabled by the owner: skip to the next video.
            errorsInRow.current += 1;
            if (errorsInRow.current > 5) {
              setStatus("error");
              return;
            }
            try { e.target.nextVideo(); } catch {}
          },
        },
      });
    }).catch(() => !cancelled && setStatus("error"));

    return () => {
      cancelled = true;
      try { ytRef.current?.destroy(); } catch {}
      ytRef.current = null;
    };
  }, [playlist, started]);

  useEffect(() => { onPlayingChange?.(playing); }, [playing, onPlayingChange]);

  // Update the progress bar twice a second while the player is ready.
  useEffect(() => {
    if (status !== "ready") return;

    const id = setInterval(() => {
      const p = ytRef.current;
      if (!p?.getCurrentTime) return;
      try {
        setT(p.getCurrentTime() || 0);
        setDur(p.getDuration() || 0);
      } catch {}
    }, 500);

    return () => clearInterval(id);
  }, [status]);

  const ready = status === "ready";
  const withPlayer = (fn) => () => { const p = ytRef.current; if (p && ready) try { fn(p); } catch {} };

  const toggle = withPlayer((p) => (playing ? p.pauseVideo() : p.playVideo()));
  const prev = withPlayer((p) => p.previousVideo());
  const next = withPlayer((p) => p.nextVideo());
  const toggleMute = withPlayer((p) => {
    if (muted) p.unMute(); else p.mute();
    setMuted(!muted);
  });
  const seekTo = (v) => withPlayer((p) => { p.seekTo(v, true); setT(v); })();

  const btn = "grid h-9 w-9 place-items-center rounded-full hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-glow disabled:opacity-40";

  const title =
    status === "missing" ? "No playlist set yet"
    : status === "error" ? "Couldn't load the playlist"
    : status === "loading" ? "Tuning in…"
    : meta.title || "Press play to start";

  const subtitle =
    status === "missing" ? "Add a YouTube playlist ID for this country in lib/country.js."
    : status === "error" ? "Check that the playlist is public and its videos allow embedding."
    : meta.author;

  const start = () => {
    autoplay.current = true;
    setStarted(true);
  };

  // Before the first tap: a compact card with no video. Nothing plays while it is shown.
  if (!started) {
    return (
      <div className="glass relative z-30 mx-auto flex w-full max-w-xl items-center gap-4 rounded-2xl p-4 text-left text-[#E8E2D6] sm:p-5">
        <div
          className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-black shadow-2xl ring-2 ring-white/15 sm:h-20 sm:w-20"
          style={{ background: "repeating-radial-gradient(circle,#0a0a0a 0 2px,#1c1c1c 3px 4px)" }}
        >
          <div className="h-1/3 w-1/3 rounded-full bg-[#b5472f] ring-2 ring-black" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-base font-semibold sm:text-lg">
            {playlist ? "Ready when you are" : "No playlist set yet"}
          </p>
          <p className="mt-0.5 text-xs text-[#E8E2D6]/80 sm:text-sm">
            {playlist
              ? "Tap play and the video player opens."
              : "Add a YouTube playlist ID for this country in lib/country.js."}
          </p>
        </div>

        <button
          aria-label="Play"
          onClick={start}
          disabled={!playlist}
          className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-teal-glow text-ink shadow-lg disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
        >
          <Icon d={PLAY} />
        </button>
      </div>
    );
  }

  return (
    <div className="glass relative z-30 mx-auto w-full max-w-3xl overflow-hidden rounded-2xl text-left text-[#E8E2D6]">
      <div className="flex flex-col sm:flex-row">

        {/* The video. YouTube requires it to stay visible and at least 200x200. */}
        <div className="relative aspect-video min-h-[200px] w-full shrink-0 bg-black sm:w-[360px]">
          <div ref={mountRef} className="absolute inset-0 [&>iframe]:h-full [&>iframe]:w-full" />

          {!ready && (
            <div className="pointer-events-none absolute inset-0 grid place-items-center bg-black/70 p-4 text-center text-sm text-[#E8E2D6]/80">
              {status === "loading" ? "Tuning in…" : title}
            </div>
          )}
        </div>

        {/* Song info and our own controls */}
        <div className="flex min-w-0 flex-1 flex-col justify-center gap-3 p-4 sm:p-5">
          <div className="min-w-0">
            <p className="line-clamp-2 text-base font-semibold leading-snug sm:text-lg">{title}</p>
            <p className="mt-0.5 truncate text-xs text-[#E8E2D6]/80 sm:text-sm">{subtitle}</p>
          </div>

          <div className="flex items-center justify-between sm:justify-start sm:gap-2">
            <button aria-label="Previous song" onClick={prev} disabled={!ready} className={btn}><Icon d={PREV} /></button>

            <button aria-label={playing ? "Pause" : "Play"} onClick={toggle} disabled={!ready}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-teal-glow text-ink shadow-lg disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white">
              <Icon d={playing ? PAUSE : PLAY} />
            </button>

            <button aria-label="Next song" onClick={next} disabled={!ready} className={btn}><Icon d={NEXT} /></button>
            <button aria-label={muted ? "Unmute" : "Mute"} onClick={toggleMute} disabled={!ready} className={btn}><Icon d={muted ? MUTE : VOL} /></button>
          </div>

          <div className="flex items-center gap-2 text-[11px] tabular-nums text-white/80 sm:gap-3 sm:text-xs">
            <span>{fmt(t)}</span>
            <input aria-label="Seek" type="range" className="seek min-w-0 flex-1" min={0} max={dur || 0} step={1} value={Math.min(t, dur || 0)}
              disabled={!ready}
              style={{ background: `linear-gradient(to right,#2dd4bf ${dur ? (t / dur) * 100 : 0}%,rgba(255,255,255,.25) 0)` }}
              onChange={(e) => seekTo(+e.target.value)} />
            <span>{fmt(dur)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}