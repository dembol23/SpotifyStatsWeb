import type { ListeningHistoryItem } from "../../types/history";

export function mainArtist(item: ListeningHistoryItem): string | null {
    return item.leadArtist ?? item.artistName;
}

// Spotify and Apple Music share no IDs, so the names decide what is the same.
function createKey(...parts: (string | null)[]) {
    return JSON.stringify(parts.map(part => part?.toLowerCase() ?? null));
}

export function trackKey(item: ListeningHistoryItem): string {
    const artist = mainArtist(item);

    // Without an artist, only the album tells songs with the same title apart.
    return artist
        ? createKey(item.trackName, artist)
        : createKey(item.trackName, null, item.albumName);
}

export function artistKey(item: ListeningHistoryItem): string | null {
    const artist = mainArtist(item);
    return artist && createKey(artist);
}

export function albumKey(item: ListeningHistoryItem): string | null {
    return item.albumName && createKey(item.albumName, mainArtist(item));
}
