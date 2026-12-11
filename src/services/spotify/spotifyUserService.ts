import { spotifyGet } from "./spotifyApiClient";

import type {
    SpotifyUser,
    SpotifyTrack,
    SpotifyTopArtist,
    SpotifyTimeRange,
    SpotifyPagingResponse,
} from "../../types/spotify";

export function getCurrentUser() {
    return spotifyGet<SpotifyUser>("/me");
}

export function getTopArtists(
    timeRange: SpotifyTimeRange = "medium_term",
    limit = 20
) {
    return spotifyGet<SpotifyPagingResponse<SpotifyTopArtist>>(
        `/me/top/artists?time_range=${timeRange}&limit=${limit}`
    );
}

export function getTopTracks(
    timeRange: SpotifyTimeRange = "medium_term",
    limit = 20
) {
    return spotifyGet<SpotifyPagingResponse<SpotifyTrack>>(
        `/me/top/tracks?time_range=${timeRange}&limit=${limit}`
    );
}