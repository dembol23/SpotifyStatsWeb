import { Navigate } from "react-router";
import { LoaderCircle } from "lucide-react";

import { useSpotifyAuth } from "../hooks/useSpotifyAuth";
import { DSTypography } from "../design-system";

export function SpotifyCallbackPage() {
    const { isLoading } = useSpotifyAuth();

    if (isLoading) {
        return (
            <main className="flex min-h-dvh flex-col items-center justify-center gap-4">
                <LoaderCircle
                    size={32}
                    aria-hidden="true"
                    className="animate-spin text-secondary motion-reduce:animate-none"
                />

                <DSTypography role="status" variant="headline">
                    Connecting to Spotify...
                </DSTypography>
            </main>
        );
    }

    return <Navigate to="/" replace />;
}