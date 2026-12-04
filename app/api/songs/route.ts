import { NextResponse } from "next/server";

// TEST SOURCE: an unofficial JioSaavn wrapper. Fine for testing, but it can disappear or be
// taken down at any time, and the licensing is not clear. Don't launch publicly on it.
//
// .env.local:
//   SONGS_API_URL=https://saavn.bycomsolutions.com/api/search?query={q}
//
// The player sends ?q=<search phrase>&country=<code>. This API has no country option,
// so the country only changes the search phrase (see lib/country.js).

type Song = {
  id?: string | number;
  title: string;
  artist?: string;
  image: string;
  audio: string;
};

/* eslint-disable @typescript-eslint/no-explicit-any */

const isDev = process.env.NODE_ENV === "development";

// Different wrappers name things differently, so these helpers accept the common shapes.
const pick = (...vals: any[]) => vals.find((v) => v !== undefined && v !== null && v !== "");

const last = (arr: any) => (Array.isArray(arr) && arr.length ? arr[arr.length - 1] : null);

const clean = (s: any) =>
  typeof s === "string"
    ? s.replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&#039;/g, "'")
    : s;

const https = (u: any) => (typeof u === "string" ? u.replace(/^http:\/\//, "https://") : u);

function toSong(x: any): Song {
  const dl = x.downloadUrl ?? x.download_url;
  const img = x.image ?? x.images;

  const audio = https(
    pick(
      Array.isArray(dl) ? last(dl)?.url || last(dl)?.link : dl,
      x.media_url,
      x.mediaUrl,
      x.audio,
      x.preview_url
    )
  );

  const image = https(
    pick(Array.isArray(img) ? last(img)?.url || last(img)?.link || last(img) : img, x.cover)
  );

  const artist = pick(
    Array.isArray(x.artists?.primary) ? x.artists.primary.map((a: any) => a.name).join(", ") : null,
    x.primaryArtists,
    x.primary_artists,
    x.singers,
    x.artist,
    x.subtitle
  );

  return {
    id: pick(x.id, x.songid, x.perma_url),
    title: clean(pick(x.name, x.title, x.song, x.trackName)),
    artist: clean(artist),
    image: typeof image === "string" ? image.replace(/150x150|50x50/, "500x500") : "",
    audio,
  };
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim().slice(0, 100);

  if (!q) return NextResponse.json({ songs: [] });

  const apiUrl = process.env.SONGS_API_URL;

  if (!apiUrl) {
    console.error("songs api: SONGS_API_URL is not set in .env.local (restart the dev server after adding it)");
    return NextResponse.json({ songs: [], error: "SONGS_API_URL is not set" }, { status: 500 });
  }

  const target = apiUrl.replace("{q}", encodeURIComponent(q));

  try {
    const res = await fetch(target, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      console.error(`songs api: upstream ${res.status} for ${target}`);
      return NextResponse.json(
        { songs: [], ...(isDev && { error: `Upstream responded ${res.status}`, target }) },
        { status: 502 }
      );
    }

    const d: any = await res.json();

    const list: any = Array.isArray(d)
      ? d
      : pick(d.data?.results, d.results, d.data?.songs?.results, d.data, d.songs, []);

    const seen = new Set<string>();
    const songs = (Array.isArray(list) ? list : [])
      .map(toSong)
      .filter((s) => {
        if (!s.title || !s.audio) return false;
        const key = `${s.title}|${s.artist}`.toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });

    // Helps you fix the mapping: if the API answered but nothing matched, show what it sent.
    if (!songs.length && isDev) {
      return NextResponse.json({
        songs: [],
        error: "API answered but no songs could be mapped",
        target,
        debugSample: Array.isArray(list) ? list[0] : d,
      });
    }

    return NextResponse.json({ songs });
  } catch (err) {
    console.error("songs api:", err);
    return NextResponse.json(
      { songs: [], ...(isDev && { error: String(err), target }) },
      { status: 502 }
    );
  }
}