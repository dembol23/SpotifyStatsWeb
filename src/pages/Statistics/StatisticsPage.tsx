import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Calendar } from "lucide-react";

import { ActivityCalendar } from "../../components/ActivityCalendar/ActivityCalendar";

import { formatDateRange } from "../../utils/formatDateRange";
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

import { DistributionChart } from
    "../../components/DistributionChart/DistributionChart";

import { getHistoryStatistics } from
    "../../services/history/historyAnalyticsService";

import { formatListeningTime } from
    "../../utils/formatListeningTime";

import type {
    AnalyticsPeriod,
    HistoryStatistics,
} from "../../types/analytics";

type ChartMetric = "minutes" | "plays";

function formatPercentage(value: number | null) {
    return value === null
        ? "N/A"
        : `${value.toFixed(1)}%`;
}

export function StatisticsPage() {
    const [period, setPeriod] =
        useState<AnalyticsPeriod>("all");

    const [metric, setMetric] =
        useState<ChartMetric>("minutes");

    const [statistics, setStatistics] =
        useState<HistoryStatistics | null>(null);

    const [error, setError] =
        useState<string | null>(null);

    useEffect(() => {
        let active = true;

        getHistoryStatistics(period)
            .then(result => {
                if (active) {
                    setStatistics(result);
                }
            })
            .catch(error => {
                if (active) {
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
    }, [period]);

    function handlePeriodChange(value: AnalyticsPeriod) {
        if (value === period) return;

        setStatistics(null);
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
            </header>

            <div className="flex flex-wrap items-center gap-4">
                <DSSegmentedControl<AnalyticsPeriod>
                    options={[
                        { value: "week", label: "7 days" },
                        { value: "month", label: "30 days" },
                        { value: "all", label: "All time" },
                    ]}
                    value={period}
                    onChange={handlePeriodChange}
                    accessibilityLabel="Statistics period"
                />

                {statistics?.dateRange && (
                    <div className="flex items-center gap-2 text-secondary">
                        <Calendar size={16} aria-hidden="true" />

                        <DSTypography
                            variant="footnote"
                            color="secondary"
                            tabular
                        >
                            {formatDateRange(
                                statistics.dateRange.from,
                                statistics.dateRange.to
                            )}
                        </DSTypography>
                    </div>
                )}
            </div>

            {error && (
                <p role="alert" className="text-danger">
                    {error}
                </p>
            )}

            {!statistics && !error && (
                <DSCard>
                    <p role="status">Loading statistics...</p>
                </DSCard>
            )}

            {statistics && statistics.totalPlays === 0 && (
                <DSCard padding="lg">
                    <DSTypography variant="title2" as="h2">
                        No listening history
                    </DSTypography>

                    <Link
                        to="/import-history"
                        className="mt-4 inline-block underline"
                    >
                        Import listening history
                    </Link>
                </DSCard>
            )}

            {statistics && statistics.totalPlays > 0 && (
                <>
                    <div className="
                        grid gap-4
                        sm:grid-cols-2
                        xl:grid-cols-3
                    ">
                        {[
                            {
                                label: "Listening time",
                                value: formatListeningTime(
                                    statistics.totalListeningMs
                                ),
                                icon: Clock,
                            },
                            {
                                label: "Daily average",
                                value: formatListeningTime(
                                    statistics.dailyAverageMs
                                ),
                                icon: Headphones,
                            },
                            {
                                label: "Active days",
                                value: statistics.activeDays,
                                icon: CalendarDays,
                            },
                            {
                                label: "Total plays",
                                value: statistics.totalPlays
                                    .toLocaleString(),
                                icon: Activity,
                            },
                            {
                                label: "Skip rate",
                                value: formatPercentage(
                                    statistics.skipRate
                                ),
                                icon: SkipForward,
                            },
                            {
                                label: "Shuffle rate",
                                value: formatPercentage(
                                    statistics.shuffleRate
                                ),
                                icon: Shuffle,
                            },
                        ].map(({ label, value, icon: Icon }) => (
                            <DSCard key={label} padding="lg">
                                <div className="flex items-center justify-between">
                                    <DSTypography color="secondary">
                                        {label}
                                    </DSTypography>

                                    <Icon
                                        size={18}
                                        aria-hidden="true"
                                        className="text-secondary"
                                    />
                                </div>

                                <DSTypography
                                    variant="title"
                                    tabular
                                    className="mt-3"
                                >
                                    {value}
                                </DSTypography>
                            </DSCard>
                        ))}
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

                    <DSCard padding="lg">
                        <DSTypography variant="title2" as="h2">
                            Listening by hour
                        </DSTypography>

                        <DSTypography
                            color="secondary"
                            className="mb-6"
                        >
                            Peak listening time: {
                                statistics.mostActiveHour
                            }
                        </DSTypography>

                        <DistributionChart
                            data={statistics.hourlyDistribution}
                            metric={metric}
                        />
                    </DSCard>

                    <DSCard padding="lg">
                        <DSTypography variant="title2" as="h2">
                            Weekly distribution
                        </DSTypography>

                        <DSTypography
                            color="secondary"
                            className="mb-6"
                        >
                            Most time spent listening: {
                                statistics.mostActiveDay
                            }
                        </DSTypography>

                        <DistributionChart
                            data={statistics.weeklyDistribution}
                            metric={metric}
                            color="var(--ds-indigo)"
                        />
                    </DSCard>

                    <ActivityCalendar
                        activity={statistics.calendarActivity}
                    />
                </>
            )}
        </div>
    );
}