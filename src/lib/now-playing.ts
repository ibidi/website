export type NowPlayingTrack = {
  name: string;
  artist: string;
  album: string | null;
  url: string;
  image: string | null;
  playedAt: string | null;
  isNowPlaying: boolean;
};

export type NowPlayingResponse = {
  configured: boolean;
  isPlaying: boolean;
  track: NowPlayingTrack | null;
  recent: NowPlayingTrack[];
  profileUrl: string | null;
};

type RawTrack = {
  name?: unknown;
  artist?: unknown;
  album?: unknown;
  url?: unknown;
  image?: unknown;
  date?: unknown;
  "@attr"?: unknown;
};

// Last.fm returns this hash when no real cover art exists.
const PLACEHOLDER_IMAGE = "2a96cbd8b46e442fc41c2b86b821562f";

function text(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function field(value: unknown, key: string): string {
  if (!value || typeof value !== "object") return "";
  return text((value as Record<string, unknown>)[key]);
}

function pickImage(value: unknown): string | null {
  if (!Array.isArray(value)) return null;

  // Last.fm returns sizes from smallest to largest; prefer the largest real one.
  for (let index = value.length - 1; index >= 0; index--) {
    const url = field(value[index], "#text");
    if (!url || url.includes(PLACEHOLDER_IMAGE)) continue;
    return url.replace(/\/\d+s(\/|$)/, "/300x300$1");
  }
  return null;
}

export function normalizeTrack(value: unknown): NowPlayingTrack | null {
  if (!value || typeof value !== "object") return null;

  const raw = value as RawTrack;
  const name = text(raw.name);
  if (!name) return null;

  const isNowPlaying =
    field(raw["@attr"], "nowplaying").toLowerCase() === "true";

  const seconds = Number(field(raw.date, "uts"));
  const playedAt =
    Number.isFinite(seconds) && seconds > 0
      ? new Date(seconds * 1000).toISOString()
      : null;

  return {
    name,
    artist: field(raw.artist, "#text"),
    album: field(raw.album, "#text") || null,
    url: text(raw.url),
    image: pickImage(raw.image),
    playedAt,
    isNowPlaying,
  };
}
