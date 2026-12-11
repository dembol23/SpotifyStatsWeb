import { useEffect, useState } from "react";

import { importHistory } from
    "../services/history/historyImportService";

import {
    getHistoryCount,
    clearHistory,
} from "../services/history/historyRepository";

import type {
    HistoryImportResult,
} from "../types/history";

export function HistoryImportDebug() {
    const [files, setFiles] = useState<File[]>([]);
    const [count, setCount] = useState(0);

    const [result, setResult] =
        useState<HistoryImportResult | null>(null);

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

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
        </section>
    );
}