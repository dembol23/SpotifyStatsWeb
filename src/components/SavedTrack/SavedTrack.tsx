import { useState } from "react";
import { ExternalLink, Music } from "lucide-react";
import { DSCard, DSTypography } from "../../design-system";
import { DSSkeleton } from "../../design-system/components/DSSkeleton/DSSkeleton";
import type { SpotifySavedTrack } from "../../types/spotify";

type Layout = "list" | "grid";
const date = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

function Cover({ src, grid }: { src?: string | undefined; grid: boolean }) {
    const [failed, setFailed] = useState(false);
    const size = grid ? "aspect-square w-full" : "size-14 shrink-0";
    if (failed || !src) {
        return <span className={size + " flex items-center justify-center bg-control"}>
            <Music aria-hidden="true" size={22} />
        </span>;
    }
    return <img src={src} alt="" className={size + " object-contain"} loading="lazy"
        onError={() => setFailed(true)} />;
}

function SavedTrack({ item, grid }: { item: SpotifySavedTrack; grid: boolean }) {
    const { track, added_at } = item;
    if (!track) return null;
    const artists = track.artists.map(artist => artist.name).join(", ");
    const images = track.album.images;
    const image = grid ? images[0] : images.find(img => img.width && img.width <= 160) ?? images[0];
    const seconds = Math.floor(track.duration_ms / 1000);
    const saved = added_at ? new Date(added_at) : null;

    // Tracks in the demo don't exist on Spotify.
    const url = track.external_urls.spotify;
    const layout = (grid ? "flex h-full flex-col gap-3" : "flex items-center gap-3 sm:gap-4") + " min-w-0 p-4";

    const content = (
        <>
            <Cover key={image?.url} src={image?.url} grid={grid} />
            <div className="min-w-0 flex-1">
                <DSTypography variant="headline" className="truncate">{track.name}</DSTypography>
                <DSTypography variant="footnote" color="secondary" className="truncate">
                    {artists}
                </DSTypography>
                <DSTypography variant="footnote" color="secondary" className="truncate md:hidden">
                    {track.album.name}
                </DSTypography>
            </div>
            {!grid && (
                <div className="hidden min-w-0 flex-1 truncate text-sm text-secondary md:block">
                    {track.album.name}
                </div>
            )}
            {!grid && saved && !Number.isNaN(saved.getTime()) && (
                <time dateTime={saved.toISOString()} className="hidden w-28 text-sm text-secondary lg:block">
                    {date.format(saved)}
                </time>
            )}
            <div className="flex items-center justify-between gap-2 text-sm tabular-nums text-secondary">
                <span>{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</span>
                {url && <ExternalLink size={16} aria-hidden="true" />}
            </div>
        </>
    );

    if (!url) return <div className={layout}>{content}</div>;

    return (
        <a href={url} target="_blank" rel="noopener noreferrer"
            aria-label={`${track.name} by ${artists} – Open in Spotify`}
            className={layout + " hover:bg-control/40 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"}>
            {content}
        </a>
    );
}

export function SavedTracks({ items, layout, loading }: {
    items: SpotifySavedTrack[];
    layout: Layout;
    loading: boolean;
}) {
    const grid = layout === "grid";
    const list = (
        <ul aria-busy={loading} className={grid
            ? "grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5"
            : "divide-y divide-separator/40"}>
            {items.map(item => (
                <li className="min-w-0" key={item.track?.id}>
                    {grid ? (
                        <DSCard padding="none" className="h-full">
                            <SavedTrack item={item} grid />
                        </DSCard>
                    ) : <SavedTrack item={item} grid={false} />}
                </li>
            ))}
            {loading && Array.from({ length: items.length ? 4 : 8 }, (_, i) => (
                <li key={"loading-" + i} aria-hidden="true"
                    className={grid ? "space-y-3 p-4" : "flex items-center gap-4 p-4"}>
                    <DSSkeleton className={grid ? "aspect-square w-full" : "size-14 shrink-0"} />
                    <div className="min-w-0 flex-1 space-y-2">
                        <DSSkeleton className="h-4 w-44" />
                        <DSSkeleton className="h-3 w-24" />
                    </div>
                    <DSSkeleton className="h-3 w-12" />
                </li>
            ))}
        </ul>
    );
    return grid ? list : <DSCard padding="none">{list}</DSCard>;
}
