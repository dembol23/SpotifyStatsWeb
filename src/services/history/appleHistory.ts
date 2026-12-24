import type { ListeningHistoryItem } from "../../types/history";

// One stretch of playback. Apple starts a new one after every pause.
export interface AppleSegment {
    trackName: string;
    albumName: string | null;
    startedAt: number;
    endedAt: number;
    startPosition: number;
    endPosition: number;
    msPlayed: number;
    endReason: string;
    shuffle: boolean | null;
}

// The play history has no artists, but the daily summary does.
export interface AppleDailyTrack {
    day: string;
    hours: number[];
    description: string;
}

const maxPauseMs = 60 * 60 * 1000;
const positionToleranceMs = 3000;

// The end reasons that Apple's own daily summary counts as skips.
const skipReasons = new Set([
    "TRACK_SKIPPED_FORWARDS",
    "TRACK_SKIPPED_BACKWARDS",
    "MANUALLY_SELECTED_PLAYBACK_OF_A_DIFF_ITEM",
]);

export function createAppleItem(
    details: Omit<ListeningHistoryItem, "id" | "source" | "spotifyUri">
): ListeningHistoryItem {
    const { playedAt, trackName, albumName, msPlayed } = details;

    return {
        ...details,
        // The artist is left out, so adding it later updates the same entry.
        id: JSON.stringify(["apple", playedAt, trackName, albumName, msPlayed]),
        source: "apple",
        spotifyUri: null,
    };
}

function isResumed(previous: AppleSegment, next: AppleSegment) {
    return previous.trackName === next.trackName &&
        previous.albumName === next.albumName &&
        previous.endReason !== "NATURAL_END_OF_TRACK" &&
        next.startPosition > 0 &&
        Math.abs(next.startPosition - previous.endPosition) < positionToleranceMs &&
        next.startedAt - previous.endedAt < maxPauseMs;
}

export function joinResumedPlays(segments: AppleSegment[]): AppleSegment[] {
    const plays: AppleSegment[] = [];

    for (const segment of segments.toSorted((a, b) => a.startedAt - b.startedAt)) {
        const previous = plays.at(-1);

        if (previous && isResumed(previous, segment)) {
            previous.endedAt = Math.max(previous.endedAt, segment.endedAt);
            previous.endPosition = segment.endPosition;
            previous.msPlayed += segment.msPlayed;
            previous.endReason = segment.endReason;
            previous.shuffle = segment.shuffle ?? previous.shuffle;
        } else {
            plays.push({ ...segment });
        }
    }

    return plays;
}

function normalize(value: string) {
    return value.trim().toLowerCase();
}

function add(map: Map<string, Set<string>>, key: string, artist: string) {
    const artists = map.get(key);
    if (artists) artists.add(artist);
    else map.set(key, new Set([artist]));
}

function onlyOne(artists: Set<string> | undefined): string | null {
    return artists?.size === 1 ? [...artists][0] : null;
}

// Descriptions look like "Artist - Title". Either part can contain the separator,
// so a split counts only when it leaves a title from the play history.
function createArtistLookup(plays: AppleSegment[], dailyTracks: AppleDailyTrack[]) {
    const titles = new Set(plays.map(play => normalize(play.trackName)));
    const byHour = new Map<string, Set<string>>();
    const byTitle = new Map<string, Set<string>>();

    for (const { day, hours, description } of dailyTracks) {
        const parts = description.split(" - ");

        for (let index = 1; index < parts.length; index++) {
            const title = normalize(parts.slice(index).join(" - "));
            const artist = parts.slice(0, index).join(" - ").trim();
            if (!artist || !titles.has(title)) continue;

            add(byTitle, title, artist);
            for (const hour of hours) {
                add(byHour, JSON.stringify([day, hour, title]), artist);
            }
        }
    }

    return ({ trackName, startedAt }: AppleSegment) => {
        const title = normalize(trackName);
        // The summary's days and hours are in UTC.
        const start = new Date(startedAt);
        const day = start.toISOString().slice(0, 10).replaceAll("-", "");

        return onlyOne(byHour.get(JSON.stringify([day, start.getUTCHours(), title]))) ??
            onlyOne(byTitle.get(title));
    };
}

export function createAppleHistory(
    segments: AppleSegment[],
    dailyTracks: AppleDailyTrack[]
): ListeningHistoryItem[] {
    const plays = joinResumedPlays(segments);
    const findArtist = createArtistLookup(plays, dailyTracks);

    return plays.map(play => createAppleItem({
        trackName: play.trackName,
        artistName: findArtist(play),
        albumName: play.albumName,
        // Spotify saves when a play ended, so both histories do.
        playedAt: new Date(play.endedAt).toISOString(),
        msPlayed: play.msPlayed,
        skipped: skipReasons.has(play.endReason),
        shuffle: play.shuffle,
    }));
}
