import { openDB } from "idb";
import type { DBSchema } from "idb";

import type {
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