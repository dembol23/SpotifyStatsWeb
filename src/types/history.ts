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

export interface HistoryImportResult {
    files: number;
    imported: number;
    duplicates: number;
    skipped: number;
    total: number;
}

export interface HistoryQuery {
    from?: string;
    to?: string;
    search?: string;
    limit?: number;
}