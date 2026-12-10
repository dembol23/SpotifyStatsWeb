import { login } from "./services/spotify/spotifyAuthService";

function App() {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    const error = params.get("error");

    return (
        <main>
            <h1>SpotifyStats – Debug</h1>

            <button onClick={() => login().catch(console.error)}>
                Login with Spotify
            </button>

            <p>
                Authorization code: {code ? "Received" : "None"}
            </p>

            {error && <p>Error: {error}</p>}
        </main>
    );
}

export default App;