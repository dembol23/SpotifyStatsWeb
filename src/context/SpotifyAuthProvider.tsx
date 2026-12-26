import { useState, useEffect, useRef } from "react";
import type { ReactNode } from "react";

import { SpotifyAuthContext } from "./SpotifyAuthContext";

import {
    login as spotifyLogin,
    exchangeCode,
    refreshAccessToken,
} from "../services/spotify/spotifyAuthService";

import {
    getSession,
    clearSession,
    subscribeSession,
} from "../services/spotify/spotifySessionStore";

import type {
    SpotifySession,
} from "../services/spotify/spotifySessionStore";

const callbackPath = `${import.meta.env.BASE_URL}callback`;

async function completeCallback(): Promise<SpotifySession> {
    const params = new URLSearchParams(window.location.search);
    const error = params.get("error");

    if (error) {
        sessionStorage.removeItem("spotify_auth_state");
        sessionStorage.removeItem("spotify_code_verifier");

        window.history.replaceState({}, "", import.meta.env.BASE_URL);

        throw new Error(error);
    }

    return exchangeCode();
}

export function SpotifyAuthProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [session, setSession] = useState(getSession);

    const [isLoading, setIsLoading] = useState(
        window.location.pathname === callbackPath
    );

    const [error, setError] = useState<string | null>(null);

    const callbackPromise =
        useRef<Promise<SpotifySession> | null>(null);

    const isAuthenticated = session !== null;

    useEffect(() => {
        return subscribeSession(setSession);
    }, []);

    useEffect(() => {
        if (
            !callbackPromise.current &&
            window.location.pathname !== callbackPath
        ) {
            return;
        }

        let active = true;

        callbackPromise.current ??= completeCallback();

        callbackPromise.current
            .catch(error => {
                if (active) {
                    setError(error.message);
                }
            })
            .finally(() => {
                if (active) {
                    setIsLoading(false);
                }
            });

        return () => {
            active = false;
        };
    }, []);

    async function login() {
        setError(null);
        setIsLoading(true);

        try {
            await spotifyLogin();
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Login failed"
            );
        } finally {
            setIsLoading(false);
        }
    }

    function logout() {
        clearSession();
        setError(null);
    }

    async function refresh() {
        setIsLoading(true);
        setError(null);

        try {
            await refreshAccessToken();
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Refresh failed"
            );
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <SpotifyAuthContext.Provider
            value={{
                session,
                isAuthenticated,
                isLoading,
                error,
                login,
                logout,
                refresh,
            }}
        >
            {children}
        </SpotifyAuthContext.Provider>
    );
}