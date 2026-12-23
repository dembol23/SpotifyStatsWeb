import { localDay } from "../../utils/analyticsRange";
import { toExportEntry } from "./historyExportFormat";
import { forEachHistory } from "./historyRepository";

export async function exportHistory(): Promise<File> {
    const entries: ReturnType<typeof toExportEntry>[] = [];

    await forEachHistory(item => {
        entries.push(toExportEntry(item));
    });

    return new File(
        [JSON.stringify(entries)],
        `listening-history-${localDay(new Date())}.json`,
        { type: "application/json" }
    );
}
