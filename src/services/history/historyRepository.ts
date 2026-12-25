import type { DateRange } from "../../types/analytics";
import { localDay, toIndexRange } from "../../utils/analyticsRange";
import { isDemoMode } from "../demo/demoMode";
import { createGrouping } from "./historyGrouping";
import type { HistoryGrouping } from "./historyGrouping";
import { openDB } from "idb";
import type { DBSchema } from "idb";

import type {
    HistoryService,
    HistoryServiceFilter,
    HistorySource,
    ListeningHistoryItem,
} from "../../types/history";

interface HistoryDatabase extends DBSchema {
    history: {
        key: string;
        value: ListeningHistoryItem;

        indexes: {
            "by-played-at": string;
        };
    };
}

function getDatabase() {
    // The demo has its own database, so it can't touch the imported history.
    return openDB<HistoryDatabase>(
        isDemoMode() ? "spotify-stats-demo" : "spotify-stats",
        1,
        {
            upgrade(db) {
                const store = db.createObjectStore(
                    "history",
                    { keyPath: "id" }
                );

                store.createIndex(
                    "by-played-at",
                    "playedAt"
                );
            },
        }
    );
}

// Every ID is a JSON array that starts with the source.
function sourceKeys(source: HistorySource) {
    const prefix = `["${source}",`;
    return IDBKeyRange.bound(prefix, prefix + "\uffff");
}

function isFrom(item: ListeningHistoryItem, service: HistoryServiceFilter) {
    return service === "all" || (item.source === "apple") === (service === "apple");
}

export async function getSavedServices(): Promise<HistoryService[]> {
    const db = await getDatabase();
    const [apple, total] = await Promise.all([
        db.count("history", sourceKeys("apple")),
        db.count("history"),
    ]);
    const services: HistoryService[] = [];

    if (total > apple) services.push("spotify");
    if (apple > 0) services.push("apple");

    return services;
}

interface LoadedHistory {
    items: ListeningHistoryItem[];
    grouping: HistoryGrouping;
}

// Reading everything at once is much faster than stepping through a long history,
// so it stays in memory. The count shows when another tab has changed it.
let loaded: { count: number; history: Promise<LoadedHistory> } | null = null;

async function loadHistory(): Promise<LoadedHistory> {
    const db = await getDatabase();
    const items = await db.getAllFromIndex("history", "by-played-at");

    return { items, grouping: createGrouping(items) };
}

async function getLoadedHistory(): Promise<LoadedHistory> {
    const count = await getHistoryCount();

    if (loaded?.count !== count) {
        const history = loadHistory();
        loaded = { count, history };

        history.catch(() => {
            if (loaded?.history === history) loaded = null;
        });
    }

    return loaded.history;
}

export async function getHistoryGrouping(): Promise<HistoryGrouping> {
    return (await getLoadedHistory()).grouping;
}

export async function saveHistory(
    items: ListeningHistoryItem[],
    onProgress?: (done: number, total: number) => void
) {
    if (items.length === 0) {
        throw new Error("No valid music history found");
    }

    const sources = new Set(
        items.map(item => item.source)
    );

    if (sources.has("basic") && sources.has("extended")) {
        throw new Error(
            "These files mix Spotify’s account data and extended streaming history. Import one format at a time."
        );
    }

    const db = await getDatabase();
    const tx = db.transaction("history", "readwrite");
    const store = tx.store;

    async function writeItems() {
        // The two Spotify exports describe the same plays, so only one can be kept.
        const conflicts = [
            sources.has("basic") ? await store.count(sourceKeys("extended")) : 0,
            sources.has("extended") ? await store.count(sourceKeys("basic")) : 0,
        ];

        if (conflicts.some(count => count > 0)) {
            throw new Error(
                "Your saved history includes the other Spotify export. Delete it before importing this one."
            );
        }

        const before = await store.count();

        const batchSize = 1000;

        onProgress?.(0, items.length);

        for (let i = 0; i < items.length; i += batchSize) {
            const batch = items.slice(i, i + batchSize);

            await Promise.all(
                batch.map(async item => {
                    // Keep artists saved earlier when they are missing this time.
                    if (item.artistName === null && await store.getKey(item.id)) return;
                    await store.put(item);
                })
            );

            onProgress?.(i + batch.length, items.length);
        }

        const after = await store.count();

        return {
            imported: after - before,
            duplicates: items.length - (after - before),
            total: after,
        };
    }

    const [result] = await Promise.all([
        writeItems(),
        tx.done,
    ]);

    // Adding missing artists changes the groups but not the number of entries.
    loaded = null;

    return result;
}

