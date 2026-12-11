import { spotifyGet } from "./spotifyApiClient";

import type {
    SpotifyRecentlyPlayedResponse,
} from "../../types/spotify";

export function getRecentlyPlayed(limit = 50) {
    return spotifyGet<SpotifyRecentlyPlayedResponse>(
        `/me/player/recently-played?limit=${limit}`
    );
}