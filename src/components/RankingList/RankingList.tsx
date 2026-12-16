import type { ReactNode } from "react";
import { DSCard } from "../../design-system";
import { DSSkeleton } from "../../design-system/components/DSSkeleton/DSSkeleton";

interface Props {
    source: "imported" | "spotify";
    loading: boolean;
    showSubtitle: boolean;
    children: ReactNode;
}

const widths = ["w-36", "w-48", "w-28", "w-40", "w-32", "w-44", "w-24", "w-36"];

export function RankingList({ source, loading, showSubtitle, children }: Props) {
    const imported = source === "imported";

    return (
        <DSCard padding="none">
            {loading && (
                <span role="status" className="sr-only">
                    {imported ? "Loading rankings…" : "Loading Spotify rankings…"}
                </span>
            )}
            <ol className="divide-y divide-separator/40" aria-busy={loading}>
                {loading ? widths.map((width, index) => (
                    <li key={index} aria-hidden="true"
                        className={imported ? "flex items-center gap-3 p-4" : "flex items-center gap-4 p-4"}>
                        <span className="w-6 shrink-0">
                            <DSSkeleton className="h-4 w-4" />
                        </span>
                        <DSSkeleton className={imported ? "size-11 shrink-0" : "size-14 shrink-0"} />
                        <div className="min-w-0 flex-1 space-y-2">
                            <DSSkeleton className={`h-4 ${width}`} />
                            {showSubtitle && <DSSkeleton className="h-3 w-24" />}
                            {imported && <DSSkeleton className="h-1 w-full" />}
                        </div>
                        {imported ? (
                            <div className="flex shrink-0 flex-col items-end gap-2">
                                <DSSkeleton className="h-4 w-16" />
                                <DSSkeleton className="h-3 w-12" />
                            </div>
                        ) : <DSSkeleton className="size-4 shrink-0" />}
                    </li>
                )) : children}
            </ol>
        </DSCard>
    );
}
