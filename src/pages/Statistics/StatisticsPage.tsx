import { AnalyticsResults } from "../../components/AnalyticsResults/AnalyticsResults";
import { DSStatCard } from "../../design-system/components/DSStatCard/DSStatCard";
import { useAnalyticsPeriod } from "../../hooks/useAnalyticsPeriod";
import { AnalyticsPeriodSelector } from "../../components/AnalyticsPeriodSelector/AnalyticsPeriodSelector";
import { HistoryServiceSelector } from "../../components/HistoryServiceSelector/HistoryServiceSelector";
import { useEffect, useRef, useState } from "react";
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

import type { HistoryServiceFilter } from "../../types/history";

type ChartMetric = "minutes" | "plays";

function formatPercentage(value: number | null) {
    return value === null
        ? "N/A"
        : `${value.toFixed(1)}%`;
}

export function StatisticsPage() {
    const [selectedService, setSelectedService] = useState<HistoryServiceFilter>("all");
    const { bounds, boundsError, period, setPeriod, range, service, services } =
        useAnalyticsPeriod(selectedService);

    const [calendar, setCalendar] = useState<{
        activity: Record<string, number>;
        service: HistoryServiceFilter;
    } | null>(null);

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

    const calendarService = useRef<HistoryServiceFilter>(null);

    useEffect(() => {
        if (range === undefined) return;
        let active = true;

        // The calendar always shows the whole history of the chosen service.
        const needsCalendar = period !== "all" && bounds && calendarService.current !== service;

        Promise.all([
            getHistoryStatistics(range, service),
            needsCalendar ? getHistoryStatistics(bounds, service) : null,
        ])
            .then(([result, whole]) => {
                if (active) {
                    setError(null);
                    setSnapshot({ data: result, range });

                    const complete = period === "all" ? result : whole;
                    if (complete) {
                        calendarService.current = service;
                        setCalendar({ activity: complete.dailyActivity, service });
                    }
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
    }, [range, period, service, bounds]);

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

            <HistoryServiceSelector
                services={services}
                value={selectedService}
                onChange={setSelectedService}
            />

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

            <ActivityCalendar activity={calendar?.activity ?? null} service={calendar?.service}
                loading={loading && calendar === null} />
        </div>
    );
}
