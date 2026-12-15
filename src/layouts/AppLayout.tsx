import { Outlet } from "react-router";

import { Sidebar } from "../components/Sidebar/Sidebar";
import { useSpotifyAuth } from "../hooks/useSpotifyAuth";

import {
    DSButton,
    DSTypography,
} from "../design-system";

export function AppLayout() {
    const {
        isAuthenticated,
        isLoading,
        error,
        login,
        logout,
    } = useSpotifyAuth();

    return (
        <div className="flex min-h-dvh flex-col md:flex-row">
            <Sidebar />

            <div className="min-w-0 flex-1">
                <header
                    className="
                        flex flex-wrap items-center
                        justify-between gap-3
                        border-b border-separator/40
                        bg-glass px-6 py-3
                        backdrop-blur-xl
                    "
                >
                    <DSTypography color="secondary">
                        Your music, in numbers.
                    </DSTypography>

                    <div className="flex items-center gap-3">
                        <DSTypography
                            variant="footnote"
                            color="secondary"
                        >
                            {isAuthenticated
                                ? "Spotify connected"
                                : "Spotify disconnected"}
                        </DSTypography>

                        <DSButton
                            size="sm"
                            variant="secondary"
                            disabled={isLoading}
                            onClick={isAuthenticated ? logout : login}
                        >
                            {isAuthenticated
                                ? "Disconnect"
                                : "Connect Spotify"}
                        </DSButton>
                    </div>
                </header>

                <main className="mx-auto max-w-7xl p-4 md:p-8">
                    {error && (
                        <p role="alert" className="mb-4 text-danger">
                            {error}
                        </p>
                    )}

                    <Outlet />
                </main>
            </div>
        </div>
    );
}