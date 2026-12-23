import { useState } from "react";

import { DSButton, DSCard, DSTypography } from "../../design-system";
import { DSSkeleton } from "../../design-system/components/DSSkeleton/DSSkeleton";
import { formatDateRange } from "../../utils/formatDateRange";

import type { DateRange } from "../../types/analytics";

export interface SavedHistory {
    count: number;
    range: DateRange | null;
}

interface Props {
    saved: SavedHistory | null;
    hasError: boolean;
    disabled: boolean;
    isDeleting: boolean;
    onDelete: () => Promise<void>;
}

export function SavedHistoryCard({
    saved, hasError, disabled, isDeleting, onDelete,
}: Props) {
    const [isConfirming, setIsConfirming] = useState(false);

    async function confirmDelete() {
        await onDelete();
        setIsConfirming(false);
    }

    return (
        <DSCard padding="lg" className="space-y-4">
            <DSTypography variant="headline" as="h2">
                Saved in this browser
            </DSTypography>

            {hasError ? (
                <p role="alert" className="text-danger">
                    The saved history could not be read. Reload the page to try again.
                </p>
            ) : !saved ? (
                <div>
                    <span role="status" className="sr-only">Loading saved history…</span>
                    <DSSkeleton className="h-8 w-28" />
                    <DSSkeleton className="mt-2 h-4 w-44" />
                </div>
            ) : saved.count === 0 ? (
                <DSTypography color="secondary">Nothing imported yet.</DSTypography>
            ) : (
                <div>
                    <DSTypography variant="title" tabular>
                        {saved.count.toLocaleString()}
                    </DSTypography>

                    <DSTypography color="secondary">
                        {saved.count === 1 ? "entry" : "entries"}
                        {saved.range && `, ${formatDateRange(saved.range.from, saved.range.to)}`}
                    </DSTypography>
                </div>
            )}

            <DSTypography variant="footnote" color="secondary">
                Your files are read on this device and never uploaded.
                Clearing this site’s data in the browser also removes the history.
            </DSTypography>

            {saved && saved.count > 0 && (
                isConfirming ? (
                    <div role="group" aria-label="Confirm deletion" className="space-y-3">
                        <DSTypography>
                            Delete all {saved.count.toLocaleString()} entries?
                            To get them back, you’ll need to import the files again.
                        </DSTypography>

                        <div className="flex flex-wrap gap-2">
                            <DSButton
                                size="sm"
                                variant="destructive"
                                isLoading={isDeleting}
                                disabled={disabled}
                                onClick={confirmDelete}
                            >
                                Delete history
                            </DSButton>

                            <DSButton
                                size="sm"
                                variant="secondary"
                                autoFocus
                                disabled={isDeleting}
                                onClick={() => setIsConfirming(false)}
                            >
                                Cancel
                            </DSButton>
                        </div>
                    </div>
                ) : (
                    <DSButton
                        size="sm"
                        variant="secondary"
                        disabled={disabled}
                        onClick={() => setIsConfirming(true)}
                    >
                        Delete history…
                    </DSButton>
                )
            )}
        </DSCard>
    );
}
