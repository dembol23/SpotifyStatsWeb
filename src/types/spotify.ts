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