import { parseHistory } from "./historyParser";
import { saveHistory } from "./historyRepository";

import type {
    ListeningHistoryItem,
    HistoryImportResult,
} from "../../types/history";

export async function importHistory(
    files: File[]
): Promise<HistoryImportResult> {
    if (files.length === 0) {
        throw new Error("No files selected");
    }

    const allItems: ListeningHistoryItem[] = [];
    let skipped = 0;

    for (const file of files) {
        try {
            const content = await file.text();

            const data: unknown = JSON.parse(content);

            const result = parseHistory(data);

            if (result.items.length === 0) {
                throw new Error("No valid music records");
            }

            for (const item of result.items) {
                allItems.push(item);
            }

            skipped += result.skipped;
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Unknown error";

            throw new Error(`${file.name}: ${message}`, {
                cause: error,
            });
        }
    }

    const result = await saveHistory(allItems);

    return {
        files: files.length,
        skipped,
        ...result,
    };
}