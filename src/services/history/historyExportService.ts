import { localDay } from "../../utils/analyticsRange";
import { toSpotifyEntry } from "./historyExportFormat";
import { forEachHistory } from "./historyRepository";

export async function exportHistory(): Promise<File> {
    const entries: ReturnType<typeof toSpotifyEntry>[] = [];

    await forEachHistory(item => {
        entries.push(toSpotifyEntry(item));
    });

    return new File(
        [JSON.stringify(entries)],
        `listening-history-${localDay(new Date())}.json`,
        { type: "application/json" }
    );
}
