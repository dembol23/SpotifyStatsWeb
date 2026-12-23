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

// "A, B & C" gives "A", "A, B" and "A, B & C".
function leadingNames(artist: string): string[] {
    return [
        ...Array.from(artist.matchAll(/, | & /g), match => artist.slice(0, match.index)),
        artist,
    ];
}

// Finds the name that most artist credits on an album begin with. An album with
// a single credit says nothing about it, so duos keep their full name.
function findLeadArtists(credits: Set<string>): Map<string, string> {
    const counts = new Map<string, number>();

    for (const credit of credits) {
        for (const name of leadingNames(credit)) {
            counts.set(name, (counts.get(name) ?? 0) + 1);
        }
    }

    const leads = new Map<string, string>();

    for (const credit of credits) {
        const lead = leadingNames(credit).reduce((best, name) =>
            counts.get(name)! >= counts.get(best)! ? name : best
        );

        if (counts.get(lead)! > 1) leads.set(credit, lead);
    }

    return leads;
}

export function createAppleHistory(
    segments: AppleSegment[],
    dailyTracks: AppleDailyTrack[]
): ListeningHistoryItem[] {
    const plays = joinResumedPlays(segments);
    const findArtist = createArtistLookup(plays, dailyTracks);
    const credited = plays.map(play => ({ play, artistName: findArtist(play) }));
    const credits = new Map<string, Set<string>>();

    for (const { play, artistName } of credited) {
        if (play.albumName && artistName) add(credits, play.albumName, artistName);
    }

    const leads = new Map(
        Array.from(credits, ([album, artists]) => [album, findLeadArtists(artists)])
    );

    return credited.map(({ play, artistName }) => createAppleItem({
        trackName: play.trackName,
        artistName,
        leadArtist: play.albumName && artistName
            ? leads.get(play.albumName)?.get(artistName) ?? null
            : null,
        albumName: play.albumName,
        // Spotify saves when a play ended, so both histories do.
        playedAt: new Date(play.endedAt).toISOString(),
        msPlayed: play.msPlayed,
        skipped: skipReasons.has(play.endReason),
        shuffle: play.shuffle,
    }));
}
