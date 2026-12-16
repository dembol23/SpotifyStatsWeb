import { Clock } from "lucide-react";
import { DSTypography } from "../../design-system";
import { DSSkeleton } from "../../design-system/components/DSSkeleton/DSSkeleton";
import { DSStatCard } from "../../design-system/components/DSStatCard/DSStatCard";
import type { HistoryOverview } from "../../types/analytics";
import { formatListeningTime } from "../../utils/formatListeningTime";
import { ListeningActivityChart } from "./ListeningActivityChart";

interface Props {
    overview: Pick<HistoryOverview, "totalListeningMs" | "activity"> | null;
    loading: boolean;
}

export function ListeningSummary({ overview, loading }: Props) {
    return (
        <DSStatCard label="Total listening time" layout="featured" icon={Clock}
            loading={loading} value={overview ? formatListeningTime(overview.totalListeningMs) : undefined}>
            <div className="mt-6">
                {loading ? <DSSkeleton className="h-56 w-full" /> :
                    overview && <ListeningActivityChart data={overview.activity} />}
            </div>
            <DSTypography variant="footnote" color="secondary">
                Imported listening history
            </DSTypography>
        </DSStatCard>
    );
}
