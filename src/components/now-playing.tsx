"use client";

/* eslint-disable @next/next/no-img-element */

import { ExternalLink, Music2, Radio } from "lucide-react";
import { useEffect, useState } from "react";
import type { NowPlayingResponse, NowPlayingTrack } from "@/lib/now-playing";

const POLL_INTERVAL_MS = 30_000;

function TrackLink({
  track,
  href,
  prominent = false,
}: {
  track: NowPlayingTrack;
  href: string;
  prominent?: boolean;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
    >
      <div
        className={`relative shrink-0 overflow-hidden rounded-md bg-muted ring-1 ring-border ${
          prominent ? "size-12" : "size-7"
        }`}
      >
        {track.image ? (
          <img
            src={track.image}
            alt=""
            loading="lazy"
            className="size-full object-cover"
          />
        ) : (
          <Music2 className="size-3.5 absolute inset-0 m-auto text-muted-foreground" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p
          className={`truncate leading-tight font-medium group-hover:underline underline-offset-4 ${
            prominent ? "text-sm" : "text-xs"
          }`}
        >
          {track.name}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {track.artist}
          {track.album ? ` · ${track.album}` : ""}
        </p>
      </div>

      <ExternalLink
        className="size-3.5 shrink-0 text-muted-foreground opacity-0 -translate-x-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0"
        aria-hidden
      />
    </a>
  );
}

export default function NowPlaying() {
  const [data, setData] = useState<NowPlayingResponse | null>(null);

  useEffect(() => {
    let disposed = false;

    async function load() {
      if (document.visibilityState !== "visible") return;
      try {
        const response = await fetch("/api/now-playing", { cache: "no-store" });
        if (!response.ok) return;
        const json = (await response.json()) as NowPlayingResponse;
        if (!disposed) setData(json);
      } catch {
        // Keep the last known state — this widget must never break the page.
      }
    }

    void load();
    const interval = window.setInterval(load, POLL_INTERVAL_MS);
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") void load();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      disposed = true;
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  // No credentials yet: stay invisible instead of showing a broken card.
  if (!data?.configured) return null;

  const main = data.track ?? data.recent[0] ?? null;
  const fallbackHref = data.profileUrl ?? "https://www.last.fm";

  return (
    <div className="border rounded-xl p-4 bg-card/50 backdrop-blur-sm">
      <div className="flex items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          {data.isPlaying ? (
            <span className="relative flex size-2" aria-hidden>
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
            </span>
          ) : (
            <Radio className="size-3.5 text-muted-foreground" aria-hidden />
          )}
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {data.isPlaying ? "Now playing" : "Last played"}
          </span>
        </div>
        {data.profileUrl && (
          <a
            href={data.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
          >
            Last.fm
            <ExternalLink className="size-3" aria-hidden />
          </a>
        )}
      </div>

      {main ? (
        <TrackLink track={main} href={main.url || fallbackHref} prominent />
      ) : (
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <Music2 className="size-4" aria-hidden />
          <span>Şu an bir şey çalmıyor.</span>
        </div>
      )}

      {data.recent.length > 0 && (
        <div className="mt-3 pt-3 border-t space-y-2.5">
          {data.recent.slice(0, 3).map((track, index) => (
            <TrackLink
              key={`${track.name}-${track.playedAt ?? index}`}
              track={track}
              href={track.url || fallbackHref}
            />
          ))}
        </div>
      )}
    </div>
  );
}
