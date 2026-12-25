import { useEffect, useState } from "react";
import { createDemoLibrary } from "../../services/demo/demoLibrary";
import { isDemoMode } from "../../services/demo/demoMode";
import { describeSpotifyError } from "../../services/spotify/spotifyErrors";
import { getSavedTracks } from "../../services/spotify/spotifyUserService";
import { appendPage } from "./savedTracks";
import type { SpotifySavedTrack } from "../../types/spotify";

interface State {
    items: SpotifySavedTrack[];
    total: number | null;
    unavailable: number;
    offset: number | null;
    status: "loading" | "ready" | "error";
    message: string;
}

function createInitialState(): State {
    if (isDemoMode()) {
        const items = createDemoLibrary(new Date());
        return { items, total: items.length, unavailable: 0, offset: null, status: "ready", message: "" };
    }

    return { items: [], total: null, unavailable: 0, offset: 0, status: "loading", message: "" };
}

export function useSavedTracks() {
    const [state, setState] = useState<State>(createInitialState);
    const { offset, status } = state;

    useEffect(() => {
        if (status !== "loading" || offset === null) return;
        let active = true;
        // Defer the request past React's development-only setup/cleanup cycle.
        const timer = window.setTimeout(async () => {
            try {
                const page = await getSavedTracks(offset);
                if (!active) return;
                setState(previous => {
                    const { items, unavailable, next } = appendPage(previous.items, page);
                    return {
                        items, total: page.total, offset: next, message: "", status: "ready",
                        unavailable: previous.unavailable + unavailable,
                    };
                });
            } catch (error) {
                if (active) setState(previous => ({
                    ...previous, status: "error", message: describeSpotifyError(error, "Liked songs could not be loaded. Try again."),
                }));
            }
        }, 0);
        return () => {
            active = false;
            window.clearTimeout(timer);
        };
    }, [offset, status]);

    function loadMore() {
        setState(previous => previous.offset === null || previous.status === "loading"
            ? previous : { ...previous, status: "loading", message: "" });
    }

    return { ...state, loadMore };
}
