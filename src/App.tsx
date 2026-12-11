import { useSpotifyAuth } from "./hooks/useSpotifyAuth";
import { RecentlyPlayedDebug } from "./components/RecentlyPlayedDebug";
import { SpotifyUserDebug } from "./components/SpotifyUserDebug";
import { HistoryImportDebug } from "./components/HistoryImportDebug";

function App() {
    const {
        session,
        isAuthenticated,
        isLoading,
        error,
        login,
        logout,
        refresh,
    } = useSpotifyAuth();

    return (
        <main>
            <h1>SpotifyStats – Debug</h1>

            <p>
                Authenticated: {isAuthenticated ? "Yes" : "No"}
            </p>

            <p>
                Loading: {isLoading ? "Yes" : "No"}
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

            {!isAuthenticated && (
                <button onClick={login} disabled={isLoading}>
                    Login with Spotify
                </button>
            )}

            {isAuthenticated && (
                <>
                    <button onClick={refresh} disabled={isLoading}>
                        Refresh token
                    </button>

                    <button onClick={logout} disabled={isLoading}>
                        Logout
                    </button>
                </>
            )}

            {error && <p>Error: {error}</p>}

            {isAuthenticated && <RecentlyPlayedDebug />}

            {isAuthenticated && <SpotifyUserDebug />}

            <HistoryImportDebug />
        </main>
    );
}

export default App;