"use client";

import { useSyncExternalStore } from "react";
import type { NowPlayingResponse } from "@/lib/now-playing";

const POLL_INTERVAL_MS = 30_000;

let snapshot: NowPlayingResponse | null = null;
let inFlight = false;
let intervalId: number | null = null;
const listeners = new Set<() => void>();

function publish(next: NowPlayingResponse) {
  snapshot = next;
  listeners.forEach((listener) => listener());
}

async function load() {
  if (inFlight || typeof document === "undefined") return;
  if (document.visibilityState !== "visible") return;

  inFlight = true;
  try {
    const response = await fetch("/api/now-playing", { cache: "no-store" });
    if (response.ok) {
      publish((await response.json()) as NowPlayingResponse);
    }
  } catch {
    // Keep the last known state — never break the page because of a fetch.
  } finally {
    inFlight = false;
  }
}

function onVisibilityChange() {
  if (document.visibilityState === "visible") void load();
}

function subscribe(listener: () => void) {
  listeners.add(listener);

  if (intervalId === null && typeof window !== "undefined") {
    void load();
    intervalId = window.setInterval(() => void load(), POLL_INTERVAL_MS);
    document.addEventListener("visibilitychange", onVisibilityChange);
  }

  // Polling stays alive for the page lifetime; listeners can remount on route changes.
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return snapshot;
}

function getServerSnapshot() {
  return null;
}

export function useNowPlaying() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
