import type { DateRange } from "./analytics";

export type HistorySource = "basic" | "extended";

export interface ListeningHistoryItem {
    id: string;
    source: HistorySource;

    trackName: string;
    artistName: string;
    albumName: string | null;
    spotifyUri: string | null;

    playedAt: string;
    msPlayed: number;

    skipped: boolean | null;
    shuffle: boolean | null;
}

export type HistoryFileStatus = "read" | "no-music" | "invalid";

export interface HistoryFileReport {
    name: string;
    status: HistoryFileStatus;
    entries: number;
    skipped: number;
}

export interface HistoryImportProgress {
    step: "reading" | "saving";
    done: number;
    total: number;
}

export interface HistoryImportResult {
    files: HistoryFileReport[];
    range: DateRange | null;
    imported: number;
    duplicates: number;
    skipped: number;
    total: number;
}
