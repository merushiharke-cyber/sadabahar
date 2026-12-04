import { cookies, headers } from "next/headers";
import { getCountry, pickCountryCode } from "./country";

const GEO_HEADERS = ["x-vercel-ip-country", "cf-ipcountry", "cloudfront-viewer-country"];

const isPrivateIp = (ip) =>
  !ip ||
  ip === "::1" ||
  ip.startsWith("127.") ||
  /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip);

// Used only when the host sends no geo header (local dev, or a host without one).
// Free service, no key: https://ipwho.is  (swap for any IP-to-country API you prefer).
async function lookupCountryByIp(h) {
  const ip =
    (h.get("x-forwarded-for") || "").split(",")[0].trim() || h.get("x-real-ip") || "";

  try {
    if (isPrivateIp(ip)) {
      // On your own machine the server shares your connection (and your VPN),
      // so asking without an IP returns the country you're connected from.
      // Never do this in production: it would return the server's location.
      if (process.env.NODE_ENV !== "development") return null;

      const res = await fetch("https://ipwho.is/?fields=success,country_code", {
        cache: "no-store",
        signal: AbortSignal.timeout(2000),
      });
      const d = await res.json();
      return d.success ? d.country_code : null;
    }

    const res = await fetch(
      `https://ipwho.is/${encodeURIComponent(ip)}?fields=success,country_code`,
      { next: { revalidate: 3600 }, signal: AbortSignal.timeout(2000) }
    );
    const d = await res.json();
    return d.success ? d.country_code : null;
  } catch {
    return null; // fall back to the browser language
  }
}

// Server-only: works out which country version of the site to show.
export async function resolveCountry(searchParams) {
  const sp = searchParams ? await searchParams : {};
  const jar = await cookies();
  const h = await headers();

  const forced = sp?.country || jar.get("country")?.value;
  const hasGeoHeader = GEO_HEADERS.some((name) => h.get(name));

  const ipCountry = !forced && !hasGeoHeader ? await lookupCountryByIp(h) : null;

  const code = pickCountryCode({
    query: sp?.country,
    cookie: jar.get("country")?.value,
    headers: h,
    ipCountry,
  });

  return getCountry(code);
}
