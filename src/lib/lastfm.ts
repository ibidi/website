export type TopArtist = {
  name: string;
  playcount: number;
  image: string | null;
  url: string;
};

export type MusicStats = {
  configured: boolean;
  profileUrl: string | null;
  scrobbleCount: number | null;
  topArtists: TopArtist[];
};

const PLACEHOLDER_IMAGE = "2a96cbd8b46e442fc41c2b86b821562f";

function field(value: unknown, key: string): string {
  if (!value || typeof value !== "object") return "";
  const raw = (value as Record<string, unknown>)[key];
  return typeof raw === "string" ? raw.trim() : raw != null ? String(raw) : "";
}

function pickImage(value: unknown): string | null {
  if (!Array.isArray(value)) return null;
  for (let index = value.length - 1; index >= 0; index--) {
    const url = field(value[index], "#text");
    if (!url || url.includes(PLACEHOLDER_IMAGE)) continue;
    return url.replace(/\/\d+s(\/|$)/, "/300x300$1");
  }
  return null;
}

export async function getMusicStats(): Promise<MusicStats> {
  const apiKey = process.env.LASTFM_API_KEY;
  const username = process.env.LASTFM_USERNAME;

  if (!apiKey || !username) {
    return {
      configured: false,
      profileUrl: null,
      scrobbleCount: null,
      topArtists: [],
    };
  }

  const buildUrl = (method: string, limit?: number) => {
    const url = new URL("https://ws.audioscrobbler.com/2.0/");
    url.searchParams.set("method", method);
    url.searchParams.set("user", username);
    url.searchParams.set("api_key", apiKey);
    url.searchParams.set("format", "json");
    if (limit) url.searchParams.set("limit", String(limit));
    return url;
  };

  const fetchJson = async (url: URL): Promise<Record<string, unknown>> => {
    const response = await fetch(url, {
      next: { revalidate: 3600 },
      headers: { Accept: "application/json" },
    });
    if (!response.ok) throw new Error(`Last.fm ${response.status}`);
    return (await response.json()) as Record<string, unknown>;
  };

  try {
    const [info, top] = await Promise.all([
      fetchJson(buildUrl("user.getinfo")),
      fetchJson(buildUrl("user.gettopartists", 6)),
    ]);

    const count = Number(field(info.user, "playcount"));
    const rawArtists = (top.topartists as Record<string, unknown> | undefined)?.artist;

    const topArtists = (Array.isArray(rawArtists) ? rawArtists : [])
      .map((item): TopArtist | null => {
        const name = field(item, "name");
        if (!name) return null;
        const playcount = Number(field(item, "playcount"));
        return {
          name,
          playcount: Number.isFinite(playcount) ? playcount : 0,
          image: pickImage((item as Record<string, unknown>).image),
          url: field(item, "url"),
        };
      })
      .filter((artist): artist is TopArtist => artist !== null);

    return {
      configured: true,
      profileUrl: `https://www.last.fm/user/${encodeURIComponent(username)}`,
      scrobbleCount: Number.isFinite(count) ? count : null,
      topArtists,
    };
  } catch (error) {
    console.error("[music] Last.fm stats failed:", error);
    return {
      configured: true,
      profileUrl: `https://www.last.fm/user/${encodeURIComponent(username)}`,
      scrobbleCount: null,
      topArtists: [],
    };
  }
}
