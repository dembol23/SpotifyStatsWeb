import type {
    ListeningHistoryItem,
} from "../../types/history";

function getString(value: unknown): string | null {
    return typeof value === "string" && value.trim()
        ? value
        : null;
}

function getBoolean(value: unknown): boolean | null {
    return typeof value === "boolean" ? value : null;
}

function normalizeDate(value: unknown): string | null {
    if (typeof value !== "string") {
        return null;
    }

    // Basic history uses UTC without a timezone suffix.
    const normalized =
        /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}(:\d{2})?$/.test(value)
            ? value.replace(" ", "T") + "Z"
            : value;

    if (!/(Z|[+-]\d{2}:\d{2})$/.test(normalized)) {
        return null;
    }

    const date = new Date(normalized);

    return Number.isNaN(date.getTime())
        ? null
        : date.toISOString();
}

function parseItem(
    raw: unknown
): ListeningHistoryItem | null {
    if (typeof raw !== "object" || raw === null) {
        return null;
    }

    const item = raw as Record<string, unknown>;

    const isExtended = "ts" in item && "ms_played" in item;

    const isBasic =
        "endTime" in item && "msPlayed" in item;

    if (!isExtended && !isBasic) {
        return null;
    }

    const source = isExtended ? "extended" : "basic";

    const trackName = getString(
        isExtended
            ? item.master_metadata_track_name
            : item.trackName
    );

    const artistName = getString(
        isExtended
            ? item.master_metadata_album_artist_name
            : item.artistName
    );

    const playedAt = normalizeDate(
        isExtended ? item.ts : item.endTime
    );

    const msPlayed =
        isExtended ? item.ms_played : item.msPlayed;

    if (
        !trackName ||
        !artistName ||
        !playedAt ||
        typeof msPlayed !== "number" ||
        !Number.isSafeInteger(msPlayed) ||
        msPlayed < 0
    ) {
        return null;
    }

    const spotifyUri = getString(item.spotify_track_uri);

    const id = JSON.stringify([
        source,
        playedAt,
        spotifyUri ?? [trackName, artistName],
        msPlayed,
    ]);

    return {
        id,
        source,
        trackName,
        artistName,
        playedAt,
        msPlayed,
        spotifyUri,

        albumName: getString(
            item.master_metadata_album_album_name
        ),

        skipped: getBoolean(item.skipped),
        shuffle: getBoolean(item.shuffle),
    };
}

export function parseHistory(data: unknown) {
    if (!Array.isArray(data)) {
        throw new Error("Invalid Spotify history format");
    }

    const items: ListeningHistoryItem[] = [];
    let skipped = 0;

    for (const raw of data) {
        const item = parseItem(raw);

        if (item) {
            items.push(item);
        } else {
            skipped++;
        }
    }

    return { items, skipped };
}