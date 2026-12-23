import type { DateRange } from "../../types/analytics";
import type {
    HistoryFileReport,
    HistoryFileStatus,
    ListeningHistoryItem,
} from "../../types/history";
import { localDay } from "../../utils/analyticsRange.ts";
import { readAppleFile } from "./appleFileReader.ts";
import { createAppleHistory } from "./appleHistory.ts";
import type { AppleDailyTrack, AppleSegment } from "./appleHistory";
import { parseHistory } from "./historyParser.ts";

// Every file is reported on its own, so a podcast-only or damaged file
// never discards the music found in the others.
export async function readHistoryFiles(
    files: File[],
    onProgress?: (done: number, total: number) => void
) {
    const items: ListeningHistoryItem[] = [];
    const reports: HistoryFileReport[] = [];
    const applePlays: { segments: AppleSegment[]; report: HistoryFileReport }[] = [];
    const dailyTracks: AppleDailyTrack[] = [];
    let skipped = 0;
    let first: string | null = null;
    let last: string | null = null;

    const totalBytes = files.reduce((sum, file) => sum + file.size, 0);
    let finishedBytes = 0;
    let percent = -1;

    function report(bytes: number) {
        const next = totalBytes > 0 ? Math.floor(bytes / totalBytes * 100) : 100;
        if (next === percent) return;
        percent = next;
        onProgress?.(bytes, totalBytes);
    }

    function addItems(added: ListeningHistoryItem[]) {
        for (const item of added) {
            items.push(item);
            if (!first || item.playedAt < first) first = item.playedAt;
            if (!last || item.playedAt > last) last = item.playedAt;
        }
    }

    report(0);

    for (const file of files) {
        let status: HistoryFileStatus = "invalid";
        let entries = 0;
        let fileSkipped = 0;
        let segments: AppleSegment[] | null = null;

        try {
            if (/\.csv$/i.test(file.name)) {
                const apple = await readAppleFile(
                    file,
                    bytes => report(finishedBytes + bytes)
                );

                if (apple.type === "plays") {
                    segments = apple.segments;
                    fileSkipped = apple.skipped;
                    status = segments.length > 0 ? "read" : "no-music";
                } else {
                    for (const track of apple.dailyTracks) dailyTracks.push(track);
                    status = "artists";
                }
            } else {
                const result = parseHistory(JSON.parse(await file.text()));

                addItems(result.items);
                entries = result.items.length;
                fileSkipped = result.skipped;
                status = entries > 0 ? "read" : "no-music";
            }
        } catch {
            // Unreadable, or not a list of plays: reported as invalid.
        }

        skipped += fileSkipped;
        reports.push({ name: file.name, status, entries, skipped: fileSkipped });
        if (segments) applePlays.push({ segments, report: reports.at(-1)! });

        finishedBytes += file.size;
        report(finishedBytes);
    }

    // The file with the artists can come after the plays, so they are matched last.
    for (const { segments, report } of applePlays) {
        const plays = createAppleHistory(segments, dailyTracks);
        addItems(plays);
        report.entries = plays.length;
    }

    const range: DateRange | null = first && last
        ? { from: localDay(new Date(first)), to: localDay(new Date(last)) }
        : null;

    const missingArtists = items.filter(item => item.artistName === null).length;

    return { items, files: reports, skipped, range, missingArtists };
}
