"use client";
/* eslint-disable @next/next/no-img-element */

import { useRef, useState } from "react";
import RainCanvas from "./RainCanvas";
import Player from "./Player";
import CountryPicker from "./CountryPicker";
import { getFeatures, getFaqs } from "../lib/content";

const MOODS = ["Sunny Mood", "Rain Mood"];

const ICONS = {
  music: (
    <>
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </>
  ),
  rain: (
    <>
      <path d="M20 16.58A5 5 0 0 0 18 7h-1.26A8 8 0 1 0 4 15.25" />
      <path d="M8 19v2M8 13v2M16 19v2M16 13v2M12 21v2M12 15v2" />
    </>
  ),
  phone: (
    <>
      <rect x="5" y="2" width="14" height="20" rx="2" />
      <path d="M12 18h.01" />
    </>
  ),
};

export default function HomeClient({ country }) {
  const [mood, setMood] = useState("Sunny Mood");
  const [faq, setFaq] = useState(0);
  const rainAudio = useRef(null);

  const raining = mood === "Rain Mood";
  const img = country.images;
  const features = getFeatures(country);
  const faqs = getFaqs(country);

  const changeMood = (newMood) => {
    setMood(newMood);

    const audio = rainAudio.current;
    if (!audio) return;

    if (newMood === "Rain Mood") {
      audio.volume = 1.0;
      audio.play().catch(() => {
        console.log("Rain audio requires user interaction.");
      });
    } else {
      audio.pause();
      audio.currentTime = 0;
    }
  };

  const goTo = (id) =>
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <main className="relative w-full overflow-x-hidden bg-black text-[#E8E2D6]">

      {/* Rain ambience sound */}
      <audio ref={rainAudio} src="/sounds/rain-thunder.wav" loop preload="auto" />

      {/* ===== Fixed atmosphere layer: stays in place while the page scrolls ===== */}

      {/* Sunny background */}
      <picture
        className={`fixed inset-0 z-0 transition-opacity duration-[1200ms] ease-in-out ${
          !raining ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <source media="(max-width: 768px)" srcSet={img.sunnyMobile} />
        <img
          src={img.sunny}
          alt={`Sunny day at a ${country.venue}`}
          className="h-full w-full object-cover object-center"
        />
      </picture>

      {/* Rainy background */}
      <picture
        className={`fixed inset-0 z-0 transition-opacity duration-[1200ms] ease-in-out ${
          raining ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <source media="(max-width: 768px)" srcSet={img.rainMobile} />
        <img
          src={img.rain}
          alt={`Rainy evening at a ${country.venue}`}
          className="h-full w-full object-cover object-center"
        />
      </picture>

      {/* Darkness */}
      <div className="pointer-events-none fixed inset-0 z-[1] bg-black/10" />
      <div className="pointer-events-none fixed inset-0 z-[1] bg-gradient-to-b from-black/45 via-transparent to-black/60" />

      {/* Sunny glow: a warm light from the top right, only in Sunny Mood */}
      <div
        className={`pointer-events-none fixed inset-0 z-[2] mix-blend-soft-light transition-opacity duration-[1200ms] ${
          !raining ? "opacity-100" : "opacity-0"
        }`}
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 85% 0%, rgba(255,214,140,0.55), transparent 70%)",
        }}
      />

      {/* Rain: covers the whole screen, above the content, never blocks taps.
          Change z-30 to z-[5] to make the rain fall behind the cards instead. */}
      <div
        className={`pointer-events-none fixed inset-0 z-30 transition-opacity duration-[1200ms] ${
          raining ? "opacity-100" : "opacity-0"
        }`}
      >
        <RainCanvas active={raining} />
      </div>

      {/* ===== Page content ===== */}
      <div className="relative z-20">

        {/* ---------- Hero ---------- */}
        <div className="flex min-h-[100dvh] flex-col">

          {/* Header */}
          <header className="flex shrink-0 items-center justify-between gap-2 p-3 sm:p-6">

            {/* Live radio badge */}
            <div className="flex items-center gap-2 rounded-full border border-white/20 bg-black/30 px-3 py-2 shadow-lg backdrop-blur-md sm:px-4">
              <span className="relative flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500" />
              </span>

              <span className="text-xs font-semibold tracking-[0.15em] sm:text-sm">
                88.4 FM
              </span>

              <span className="text-[10px] tracking-widest text-[#E8E2D6]/80 sm:text-xs">
                LIVE
              </span>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <CountryPicker current={country.code} />

              <button
                onClick={() => goTo("about")}
                className="hidden rounded-full border border-white/25 bg-black/30 px-4 py-2 text-sm backdrop-blur-md transition hover:bg-white/20 sm:block"
              >
                About
              </button>

              <button
                onClick={() => goTo("faq")}
                className="hidden rounded-full border border-white/25 bg-black/30 px-4 py-2 text-sm backdrop-blur-md transition hover:bg-white/20 sm:block"
              >
                FAQ
              </button>
            </div>
          </header>

          {/* Hero section */}
          <section className="flex flex-1 flex-col items-center justify-center px-4 pb-4 pt-2 text-center sm:pb-8">

            <p className="mb-2 text-[10px] tracking-[0.45em] text-[#E8E2D6]/90 drop-shadow-lg sm:mb-4 sm:text-xs sm:tracking-[0.6em]">
              {country.eyebrow}
            </p>

            <h1 className="font-sarpanch text-[clamp(3rem,min(16vw,12vh),8rem)] font-extrabold leading-none text-[#E8E2D6] drop-shadow-[0_6px_18px_rgba(0,0,0,0.55)]">
              {country.brand}
            </h1>

            <p className="mt-3 max-w-md text-sm leading-6 text-[#E8E2D6] drop-shadow-lg sm:mt-4 sm:text-base sm:leading-7">
              {country.tagline[0]}
              <br />
              {country.tagline[1]}
            </p>

            {/* Mood selection */}
            <div className="mt-5 sm:mt-8">
              <p className="mb-3 text-[10px] tracking-[0.35em] text-[#E8E2D6]/90 sm:text-xs">
                CHOOSE YOUR ATMOSPHERE
              </p>

              <div className="flex flex-wrap justify-center gap-3">
                {MOODS.map((m) => {
                  const active = mood === m;

                  return (
                    <button
                      key={m}
                      onClick={() => changeMood(m)}
                      className={`rounded-full border px-5 py-2.5 text-sm font-medium shadow-lg backdrop-blur-md transition duration-300 sm:px-8 sm:py-3 ${
                        active
                          ? "border-[#E8D2AA] bg-[#E8D2AA] text-[#241B12]"
                          : "border-white/35 bg-black/30 text-[#E8E2D6] hover:border-[#E8D2AA] hover:bg-black/50"
                      }`}
                    >
                      {m === "Sunny Mood" ? "☀ " : "☔ "}
                      {m}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Music player: changes with the country */}
            <div className="relative z-10 mt-6 w-full max-w-xl sm:mt-10">
              <Player playlist={country.playlist} />
            </div>

            {/* Scroll hint */}
            <button
              onClick={() => goTo("about")}
              aria-label="Scroll to learn more"
              className="mt-6 flex flex-col items-center gap-1 text-[10px] tracking-[0.35em] text-[#E8E2D6]/75 transition hover:text-[#E8E2D6] sm:text-xs"
            >
              EXPLORE
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4 animate-bounce fill-none stroke-current"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
          </section>
        </div>

        {/* ---------- About + feature cards ---------- */}
        <section
          id="about"
          className="scroll-mt-4 bg-[#0b1113]/70 px-5 py-16 backdrop-blur-md sm:py-24"
        >
          <div className="mx-auto max-w-5xl">
            <div className="mx-auto max-w-2xl text-center">
              <p className="mb-3 text-xs tracking-[0.35em] text-[#D5B98C]">
                TUNE IN TO
              </p>

              <h2 className="font-sarpanch text-3xl font-bold leading-tight sm:text-5xl">
                {country.aboutTitle}
              </h2>

              <p className="mt-6 text-sm leading-7 text-[#E8E2D6]/80 sm:text-base sm:leading-8">
                {country.brand} is a browser-first retro music corner for people
                who miss the sound of old {country.music} radio. It brings
                together favourites from the {country.era} with the feel of a
                sunny afternoon or a rainy evening at a {country.venue}. Press
                play, pick your mood, and let the station run in the background.
              </p>
            </div>

            <div className="mt-12 grid gap-5 sm:mt-14 md:grid-cols-3">
              {features.map((f) => (
                <article
                  key={f.title}
                  className="rounded-2xl border border-white/10 bg-white/[0.06] p-6 shadow-xl backdrop-blur-sm"
                >
                  <div className="mb-5 grid h-11 w-11 place-items-center rounded-full border border-[#D5B98C]/40 bg-[#D5B98C]/10 text-[#D5B98C]">
                    <svg
                      viewBox="0 0 24 24"
                      className="h-5 w-5 fill-none stroke-current"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      {ICONS[f.icon]}
                    </svg>
                  </div>

                  <h3 className="mb-2 text-base font-semibold leading-snug">
                    {f.title}
                  </h3>

                  <p className="text-sm leading-6 text-[#E8E2D6]/70">{f.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ---------- FAQ ---------- */}
        <section
          id="faq"
          className="scroll-mt-4 bg-[#070b0c]/80 px-5 py-16 backdrop-blur-md sm:py-24"
        >
          <div className="mx-auto max-w-2xl">
            <div className="text-center">
              <p className="mb-3 text-xs tracking-[0.35em] text-[#D5B98C]">FAQ</p>

              <h2 className="font-sarpanch text-3xl font-bold sm:text-4xl">
                Quick Guide to {country.brand}
              </h2>
            </div>

            <div className="mt-10 space-y-3">
              {faqs.map((item, idx) => {
                const isOpen = faq === idx;

                return (
                  <div
                    key={item.q}
                    className="rounded-xl border border-white/10 bg-white/[0.05] backdrop-blur-sm"
                  >
                    <button
                      onClick={() => setFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium sm:text-base"
                    >
                      <span>{item.q}</span>

                      <svg
                        viewBox="0 0 24 24"
                        className={`h-4 w-4 shrink-0 fill-none stroke-[#D5B98C] transition-transform duration-300 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M6 9l6 6 6-6" />
                      </svg>
                    </button>

                    <div
                      className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                        isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <p className="px-5 pb-5 text-sm leading-6 text-[#E8E2D6]/75">
                          {item.a}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ---------- Footer ---------- */}
        <footer className="bg-black/80 px-5 py-10 text-center backdrop-blur-md">
          <p className="font-sarpanch text-2xl font-bold text-[#D5B98C]">
            {country.brand}
          </p>

          <p className="mt-2 text-xs text-[#E8E2D6]/60">
            Retro {country.music} radio · {country.era} nostalgia · Sunny and Rain moods
          </p>

          <p className="mt-6 text-[10px] tracking-[0.25em] text-[#E8E2D6]/50">
            A LITTLE MUSIC. A LOT OF MEMORIES.
          </p>
        </footer>
      </div>
    </main>
  );
}
