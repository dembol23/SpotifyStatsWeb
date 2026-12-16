import { AnalyticsResults } from "../../components/AnalyticsResults/AnalyticsResults";
import { useAnalyticsPeriod } from "../../hooks/useAnalyticsPeriod";
import { AnalyticsPeriodSelector } from "../../components/AnalyticsPeriodSelector/AnalyticsPeriodSelector";
import { useEffect, useState } from "react";
import { Music, UserRound, Disc3 } from "lucide-react";

import {
    DSCard,
    DSTypography,
    DSSegmentedControl,
    DSButton,
} from "../../design-system";

import { getHistoryRankings } from
    "../../services/history/historyAnalyticsService";

import { formatListeningTime } from
    "../../utils/formatListeningTime";

import type {
    AnalyticsPeriod,
    DateRange,
    RankingType,
    RankingMetric,
    HistoryRankings,
} from "../../types/analytics";

import { SpotifyRankings } from "./SpotifyRankings";
import { useSpotifyAuth } from "../../hooks/useSpotifyAuth";

const rankingIcons = {
    tracks: Music,
    artists: UserRound,
    albums: Disc3,
};

function ImportedRankings() {
    const [type, setType] =
        useState<RankingType>("artists");

    const { bounds, boundsError, period, setPeriod, range } = useAnalyticsPeriod();

    const [metric, setMetric] =
        useState<RankingMetric>("duration");

    const [snapshot, setSnapshot] = useState<{
        data: HistoryRankings;
        range: DateRange | null;
    } | null>(null);

    const rankings = snapshot?.data ?? null;
    const previousRange = snapshot && snapshot.range !== range ? snapshot.range : null;

    const [loadError, setError] =
        useState<string | null>(null);

    const error = boundsError ?? loadError;

    useEffect(() => {
        if (range === undefined) return;
        let active = true;

        getHistoryRankings(range, type)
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
                            : "Failed to load rankings"
                    );
                }
            });

        return () => {
            active = false;
        };
    }, [range, type]);

    function handleTypeChange(value: RankingType) {
        if (value === type) return;

        setSnapshot(null);
        setError(null);
        setType(value);
    }

    function handlePeriodChange(value: AnalyticsPeriod) {
        if (value === period) return;

        setError(null);
        setPeriod(value);
    }

    const items = rankings
        ? metric === "plays"
            ? rankings.byPlays
            : rankings.byDuration
        : [];

    const topItem = items[0];

    const Icon = rankingIcons[type];

    return (
        <div className="space-y-6">
            <AnalyticsPeriodSelector
                bounds={bounds}
                period={period}
                range={range}
                onChange={handlePeriodChange}
            />

            <div className="flex flex-wrap gap-3">
                <DSSegmentedControl<RankingType>
                    options={[
                        { value: "tracks", label: "Tracks" },
                        { value: "artists", label: "Artists" },
                        { value: "albums", label: "Albums" },
                    ]}
                    value={type}
                    onChange={handleTypeChange}
                    accessibilityLabel="Ranking type"
                />

                <DSSegmentedControl<RankingMetric>
                    options={[
                        { value: "duration", label: "Time" },
                        { value: "plays", label: "Plays" },
                    ]}
                    value={metric}
                    onChange={setMetric}
                    accessibilityLabel="Ranking metric"
                />
            </div>

            {error && (
                <p role="alert" className="text-danger">
                    {error}
                </p>
            )}

            {!rankings && !error && (
                <DSCard>
                    <p role="status">Loading rankings...</p>
                </DSCard>
            )}

            {rankings && !error && (
                <AnalyticsResults result={rankings} previousRange={previousRange}>
                    {rankings && items.length === 0 && (
                        <DSCard padding="lg">
                            <DSTypography variant="title2" as="h2">
                                No ranking data
                            </DSTypography>

                            <DSTypography color="secondary">
                                Import listening history or select
                                a different time range.
                            </DSTypography>
                        </DSCard>
                    )}

                    {topItem && (
                        <DSCard padding="lg">
                            <DSTypography color="secondary">
                                Most listened
                            </DSTypography>

                            <DSTypography variant="largeTitle">
                                {topItem.name}
                            </DSTypography>

                            {topItem.subtitle && (
                                <DSTypography color="secondary">
                                    {topItem.subtitle}
                                </DSTypography>
                            )}

                            <DSTypography
                                variant="title"
                                color="accent"
                                tabular
                                className="mt-4"
                            >
                                {metric === "duration"
                                    ? formatListeningTime(
                                        topItem.totalListeningMs
                                    )
                                    : `${topItem.playCount} plays`}
                            </DSTypography>
                        </DSCard>
                    )}

                    {items.length > 0 && (
                        <DSCard padding="none">
                            <ol className="divide-y divide-separator/40">
                                {items.map((item, index) => {
                                    const value = metric === "plays"
                                        ? item.playCount
                                        : item.totalListeningMs;

                                    const max = metric === "plays"
                                        ? items[0].playCount
                                        : items[0].totalListeningMs;

                                    return (
                                        <li
                                            key={item.id}
                                            className="flex items-center gap-3 p-4"
                                        >
                                            <DSTypography
                                                tabular
                                                color="secondary"
                                                className="w-6 shrink-0"
                                            >
                                                {index + 1}
                                            </DSTypography>

                                            <div className="flex size-11 shrink-0 items-center justify-center rounded-artwork bg-control">
                                                <Icon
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
                                                    {item.name}
                                                </DSTypography>

                                                {item.subtitle && (
                                                    <DSTypography
                                                        variant="footnote"
                                                        color="secondary"
                                                        className="truncate"
                                                    >
                                                        {item.subtitle}
                                                    </DSTypography>
                                                )}

                                                <div
                                                    aria-hidden="true"
                                                    className="mt-2 h-1 overflow-hidden rounded-full bg-control"
                                                >
                                                    <div
                                                        className="h-full rounded-full bg-accent"
                                                        style={{
                                                            width: `${value / max * 100}%`,
                                                        }}
                                                    />
                                                </div>
                                            </div>

                                            <div className="shrink-0 text-right">
                                                <DSTypography
                                                    variant="headline"
                                                    tabular
                                                >
                                                    {metric === "duration"
                                                        ? formatListeningTime(
                                                            item.totalListeningMs
                                                        )
                                                        : `${item.playCount} plays`}
                                                </DSTypography>

                                                <DSTypography
                                                    variant="footnote"
                                                    color="secondary"
                                                    tabular
                                                >
                                                    {metric === "duration"
                                                        ? `${item.playCount} plays`
                                                        : formatListeningTime(
                                                            item.totalListeningMs
                                                        )}
                                                </DSTypography>
                                            </div>
                                        </li>
                                    );
                                })}
                            </ol>
                        </DSCard>
                    )}

                    {rankings && (
                        <DSTypography
                            variant="footnote"
                            color="secondary"
                        >
                            Source: Imported listening history
                        </DSTypography>
                    )}
                </AnalyticsResults>
            )}

        </div>
    );
}

