"use client";

import { useNowPlaying } from "@/lib/now-playing-store";

export default function NowPlayingStatus() {
  const data = useNowPlaying();

  // No credentials configured: don't show a meaningless indicator.
  if (!data?.configured) return null;

  const playing = data.isPlaying;
  const track = data.track;

  return (
    <span className="inline-flex min-w-0 items-center gap-2 align-middle">
      <span
        role="img"
        aria-label={playing ? "Şu an müzik çalıyor" : "Şu an müzik çalmıyor"}
        title={playing ? "Şu an müzik çalıyor" : "Şu an müzik çalmıyor"}
        className="shrink-0 text-base leading-none"
      >
        {playing ? "🟢" : "🔴"}
      </span>
      {playing && track && (
        <a
          href={track.url || data.profileUrl || "https://www.last.fm"}
          target="_blank"
          rel="noopener noreferrer"
          title={`${track.name} — ${track.artist}`}
          className="max-w-[240px] truncate text-sm font-normal text-muted-foreground hover:text-foreground hover:underline underline-offset-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm"
        >
          {track.name}
        </a>
      )}
    </span>
  );
}
