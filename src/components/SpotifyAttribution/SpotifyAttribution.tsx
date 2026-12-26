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
                src={`${import.meta.env.BASE_URL}spotify-full-logo-black.png`}
                alt=""
                width={480}
                height={131}
                className="spotify-logo-light"
            />

            <img
                src={`${import.meta.env.BASE_URL}spotify-full-logo-white.png`}
                alt=""
                width={480}
                height={131}
                className="spotify-logo-dark"
            />
        </a>
    );
}