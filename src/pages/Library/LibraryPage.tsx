import { useMemo, useState } from "react";
import { useNavigate } from "react-router";
import { Heart } from "lucide-react";
import { DSButton, DSCard, DSSearchField, DSSegmentedControl, DSSelect, DSTypography } from "../../design-system";
import { SpotifyAttribution } from "../../components/SpotifyAttribution/SpotifyAttribution";
import { SavedTracks } from "../../components/SavedTrack/SavedTrack";
import { isSpotifyConfigured } from "../../config/spotifyConfig";
import { isDemoMode } from "../../services/demo/demoMode";
import { useSpotifyAuth } from "../../hooks/useSpotifyAuth";
import { useSavedTracks } from "./useSavedTracks";
import { selectTracks } from "./savedTracks";
import type { Order } from "./savedTracks";

type Layout = "list" | "grid";

const sortOptions: { value: Order; label: string }[] = [
    { value: "recent", label: "Recently added" },
    { value: "oldest", label: "Oldest first" },
    { value: "title", label: "Title A–Z" },
    { value: "artist", label: "Artist A–Z" },
];

export function LibraryPage() {
    const { isAuthenticated, isLoading, login } = useSpotifyAuth();
    return (
        <div className="space-y-6">
            <DSTypography variant="largeTitle" as="h1">Library</DSTypography>
            {isAuthenticated || isDemoMode() ? <LikedSongs /> : !isSpotifyConfigured ? <SpotifyNotAvailable /> : (
                <DSCard padding="lg">
                    <DSTypography variant="title2" as="h2">Liked Songs</DSTypography>
                    <DSTypography color="secondary" className="mt-2">
                        Connect Spotify to browse your saved tracks.
                    </DSTypography>
                    <DSButton className="mt-4" onClick={login} isLoading={isLoading}>
                        Connect with Spotify
                    </DSButton>
                </DSCard>
            )}
        </div>
    );
}

function SpotifyNotAvailable() {
    const navigate = useNavigate();

    return (
        <DSCard padding="lg">
            <DSTypography variant="title2" as="h2">Liked Songs</DSTypography>
            <DSTypography color="secondary" className="mt-2">
                Liked songs come from a Spotify account, and this version of the app
                can’t connect to one. The demo shows what the library looks like.
            </DSTypography>
            <DSButton className="mt-4" onClick={() => navigate("/demo")}>
                Explore the demo
            </DSButton>
        </DSCard>
    );
}

function LikedSongs() {
    const { login, isLoading } = useSpotifyAuth();
    const { items, total, status, message, offset, loadMore, unavailable } = useSavedTracks();
    const [query, setQuery] = useState("");
    const [order, setOrder] = useState<Order>("recent");
    const [layout, setLayout] = useState<Layout>("list");
    const loading = status === "loading";
    const visible = useMemo(() => selectTracks(items, query, order), [items, query, order]);

    return (
        <div className="space-y-6">
            <header className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    <div className="flex size-14 items-center justify-center rounded-artwork bg-control text-accent">
                        <Heart size={25} fill="currentColor" aria-hidden="true" />
                    </div>
                    <div>
                        <DSTypography variant="title2" as="h2">Liked Songs</DSTypography>
                        <DSTypography variant="footnote" color="secondary" tabular>
                            {total === null ? "Spotify" : total.toLocaleString() + (total === 1 ? " song" : " songs")}
                        </DSTypography>
                    </div>
                </div>
                {!isDemoMode() && <SpotifyAttribution />}
            </header>
            {(items.length > 0 || loading || (total !== null && offset !== null)) && (
                <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                        <DSSearchField
                            className="min-w-0 flex-[1_1_16rem]"
                            label="Search loaded songs, artists or albums"
                            placeholder="Search songs, artists or albums"
                            value={query}
                            onChange={event => setQuery(event.target.value)}
                            onClear={() => setQuery("")}
                        />
                        <DSSelect<Order>
                            accessibilityLabel="Sort loaded songs"
                            options={sortOptions}
                            value={order} onChange={setOrder}
                        />
                        <DSSegmentedControl<Layout>
                            accessibilityLabel="Library layout"
                            options={[{ value: "list", label: "List" }, { value: "grid", label: "Grid" }]}
                            value={layout} onChange={setLayout}
                        />
                    </div>
                    <p role="status" className="text-sm text-secondary">
                        {loading ? "Loading liked songs…" : (
                            <>
                                {visible.length.toLocaleString()} of {items.length.toLocaleString()} loaded songs shown.
                                {offset !== null && " Search and sorting apply to loaded songs only."}
                            </>
                        )}
                    </p>
                </div>
            )}
            {(visible.length > 0 || loading) && (
                <SavedTracks items={visible} layout={layout} loading={loading} />
            )}
            {status === "ready" && !visible.length && (
                <DSCard padding="lg">
                    <DSTypography variant="title2" as="h2">
                        {total === 0 ? "No liked songs yet" : query.trim()
                            ? "No matches in loaded songs" : "No available tracks in this selection"}
                    </DSTypography>
                    {query && <DSButton className="mt-3" onClick={() => setQuery("")}>Clear search</DSButton>}
                </DSCard>
            )}
            {unavailable > 0 && (
                <p className="text-sm text-secondary">Local or unavailable tracks omitted · {unavailable}</p>
            )}
            {status === "error" && (
                <DSCard padding="lg">
                    <p role="alert">{message}</p>
                    <div className="mt-4 flex flex-wrap gap-3">
                        <DSButton onClick={loadMore}>Try again</DSButton>
                        <DSButton onClick={login} isLoading={isLoading}>Reconnect Spotify</DSButton>
                    </div>
                </DSCard>
            )}
            {status === "ready" && offset !== null && (
                <div className="flex justify-center">
                    <DSButton onClick={loadMore}>Load more songs</DSButton>
                </div>
            )}
        </div>
    );
}
