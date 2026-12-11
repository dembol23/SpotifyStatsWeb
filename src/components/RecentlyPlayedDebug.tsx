import { useState } from "react";

import {
    getRecentlyPlayed,
} from "../services/spotify/spotifyPlaybackService";

import type {
    SpotifyPlayHistoryItem,
} from "../types/spotify";

export function RecentlyPlayedDebug() {
    const [items, setItems] = useState<SpotifyPlayHistoryItem[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function loadRecentlyPlayed() {
        setIsLoading(true);
        setError(null);

        try {
            const response = await getRecentlyPlayed();

            setItems(response.items);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Unknown error"
            );
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <section>
            <h2>Recently Played</h2>

            <button
                onClick={loadRecentlyPlayed}
                disabled={isLoading}
            >
                {isLoading ? "Loading..." : "Load recently played"}
            </button>

            {error && <p>{error}</p>}

            <p>Loaded tracks: {items.length}</p>

            <ul>
                {items.map((item, index) => (
                    <li key={`${item.played_at}-${index}`}>
                        {item.track.name}
                        {" – "}
                        {item.track.artists
                            .map(artist => artist.name)
                            .join(", ")}
                        {" | "}
                        {new Date(item.played_at).toLocaleString()}
                    </li>
                ))}
            </ul>
        </section>
    );
}