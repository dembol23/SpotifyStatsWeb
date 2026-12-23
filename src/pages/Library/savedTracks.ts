import type { SpotifyPagingResponse, SpotifySavedTrack } from "../../types/spotify";

export type Order = "recent" | "oldest" | "title" | "artist";

export function appendPage(previous: SpotifySavedTrack[], page: SpotifyPagingResponse<SpotifySavedTrack>) {
    const ids = new Set(previous.map(item => item.track?.id));
    const items = [...previous];
    let unavailable = 0;
    for (const item of page.items) {
        const track = item?.track;
        if (!track?.id || track.is_local || !track.external_urls?.spotify?.startsWith("https://open.spotify.com/")) {
            unavailable++;
            continue;
        }
        if (!ids.has(track.id)) {
            ids.add(track.id);
            items.push(item);
        }
    }
    return {
        items,
        unavailable,
        next: page.next && page.items.length ? page.offset + page.items.length : null,
    };
}

const collator = new Intl.Collator(undefined, { sensitivity: "base", numeric: true });

export function selectTracks(items: SpotifySavedTrack[], search: string, order: Order) {
    const query = search.trim().toLowerCase();
    const matches = items.filter(({ track }) => track && (!query ||
        track.name.toLowerCase().includes(query) ||
        track.album.name.toLowerCase().includes(query) ||
        track.artists.some(artist => artist.name.toLowerCase().includes(query))));
    return matches.sort((a, b) => {
        if (!a.track || !b.track) return 0;
        if (order === "title") return collator.compare(a.track.name, b.track.name);
        if (order === "artist") {
            return collator.compare(a.track.artists[0]?.name ?? "", b.track.artists[0]?.name ?? "");
        }
        if (!a.added_at || !b.added_at) return Number(!!b.added_at) - Number(!!a.added_at);
        return (order === "recent" ? -1 : 1) * a.added_at.localeCompare(b.added_at);
    });
}
