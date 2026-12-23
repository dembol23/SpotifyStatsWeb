import type { RankingItem, RankingType } from "../../types/analytics";
import { findArtwork } from "./artworkLookup";
import type { Artwork } from "./artworkLookup";
import { artistStore, trackStore } from "./artworkRepository";
import { SpotifyRateLimitError } from "./spotifyApiClient";
import { getArtists, getTracks } from "./spotifyCatalogService";

const defaultPauseSeconds = 60;

let pausedUntil = 0;

export async function getRankingArtwork(
    type: RankingType,
    items: RankingItem[]
): Promise<Map<string, Artwork>> {
    if (Date.now() < pausedUntil) return new Map();

    try {
        return await findArtwork(type, items, {
            tracks: trackStore,
            artists: artistStore,
            getTracks,
            getArtists,
        });
    } catch (error) {
        if (error instanceof SpotifyRateLimitError) {
            const seconds = error.retryAfter ?? defaultPauseSeconds;
            pausedUntil = Date.now() + seconds * 1000;
        }

        throw error;
    }
}
