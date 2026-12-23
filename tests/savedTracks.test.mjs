import test from "node:test";
import assert from "node:assert/strict";
import { appendPage, selectTracks } from "../src/pages/Library/savedTracks.ts";

function song(id, title, artist, date) {
    return { added_at: date, track: {
        id, name: title, artists: [{ name: artist }], album: { name: "Midnight" },
        external_urls: { spotify: "https://open.spotify.com/track/" + id },
    } };
}
const a = song("a", "One", "Zed", "2024-01-02");
const b = song("b", "Two", "Alice", "2025-01-02");
const c = song("c", "Four", "Bob", null);
test("Pagination uses raw page size even with duplicates and unavailable tracks", () => {
    const page = appendPage([a], { items: [a, b, {track:null}, {track:{is_local:true}}], offset: 50, next: "next" });
    assert.deepEqual(page.items, [a,b]);
    assert.equal(page.next, 54);
    assert.equal(page.unavailable, 2);
    assert.equal(appendPage(page.items, {items:[c], offset:54, next:null}).next, null);
});
test("Search checks title, artist and album", () => {
    assert.deepEqual(selectTracks([a,b], "  oNe ", "title"), [a]);
    assert.deepEqual(selectTracks([a,b], "ALI", "title"), [b]);
    assert.deepEqual(selectTracks([a,b], "NIGHT", "title"), [a,b]);
    assert.deepEqual(selectTracks([a,b], "other", "title"), []);
});
test("Sorting preserves input order and puts missing dates last", () => {
    const data = [c,a,b];
    assert.deepEqual(selectTracks(data, "", "recent"), [b,a,c]);
    assert.deepEqual(selectTracks(data, "", "oldest"), [a,b,c]);
    assert.deepEqual(selectTracks(data, "", "artist"), [b,c,a]);
    assert.deepEqual(selectTracks(data, "", "title"), [c,a,b]);
    assert.deepEqual(data, [c,a,b]);
});
