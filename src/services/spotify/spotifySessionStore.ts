export interface SpotifySession {
    accessToken: string;
    refreshToken: string;
    expirationDate: number;
}

const SESSION_KEY = "spotify_session";

type Listener = (session: SpotifySession | null) => void;

const listeners = new Set<Listener>();

export function subscribeSession(listener: Listener) {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

function notifyListeners() {
    const session = getSession();
    listeners.forEach(listener => listener(session));
}

export function saveSession(session: SpotifySession): void {
    sessionStorage.setItem(
        SESSION_KEY,
        JSON.stringify(session)
    );
    notifyListeners();
}

export function getSession(): SpotifySession | null {
    const session = sessionStorage.getItem(SESSION_KEY);

    return session ? JSON.parse(session) : null;
}

export function clearSession(): void {
    sessionStorage.removeItem(SESSION_KEY);
    notifyListeners();
}