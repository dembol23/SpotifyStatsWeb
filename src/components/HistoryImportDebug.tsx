import { useEffect, useState } from "react";

import { importHistory } from
    "../services/history/historyImportService";

import {
    getHistoryCount,
    clearHistory,
    getHistory,
} from "../services/history/historyRepository";

import type {
    HistoryImportResult,
    ListeningHistoryItem,
} from "../types/history";

export function HistoryImportDebug() {
    const [files, setFiles] = useState<File[]>([]);
    const [count, setCount] = useState(0);

    const [result, setResult] =
        useState<HistoryImportResult | null>(null);

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [history, setHistory] =
    useState<ListeningHistoryItem[]>([]);

    const [search, setSearch] = useState("");

    useEffect(() => {
        getHistoryCount()
            .then(setCount)
            .catch(error => setError(error.message));
    }, []);

    async function handleImport() {
        setIsLoading(true);
        setError(null);
        setResult(null);

        try {
            const result = await importHistory(files);

            setResult(result);
            setCount(result.total);
            setHistory([]);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Import failed"
            );
        } finally {
            setIsLoading(false);
        }
    }

    async function handleClear() {
        if (!window.confirm("Delete all imported history?")) {
            return;
        }

        setIsLoading(true);
        setError(null);

        try {
            await clearHistory();

            setCount(0);
            setResult(null);
            setHistory([]);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Clear failed"
            );
        } finally {
            setIsLoading(false);
        }
    }

    async function handleLoadHistory() {
        setIsLoading(true);
        setError(null);
        setHistory([]);

        try {
            const items = await getHistory({
                search,
                limit: 50,
            });

            setHistory(items);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Failed to load history"
            );
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <section>
            <h2>History Import</h2>

            <input
                type="file"
                accept=".json,application/json"
                multiple
                disabled={isLoading}
                onChange={event => {
                    setFiles(
                        Array.from(event.target.files ?? [])
                    );
                    setResult(null);
                    setError(null);
                }}
            />

            <p>Selected files: {files.length}</p>

            <button
                onClick={handleImport}
                disabled={isLoading || files.length === 0}
            >
                {isLoading ? "Processing..." : "Import history"}
            </button>

            <p>Stored records: {count}</p>

            {result && (
                <div>
                    <p>Processed files: {result.files}</p>
                    <p>Imported: {result.imported}</p>
                    <p>Duplicates: {result.duplicates}</p>
                    <p>Skipped: {result.skipped}</p>
                </div>
            )}

            {error && <p>Error: {error}</p>}

            <button
                onClick={handleClear}
                disabled={isLoading || count === 0}
            >
                Clear history
            </button>

            <hr />

            <h3>Imported Listening History</h3>

            <input
                type="search"
                placeholder="Search artist or track..."
                aria-label="Search listening history"
                value={search}
                disabled={isLoading}
                onChange={event => setSearch(event.target.value)}
            />

            <button
                onClick={handleLoadHistory}
                disabled={isLoading}
            >
                Load history
            </button>

            <p>Loaded records: {history.length}</p>

            <ul>
                {history.map(item => (
                    <li key={item.id}>
                        {item.trackName} – {item.artistName}
                        {" | "}
                        {Math.round(item.msPlayed / 1000)}s
                        {" | "}
                        {new Date(item.playedAt).toLocaleString()}
                    </li>
                ))}
            </ul>
        </section>
    );
}