type RankingSource = "imported" | "spotify";

export function RankingsPage() {
    const [source, setSource] =
        useState<RankingSource>("imported");

    const {
        isAuthenticated,
        isLoading,
        login,
    } = useSpotifyAuth();

    return (
        <div className="space-y-6">
            <DSTypography variant="largeTitle" as="h1">
                Rankings
            </DSTypography>

            <DSSegmentedControl<RankingSource>
                options={[
                    {
                        value: "imported",
                        label: "Imported History",
                    },
                    {
                        value: "spotify",
                        label: "Spotify",
                    },
                ]}
                value={source}
                onChange={setSource}
                accessibilityLabel="Ranking data source"
            />

            {source === "imported" ? (
                <ImportedRankings />
            ) : isAuthenticated ? (
                <SpotifyRankings />
            ) : (
                <DSCard padding="lg">
                    <DSTypography variant="title2" as="h2">
                        Connect Spotify
                    </DSTypography>

                    <DSTypography
                        color="secondary"
                        className="mt-2"
                    >
                        Connect your account to explore
                        your Spotify rankings.
                    </DSTypography>

                    <DSButton
                        className="mt-4"
                        isLoading={isLoading}
                        onClick={login}
                    >
                        Connect with Spotify
                    </DSButton>
                </DSCard>
            )}
        </div>
    );
}
