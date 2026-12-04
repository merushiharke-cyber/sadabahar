// Everything that changes per country lives in this file.
// To add a country: copy one block below, change the code and the values. That's it.
//
//  name     shown in the country picker
//  lang     goes into <html lang>
//  playlist YouTube playlist ID for the player (the part after list= in the playlist URL)
//  music    kind of music, used in the page copy ("Hindi", "city pop and J-pop")
//  era      decades, used in the page copy
//  venue    the little place the scene is set in ("chai stall", "kissaten")
//  tagline  two lines under the big title
//  images   optional, per-country background images (falls back to the default set)

export const DEFAULT_IMAGES = {
  sunny: "/sunny-day.png",
  sunnyMobile: "/sunny-mobile.png",
  rain: "/rain-mood.png",
  rainMobile: "/rain-mobile.png",
};

const BASE = {
  brand: "सदाबहार",
  eyebrow: "MUSIC • MEMORIES • MOMENTS",
  images: DEFAULT_IMAGES,
};

export const COUNTRIES = {
  IN: {
    name: "India",
    lang: "hi",
    playlist: "PLMcYWQ9S7fmY", // paste a YouTube playlist ID here
    music: "Hindi",
    era: "90s and 2000s",
    venue: "chai stall",
    aboutTitle: "सदाबहार: Purane Gaane, Nayi Mehfil",
    tagline: [
      "हर मौसम में, हर एहसास के साथ...",
      "कुछ पुराने गाने, कुछ खूबसूरत यादें।",
    ],
  },
  US: {
    name: "United States",
    lang: "en",
    playlist: "", // paste a YouTube playlist ID here
    music: "classic American",
    era: "80s and 90s",
    venue: "corner diner",
    aboutTitle: "सदाबहार: Old Songs, New Mood",
    tagline: [
      "Every season, every feeling...",
      "A few old songs, a few good memories.",
    ],
  },
  GB: {
    name: "United Kingdom",
    lang: "en-GB",
    playlist: "", // paste a YouTube playlist ID here
    music: "Britpop and classic British",
    era: "90s and 2000s",
    venue: "corner café",
    aboutTitle: "सदाबहार: Old Tunes, Rainy Days",
    tagline: [
      "Every season, every feeling...",
      "A few old tunes, a few good memories.",
    ],
  },
  JP: {
    name: "Japan (日本)",
    lang: "ja",
    playlist: "", // paste a YouTube playlist ID here
    music: "city pop and J-pop",
    era: "80s and 90s",
    venue: "kissaten",
    aboutTitle: "सदाबहार: 懐かしい歌、新しい気分",
    tagline: [
      "どんな季節も、どんな気分も。",
      "懐かしい歌と、すてきな思い出を。",
    ],
  },
  BR: {
    name: "Brazil (Brasil)",
    lang: "pt-BR",
    playlist: "", // paste a YouTube playlist ID here
    music: "MPB and classic Brazilian",
    era: "70s to 90s",
    venue: "botequim",
    aboutTitle: "सदाबहार: Músicas Antigas, Novo Clima",
    tagline: [
      "Em toda estação, a cada sentimento...",
      "Algumas músicas antigas, algumas boas lembranças.",
    ],
  },
  DEFAULT: {
    name: "Rest of the world",
    lang: "en",
    playlist: "", // paste a YouTube playlist ID here
    music: "retro",
    era: "90s and 2000s",
    venue: "corner café",
    tagline: [
      "Every season, every feeling...",
      "A few old songs, a few good memories.",
    ],
  },
};

export function getCountry(code) {
  const key = COUNTRIES[code] ? code : "DEFAULT";
  const c = { ...BASE, ...COUNTRIES[key] };

  return {
    ...c,
    code: key,
    aboutTitle: c.aboutTitle || `${c.brand}: Timeless ${c.music} music`,
    siteTitle: `${c.brand} | ${c.music} music radio`,
    description: `A little browser radio for ${c.music} music from the ${c.era}, with sunny and rainy moods.`,
  };
}

// Picks the country code. Order: ?country= (testing) > saved choice > host's
// geo header (or IP lookup) > browser language > DEFAULT.
export function pickCountryCode({ query, cookie, headers, ipCountry }) {
  const own = (v) => {
    const u = String(v || "").toUpperCase();
    return COUNTRIES[u] ? u : null;
  };

  const forced = own(query) || own(cookie);
  if (forced) return forced;

  // Set by Vercel, Cloudflare and CloudFront respectively.
  const geo =
    headers?.get("x-vercel-ip-country") ||
    headers?.get("cf-ipcountry") ||
    headers?.get("cloudfront-viewer-country") ||
    ipCountry;

  if (geo) {
    const g = geo.toUpperCase();
    return COUNTRIES[g] && g !== "DEFAULT" ? g : "DEFAULT";
  }

  // No geo header (for example local development): use the browser language region.
  const lang = headers?.get("accept-language") || "";
  const region = lang.match(/-([A-Za-z]{2})\b/)?.[1]?.toUpperCase();

  return own(region) || "DEFAULT";
}