export async function getHistoryCount(): Promise<number> {
    const db = await getDatabase();

    return db.count("history");
}

export async function clearHistory(): Promise<void> {
    const db = await getDatabase();

    await db.clear("history");
    loaded = null;
}

export async function forEachHistory(
    visitor: (item: ListeningHistoryItem) => void,
    range?: {
        from: string;
        to: string;
    },
    service: HistoryServiceFilter = "all"
): Promise<void> {
    const { items } = await getLoadedHistory();

    // Newest first.
    for (let index = items.length - 1; index >= 0; index--) {
        const item = items[index];

        if (range && item.playedAt >= range.to) continue;
        if (range && item.playedAt < range.from) break;
        if (isFrom(item, service)) visitor(item);
    }
}

export async function getHistoryBounds(
    service: HistoryServiceFilter = "all"
): Promise<DateRange | null> {
    const db = await getDatabase();
    const tx = db.transaction("history", "readonly");
    const index = tx.store.index("by-played-at");

    async function readDay(direction: "next" | "prev") {
        let cursor = await index.openCursor(undefined, direction);
        while (cursor && (cursor.value.msPlayed <= 0 || !isFrom(cursor.value, service))) {
            cursor = await cursor.continue();
        }
        return cursor ? localDay(new Date(cursor.value.playedAt)) : null;
    }

    const [from, to] = await Promise.all([readDay("next"), readDay("prev"), tx.done]);
    return from && to ? { from, to } : null;
}

export interface HistoryDay {
    date: string;
    totalMs: number;
    items: ListeningHistoryItem[];
}

export interface HistoryPageResult {
    days: HistoryDay[];
    before: string | null;
}

// Continue at the exclusive local midnight of the oldest completed day.
// A page can exceed the target size so every visible daily total is final.
export async function readHistoryPage(
    range: DateRange,
    service: HistoryServiceFilter,
    search: string,
    before: string | null,
    signal: AbortSignal
): Promise<HistoryPageResult> {
    const { from, to } = toIndexRange(range);
    const upper = before && before < to ? before : to;
    if (upper <= from) return { days: [], before: null };

    const query = search.trim().toLowerCase();
    const days: HistoryDay[] = [];
    let count = 0;
    let next: string | null = null;

    // Returns false when the page is full.
    function add(item: ListeningHistoryItem): boolean {
        if (item.msPlayed <= 0 || !isFrom(item, service) || (query &&
            !item.trackName.toLowerCase().includes(query) &&
            !item.artistName?.toLowerCase().includes(query) &&
            !item.albumName?.toLowerCase().includes(query))) return true;

        const date = localDay(new Date(item.playedAt));
        let day = days.at(-1);

        if (!day || day.date !== date) {
            if (day && count >= 60) {
                next = toIndexRange({ from: day.date, to: day.date }).from;
                return false;
            }
            day = { date, totalMs: 0, items: [] };
            days.push(day);
        }

        day.items.push(item);
        day.totalMs += item.msPlayed;
        count++;
        return true;
    }

    // A search can go through every play, which is only fast in memory.
    if (query) {
        const { items } = await getLoadedHistory();
        signal.throwIfAborted();

        for (let index = items.length - 1; index >= 0; index--) {
            const item = items[index];
            if (item.playedAt >= upper) continue;
            if (item.playedAt < from || !add(item)) break;
        }

        return { days, before: next };
    }

    const db = await getDatabase();
    try {
        signal.throwIfAborted();
        const tx = db.transaction("history", "readonly");
        const index = tx.store.index("by-played-at");

        async function scan() {
            const keys = IDBKeyRange.bound(from, upper, false, true);
            let cursor = await index.openCursor(keys, "prev");
            while (cursor && !signal.aborted && add(cursor.value)) {
                cursor = await cursor.continue();
            }
        }

        await Promise.all([scan(), tx.done]);
        signal.throwIfAborted();
        return { days, before: next };
    } finally {
        db.close();
    }
}
