import type { AppleDailyTrack, AppleSegment } from "./appleHistory";
import { createCsvParser } from "./csvParser.ts";

export type AppleFile =
    | { type: "plays"; segments: AppleSegment[]; skipped: number }
    | { type: "artists"; dailyTracks: AppleDailyTrack[] };

// Only these columns are read. The files also hold IP addresses, locations and
// device details, which must never reach the saved history.
const playColumns = [
    "Event Type",
    "Media Type",
    "Song Name",
    "Album Name",
    "Event Start Timestamp",
    "Event End Timestamp",
    "Start Position In Milliseconds",
    "End Position In Milliseconds",
    "Play Duration Milliseconds",
    "Media Duration In Milliseconds",
    "End Reason Type",
    "Shuffle Play",
] as const;

// A few records claim hours of listening to a song of three minutes.
const maxExcessMs = 5000;

const dailyColumns = ["Date Played", "Hours", "Track Description"] as const;

type Row<T extends string> = Record<T, string>;

function createRowReader<T extends string>(header: string[], columns: readonly T[]) {
    const indexes = columns.map(column => [column, header.indexOf(column)] as const);
    if (indexes.some(([, index]) => index === -1)) return null;

    return (fields: string[]) => Object.fromEntries(
        indexes.map(([column, index]) => [column, fields[index] ?? ""])
    ) as Row<T>;
}

// Text cut from a chunk keeps the whole chunk in memory. Copying each different
// value once lets the browser free the rest of the file.
function createTextStore() {
    const values = new Map<string, string>();

    return (value: string): string => {
        const known = values.get(value);
        if (known !== undefined) return known;

        const copy = JSON.parse(JSON.stringify(value)) as string;
        values.set(copy, copy);
        return copy;
    };
}

function readShuffle(value: string): boolean | null {
    if (value === "SHUFFLE_ON") return true;
    return value === "SHUFFLE_OFF" ? false : null;
}

function readSegment(
    row: Row<typeof playColumns[number]>,
    keep: (value: string) => string
): AppleSegment | null {
    const startedAt = Date.parse(row["Event Start Timestamp"]);
    const endedAt = Date.parse(row["Event End Timestamp"]);
    const msPlayed = Number(row["Play Duration Milliseconds"]);
    const songLength = Number(row["Media Duration In Milliseconds"]);

    if (
        row["Media Type"] !== "AUDIO" ||
        !row["Song Name"].trim() ||
        Number.isNaN(startedAt) ||
        Number.isNaN(endedAt) ||
        !Number.isSafeInteger(msPlayed) ||
        msPlayed <= 0 ||
        (songLength > 0 && msPlayed > songLength + maxExcessMs)
    ) {
        return null;
    }

    return {
        trackName: keep(row["Song Name"]),
        albumName: keep(row["Album Name"]).trim() || null,
        startedAt,
        endedAt,
        startPosition: Number(row["Start Position In Milliseconds"]),
        endPosition: Number(row["End Position In Milliseconds"]),
        msPlayed,
        endReason: keep(row["End Reason Type"]),
        shuffle: readShuffle(row["Shuffle Play"]),
    };
}

export async function readAppleFile(
    file: File,
    onProgress?: (bytes: number) => void
): Promise<AppleFile> {
    const keep = createTextStore();
    let result: AppleFile | null = null;
    let readRow: ((fields: string[]) => void) | null = null;

    function readHeader(header: string[]) {
        const toPlay = createRowReader(header, playColumns);
        const toDailyTrack = createRowReader(header, dailyColumns);

        if (toPlay) {
            const plays = { type: "plays" as const, segments: [] as AppleSegment[], skipped: 0 };
            result = plays;
            readRow = fields => {
                const row = toPlay(fields);
                // Starting a song and showing lyrics are separate events, not plays.
                if (row["Event Type"] !== "PLAY_END") return;

                const segment = readSegment(row, keep);
                if (segment) plays.segments.push(segment);
                else plays.skipped++;
            };
        } else if (toDailyTrack) {
            const dailyTracks: AppleDailyTrack[] = [];
            result = { type: "artists", dailyTracks };
            readRow = fields => {
                const row = toDailyTrack(fields);
                dailyTracks.push({
                    day: keep(row["Date Played"]),
                    hours: row.Hours.split(",").map(Number),
                    description: keep(row["Track Description"]),
                });
            };
        } else {
            throw new Error("Not an Apple Music history file");
        }
    }

    const parser = createCsvParser(fields => {
        if (readRow) readRow(fields);
        else readHeader(fields);
    });

    const reader = file.stream().getReader();
    const decoder = new TextDecoder();
    let bytes = 0;

    try {
        for (;;) {
            const { done, value } = await reader.read();
            if (done) break;

            parser.push(decoder.decode(value, { stream: true }));
            bytes += value.byteLength;
            onProgress?.(bytes);
        }

        parser.push(decoder.decode());
        parser.end();
    } catch (error) {
        await reader.cancel();
        throw error;
    }

    if (!result) throw new Error("Empty file");
    return result;
}
