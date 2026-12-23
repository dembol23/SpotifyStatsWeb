import { readHistoryFiles } from "./historyFileReader";
import { getHistoryCount, saveHistory } from "./historyRepository";

import type {
    HistoryImportProgress,
    HistoryImportResult,
} from "../../types/history";

export async function importHistory(
    files: File[],
    onProgress?: (progress: HistoryImportProgress) => void
): Promise<HistoryImportResult> {
    if (files.length === 0) {
        throw new Error("No files selected");
    }

    const { items, ...summary } = await readHistoryFiles(
        files,
        (done, total) => onProgress?.({ step: "reading", done, total })
    );

    const saved = items.length > 0
        ? await saveHistory(
            items,
            (done, total) => onProgress?.({ step: "saving", done, total })
        )
        : { imported: 0, duplicates: 0, total: await getHistoryCount() };

    return { ...summary, ...saved };
}
