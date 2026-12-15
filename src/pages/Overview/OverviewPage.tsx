import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Clock, Headphones, Music, Users } from "lucide-react";

import {
    DSCard,
    DSTypography,
    DSSegmentedControl,
} from "../../design-system";

import { ListeningActivityChart } from
    "../../components/ListeningActivityChart/ListeningActivityChart";

import { getHistoryOverview } from
    "../../services/history/historyAnalyticsService";

import type {
    AnalyticsPeriod,
    HistoryOverview,
} from "../../types/analytics";

function formatListeningTime(ms: number): string {
    const totalMinutes = Math.floor(ms / 60_000);

    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    return `${hours}h ${minutes}m`;
}

export function OverviewPage() {
    const [period, setPeriod] =
        useState<AnalyticsPeriod>("all");

    const [overview, setOverview] =
        useState<HistoryOverview | null>(null);

    const [error, setError] =
        useState<string | null>(null);

    useEffect(() => {
        let active = true;

        getHistoryOverview(period)
            .then(result => {
                if (active) {
                    setOverview(result);
                }
            })
            .catch(error => {
                if (active) {
                    setError(
                        error instanceof Error
                            ? error.message
                            : "Failed to load overview"
                    );
                }
            });

        return () => {
            active = false;
        };
    }, [period]);

    function handlePeriodChange(value: AnalyticsPeriod) {
        if (value === period) return;

        setOverview(null);
        setError(null);
        setPeriod(value);
    }

    return (
        <div className="space-y-6">
            <header>
                <DSTypography variant="largeTitle" as="h1">
                    Overview
                </DSTypography>

                <DSTypography color="secondary">
                    Your listening activity at a glance.
                </DSTypography>
            </header>

            <DSSegmentedControl<AnalyticsPeriod>
                options={[
                    { value: "week", label: "7 days" },
                    { value: "month", label: "30 days" },
                    { value: "all", label: "All time" },
                ]}
                value={period}
                onChange={handlePeriodChange}
                accessibilityLabel="Listening period"
            />

            {error && (
                <p role="alert" className="text-danger">
                    {error}
                </p>
            )}

            {!overview && !error && (
                <DSCard>
                    <DSTypography
                        role="status"
                        color="secondary"
                    >
                        Loading listening history...
                    </DSTypography>
                </DSCard>
            )}

            {overview && overview.totalPlays === 0 && (
                <DSCard padding="lg">
                    <DSTypography variant="title2" as="h2">
                        No listening data
                    </DSTypography>

                    <DSTypography
                        color="secondary"
                        className="mt-2"
                    >
                        Import your Spotify listening history
                        or select a different time range.
                    </DSTypography>

                    <Link
                        to="/import-history"
                        className="mt-4 inline-block text-accent underline"
                    >
                        Import history
                    </Link>
                </DSCard>
            )}

            {overview && overview.totalPlays > 0 && (
                <>
                    <DSCard padding="lg">
                        <div className="flex items-center justify-between">
                            <DSTypography color="secondary">
                                Total listening time
                            </DSTypography>

                            <Clock
                                size={20}
                                aria-hidden="true"
                                className="text-secondary"
                            />
                        </div>

                        <DSTypography
                            variant="largeTitle"
                            tabular
                            className="mt-2"
                        >
                            {formatListeningTime(
                                overview.totalListeningMs
                            )}
                        </DSTypography>

                        <div className="mt-6">
                            <ListeningActivityChart
                                data={overview.activity}
                            />
                        </div>

                        <DSTypography
                            variant="footnote"
                            color="secondary"
                        >
                            Imported listening history
                        </DSTypography>
                    </DSCard>

                    <div className="grid gap-4 sm:grid-cols-3">
                        {[
                            {
                                label: "Total plays",
                                value: overview.totalPlays,
                                icon: Headphones,
                            },
                            {
                                label: "Unique tracks",
                                value: overview.uniqueTracks,
                                icon: Music,
                            },
                            {
                                label: "Unique artists",
                                value: overview.uniqueArtists,
                                icon: Users,
                            },
                        ].map(({ label, value, icon: Icon }) => (
                            <DSCard key={label}>
                                <Icon
                                    size={20}
                                    aria-hidden="true"
                                    className="mb-3 text-secondary"
                                />

                                <DSTypography color="secondary">
                                    {label}
                                </DSTypography>

                                <DSTypography variant="title" tabular>
                                    {value.toLocaleString()}
                                </DSTypography>
                            </DSCard>
                        ))}
                    </div>

                    <DSCard padding="lg">
                        <DSTypography
                            variant="title2"
                            as="h2"
                            className="mb-4"
                        >
                            Recent listening activity
                        </DSTypography>

                        <div className="divide-y divide-separator/40">
                            {overview.recentHistory.map(item => (
                                <div
                                    key={item.id}
                                    className="flex items-center gap-3 py-3"
                                >
                                    <div className="flex size-11 shrink-0 items-center justify-center rounded-artwork bg-control">
                                        <Music
                                            size={20}
                                            aria-hidden="true"
                                            className="text-secondary"
                                        />
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <DSTypography
                                            variant="headline"
                                            className="truncate"
                                        >
                                            {item.trackName}
                                        </DSTypography>

                                        <DSTypography
                                            variant="footnote"
                                            color="secondary"
                                            className="truncate"
                                        >
                                            {item.artistName}
                                        </DSTypography>
                                    </div>

                                    <DSTypography
                                        variant="footnote"
                                        color="secondary"
                                        tabular
                                    >
                                        {formatListeningTime(item.msPlayed)}
                                    </DSTypography>
                                </div>
                            ))}
                        </div>
                    </DSCard>
                </>
            )}
        </div>
    );
}