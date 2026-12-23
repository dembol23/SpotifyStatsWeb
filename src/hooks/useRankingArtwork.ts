import { useEffect, useState } from "react";

import { getRankingArtwork } from "../services/spotify/artworkService";

import type { RankingItem, RankingType } from "../types/analytics";
import type { Artwork } from "../services/spotify/artworkLookup";

const noArtwork: ReadonlyMap<string, Artwork> = new Map();

export function useRankingArtwork(
    type: RankingType,
    items: RankingItem[],
    enabled: boolean
): ReadonlyMap<string, Artwork> {
    const [loaded, setLoaded] = useState({ type, artwork: noArtwork });

    useEffect(() => {
        if (!enabled || items.length === 0) return;
        let active = true;

        // Defer the request past React's development-only setup/cleanup cycle.
        const timer = window.setTimeout(() => {
            getRankingArtwork(type, items)
                .then(artwork => {
                    if (!active) return;

                    // Keep earlier images so a new period doesn't flash icons.
                    setLoaded(previous => ({
                        type,
                        artwork: previous.type === type
                            ? new Map([...previous.artwork, ...artwork])
                            : artwork,
                    }));
                })
                .catch(() => {
                    // Images are optional: the ranking keeps its icons.
                });
        }, 0);

        return () => {
            active = false;
            window.clearTimeout(timer);
        };
    }, [type, items, enabled]);

    return enabled && loaded.type === type ? loaded.artwork : noArtwork;
}
