import { useEffect, useState } from "react";
import { Music, UserRound, ExternalLink } from "lucide-react";

import {
    DSCard,
    DSTypography,
    DSSegmentedControl,
} from "../../design-system";

import {
    getTopArtists,
    getTopTracks,
} from "../../services/spotify/spotifyUserService";

import type { SpotifyTimeRange } from "../../types/spotify";

import { SpotifyAttribution } from "../../components/SpotifyAttribution/SpotifyAttribution";

type SpotifyRankingType = "artists" | "tracks";

interface SpotifyRankingItem {
    id: string;
    name: string;
    subtitle?: string;
    imageUrl?: string;
    spotifyUrl: string;
}

async function loadRankings(
    type: SpotifyRankingType,
    period: SpotifyTimeRange
): Promise<SpotifyRankingItem[]> {
    if (type === "artists") {
        const response = await getTopArtists(period, 20);

        return response.items.map(artist => ({
            id: artist.id,
            name: artist.name,
            imageUrl: artist.images[0]?.url,
            spotifyUrl: artist.external_urls.spotify,
        }));
    }

    const response = await getTopTracks(period, 20);

    return response.items.map(track => ({
        id: track.id,
        name: track.name,
        subtitle: track.artists
            .map(artist => artist.name)
            .join(", "),
        imageUrl: track.album.images[0]?.url,
        spotifyUrl: track.external_urls.spotify,
    }));
}

export function SpotifyRankings() {
    const [type, setType] =
        useState<SpotifyRankingType>("artists");

    const [period, setPeriod] =
        useState<SpotifyTimeRange>("medium_term");

    const [items, setItems] =
        useState<SpotifyRankingItem[] | null>(null);

    const [error, setError] =
        useState<string | null>(null);

    useEffect(() => {
        let active = true;

        loadRankings(type, period)
            .then(result => {
                if (active) {
                    setItems(result);
                }
            })
            .catch(error => {
                if (active) {
                    setError(
                        error instanceof Error
                            ? error.message
                            : "Failed to load Spotify rankings"
                    );
                }
            });

        return () => {
            active = false;
        };
    }, [type, period]);

    function handleTypeChange(value: SpotifyRankingType) {
        if (value === type) return;

        setItems(null);
        setError(null);
        setType(value);
    }

    function handlePeriodChange(value: SpotifyTimeRange) {
        if (value === period) return;

        setItems(null);
        setError(null);
        setPeriod(value);
    }

    const Icon = type === "artists" ? UserRound : Music;

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap gap-3">
                <DSSegmentedControl<SpotifyRankingType>
                    options={[
                        { value: "tracks", label: "Tracks" },
                        { value: "artists", label: "Artists" },
                    ]}
                    value={type}
                    onChange={handleTypeChange}
                    accessibilityLabel="Spotify ranking type"
                />

                <DSSegmentedControl<SpotifyTimeRange>
                    options={[
                        { value: "short_term", label: "4 weeks" },
                        { value: "medium_term", label: "6 months" },
                        { value: "long_term", label: "12 months" },
                    ]}
                    value={period}
                    onChange={handlePeriodChange}
                    accessibilityLabel="Spotify ranking period"
                />
            </div>

            {error && (
                <p role="alert" className="text-danger">
                    {error}
                </p>
            )}

            {!items && !error && (
                <DSCard>
                    <p role="status">Loading Spotify rankings...</p>
                </DSCard>
            )}

            {items?.length === 0 && (
                <DSCard>
                    <DSTypography color="secondary">
                        No ranking data available.
                    </DSTypography>
                </DSCard>
            )}

            {items && items.length > 0 && (
                <DSCard padding="none">
                    <ol className="divide-y divide-separator/40">
                        {items.map((item, index) => (
                            <li key={item.id}>
                                <a
                                    href={item.spotifyUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="
                                        flex items-center gap-4 p-4
                                        rounded-control hover:bg-control/40
                                        focus-visible:outline-2
                                        focus-visible:outline-accent
                                    "
                                    aria-label={`${item.name}${item.subtitle ? `, ${item.subtitle}` : ""} – Open in Spotify`}
                                >
                                    <DSTypography
                                        tabular
                                        color="secondary"
                                        className="w-6 shrink-0"
                                    >
                                        {index + 1}
                                    </DSTypography>

                                    {item.imageUrl ? (
                                        <img
                                            src={item.imageUrl}
                                            alt=""
                                            loading="lazy"
                                            className="
                                                size-14 shrink-0
                                                rounded-sm md:rounded-control
                                                object-contain
                                            "
                                        />
                                    ) : (
                                        <div className="
                                            flex size-14 shrink-0
                                            items-center justify-center
                                            rounded-control bg-control
                                        ">
                                            <Icon
                                                size={22}
                                                aria-hidden="true"
                                                className="text-secondary"
                                            />
                                        </div>
                                    )}

                                    <div className="min-w-0 flex-1">
                                        <DSTypography
                                            variant="headline"
                                            className="wrap-break-word"
                                        >
                                            {item.name}
                                        </DSTypography>

                                        {item.subtitle && (
                                            <DSTypography
                                                color="secondary"
                                                variant="footnote"
                                            >
                                                {item.subtitle}
                                            </DSTypography>
                                        )}
                                    </div>

                                    <ExternalLink
                                        size={16}
                                        aria-hidden="true"
                                        className="shrink-0 text-secondary"
                                    />
                                </a>
                            </li>
                        ))}
                    </ol>
                </DSCard>
            )}
            {items && items.length > 0 && <SpotifyAttribution />}
        </div>
    );
}