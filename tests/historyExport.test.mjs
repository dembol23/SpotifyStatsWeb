import test from "node:test";
import assert from "node:assert/strict";
import { parseHistory } from "../src/services/history/historyParser.ts";
import { toSpotifyEntry } from "../src/services/history/historyExportFormat.ts";

// Export the entries, then read them back the way the import page does.
const roundTrip = items =>
    parseHistory(JSON.parse(JSON.stringify(items.map(toSpotifyEntry))));

test("exported extended history imports back unchanged", () => {
    const { items } = parseHistory([
        {
            ts: "2024-05-02T10:00:00Z", ms_played: 1000,
            master_metadata_track_name: "Song “A”",
            master_metadata_album_artist_name: "Zażółć",
            master_metadata_album_album_name: "Album",
            spotify_track_uri: "spotify:track:a",
            skipped: false, shuffle: true,
        },
        {
            ts: "2015-05-02T10:00:00Z", ms_played: 0,
            master_metadata_track_name: "B",
            master_metadata_album_artist_name: "Artist",
            master_metadata_album_album_name: null,
            spotify_track_uri: null,
            skipped: null, shuffle: false,
        },
    ]);

    assert.equal(items.length, 2);
    assert.deepEqual(roundTrip(items), { items, skipped: 0 });
});

test("exported account data imports back unchanged", () => {
    const { items } = parseHistory([
        { endTime: "2024-05-02 10:00", artistName: "Artist", trackName: "A", msPlayed: 1000 },
        { endTime: "2024-05-02 10:03", artistName: "Artist", trackName: "B", msPlayed: 0 },
    ]);

    assert.equal(items.length, 2);
    assert.deepEqual(roundTrip(items), { items, skipped: 0 });
});

test("details missing from account data are left out, not guessed", () => {
    const { items } = parseHistory([
        { endTime: "2024-05-02 10:00", artistName: "Artist", trackName: "A", msPlayed: 1000 },
    ]);

    assert.deepEqual(toSpotifyEntry(items[0]), {
        endTime: "2024-05-02T10:00:00.000Z",
        artistName: "Artist",
        trackName: "A",
        msPlayed: 1000,
    });
});
