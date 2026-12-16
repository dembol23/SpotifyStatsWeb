import type { DateRange } from "../../types/analytics";
import { localDay, toIndexRange } from "../../utils/analyticsRange";
import { openDB } from "idb";
import type { DBSchema } from "idb";

import type {
    ListeningHistoryItem, HistoryQuery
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
    return openDB<HistoryDatabase>(
        "spotify-stats",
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

export async function saveHistory(
    items: ListeningHistoryItem[]
) {
    if (items.length === 0) {
        throw new Error("No valid music history found");
    }

    const sources = new Set(
        items.map(item => item.source)
    );

    if (sources.size !== 1) {
        throw new Error(
            "Import basic and extended history separately"
        );
    }

    const db = await getDatabase();
    const tx = db.transaction("history", "readwrite");
    const store = tx.store;

    async function writeItems() {
        const existing = await store.openCursor();

        if (
            existing &&
            existing.value.source !== items[0].source
        ) {
            throw new Error(
                "Clear existing history before changing format"
            );
        }

        const before = await store.count();

        const batchSize = 1000;

        for (let i = 0; i < items.length; i += batchSize) {
            const batch = items.slice(i, i + batchSize);

            await Promise.all(
                batch.map(item => store.put(item))
            );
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

    return result;
}

export async function getHistoryCount(): Promise<number> {
    const db = await getDatabase();

    return db.count("history");
}

export async function clearHistory(): Promise<void> {
    const db = await getDatabase();

    await db.clear("history");
}

export async function getHistory(
    query: HistoryQuery = {}
): Promise<ListeningHistoryItem[]> {
    const db = await getDatabase();

    const limit = query.limit ?? 100;
    const search = query.search?.trim().toLowerCase();

    if (!Number.isSafeInteger(limit) || limit <= 0) {
        throw new Error("Invalid history limit");
    }

    const from = query.from
        ? new Date(query.from).toISOString()
        : undefined;

    const to = query.to
        ? new Date(query.to).toISOString()
        : undefined;

    let range: IDBKeyRange | undefined;

    if (from && to) {
        range = IDBKeyRange.bound(from, to, false, true);
    } else if (from) {
        range = IDBKeyRange.lowerBound(from);
    } else if (to) {
        range = IDBKeyRange.upperBound(to, true);
    }

    const tx = db.transaction("history", "readonly");
    const index = tx.store.index("by-played-at");

    let cursor = await index.openCursor(range, "prev");

    const items: ListeningHistoryItem[] = [];

    while (cursor && items.length < limit) {
        const item = cursor.value;

        const matchesSearch =
            !search ||
            item.trackName.toLowerCase().includes(search) ||
            item.artistName.toLowerCase().includes(search) ||
            item.albumName?.toLowerCase().includes(search);

        if (matchesSearch) {
            items.push(item);
        }

        cursor = await cursor.continue();
    }

    await tx.done;

    return items;
}

export async function forEachHistory(
    visitor: (item: ListeningHistoryItem) => void,
    range?: {
        from: string;
        to: string;
    }
): Promise<void> {
    const db = await getDatabase();

    const tx = db.transaction("history", "readonly");
    const index = tx.store.index("by-played-at");

    const keyRange = range
        ? IDBKeyRange.bound(
            range.from,
            range.to,
            false,
            true
        )
        : undefined;

    let cursor = await index.openCursor(keyRange, "prev");

    while (cursor) {
        visitor(cursor.value);
        cursor = await cursor.continue();
    }

    await tx.done;
}

export async function getHistoryBounds(): Promise<DateRange | null> {
    const db = await getDatabase();
    const tx = db.transaction("history", "readonly");
    const index = tx.store.index("by-played-at");

    async function readDay(direction: "next" | "prev") {
        let cursor = await index.openCursor(undefined, direction);
        while (cursor && cursor.value.msPlayed <= 0) {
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
    search: string,
    before: string | null,
    signal: AbortSignal
): Promise<HistoryPageResult> {
    const { from, to } = toIndexRange(range);
    const upper = before && before < to ? before : to;
    if (upper <= from) return { days: [], before: null };

    const query = search.trim().toLowerCase();
    const db = await getDatabase();
    try {
        signal.throwIfAborted();
        const tx = db.transaction("history", "readonly");
        const index = tx.store.index("by-played-at");
        const days: HistoryDay[] = [];
        let count = 0;
        let next: string | null = null;

        async function scan() {
            const keys = IDBKeyRange.bound(from, upper, false, true);
            let cursor = await index.openCursor(keys, "prev");
            while (cursor && !signal.aborted) {
                const item = cursor.value;
                if (item.msPlayed > 0 && (!query ||
                    item.trackName.toLowerCase().includes(query) ||
                    item.artistName.toLowerCase().includes(query) ||
                    item.albumName?.toLowerCase().includes(query))) {
                    const date = localDay(new Date(item.playedAt));
                    let day: HistoryDay | undefined = days.at(-1);
                    if (!day || day.date !== date) {
                        if (day && count >= 60) {
                            next = toIndexRange({ from: day.date, to: day.date }).from;
                            break;
                        }
                        day = { date, totalMs: 0, items: [] };
                        days.push(day);
                    }
                    day.items.push(item);
                    day.totalMs += item.msPlayed;
                    count++;
                }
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
