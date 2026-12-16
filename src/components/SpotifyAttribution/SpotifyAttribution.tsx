import "./SpotifyAttribution.css";

export function SpotifyAttribution() {
    return (
        <a
            href="https://open.spotify.com/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open Spotify"
            className="spotify-attribution"
        >
            <img
                src="/spotify-logo-black.svg"
                alt=""
                className="spotify-logo-light"
            />

            <img
                src="/spotify-logo-white.svg"
                alt=""
                className="spotify-logo-dark"
            />
        </a>
    );
}