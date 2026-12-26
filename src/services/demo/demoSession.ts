import { clearHistory, saveHistory } from "../history/historyRepository";
import { createDemoHistory } from "./demoHistory";
import { setDemoMode } from "./demoMode";

export async function startDemo(): Promise<void> {
    // Must come first: from here on the repository uses the demo's own database.
    setDemoMode(true);

    try {
        await clearHistory();
        await saveHistory(createDemoHistory(new Date()));
    } catch (error) {
        setDemoMode(false);
        throw error;
    }
}

export async function leaveDemo(path = "/"): Promise<void> {
    try {
        await clearHistory();
    } finally {
        setDemoMode(false);
        // A full load drops everything the demo kept in memory.
        window.location.assign(import.meta.env.BASE_URL + path.slice(1));
    }
}
