import { useEffect, useMemo, useState } from "react";

import { getDemoArtwork } from "../services/demo/demoArtwork";
import { isDemoMode } from "../services/demo/demoMode";
import { getRankingArtwork } from "../services/spotify/artworkService";

import type { RankingItem, RankingType } from "../types/analytics";
import type { Artwork } from "../services/spotify/artworkLookup";

const noArtwork: ReadonlyMap<string, Artwork> = new Map();

export function useRankingArtwork(
    type: RankingType,
    items: RankingItem[],
    enabled: boolean
): ReadonlyMap<string, Artwork> {
    const isDemo = isDemoMode();
    const demoArtwork = useMemo(() => isDemo ? getDemoArtwork(type, items) : null,
        [isDemo, type, items]);
    const [loaded, setLoaded] = useState({ type, artwork: noArtwork });

    useEffect(() => {
        if (isDemo || !enabled || items.length === 0) return;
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
    }, [type, items, enabled, isDemo]);

    if (demoArtwork) return demoArtwork;

    return enabled && loaded.type === type ? loaded.artwork : noArtwork;
}
