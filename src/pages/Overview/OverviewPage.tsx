import { AnalyticsResults } from "../../components/AnalyticsResults/AnalyticsResults";
import { DSStatCard } from "../../design-system/components/DSStatCard/DSStatCard";
import { useAnalyticsPeriod } from "../../hooks/useAnalyticsPeriod";
import { AnalyticsPeriodSelector } from "../../components/AnalyticsPeriodSelector/AnalyticsPeriodSelector";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Headphones, Music, Users } from "lucide-react";

import {
    DSCard,
    DSTypography,
} from "../../design-system";

import { ListeningSummary } from "../../components/ListeningActivityChart/ListeningSummary";
import { RecentActivity } from "../../components/RecentActivity/RecentActivity";

import { getHistoryOverview } from
    "../../services/history/historyAnalyticsService";

import type {
    AnalyticsPeriod,
    DateRange,
    HistoryOverview,
} from "../../types/analytics";

export function OverviewPage() {
    const { bounds, boundsError, period, setPeriod, range } = useAnalyticsPeriod();

    const [snapshot, setSnapshot] = useState<{
        data: HistoryOverview;
        range: DateRange | null;
    } | null>(null);

    const overview = snapshot?.data ?? null;
    const previousRange = snapshot && snapshot.range !== range ? snapshot.range : null;

    const [loadError, setError] =
        useState<string | null>(null);

    const error = boundsError ?? loadError;
    const loading = overview === null && error === null;

    useEffect(() => {
        if (range === undefined) return;
        let active = true;

        getHistoryOverview(range)
            .then(result => {
                if (active) {
                    setSnapshot({ data: result, range });
                }
            })
            .catch(error => {
                if (active) {
                    setSnapshot(null);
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
    }, [range]);

    function handlePeriodChange(value: AnalyticsPeriod) {
        if (value === period) return;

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
                <span className="sr-only" role="status">
                    {loading ? "Loading overview…" : ""}
                </span>
            </header>

            <AnalyticsPeriodSelector
                loading={loading && bounds === undefined}
                bounds={bounds}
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
                <AnalyticsResults result={overview} previousRange={previousRange}>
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

                    {(loading || (overview && overview.totalPlays > 0)) && (
                        <>
                            <ListeningSummary overview={overview} loading={loading} />
                            <div className="grid gap-4 sm:grid-cols-3">
                                <DSStatCard layout="compact" label="Total plays" icon={Headphones}
                                    value={overview?.totalPlays} loading={loading} />
                                <DSStatCard layout="compact" label="Unique tracks" icon={Music}
                                    value={overview?.uniqueTracks} loading={loading} />
                                <DSStatCard layout="compact" label="Unique artists" icon={Users}
                                    value={overview?.uniqueArtists} loading={loading} />
                            </div>
                            <RecentActivity items={overview?.recentHistory ?? []} loading={loading} />
                        </>
                    )}
                </AnalyticsResults>
            )}

        </div>
    );
}
