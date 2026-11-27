/* eslint-disable @next/next/no-img-element */
import BlurFade from "@/components/magicui/blur-fade";
import NowPlaying from "@/components/now-playing";
import { DATA } from "@/data/resume";
import { getMusicStats } from "@/lib/lastfm";
import { ExternalLink, Music2 } from "lucide-react";
import type { Metadata } from "next";

// Rendered on demand with an in-isolate 5-minute cache (see lib/lastfm.ts),
// so Last.fm deletions show up quickly and never get stuck in the ISR cache.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Music",
  description: `What ${DATA.name} is listening to right now — powered by Last.fm.`,
};

export default async function MusicPage() {
  const stats = await getMusicStats();

  return (
    <main className="flex flex-col gap-10">
      <section>
        <div className="flex items-center gap-3">
          <Music2 className="size-6 text-muted-foreground" aria-hidden />
          <h1 className="text-3xl font-bold tracking-tighter sm:text-4xl">
            Music
          </h1>
        </div>
        <p className="mt-2 text-muted-foreground">
          Şu an dinlediklerim — Spotify, YouTube Music ve daha fazlası Last.fm
          üzerinden.
        </p>
      </section>

      <BlurFade delay={0.04}>
        <NowPlaying />
      </BlurFade>

      {stats.configured && (
        <>
          <section>
            <h2 className="mb-4 text-xl font-bold">İstatistikler</h2>
            <div className="grid grid-cols-2 gap-3">
              <div className="border rounded-xl p-4">
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Toplam scrobble
                </p>
                <p className="mt-1 text-2xl font-semibold tabular-nums">
                  {stats.scrobbleCount?.toLocaleString("tr-TR") ?? "—"}
                </p>
              </div>
              <div className="border rounded-xl p-4">
                <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                  Kaynak
                </p>
                <p className="mt-1 text-2xl font-semibold">Last.fm</p>
              </div>
            </div>
          </section>

          {stats.topArtists.length > 0 && (
            <section>
              <h2 className="mb-4 text-xl font-bold">En çok dinlediklerim</h2>
              <div className="border rounded-xl divide-y overflow-hidden">
                {stats.topArtists.map((artist, index) => (
                  <a
                    key={artist.name}
                    href={artist.url || stats.profileUrl || "https://www.last.fm"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-3 p-3 transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="w-4 shrink-0 text-xs tabular-nums text-muted-foreground">
                      {index + 1}
                    </span>
                    <div className="size-10 shrink-0 overflow-hidden rounded-md bg-muted ring-1 ring-border">
                      {artist.image ? (
                        <img
                          src={artist.image}
                          alt=""
                          loading="lazy"
                          className="size-full object-cover"
                        />
                      ) : (
                        <Music2 className="mt-3 size-4 text-muted-foreground" />
                      )}
                    </div>
                    <span className="min-w-0 flex-1 truncate text-sm font-medium group-hover:underline underline-offset-4">
                      {artist.name}
                    </span>
                    <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                      {artist.playcount.toLocaleString("tr-TR")} çalınma
                    </span>
                    <ExternalLink
                      className="size-3 shrink-0 text-muted-foreground opacity-0 -translate-x-1 transition-all group-hover:opacity-100 group-hover:translate-x-0"
                      aria-hidden
                    />
                  </a>
                ))}
              </div>
            </section>
          )}

          {stats.profileUrl && (
            <a
              href={stats.profileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground hover:underline underline-offset-4 transition-colors"
            >
              Last.fm profilim
              <ExternalLink className="size-3.5" aria-hidden />
            </a>
          )}
        </>
      )}
    </main>
  );
}
