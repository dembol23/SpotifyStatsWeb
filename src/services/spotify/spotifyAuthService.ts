import { spotifyConfig } from "../../config/spotifyConfig";
import {
    saveSession,
    getSession,
    clearSession,
} from "./spotifySessionStore";
import type { SpotifySession } from "./spotifySessionStore";
import type {
    SpotifyTokenResponse,
    SpotifyRefreshResponse,
} from "../../types/spotify";

function base64UrlEncode(bytes: Uint8Array): string {
    return btoa(String.fromCharCode(...bytes))
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "");
}

function generateRandomString(): string {
    const bytes = crypto.getRandomValues(
        new Uint8Array(32)
    );

    return base64UrlEncode(bytes);
}

async function generateCodeChallenge(
    verifier: string
): Promise<string> {
    const data = new TextEncoder().encode(verifier);

    const hash = await crypto.subtle.digest(
        "SHA-256",
        data
    );

    return base64UrlEncode(new Uint8Array(hash));
}

export async function login(): Promise<void> {
    if (!spotifyConfig.clientId || !spotifyConfig.redirectUri) {
        throw new Error(
            "Spotify is not set up. Add VITE_SPOTIFY_CLIENT_ID and VITE_SPOTIFY_REDIRECT_URI to .env.local."
        );
    }

    const verifier = generateRandomString();
    const state = generateRandomString();

    const challenge = await generateCodeChallenge(verifier);

    sessionStorage.setItem("spotify_code_verifier", verifier);
    sessionStorage.setItem("spotify_auth_state", state);

    const params = new URLSearchParams({
        client_id: spotifyConfig.clientId,
        response_type: "code",
        redirect_uri: spotifyConfig.redirectUri,
        scope: spotifyConfig.scopes.join(" "),
        code_challenge_method: "S256",
        code_challenge: challenge,
        state: state,
    });

    window.location.assign(
        `${spotifyConfig.authorizationUrl}?${params}`
    );
}

export async function exchangeCode(): Promise<SpotifySession> {
    const params = new URLSearchParams(window.location.search);

    const code = params.get("code");
    const state = params.get("state");

    const expectedState = sessionStorage.getItem(
        "spotify_auth_state"
    );

    const verifier = sessionStorage.getItem(
        "spotify_code_verifier"
    );

    sessionStorage.removeItem("spotify_code_verifier");
    sessionStorage.removeItem("spotify_auth_state");

    window.history.replaceState({}, "", import.meta.env.BASE_URL);

    if (!expectedState || state !== expectedState) {
        throw new Error("Invalid authorization state");
    }

    if (!code || !verifier) {
        throw new Error("Missing authorization code or verifier");
    }

    const response = await fetch(spotifyConfig.tokenUrl, {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
            client_id: spotifyConfig.clientId,
            grant_type: "authorization_code",
            code: code,
            redirect_uri: spotifyConfig.redirectUri,
            code_verifier: verifier,
        }),
    });

    if (!response.ok) {
        throw new Error(`Token exchange failed: ${response.status}`);
    }

    const data: SpotifyTokenResponse = await response.json();

    const session: SpotifySession = {
        accessToken: data.access_token,
        refreshToken: data.refresh_token,
        expirationDate: Date.now() + data.expires_in * 1000,
    };

    saveSession(session);

    return session;
}

async function refreshSession(): Promise<SpotifySession> {
    const session = getSession();

    if (!session) {
        throw new Error("No active session");
    }

    const response = await fetch(spotifyConfig.tokenUrl, {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
            client_id: spotifyConfig.clientId,
            grant_type: "refresh_token",
            refresh_token: session.refreshToken,
        }),
    });

    if (getSession()?.accessToken !== session.accessToken) {
        throw new Error("Session has changed");
    }

    if (!response.ok) {
        const error = await response.json().catch(() => null);

        if (error?.error === "invalid_grant") {
            clearSession();
        }

        throw new Error(`Token refresh failed: ${response.status}`);
    }

    const data: SpotifyRefreshResponse = await response.json();

    if (getSession()?.accessToken !== session.accessToken) {
        throw new Error("Session has changed");
    }

    const newSession: SpotifySession = {
        accessToken: data.access_token,
        refreshToken: data.refresh_token ?? session.refreshToken,
        expirationDate: Date.now() + data.expires_in * 1000,
    };

    saveSession(newSession);

    return newSession;
}

let refreshPromise: Promise<SpotifySession> | null = null;

export function refreshAccessToken(): Promise<SpotifySession> {
    if (!refreshPromise) {
        refreshPromise = refreshSession().finally(() => {
            refreshPromise = null;
        });
    }

    return refreshPromise;
}

const TOKEN_EXPIRATION_BUFFER = 60_000;

export async function getValidAccessToken(): Promise<string> {
    const session = getSession();

    if (!session) {
        throw new Error("No active session");
    }

    const isExpired =
        Date.now() >=
        session.expirationDate - TOKEN_EXPIRATION_BUFFER;

    if (!isExpired) {
        return session.accessToken;
    }

    const newSession = await refreshAccessToken();

    return newSession.accessToken;
}