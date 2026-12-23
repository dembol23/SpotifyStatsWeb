import { Link } from "react-router";
import { CircleCheck, CircleMinus, TriangleAlert, UserRoundCheck } from "lucide-react";

import { DSCard, DSTypography } from "../../design-system";
import { formatDateRange } from "../../utils/formatDateRange";

import type {
    HistoryFileReport,
    HistoryImportResult,
} from "../../types/history";

const statusIcons = {
    read: { icon: CircleCheck, className: "text-accent" },
    artists: { icon: UserRoundCheck, className: "text-accent" },
    "no-music": { icon: CircleMinus, className: "text-secondary" },
    invalid: { icon: TriangleAlert, className: "text-danger" },
};

function describeFile({ status, entries }: HistoryFileReport) {
    if (status === "read") {
        return `${entries.toLocaleString()} ${entries === 1 ? "entry" : "entries"}`;
    }

    if (status === "artists") return "Artist names";

    return status === "no-music" ? "No music" : "Not a history file";
}

function getTitle({ files, imported, duplicates }: HistoryImportResult) {
    if (imported > 0) return "History imported";
    if (duplicates > 0) return "This history was already saved";

    if (files.some(file => file.status === "artists")) {
        return "The Apple Music play history is missing";
    }

    return files.every(file => file.status === "invalid")
        ? "No listening history in these files"
        : "No music in these files";
}

export function ImportResult({ result }: { result: HistoryImportResult }) {
    const { files, range, imported, duplicates, skipped, missingArtists } = result;
    const hasArtistFile = files.some(file => file.status === "artists");

    const totals = [
        { label: "Added", value: imported },
        { label: "Duplicates", value: duplicates },
        { label: "Skipped", value: skipped },
    ];

    return (
        <DSCard padding="lg" className="space-y-5">
            <div>
                <DSTypography variant="title2" as="h2">
                    {getTitle(result)}
                </DSTypography>

                {range && (
                    <DSTypography color="secondary">
                        These files cover {formatDateRange(range.from, range.to)}.
                    </DSTypography>
                )}
            </div>

            <dl className="grid grid-cols-3 gap-3">
                {totals.map(({ label, value }) => (
                    <div key={label} className="flex min-w-0 flex-col-reverse justify-end">
                        <dt className="text-ds-footnote text-secondary">{label}</dt>
                        <dd className="text-ds-title-2 font-semibold tabular-nums">
                            {value.toLocaleString()}
                        </dd>
                    </div>
                ))}
            </dl>

            {skipped > 0 && (
                <DSTypography variant="footnote" color="secondary">
                    Skipped entries are podcasts, audiobooks, videos, plays with no listening
                    time or incomplete records.
                </DSTypography>
            )}

            {missingArtists > 0 && (
                <DSTypography variant="footnote" color="secondary">
                    {hasArtistFile
                        ? `Apple’s files don’t show who performed ${missingArtists.toLocaleString()} of these plays. They count everywhere except in the artist ranking.`
                        : `${missingArtists.toLocaleString()} plays have no artist. To fill them in, import the play history again together with “Apple Music - Play History Daily Tracks.csv”.`}
                </DSTypography>
            )}

            {hasArtistFile && imported + duplicates === 0 && (
                <DSTypography color="secondary">
                    This file only adds artist names. Import it together with
                    “Apple Music Play Activity.csv”.
                </DSTypography>
            )}

            <ul
                aria-label="Imported files"
                className="max-h-80 divide-y divide-separator/40 overflow-y-auto border-t border-separator/40"
            >
                {files.map((file, index) => {
                    const { icon: Icon, className } = statusIcons[file.status];

                    return (
                        <li key={index} className="flex items-center gap-3 py-3">
                            <Icon size={18} aria-hidden="true" className={`shrink-0 ${className}`} />

                            <span className="min-w-0 flex-1 truncate" title={file.name}>
                                {file.name}
                            </span>

                            <span className="shrink-0 text-ds-footnote tabular-nums text-secondary">
                                {describeFile(file)}
                            </span>
                        </li>
                    );
                })}
            </ul>

            {imported + duplicates > 0 && (
                <Link to="/" className="inline-block text-accent underline">
                    Open Overview
                </Link>
            )}
        </DSCard>
    );
}
