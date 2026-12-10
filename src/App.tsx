import { useState } from "react";
import {
    login,
    exchangeCode,
} from "./services/spotify/spotifyAuthService";
import {
    getSession,
    clearSession,
} from "./services/spotify/spotifySessionStore";
import { refreshAccessToken } from "./services/spotify/spotifyAuthService";

function App() {
    const [session, setSession] = useState(getSession);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");

    async function handleRefresh() {
        setIsLoading(true);
        setError(null);

        try {
            const newSession = await refreshAccessToken();
            setSession(newSession);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Unknown error"
            );
        } finally {
            setSession(getSession());
            setIsLoading(false);
        }
    }

    async function handleExchangeCode() {
        setIsLoading(true);
        setError(null);

        try {
            const newSession = await exchangeCode();
            setSession(newSession);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Unknown error"
            );
        } finally {
            setIsLoading(false);
        }
    }

    function handleLogout() {
        clearSession();
        setSession(null);
    }

    return (
        <main>
            <h1>SpotifyStats – Debug</h1>

            <p>Session: {session ? "Available" : "None"}</p>

            <p>
                Authorization code: {code ? "Received" : "None"}
            </p>

            <p>
                Access token: {session ? "Available" : "None"}
            </p>

            <p>
                Refresh token: {session ? "Available" : "None"}
            </p>

            <p>
                Expiration: {
                    session
                        ? new Date(session.expirationDate)
                            .toLocaleTimeString()
                        : "-"
                }
            </p>

            {!session && !code && (
                <button onClick={() => login().catch(console.error)}>
                    Login with Spotify
                </button>
            )}

            {code && (
                <button
                    onClick={handleExchangeCode}
                    disabled={isLoading}
                >
                    {isLoading ? "Loading..." : "Exchange code"}
                </button>
            )}

            {session && (
                <button onClick={handleLogout}>
                    Logout
                </button>
            )}

            {error && <p>Error: {error}</p>}

            {session && (
    <button
        onClick={handleRefresh}
        disabled={isLoading}
    >
        {isLoading ? "Refreshing..." : "Refresh token"}
    </button>
)}
        </main>
    );
}

export default App;