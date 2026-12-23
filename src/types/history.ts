import type { DateRange } from "./analytics";

export type HistorySource = "basic" | "extended" | "apple";

export type HistoryService = "spotify" | "apple";
export type HistoryServiceFilter = "all" | HistoryService;

export interface ListeningHistoryItem {
    id: string;
    source: HistorySource;

    trackName: string;
    artistName: string | null;
    // Spotify credits every play to the album's artist. Apple lists everyone on
    // the track, so this holds the artist whose album it is, when that is known.
    leadArtist?: string | null;
    albumName: string | null;
    spotifyUri: string | null;

    playedAt: string;
    msPlayed: number;

    skipped: boolean | null;
    shuffle: boolean | null;
}

export type HistoryFileStatus = "read" | "artists" | "no-music" | "invalid";

export interface HistoryFileReport {
    name: string;
    status: HistoryFileStatus;
    entries: number;
    skipped: number;
}

// Reading is measured in bytes and saving in entries.
export interface HistoryImportProgress {
    step: "reading" | "saving";
    done: number;
    total: number;
}

export interface HistoryImportResult {
    files: HistoryFileReport[];
    range: DateRange | null;
    missingArtists: number;
    imported: number;
    duplicates: number;
    skipped: number;
    total: number;
}
