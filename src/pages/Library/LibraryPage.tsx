import { useMemo, useState } from "react";
import { Heart, Search } from "lucide-react";
import { DSButton, DSCard, DSSegmentedControl, DSTypography } from "../../design-system";
import { SpotifyAttribution } from "../../components/SpotifyAttribution/SpotifyAttribution";
import { SavedTracks } from "../../components/SavedTrack/SavedTrack";
import { useSpotifyAuth } from "../../hooks/useSpotifyAuth";
import { useSavedTracks } from "./useSavedTracks";
import { selectTracks } from "./savedTracks";
import type { Order } from "./savedTracks";

type Layout = "list" | "grid";

export function LibraryPage() {
    const { isAuthenticated, isLoading, login } = useSpotifyAuth();
    return (
        <div className="space-y-6">
            <DSTypography variant="largeTitle" as="h1">Library</DSTypography>
            {isAuthenticated ? <LikedSongs /> : (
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
                <SpotifyAttribution />
            </header>
            {(items.length > 0 || loading || (total !== null && offset !== null)) && (
                <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                        <label className="flex min-w-0 flex-[1_1_16rem] items-center gap-3 rounded-control bg-control px-3 focus-within:ring-2 focus-within:ring-accent">
                            <Search size={18} aria-hidden="true" className="shrink-0 text-secondary" />
                            <input type="search" aria-label="Search loaded songs, artists or albums"
                                placeholder="Search songs, artists or albums" value={query}
                                onChange={event => setQuery(event.target.value)}
                                className="min-w-0 flex-1 bg-transparent py-3 outline-none" />
                        </label>
                        <select aria-label="Sort loaded songs" value={order}
                            className="rounded-control bg-control px-3 py-3 text-sm text-primary"
                            onChange={event => setOrder(event.target.value as Order)}>
                            <option value="recent">Recently added</option>
                            <option value="oldest">Oldest first</option>
                            <option value="title">Title A–Z</option>
                            <option value="artist">Artist A–Z</option>
                        </select>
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
