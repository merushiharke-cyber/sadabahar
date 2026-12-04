import { headers, cookies } from "next/headers";
import { NextResponse } from "next/server";
import { resolveCountry } from "../../../lib/resolveCountry";

// Open /api/country to see how the country was decided. Delete this file before launch.
export async function GET() {
  const h = await headers();
  const jar = await cookies();
  const country = await resolveCountry();

  return NextResponse.json({
    chosen: country.code,
    savedCookie: jar.get("country")?.value || null,
    geoHeaders: {
      "x-vercel-ip-country": h.get("x-vercel-ip-country"),
      "cf-ipcountry": h.get("cf-ipcountry"),
      "cloudfront-viewer-country": h.get("cloudfront-viewer-country"),
    },
    forwardedFor: h.get("x-forwarded-for"),
    acceptLanguage: h.get("accept-language"),
  });
}
