import { openDB } from "idb";
import type { DBSchema } from "idb";

import type {
    ArtistArtwork,
    ArtworkStore,
    TrackArtwork,
} from "./artworkLookup";

interface Saved<T> {
    value: T | null;
    savedAt: number;
}

interface ArtworkDatabase extends DBSchema {
    tracks: { key: string; value: Saved<TrackArtwork> };
    artists: { key: string; value: Saved<ArtistArtwork> };
}

// Artists change their photos and Spotify can retire old image links.
const maxAgeMs = 30 * 24 * 60 * 60 * 1000;

let database: ReturnType<typeof openArtworkDatabase> | undefined;

function openArtworkDatabase() {
    return openDB<ArtworkDatabase>("spotify-artwork", 1, {
        upgrade(db) {
            db.createObjectStore("tracks");
            db.createObjectStore("artists");
        },
    });
}

function getDatabase() {
    return database ??= openArtworkDatabase();
}

function createStore<T extends TrackArtwork | ArtistArtwork>(
    name: "tracks" | "artists"
): ArtworkStore<T> {
    return {
        async read(ids) {
            const db = await getDatabase();
            const tx = db.transaction(name, "readonly");
            const [entries] = await Promise.all([
                Promise.all(ids.map(id => tx.store.get(id))),
                tx.done,
            ]);
            const oldest = Date.now() - maxAgeMs;
            const found = new Map<string, T | null>();

            entries.forEach((entry, index) => {
                if (entry && entry.savedAt > oldest) {
                    found.set(ids[index], entry.value as T | null);
                }
            });

            return found;
        },

        async write(entries) {
            const db = await getDatabase();
            const tx = db.transaction(name, "readwrite");
            const savedAt = Date.now();

            await Promise.all([
                ...Array.from(entries, ([id, value]) =>
                    tx.store.put({ value, savedAt } as Saved<TrackArtwork & ArtistArtwork>, id)
                ),
                tx.done,
            ]);
        },
    };
}

export const trackStore = createStore<TrackArtwork>("tracks");
export const artistStore = createStore<ArtistArtwork>("artists");

export async function clearArtwork(): Promise<void> {
    const db = await getDatabase();

    await Promise.all([db.clear("tracks"), db.clear("artists")]);
}
