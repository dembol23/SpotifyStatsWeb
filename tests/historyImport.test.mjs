import test from "node:test";
import assert from "node:assert/strict";
import { readHistoryFiles } from "../src/services/history/historyFileReader.ts";

const song = (ts, name = "Song") => ({
    ts, ms_played: 1000,
    master_metadata_track_name: name,
    master_metadata_album_artist_name: "Artist",
    spotify_track_uri: "spotify:track:" + name,
});
const podcast = {
    ts: "2024-05-01T10:00:00Z", ms_played: 5000,
    master_metadata_track_name: null,
    master_metadata_album_artist_name: null,
    episode_name: "Episode", spotify_track_uri: null,
};
const file = (name, content) => new File(
    [typeof content === "string" ? content : JSON.stringify(content)], name);

test("a podcast-only file does not cancel the other files", async () => {
    const { items, files, skipped } = await readHistoryFiles([
        file("a.json", [song("2024-05-02T10:00:00Z", "A")]),
        file("podcasts.json", [podcast, podcast]),
        file("b.json", [song("2024-05-03T10:00:00Z", "B"), podcast]),
    ]);

    assert.deepEqual(items.map(item => item.trackName), ["A", "B"]);
    assert.equal(skipped, 3);
    assert.deepEqual(files, [
        { name: "a.json", status: "read", entries: 1, skipped: 0 },
        { name: "podcasts.json", status: "no-music", entries: 0, skipped: 2 },
        { name: "b.json", status: "read", entries: 1, skipped: 1 },
    ]);
});

test("broken and unrelated files are reported and the rest is read", async () => {
    const { items, files } = await readHistoryFiles([
        file("broken.json", "[{"),
        file("Playlist1.json", { playlists: [] }),
        file("a.json", [song("2024-05-02T10:00:00Z")]),
    ]);

    assert.equal(items.length, 1);
    assert.deepEqual(files.map(entry => entry.status), ["invalid", "invalid", "read"]);
});

test("files without any music give an empty result instead of an error", async () => {
    const { items, range } = await readHistoryFiles([file("podcasts.json", [podcast])]);

    assert.deepEqual(items, []);
    assert.equal(range, null);
});

test("the range covers all files, whatever their order", async () => {
    const { range } = await readHistoryFiles([
        file("b.json", [song("2024-05-03T12:00:00Z")]),
        file("a.json", [song("2021-01-02T12:00:00Z"), song("2020-01-02T12:00:00Z")]),
    ]);

    assert.deepEqual(range, { from: "2020-01-02", to: "2024-05-03" });
});

test("progress is reported in bytes", async () => {
    const files = [file("a.json", [song("2024-05-02T10:00:00Z")]), file("b.json", "{")];
    const steps = [];
    await readHistoryFiles(files, (done, total) => steps.push([done, total]));

    const total = files[0].size + files[1].size;
    assert.deepEqual(steps, [[0, total], [files[0].size, total], [total, total]]);
});
