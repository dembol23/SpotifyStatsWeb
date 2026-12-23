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
    external_urls: {
        spotify: string;
    };
}

export interface SpotifyTrack {
    id: string;
    name: string;
    duration_ms: number;
    artists: SpotifyArtist[];
    album: SpotifyAlbum;
    external_urls: {
        spotify: string;
    };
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

export type SpotifyTimeRange =
    | "short_term"
    | "medium_term"
    | "long_term";

export interface SpotifyTopArtist extends SpotifyArtist {
    images: SpotifyImage[];
    external_urls: {
        spotify: string;
    };
}

export interface SpotifyUser {
    id: string;
    display_name: string | null;
    images: SpotifyImage[];
    external_urls: {
        spotify: string;
    };
}

export interface SpotifyPagingResponse<T> {
    items: T[];
    total: number;
    limit: number;
    offset: number;
    next: string | null;
    previous: string | null;
}

export interface SpotifySavedTrack {
    added_at: string | null;
    track: (SpotifyTrack & { is_local?: boolean }) | null;
}
