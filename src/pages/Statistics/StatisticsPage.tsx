import { AnalyticsResults } from "../../components/AnalyticsResults/AnalyticsResults";
import { DSStatCard } from "../../design-system/components/DSStatCard/DSStatCard";
import { useAnalyticsPeriod } from "../../hooks/useAnalyticsPeriod";
import { AnalyticsPeriodSelector } from "../../components/AnalyticsPeriodSelector/AnalyticsPeriodSelector";
import { useEffect, useState } from "react";
import { Link } from "react-router";

import { ActivityCalendar } from "../../components/ActivityCalendar/ActivityCalendar";

import {
    Clock,
    CalendarDays,
    Headphones,
    SkipForward,
    Shuffle,
    Activity,
} from "lucide-react";

import {
    DSCard,
    DSTypography,
    DSSegmentedControl,
} from "../../design-system";

import { DistributionChartCard } from
    "../../components/DistributionChart/DistributionChartCard";

import { getHistoryStatistics } from
    "../../services/history/historyAnalyticsService";

import { formatListeningTime } from
    "../../utils/formatListeningTime";

import type {
    AnalyticsPeriod,
    DateRange,
    HistoryStatistics,
} from "../../types/analytics";

type ChartMetric = "minutes" | "plays";

function formatPercentage(value: number | null) {
    return value === null
        ? "N/A"
        : `${value.toFixed(1)}%`;
}

export function StatisticsPage() {
    const { bounds, boundsError, period, setPeriod, range } = useAnalyticsPeriod();

    const [calendar, setCalendar] = useState<Record<string, number> | null>(null);

    const [metric, setMetric] =
        useState<ChartMetric>("minutes");

    const [snapshot, setSnapshot] = useState<{
        data: HistoryStatistics;
        range: DateRange | null;
    } | null>(null);

    const statistics = snapshot?.data ?? null;
    const previousRange = snapshot && snapshot.range !== range ? snapshot.range : null;

    const [loadError, setError] =
        useState<string | null>(null);

    const error = boundsError ?? loadError;
    const loading = statistics === null && error === null;

    useEffect(() => {
        if (range === undefined) return;
        let active = true;

        getHistoryStatistics(range)
            .then(result => {
                if (active) {
                    setSnapshot({ data: result, range });
                    if (period === "all") setCalendar(result.dailyActivity);
                }
            })
            .catch(error => {
                if (active) {
                    setSnapshot(null);
                    setError(
                        error instanceof Error
                            ? error.message
                            : "Failed to load statistics"
                    );
                }
            });

        return () => {
            active = false;
        };
    }, [range, period]);

    function handlePeriodChange(value: AnalyticsPeriod) {
        if (value === period) return;

        setError(null);
        setPeriod(value);
    }

    return (
        <div className="space-y-6">
            <header>
                <DSTypography variant="largeTitle" as="h1">
                    Statistics
                </DSTypography>

                <DSTypography color="secondary">
                    Explore your listening habits.
                </DSTypography>
                <span className="sr-only" role="status">
                    {loading ? "Loading statistics…" : ""}
                </span>
            </header>

            <AnalyticsPeriodSelector
                loading={loading && calendar === null}
                bounds={calendar || error ? bounds : undefined}
                period={period}
                range={range}
                onChange={handlePeriodChange}
            />

            {error && (
                <p role="alert" className="text-danger">
                    {error}
                </p>
            )}

            {!error && (
                <AnalyticsResults result={statistics} previousRange={previousRange}>
                    {statistics && statistics.totalPlays === 0 && (
                        <DSCard padding="lg">
                            <DSTypography variant="title2" as="h2">
                                {bounds ? "No plays in this date range" : "No listening history"}
                            </DSTypography>

                            <Link
                                to="/import-history"
                                className="mt-4 inline-block underline"
                            >
                                Import listening history
                            </Link>
                        </DSCard>
                    )}

                    {(loading || (statistics && statistics.totalPlays > 0)) && (
                        <>
                            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                                <DSStatCard label="Listening time" icon={Clock} loading={loading}
                                    value={statistics ? formatListeningTime(statistics.totalListeningMs) : undefined} />
                                <DSStatCard label="Daily average" icon={Headphones} loading={loading}
                                    value={statistics ? formatListeningTime(statistics.dailyAverageMs) : undefined} />
                                <DSStatCard label="Active days" icon={CalendarDays} loading={loading}
                                    value={statistics?.activeDays} />
                                <DSStatCard label="Total plays" icon={Activity} loading={loading}
                                    value={statistics?.totalPlays} />
                                <DSStatCard label="Skip rate" icon={SkipForward} loading={loading}
                                    value={statistics ? formatPercentage(statistics.skipRate) : undefined} />
                                <DSStatCard label="Shuffle rate" icon={Shuffle} loading={loading}
                                    value={statistics ? formatPercentage(statistics.shuffleRate) : undefined} />
                            </div>

                            <div className="flex flex-wrap justify-between gap-3">
                                <DSSegmentedControl<ChartMetric>
                                    options={[
                                        { value: "minutes", label: "Time" },
                                        { value: "plays", label: "Plays" },
                                    ]}
                                    value={metric}
                                    onChange={setMetric}
                                    accessibilityLabel="Chart metric"
                                />
                            </div>

                            <DistributionChartCard
                                title="Listening by hour"
                                subtitle={`Peak listening time: ${statistics?.mostActiveHour ?? "—"}`}
                                loading={loading}
                                data={statistics?.hourlyDistribution ?? []}
                                metric={metric}
                            />
                            <DistributionChartCard
                                title="Weekly distribution"
                                subtitle={`Most time spent listening: ${statistics?.mostActiveDay ?? "—"}`}
                                loading={loading}
                                data={statistics?.weeklyDistribution ?? []}
                                metric={metric}
                                color="var(--ds-indigo)"
                            />
                        </>
                    )}
                </AnalyticsResults>
            )}

            <ActivityCalendar activity={calendar} loading={loading && calendar === null} />
        </div>
    );
}
