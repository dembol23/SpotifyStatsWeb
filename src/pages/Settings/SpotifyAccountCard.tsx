import { useEffect, useState } from "react";
import { UserRound } from "lucide-react";

import { DSButton, DSCard, DSTypography } from "../../design-system";
import { DSSkeleton } from "../../design-system/components/DSSkeleton/DSSkeleton";
import { useSpotifyAuth } from "../../hooks/useSpotifyAuth";
import { getCurrentUser } from "../../services/spotify/spotifyUserService";

import type { SpotifyUser } from "../../types/spotify";

function describeError(error: unknown) {
    const message = error instanceof Error ? error.message : "";

    if (/rate limit/i.test(message)) {
        return "Spotify is limiting requests. Wait a moment, then try again.";
    }

    if (message.includes("403")) {
        return "Spotify refused access to this account. While the app is in development, only accounts added by its owner can connect.";
    }

    return "Your Spotify profile could not be loaded. Try again.";
}

export function SpotifyAccountCard() {
    const { isAuthenticated, isLoading, login, logout } = useSpotifyAuth();

    return (
        <DSCard padding="lg" className="space-y-4">
            <DSTypography variant="headline" as="h2">
                Spotify account
            </DSTypography>

            {isAuthenticated ? (
                <>
                    <SpotifyProfile />

                    <DSTypography variant="footnote" color="secondary">
                        You stay connected until you close this tab. To withdraw the
                        app’s permission completely, remove it on{" "}
                        <a
                            href="https://www.spotify.com/account/apps/"
                            target="_blank"
                            rel="noreferrer"
                            className="text-accent underline"
                        >
                            Spotify’s apps page
                        </a>
                        .
                    </DSTypography>

                    <DSButton size="sm" variant="secondary" onClick={logout}>
                        Disconnect
                    </DSButton>
                </>
            ) : (
                <>
                    <DSTypography color="secondary">
                        Connect to see your liked songs and Spotify’s own top artists
                        and tracks. Imported history works without an account.
                    </DSTypography>

                    <DSButton size="sm" isLoading={isLoading} onClick={login}>
                        Connect Spotify
                    </DSButton>
                </>
            )}
        </DSCard>
    );
}

function SpotifyProfile() {
    const [user, setUser] = useState<SpotifyUser | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let active = true;

        getCurrentUser()
            .then(value => {
                if (active) setUser(value);
            })
            .catch(error => {
                if (active) setError(describeError(error));
            });

        return () => {
            active = false;
        };
    }, [attempt]);

    if (error) {
        return (
            <div className="space-y-3">
                <p role="alert" className="text-danger">{error}</p>

                <DSButton
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                        setError(null);
                        setAttempt(attempt + 1);
                    }}
                >
                    Try again
                </DSButton>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="flex items-center gap-4">
                <span role="status" className="sr-only">Loading Spotify profile…</span>
                <DSSkeleton className="size-14 shrink-0" />
                <div className="space-y-2">
                    <DSSkeleton className="h-4 w-36" />
                    <DSSkeleton className="h-3 w-24" />
                </div>
            </div>
        );
    }

    const image = user.images[0]?.url;

    return (
        <div className="flex items-center gap-4">
            {image ? (
                <img src={image} alt="" className="size-14 shrink-0 rounded-full object-cover" />
            ) : (
                <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-control text-secondary">
                    <UserRound size={26} aria-hidden="true" />
                </span>
            )}

            <div className="min-w-0">
                <DSTypography variant="headline" className="truncate">
                    {user.display_name ?? user.id}
                </DSTypography>

                <a
                    href={user.external_urls.spotify}
                    target="_blank"
                    rel="noreferrer"
                    className="text-ds-footnote text-accent underline"
                >
                    Open profile in Spotify
                </a>
            </div>
        </div>
    );
}
