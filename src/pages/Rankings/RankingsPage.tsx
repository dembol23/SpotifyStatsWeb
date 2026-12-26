import { RankingList } from "../../components/RankingList/RankingList";
import { RankingLeader } from "../../components/RankingList/RankingLeader";
import { RankingArtwork } from "../../components/RankingList/RankingArtwork";
import { SpotifyAttribution } from "../../components/SpotifyAttribution/SpotifyAttribution";
import { AnalyticsResults } from "../../components/AnalyticsResults/AnalyticsResults";
import { useAnalyticsPeriod } from "../../hooks/useAnalyticsPeriod";
import { AnalyticsPeriodSelector } from "../../components/AnalyticsPeriodSelector/AnalyticsPeriodSelector";
import { HistoryServiceSelector } from "../../components/HistoryServiceSelector/HistoryServiceSelector";
import { useEffect, useState } from "react";

import {
    DSCard,
    DSTypography,
    DSSegmentedControl,
    DSButton,
} from "../../design-system";
import { DSSkeleton } from "../../design-system/components/DSSkeleton/DSSkeleton";

import { getHistoryRankings } from
    "../../services/history/historyAnalyticsService";

import { formatListeningTime } from
    "../../utils/formatListeningTime";

import type {
    AnalyticsPeriod,
    DateRange,
    RankingType,
    RankingItem,
    RankingMetric,
    HistoryRankings,
} from "../../types/analytics";
import type { HistoryServiceFilter } from "../../types/history";

import { SpotifyRankings } from "./SpotifyRankings";
import { isSpotifyConfigured } from "../../config/spotifyConfig";
import { isDemoMode } from "../../services/demo/demoMode";
import { useSpotifyAuth } from "../../hooks/useSpotifyAuth";
import { useRankingArtwork } from "../../hooks/useRankingArtwork";

const noItems: RankingItem[] = [];

function ImportedRankings() {
    const [type, setType] =
        useState<RankingType>("artists");

    const [selectedService, setSelectedService] = useState<HistoryServiceFilter>("all");
    const { bounds, boundsError, period, setPeriod, range, service, services } =
        useAnalyticsPeriod(selectedService);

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
    const loading = rankings === null && error === null;

    useEffect(() => {
        if (range === undefined) return;
        let active = true;

        getHistoryRankings(range, type, service)
            .then(result => {
                if (active) {
                    setError(null);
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
    }, [range, type, service]);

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
        : noItems;

    const topItem = items[0];

    const { isAuthenticated, isLoading: isConnecting, login } = useSpotifyAuth();
    const artwork = useRankingArtwork(type, items, isAuthenticated);
    const isDemo = isDemoMode();

    // Basic exports have no track IDs, so connecting Spotify can't add images.
    const hasTrackIds = items.some(item => item.trackUri);
    const hasArtwork = items.some(item => artwork.has(item.id));
    const topArtwork = topItem && artwork.get(topItem.id);

    return (
        <div className="space-y-6">
            <HistoryServiceSelector
                services={services}
                value={selectedService}
                onChange={setSelectedService}
            />

            <AnalyticsPeriodSelector
                loading={loading && bounds === undefined}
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

            {!error && (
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

                    {(loading || topItem) && (
                        <RankingLeader
                            loading={loading}
                            showSubtitle={type !== "artists"}
                            artwork={(isAuthenticated || isDemo) && (
                                topArtwork?.spotifyUrl ? (
                                    <a
                                        href={topArtwork.spotifyUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={`${topItem.name} – Open in Spotify`}
                                        className="shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                                    >
                                        <RankingArtwork type={type} imageUrl={topArtwork.imageUrl} size="lg" />
                                    </a>
                                ) : loading ? (
                                    <DSSkeleton className="size-28 shrink-0 sm:size-36" />
                                ) : (topArtwork || hasTrackIds) && (
                                    <RankingArtwork type={type} imageUrl={topArtwork?.imageUrl} size="lg" />
                                )
                            )}
                        >
                            {topItem && (
                                <>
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
                                </>
                            )}
                        </RankingLeader>
                    )}

                    {isSpotifyConfigured && !isAuthenticated && hasTrackIds && (
                        <div className="flex flex-wrap items-center gap-3">
                            <DSButton
                                size="sm"
                                variant="secondary"
                                isLoading={isConnecting}
                                onClick={login}
                            >
                                Connect Spotify
                            </DSButton>

                            <DSTypography variant="footnote" color="secondary">
                                Connect to see album covers and artist photos here.
                            </DSTypography>
                        </div>
                    )}

                    {(loading || items.length > 0) && (
                        <RankingList source="imported" loading={loading} showSubtitle={type !== "artists"}>
                            {items.map((item, index) => {
                                const value = metric === "plays"
                                    ? item.playCount
                                    : item.totalListeningMs;

                                const max = metric === "plays"
                                    ? items[0].playCount
                                    : items[0].totalListeningMs;

                                const image = artwork.get(item.id);

                                const content = (
                                    <>
                                        <DSTypography
                                            tabular
                                            color="secondary"
                                            className="w-6 shrink-0"
                                        >
                                            {index + 1}
                                        </DSTypography>

                                        <RankingArtwork type={type} imageUrl={image?.imageUrl} />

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
                                    </>
                                );

                                return (
                                    <li key={item.id}>
                                        {image?.spotifyUrl ? (
                                            <a
                                                href={image.spotifyUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="
                                                    flex items-center gap-3 p-4
                                                    rounded-control hover:bg-control/40
                                                    focus-visible:outline-2
                                                    focus-visible:outline-accent
                                                "
                                            >
                                                {content}
                                                <span className="sr-only">Open in Spotify</span>
                                            </a>
                                        ) : (
                                            <div className="flex items-center gap-3 p-4">
                                                {content}
                                            </div>
                                        )}
                                    </li>
                                );
                            })}
                        </RankingList>
                    )}

                    {rankings && (
                        <DSTypography
                            variant="footnote"
                            color="secondary"
                        >
                            {isDemo
                                ? "Source: Fictional demo data."
                                : "Source: Imported listening history"}
                            {hasArtwork && !isDemo && ". Images from Spotify."}
                        </DSTypography>
                    )}

                    {hasArtwork && !isDemo && <SpotifyAttribution />}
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

            {isSpotifyConfigured && !isDemoMode() && <DSSegmentedControl<RankingSource>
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
            />}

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
