import type { SpotifySavedTrack } from "../../types/spotify";
import { createCover } from "./demoArtwork.ts";
import { demoCatalog } from "./demoCatalog.ts";

const dayMs = 86_400_000;

export function createDemoLibrary(now: Date): SpotifySavedTrack[] {
    return demoCatalog
        .flatMap(({ tracks }) => tracks.filter((_, index) => index % 4 === 0))
        .map((track, index) => ({
            // 37 shares no factor with the number of tracks, so the artists are mixed.
            added_at: new Date(now.getTime() - (index * 37 % 96) * 9 * dayMs).toISOString(),
            track: {
                id: `demo-${index}`,
                name: track.name,
                duration_ms: track.durationMs,
                artists: [{ id: track.artistName, name: track.artistName }],
                album: {
                    id: track.albumName,
                    name: track.albumName,
                    images: [{ url: createCover(track.albumName), width: 300, height: 300 }],
                    external_urls: { spotify: "" },
                },
                external_urls: { spotify: "" },
            },
        }));
}
