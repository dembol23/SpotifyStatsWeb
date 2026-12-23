import { spotifyGet } from "./spotifyApiClient";

import type { SpotifyTopArtist, SpotifyTrack } from "../../types/spotify";

// Spotify returns null in place of an item that is no longer available.
export async function getTracks(ids: string[]) {
    const { tracks } = await spotifyGet<{ tracks: (SpotifyTrack | null)[] }>(
        `/tracks?ids=${ids.join(",")}`
    );

    return tracks;
}

export async function getArtists(ids: string[]) {
    const { artists } = await spotifyGet<{ artists: (SpotifyTopArtist | null)[] }>(
        `/artists?ids=${ids.join(",")}`
    );

    return artists;
}
