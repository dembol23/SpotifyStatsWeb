import { useEffect } from "react";
import { Outlet, useLocation } from "react-router";

import { MobileHeader } from "../components/Navigation/MobileHeader";
import { MobileTabBar } from "../components/Navigation/MobileTabBar";
import { managementItems, navigationItems } from "../components/Navigation/navigationItems";
import { Sidebar } from "../components/Sidebar/Sidebar";
import { isDemoMode } from "../services/demo/demoMode";
import { leaveDemo } from "../services/demo/demoSession";
import { useSpotifyAuth } from "../hooks/useSpotifyAuth";

import {
    DSButton,
    DSTypography,
} from "../design-system";

const pages = [...navigationItems, ...managementItems];

export function AppLayout() {
    const { pathname } = useLocation();

    useEffect(() => {
        const page = pages.find(({ path }) => path === pathname);
        document.title = page ? `${page.label} · SpotifyStats` : "SpotifyStats";
    }, [pathname]);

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
            <MobileHeader />

            <div className="min-w-0 flex-1">
                <header
                    className={`
                        ${isDemoMode() ? "flex" : "hidden md:flex"} items-center
                        justify-between gap-3
                        border-b border-separator/40
                        bg-glass px-4 py-3 md:px-6
                        backdrop-blur-xl
                    `}
                >
                    {isDemoMode() ? (
                        <>
                            <div className="flex min-w-0 items-center gap-3">
                                <span className="shrink-0 rounded-full bg-accent/10 px-2.5 py-1 text-ds-footnote font-semibold text-primary">
                                    Demo
                                </span>

                                <DSTypography variant="footnote" color="secondary">
                                    Fictional artists and made-up listening data.
                                </DSTypography>
                            </div>

                            <DSButton size="sm" variant="secondary" className="shrink-0" onClick={() => leaveDemo()}>
                                Exit demo
                            </DSButton>
                        </>
                    ) : (
                        <>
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
                        </>
                    )}
                </header>

                <main className="mx-auto max-w-7xl p-4 pb-28 md:p-8">
                    {error && (
                        <p role="alert" className="mb-4 text-danger">
                            {error}
                        </p>
                    )}

                    <Outlet />
                </main>
            </div>

            <MobileTabBar />
        </div>
    );
}