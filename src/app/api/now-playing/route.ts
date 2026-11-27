import { NextResponse } from "next/server";
import {
  normalizeTrack,
  type NowPlayingResponse,
  type NowPlayingTrack,
} from "@/lib/now-playing";

const API_KEY = process.env.LASTFM_API_KEY;
const USERNAME = process.env.LASTFM_USERNAME;
const LASTFM_ENDPOINT = "https://ws.audioscrobbler.com/2.0/";
const CACHE_TTL_MS = 30_000;

type Cached = { value: NowPlayingResponse; expiresAt: number };
let cache: Cached | null = null;

const CACHE_HEADERS = {
  "Cache-Control": "public, s-maxage=30, stale-while-revalidate=60",
};

function disabled(): NowPlayingResponse {
  return {
    configured: false,
    isPlaying: false,
    track: null,
    recent: [],
    profileUrl: null,
  };
}

async function loadNowPlaying(): Promise<NowPlayingResponse> {
  if (!API_KEY || !USERNAME) return disabled();

  const url = new URL(LASTFM_ENDPOINT);
  url.searchParams.set("method", "user.getrecenttracks");
  url.searchParams.set("user", USERNAME);
  url.searchParams.set("api_key", API_KEY);
  url.searchParams.set("format", "json");
  url.searchParams.set("limit", "6");

  const response = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    const body = await response.text().catch(() => "<no body>");
    throw new Error(
      `Last.fm ${response.status} for ${url.toString()} :: ${body.slice(0, 300)}`
    );
  }

  const json = (await response.json()) as {
    error?: number;
    message?: string;
    recenttracks?: { track?: unknown };
  };

  if (json.error) {
    throw new Error(json.message ?? `Last.fm error ${json.error}`);
  }

  const raw = json.recenttracks?.track;
  // Last.fm can repeat the current track as both "now playing" and "scrobbled".
  const seen = new Set<string>();
  const tracks = (Array.isArray(raw) ? raw : raw ? [raw] : [])
    .map(normalizeTrack)
    .filter((track): track is NowPlayingTrack => track !== null)
    .filter((track) => {
      const key = `${track.name.toLowerCase()}|${track.artist.toLowerCase()}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

  const track = tracks.find((item) => item.isNowPlaying) ?? null;

  return {
    configured: true,
    isPlaying: track !== null,
    track,
    recent: tracks.filter((item) => !item.isNowPlaying).slice(0, 5),
    profileUrl: `https://www.last.fm/user/${encodeURIComponent(USERNAME)}`,
  };
}

export async function GET() {
  if (!API_KEY || !USERNAME) {
    return NextResponse.json(disabled(), {
      headers: { "Cache-Control": "no-store" },
    });
  }

  const now = Date.now();
  if (cache && cache.expiresAt > now) {
    return NextResponse.json(cache.value, { headers: CACHE_HEADERS });
  }

  try {
    const value = await loadNowPlaying();
    cache = { value, expiresAt: now + CACHE_TTL_MS };
    return NextResponse.json(value, { headers: CACHE_HEADERS });
  } catch (error) {
    console.error("[now-playing] Last.fm request failed:", error);

    // Serve slightly stale data rather than showing an empty widget.
    if (cache) {
      return NextResponse.json(cache.value, {
        headers: { "Cache-Control": "public, s-maxage=10" },
      });
    }

    return NextResponse.json(
      { ...disabled(), configured: true },
      { headers: { "Cache-Control": "public, s-maxage=10" } }
    );
  }
}
