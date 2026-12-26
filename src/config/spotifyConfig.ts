// Without these two values, everything that needs a Spotify account is hidden.
export const isSpotifyConfigured = Boolean(
    import.meta.env.VITE_SPOTIFY_CLIENT_ID &&
    import.meta.env.VITE_SPOTIFY_REDIRECT_URI
);

export const spotifyConfig = {
    clientId: import.meta.env.VITE_SPOTIFY_CLIENT_ID,
    redirectUri: import.meta.env.VITE_SPOTIFY_REDIRECT_URI,

    authorizationUrl: "https://accounts.spotify.com/authorize",
    tokenUrl: "https://accounts.spotify.com/api/token",
    apiUrl: "https://api.spotify.com/v1",

    scopes: [
        "user-library-read",
        "user-read-private",
        "user-read-recently-played",
        "user-top-read",
    ],
};