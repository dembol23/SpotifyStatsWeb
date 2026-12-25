import test from "node:test";
import assert from "node:assert/strict";
import { demoCatalog } from "../src/services/demo/demoCatalog.ts";
import { createDemoHistory } from "../src/services/demo/demoHistory.ts";
import { createDemoLibrary } from "../src/services/demo/demoLibrary.ts";

const now = new Date(2026, 5, 15, 18, 30);

test("the demo catalog has no repeated or missing names", () => {
    const tracks = demoCatalog.flatMap(artist => artist.tracks);
    assert.equal(new Set(tracks.map(track => track.name)).size, tracks.length);
    assert.equal(new Set(tracks.map(track => track.albumName)).size, demoCatalog.length * 2);
    assert.ok(tracks.every(track => track.name && track.albumName && track.durationMs > 0));
});

test("the demo history is the same on every start and ends by now", () => {
    const items = createDemoHistory(now);
    assert.deepEqual(createDemoHistory(now), items);
    assert.equal(new Set(items.map(item => item.id)).size, items.length);
    assert.ok(items.every(item => new Date(item.playedAt) <= now));
    assert.ok(items.some(item => now - new Date(item.playedAt) < 2 * 86_400_000));
});

test("the demo history covers both services, skips and years of plays", () => {
    const items = createDemoHistory(now);
    assert.deepEqual(new Set(items.map(item => item.source)), new Set(["extended", "apple"]));
    assert.ok(items.some(item => item.skipped) && items.some(item => !item.skipped));
    assert.ok(items.length > 8_000 && items.length < 25_000);
});

test("demo songs never link to Spotify", () => {
    const library = createDemoLibrary(now);
    assert.equal(library.length, 96);
    assert.ok(library.every(({ track }) => track.external_urls.spotify === ""));
    assert.equal(new Set(library.map(item => item.added_at)).size, library.length);
});
