import { readFileSync, writeFileSync } from "node:fs";

const file = "src/App.tsx";
const original = readFileSync(file, "utf8");
const route = '<Route path="history" element={<HistoryPage />} />';
const history = /<Route\s+path=["']\/?history["']\s+element=\{\s*(?:<PlaceholderPage\b[^<>]*\/>|<HistoryPage\s*\/>)\s*\}\s*\/>/g;
const rankings = /^(\s*)<Route\s+path=["']\/?rankings["']\s+element=\{\s*<RankingsPage\s*\/>\s*\}\s*\/>/m;
const count = [...original.matchAll(/\bpath\s*=\s*["']\/?history["']/g)].length;
let updated = original;

if (count === 1 && original.match(history)?.length === 1) {
    updated = original.replace(history, route);
} else if (count === 0 && rankings.test(original)) {
    updated = original.replace(rankings, '$&\n$1' + route);
} else {
    throw Error("Unexpected routes. App.tsx was left unchanged. See History-setup.md.");
}

if (!/import\s*\{\s*HistoryPage\s*\}\s*from\s*["'].\/pages\/History\/HistoryPage["']/.test(updated)) {
    if (/\bHistoryPage\b/.test(original.replace(history, ""))) {
        throw Error("HistoryPage is already defined. App.tsx was left unchanged.");
    }
    updated = 'import { HistoryPage } from "./pages/History/HistoryPage";\n' + updated;
}
if (!updated.includes("<PlaceholderPage")) {
    updated = updated.replace(/^import\s*\{\s*PlaceholderPage\s*\}\s*from\s*["'].\/pages\/PlaceholderPage["'];?\r?\n/m, "");
}
if (updated !== original) writeFileSync(file, updated);
console.log("History route ready at /history");
