export interface SpotifySession {
    accessToken: string;
    refreshToken: string;
    expirationDate: number;
}

const SESSION_KEY = "spotify_session";

export function saveSession(session: SpotifySession): void {
    sessionStorage.setItem(
        SESSION_KEY,
        JSON.stringify(session)
    );
}

export function getSession(): SpotifySession | null {
    const session = sessionStorage.getItem(SESSION_KEY);

    return session ? JSON.parse(session) : null;
}

export function clearSession(): void {
    sessionStorage.removeItem(SESSION_KEY);
}