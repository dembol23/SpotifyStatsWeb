import { useEffect, useState } from "react";

import {
    clearHistory,
    getHistoryBounds,
    getHistoryCount,
} from "../services/history/historyRepository";

import { clearArtwork } from "../services/spotify/artworkRepository";

import type { DateRange } from "../types/analytics";

interface SavedHistory {
    count: number;
    range: DateRange | null;
}

async function readSavedHistory(): Promise<SavedHistory> {
    const [count, range] = await Promise.all([
        getHistoryCount(),
        getHistoryBounds(),
    ]);

    return { count, range };
}

export function useSavedHistory() {
    const [saved, setSaved] = useState<SavedHistory | null>(null);
    const [hasError, setHasError] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteFailed, setDeleteFailed] = useState(false);

    useEffect(() => {
        let active = true;

        readSavedHistory()
            .then(value => {
                if (active) setSaved(value);
            })
            .catch(() => {
                if (active) setHasError(true);
            });

        return () => {
            active = false;
        };
    }, []);

    async function refresh() {
        try {
            setSaved(await readSavedHistory());
            setHasError(false);
        } catch {
            setHasError(true);
        }
    }

    async function remove() {
        setIsDeleting(true);
        setDeleteFailed(false);

        try {
            await Promise.all([clearHistory(), clearArtwork()]);
            await refresh();
        } catch {
            setDeleteFailed(true);
        } finally {
            setIsDeleting(false);
        }
    }

    return { saved, hasError, isDeleting, deleteFailed, refresh, remove };
}
