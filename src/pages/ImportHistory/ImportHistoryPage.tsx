import { useState } from "react";
import { FileMusic, X } from "lucide-react";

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

import { SavedHistoryCard } from
    "../../components/SavedHistory/SavedHistoryCard";

import { useSavedHistory } from "../../hooks/useSavedHistory";

import type {
    HistoryImportProgress,
    HistoryImportResult,
} from "../../types/history";

import { DemoNotice } from "../../components/DemoNotice/DemoNotice";
import { isDemoMode } from "../../services/demo/demoMode";
import { ExportGuide } from "./ExportGuide";
import { ImportResult } from "./ImportResult";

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
        ? `Reading files: ${total > 0 ? Math.floor(done / total * 100) : 100}%`
        : `Saving entries: ${done.toLocaleString()} of ${total.toLocaleString()}`;
}

export function ImportHistoryPage() {
    const [files, setFiles] = useState<File[]>([]);
    const [rejected, setRejected] = useState<string[]>([]);
    const [progress, setProgress] = useState<HistoryImportProgress | null>(null);
    const [result, setResult] = useState<HistoryImportResult | null>(null);
    const [error, setError] = useState<string | null>(null);

    const history = useSavedHistory();
    const isImporting = progress !== null;

    function addFiles(added: File[]) {
        const accepted = added.filter(file => /\.(json|csv)$/i.test(file.name));
        const unique = new Map(
            [...files, ...accepted].map(file => [fileKey(file), file])
        );

        setFiles([...unique.values()]);
        setRejected(added.filter(file => !accepted.includes(file)).map(file => file.name));
        setResult(null);
        setError(null);
    }

    function removeFile(file: File) {
        setFiles(files.filter(other => other !== file));
        setError(null);
    }

    async function handleImport() {
        setProgress({ step: "reading", done: 0, total: 1 });
        setResult(null);
        setError(null);
        setRejected([]);

        try {
            setResult(await importHistory(files, setProgress));
            setFiles([]);
            await history.refresh();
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

    return (
        <div className="space-y-6">
            <header>
                <DSTypography variant="largeTitle" as="h1">
                    Import History
                </DSTypography>

                <DSTypography color="secondary">
                    Add the listening history you downloaded from Spotify or Apple Music.
                    You don’t need to connect an account.
                </DSTypography>
            </header>

            {isDemoMode() ? (
                <DemoNotice action="Exit demo and import" leaveTo="/import-history">
                    To add your own history, leave the demo first. The demo data will be removed.
                </DemoNotice>
            ) : <div className="grid items-start gap-6 lg:grid-cols-3">
                <div className="min-w-0 lg:col-span-2">
                    <DSCard padding="lg" className="space-y-5">
                        <DSDropzone
                            title="Drop your history files here"
                            description="Unzip the download first, then add all of its history files at once."
                            buttonLabel="Choose files"
                            icon={<FileMusic size={32} strokeWidth={1.5} />}
                            accept=".json,.csv,application/json,text/csv"
                            multiple
                            disabled={isImporting || history.isDeleting}
                            onFiles={addFiles}
                        />

                        {rejected.length > 0 && (
                            <DSTypography role="alert" variant="footnote" className="break-words">
                                Not added, because only JSON and CSV files can be imported:{" "}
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
                                    disabled={history.isDeleting}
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
                    history={history}
                    disabled={isImporting}
                    onDelete={() => {
                        setResult(null);
                        setError(null);
                    }}
                />
            </div>}

            <ExportGuide />
        </div>
    );
}
