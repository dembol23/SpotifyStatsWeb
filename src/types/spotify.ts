export interface SpotifyTokenResponse {
    access_token: string;
    refresh_token: string;
    token_type: string;
    expires_in: number;
    scope: string;
}

export type SpotifyRefreshResponse = Omit<
    SpotifyTokenResponse,
    "refresh_token"
> & {
    refresh_token?: string;
};

export interface SpotifyImage {
    url: string;
    height: number | null;
    width: number | null;
}

export interface SpotifyArtist {
    id: string;
    name: string;
}

export interface SpotifyAlbum {
    id: string;
    name: string;
    images: SpotifyImage[];
}

export interface SpotifyTrack {
    id: string;
    name: string;
    duration_ms: number;
    artists: SpotifyArtist[];
    album: SpotifyAlbum;
}

export interface SpotifyPlayHistoryItem {
    track: SpotifyTrack;
    played_at: string;
}

export interface SpotifyRecentlyPlayedResponse {
    items: SpotifyPlayHistoryItem[];
    next: string | null;
    limit: number;
}