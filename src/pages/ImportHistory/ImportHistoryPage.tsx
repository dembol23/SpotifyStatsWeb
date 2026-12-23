import { useEffect, useState } from "react";
import { FileJson, X } from "lucide-react";

import {
    DSButton,
    DSCard,
    DSDropzone,
    DSIconButton,
    DSProgressBar,
    DSTypography,
} from "../../design-system";

import { importHistory } from
    "../../services/history/historyImportService";

import {
    clearHistory,
    getHistoryBounds,
    getHistoryCount,
} from "../../services/history/historyRepository";

import type {
    HistoryImportProgress,
    HistoryImportResult,
} from "../../types/history";

import { ExportGuide } from "./ExportGuide";
import { ImportResult } from "./ImportResult";
import { SavedHistoryCard } from "./SavedHistoryCard";
import type { SavedHistory } from "./SavedHistoryCard";

function fileKey(file: File) {
    return [file.name, file.size, file.lastModified].join("|");
}

function formatSize(bytes: number) {
    return bytes < 1_000_000
        ? `${Math.max(1, Math.round(bytes / 1000))} KB`
        : `${(bytes / 1_000_000).toFixed(1)} MB`;
}

function describeProgress({ step, done, total }: HistoryImportProgress) {
    return step === "reading"
        ? `Reading files: ${done} of ${total}`
        : `Saving entries: ${done.toLocaleString()} of ${total.toLocaleString()}`;
}

async function readSavedHistory(): Promise<SavedHistory> {
    const [count, range] = await Promise.all([
        getHistoryCount(),
        getHistoryBounds(),
    ]);

    return { count, range };
}

export function ImportHistoryPage() {
    const [files, setFiles] = useState<File[]>([]);
    const [rejected, setRejected] = useState<string[]>([]);
    const [progress, setProgress] = useState<HistoryImportProgress | null>(null);
    const [result, setResult] = useState<HistoryImportResult | null>(null);
    const [error, setError] = useState<string | null>(null);

    const [saved, setSaved] = useState<SavedHistory | null>(null);
    const [savedError, setSavedError] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);

    const isImporting = progress !== null;

    useEffect(() => {
        let active = true;

        readSavedHistory()
            .then(value => {
                if (active) setSaved(value);
            })
            .catch(() => {
                if (active) setSavedError(true);
            });

        return () => {
            active = false;
        };
    }, []);

    async function refreshSaved() {
        try {
            setSaved(await readSavedHistory());
            setSavedError(false);
        } catch {
            setSavedError(true);
        }
    }

    function addFiles(added: File[]) {
        const json = added.filter(file => /\.json$/i.test(file.name));
        const unique = new Map(
            [...files, ...json].map(file => [fileKey(file), file])
        );

        setFiles([...unique.values()]);
        setRejected(added.filter(file => !json.includes(file)).map(file => file.name));
        setResult(null);
        setError(null);
    }

    function removeFile(file: File) {
        setFiles(files.filter(other => other !== file));
        setError(null);
    }

    async function handleImport() {
        setProgress({ step: "reading", done: 0, total: files.length });
        setResult(null);
        setError(null);
        setRejected([]);

        try {
            setResult(await importHistory(files, setProgress));
            setFiles([]);
            await refreshSaved();
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "The history could not be saved."
            );
        } finally {
            setProgress(null);
        }
    }

    async function handleDelete() {
        setIsDeleting(true);
        setError(null);

        try {
            await clearHistory();
            setResult(null);
            await refreshSaved();
        } catch {
            setError("The saved history could not be deleted. Try again.");
        } finally {
            setIsDeleting(false);
        }
    }

    return (
        <div className="space-y-6">
            <header>
                <DSTypography variant="largeTitle" as="h1">
                    Import History
                </DSTypography>

                <DSTypography color="secondary">
                    Add the listening history you downloaded from Spotify.
                    You don’t need to connect your account.
                </DSTypography>
            </header>

            <div className="grid items-start gap-6 lg:grid-cols-3">
                <div className="min-w-0 lg:col-span-2">
                    <DSCard padding="lg" className="space-y-5">
                        <DSDropzone
                            title="Drop your history files here"
                            description="Unzip the Spotify download first, then add all of its JSON files at once."
                            buttonLabel="Choose files"
                            icon={<FileJson size={32} strokeWidth={1.5} />}
                            accept=".json,application/json"
                            multiple
                            disabled={isImporting || isDeleting}
                            onFiles={addFiles}
                        />

                        {rejected.length > 0 && (
                            <DSTypography role="alert" variant="footnote" className="break-words">
                                Not added, because only JSON files can be imported:{" "}
                                {rejected.join(", ")}
                            </DSTypography>
                        )}

                        {files.length > 0 && (
                            <>
                                <ul
                                    aria-label="Files to import"
                                    className="max-h-80 divide-y divide-separator/40 overflow-y-auto"
                                >
                                    {files.map(file => (
                                        <li key={fileKey(file)} className="flex items-center gap-3 py-1">
                                            <span className="min-w-0 flex-1 truncate" title={file.name}>
                                                {file.name}
                                            </span>

                                            <span className="shrink-0 text-ds-footnote tabular-nums text-secondary">
                                                {formatSize(file.size)}
                                            </span>

                                            <DSIconButton
                                                size="sm"
                                                icon={<X size={16} />}
                                                aria-label={`Remove ${file.name}`}
                                                disabled={isImporting}
                                                onClick={() => removeFile(file)}
                                            />
                                        </li>
                                    ))}
                                </ul>

                                {progress && (
                                    <div className="space-y-2">
                                        <DSProgressBar
                                            label="Import progress"
                                            value={progress.done}
                                            max={progress.total}
                                        />

                                        <DSTypography variant="footnote" color="secondary" tabular>
                                            {describeProgress(progress)}
                                        </DSTypography>
                                    </div>
                                )}

                                <DSButton
                                    fullWidth
                                    isLoading={isImporting}
                                    disabled={isDeleting}
                                    onClick={handleImport}
                                >
                                    {isImporting
                                        ? "Importing"
                                        : `Import ${files.length} ${files.length === 1 ? "file" : "files"}`}
                                </DSButton>
                            </>
                        )}

                        {error && (
                            <p role="alert" className="text-danger">
                                {error}
                            </p>
                        )}
                    </DSCard>

                    <div role="status">
                        {result && (
                            <div className="mt-6">
                                <ImportResult result={result} />
                            </div>
                        )}
                    </div>
                </div>

                <SavedHistoryCard
                    saved={saved}
                    hasError={savedError}
                    disabled={isImporting}
                    isDeleting={isDeleting}
                    onDelete={handleDelete}
                />
            </div>

            <ExportGuide />
        </div>
    );
}
