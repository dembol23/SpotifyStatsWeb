import { Music } from "lucide-react";
import { DSCard, DSTypography } from "../../design-system";
import { DSSkeleton } from "../../design-system/components/DSSkeleton/DSSkeleton";
import type { ListeningHistoryItem } from "../../types/history";
import { formatListeningTime } from "../../utils/formatListeningTime";

interface Props {
    items: ListeningHistoryItem[];
    loading: boolean;
}

export function RecentActivity({ items, loading }: Props) {
    return (
        <DSCard padding="lg">
            <DSTypography variant="title2" as="h2" className="mb-4">
                Recent listening activity
            </DSTypography>
            <div className="divide-y divide-separator/40">
                {loading ? Array.from({ length: 5 }, (_, i) => (
                    <div className="flex items-center gap-3 py-3" aria-hidden="true" key={i}>
                        <DSSkeleton className="size-11 shrink-0" />
                        <div className="min-w-0 flex-1 space-y-2">
                            <DSSkeleton className="h-4 w-44" />
                            <DSSkeleton className="h-3 w-28" />
                        </div>
                        <DSSkeleton className="h-3 w-12" />
                    </div>
                )) : items.map(item => (
                    <div key={item.id} className="flex items-center gap-3 py-3">
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-artwork bg-control">
                            <Music size={20} aria-hidden="true" className="text-secondary" />
                        </div>
                        <div className="min-w-0 flex-1">
                            <DSTypography variant="headline" className="truncate">{item.trackName}</DSTypography>
                            <DSTypography variant="footnote" color="secondary" className="truncate">
                                {item.artistName ?? "Unknown artist"}
                            </DSTypography>
                        </div>
                        <DSTypography variant="footnote" color="secondary" tabular>
                            {formatListeningTime(item.msPlayed)}
                        </DSTypography>
                    </div>
                ))}
            </div>
        </DSCard>
    );
}
