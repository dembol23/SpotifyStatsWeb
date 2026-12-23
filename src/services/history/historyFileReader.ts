import type { DateRange } from "../../types/analytics";
import type {
    HistoryFileReport,
    HistoryFileStatus,
    ListeningHistoryItem,
} from "../../types/history";
import { localDay } from "../../utils/analyticsRange.ts";
import { parseHistory } from "./historyParser.ts";

// Every file is reported on its own, so a podcast-only or damaged file
// never discards the music found in the others.
export async function readHistoryFiles(
    files: File[],
    onProgress?: (done: number, total: number) => void
) {
    const items: ListeningHistoryItem[] = [];
    const reports: HistoryFileReport[] = [];
    let skipped = 0;
    let first: string | null = null;
    let last: string | null = null;

    onProgress?.(0, files.length);

    for (const file of files) {
        let status: HistoryFileStatus = "invalid";
        let entries = 0;
        let fileSkipped = 0;

        try {
            const result = parseHistory(JSON.parse(await file.text()));

            for (const item of result.items) {
                items.push(item);
                if (!first || item.playedAt < first) first = item.playedAt;
                if (!last || item.playedAt > last) last = item.playedAt;
            }

            entries = result.items.length;
            fileSkipped = result.skipped;
            status = entries > 0 ? "read" : "no-music";
        } catch {
            // Unreadable, not JSON, or not a list of plays: reported as invalid.
        }

        skipped += fileSkipped;
        reports.push({ name: file.name, status, entries, skipped: fileSkipped });
        onProgress?.(reports.length, files.length);
    }

    const range: DateRange | null = first && last
        ? { from: localDay(new Date(first)), to: localDay(new Date(last)) }
        : null;

    return { items, files: reports, skipped, range };
}
