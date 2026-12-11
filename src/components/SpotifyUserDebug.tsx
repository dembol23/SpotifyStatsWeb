import { useState } from "react";

import {
    getCurrentUser,
    getTopArtists,
    getTopTracks,
} from "../services/spotify/spotifyUserService";

import type {
    SpotifyUser,
    SpotifyTrack,
    SpotifyTopArtist,
    SpotifyTimeRange,
} from "../types/spotify";

export function SpotifyUserDebug() {
    const [user, setUser] = useState<SpotifyUser | null>(null);
    const [artists, setArtists] = useState<SpotifyTopArtist[]>([]);
    const [tracks, setTracks] = useState<SpotifyTrack[]>([]);

    const [timeRange, setTimeRange] =
        useState<SpotifyTimeRange>("medium_term");

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function loadData() {
        setIsLoading(true);
        setError(null);

        try {
            const [user, artists, tracks] = await Promise.all([
                getCurrentUser(),
                getTopArtists(timeRange, 10),
                getTopTracks(timeRange, 10),
            ]);

            setUser(user);
            setArtists(artists.items);
            setTracks(tracks.items);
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
            <h2>Spotify User Debug</h2>

            <select
                value={timeRange}
                disabled={isLoading}
                onChange={event =>
                    setTimeRange(
                        event.target.value as SpotifyTimeRange
                    )
                }
            >
                <option value="short_term">4 weeks</option>
                <option value="medium_term">6 months</option>
                <option value="long_term">12 months</option>
            </select>

            <button onClick={loadData} disabled={isLoading}>
                {isLoading ? "Loading..." : "Load data"}
            </button>

            {error && <p>{error}</p>}

            <h3>User Profile</h3>

            {user && (
                <p>{user.display_name ?? user.id}</p>
            )}

            <h3>Top Artists</h3>

            <ol>
                {artists.map(artist => (
                    <li key={artist.id}>{artist.name}</li>
                ))}
            </ol>

            <h3>Top Tracks</h3>

            <ol>
                {tracks.map(track => (
                    <li key={track.id}>
                        {track.name} – {
                            track.artists
                                .map(artist => artist.name)
                                .join(", ")
                        }
                    </li>
                ))}
            </ol>
        </section>
    );
}