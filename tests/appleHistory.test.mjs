import test from "node:test";
import assert from "node:assert/strict";
import { createCsvParser } from "../src/services/history/csvParser.ts";
import { readHistoryFiles } from "../src/services/history/historyFileReader.ts";
import { toExportEntry } from "../src/services/history/historyExportFormat.ts";
import { parseHistory } from "../src/services/history/historyParser.ts";
import { artistKey, trackKey } from "../src/services/history/historyGrouping.ts";

const quote = value => `"${String(value).replaceAll("\"", "\"\"")}"`;
const csv = rows => "\uFEFF" + [Object.keys(rows[0]), ...rows.map(Object.values)]
    .map(row => row.map(quote).join(",")).join("\r\n");

// All data is made up. The column names come from Apple's export.
const at = (time, seconds = 0) => new Date(Date.parse(`2024-05-02T${time}Z`) + seconds * 1000).toISOString();
const play = (song, start, seconds, details = {}) => ({
    "Client IP Address": "192.0.2.1",
    "Album Name": "Album",
    "End Position In Milliseconds": seconds * 1000,
    "End Reason Type": "NATURAL_END_OF_TRACK",
    "Event End Timestamp": at(start, seconds),
    "Event Start Timestamp": at(start),
    "Event Type": "PLAY_END",
    "Media Type": "AUDIO",
    "Media Duration In Milliseconds": 240000,
    "Play Duration Milliseconds": seconds * 1000,
    "Shuffle Play": "SHUFFLE_OFF",
    "Song Name": song,
    "Start Position In Milliseconds": 0,
    ...details,
});
const daily = (description, hours = "10", day = "20240502") => ({
    "Date Played": day, "Hours": hours, "Track Description": description,
});
const plays = rows => new File([csv(rows)], "Apple Music Play Activity.csv");
const summary = rows => new File([csv(rows)], "Apple Music - Play History Daily Tracks.csv");
const read = async (...files) => (await readHistoryFiles(files)).items;

function parseIn(text, size) {
    const rows = [];
    const parser = createCsvParser(row => rows.push(row));
    for (let i = 0; i < text.length; i += size) parser.push(text.slice(i, i + size));
    parser.end();
    return rows;
}

test("CSV gives the same rows wherever the file is cut", () => {
    const text = "a,b,c\r\n\"x, \"\"y\"\"\",\"two\r\nlines\",\n,\"\",last";
    for (let size = 1; size <= text.length; size++) {
        assert.deepEqual(parseIn(text, size), [
            ["a", "b", "c"], ["x, \"y\"", "two\r\nlines", ""], ["", "", "last"],
        ]);
    }
    assert.throws(() => parseIn("a,\"b", 2));
});

test("a play keeps its details and nothing personal", async () => {
    const [item] = await read(
        plays([play("Song", "10:00:00", 180, { "Shuffle Play": "SHUFFLE_ON" })]),
        summary([daily("Artist - Song")]),
    );

    assert.deepEqual(item, {
        id: JSON.stringify(["apple", at("10:03:00"), "Song", "Album", 180000]),
        source: "apple", spotifyUri: null,
        trackName: "Song", artistName: "Artist", leadArtist: null, albumName: "Album",
        playedAt: at("10:03:00"), msPlayed: 180000, skipped: false, shuffle: true,
    });
});

test("only finished audio with a title and a length counts as a play", async () => {
    const { items, files, skipped } = await readHistoryFiles([plays([
        play("Song", "10:00:00", 180),
        play("Song", "10:00:00", 0, { "Event Type": "PLAY_START" }),
        play("Song", "10:01:00", 9, { "Event Type": "LYRIC_DISPLAY" }),
        play("Song", "10:10:00", 0),
        play("Song", "10:20:00", -5),
        play("", "10:30:00", 60),
        play("Clip", "10:40:00", 60, { "Media Type": "VIDEO" }),
        play("Song", "10:50:00", 57600),
    ])]);

    assert.equal(items.length, 1);
    assert.equal(skipped, 5);
    assert.deepEqual(files.map(({ status, entries }) => [status, entries]), [["read", 1]]);
});

test("a song resumed after a pause is one play", async () => {
    const paused = { "End Reason Type": "PLAYBACK_MANUALLY_PAUSED" };
    const resumed = {
        "Start Position In Milliseconds": 60000, "End Position In Milliseconds": 100000,
        "End Reason Type": "TRACK_SKIPPED_FORWARDS",
    };
    const joined = await read(plays([
        play("Song", "10:05:00", 40, resumed),
        play("Song", "10:00:00", 60, paused),
    ]));

    assert.equal(joined.length, 1);
    assert.equal(joined[0].msPlayed, 100000);
    assert.equal(joined[0].playedAt, at("10:05:40"));
    assert.equal(joined[0].skipped, true);

    const separate = await read(plays([
        play("Song", "10:00:00", 60, paused),
        play("Song", "13:00:00", 40, resumed),
        play("Song", "13:10:00", 60, paused),
        play("Song", "13:12:00", 60),
    ]));

    assert.equal(separate.length, 4);
});

test("unknown shuffle stays empty", async () => {
    const [item] = await read(plays([
        play("Song", "10:00:00", 60, { "Shuffle Play": "SHUFFLE_UNKNOWN" }),
    ]));

    assert.equal(item.shuffle, null);
});

test("artists are matched by hour and stay empty when it isn't clear", async () => {
    const items = await read(
        summary([
            daily("First - Intro", "9, 10"), daily("Second - Intro", "20"),
            daily("One - Same"), daily("Two - Same"),
            daily("A - B - Part - Two"), daily("Artist - Later", "3", "20230101"),
        ]),
        plays([
            play("Intro", "10:00:00", 60), play("Intro", "20:00:00", 60),
            play("Intro", "15:00:00", 60), play("Same", "10:10:00", 60),
            play("Part - Two", "10:20:00", 60), play("Later", "10:30:00", 60),
            play("Unlisted", "10:40:00", 60),
        ]),
    );

    assert.deepEqual(
        Object.fromEntries(items.map(item => [item.trackName + item.playedAt.slice(11, 13), item.artistName])),
        { Intro10: "First", Intro20: "Second", Intro15: null, Same10: null,
            "Part - Two10": "A - B", Later10: "Artist", Unlisted10: null },
    );
});

test("guests are grouped under the album's artist only when the album shows it", async () => {
    const song = (name, album, minute) => play(name, `10:${minute}:00`, 30, { "Album Name": album });
    const items = await read(
        plays([
            song("a", "Solo", 10), song("b", "Solo", 11),
            song("c", "Duo", 12),
            song("d", "Band", 13), song("e", "Band", 14),
        ]),
        summary([
            daily("Ann - a"), daily("Ann & Bob - b"), daily("Cat & Dan - c"),
            daily("Sun, Sea & Sand - d"), daily("Sun, Sea & Sand & Eve - e"),
        ]),
    );

    assert.deepEqual(
        items.map(({ leadArtist, artistName }) => leadArtist ?? artistName),
        ["Ann", "Ann", "Cat & Dan", "Sun, Sea & Sand", "Sun, Sea & Sand"],
    );
    assert.equal(items[1].artistName, "Ann & Bob");
});

test("adding the artists later keeps the same entry", async () => {
    const file = () => plays([play("Song", "10:00:00", 60)]);
    const [without] = await read(file());
    const [complete] = await read(file(), summary([daily("Artist - Song")]));

    assert.equal(without.artistName, null);
    assert.equal(complete.id, without.id);
});

test("the artist file and unrelated tables are recognised by their columns", async () => {
    const { files, items } = await readHistoryFiles([
        summary([daily("Artist - Song")]),
        new File(["Name,Price\r\nThing,1"], "Purchases.csv"),
        new File([], "empty.csv"),
    ]);

    assert.deepEqual(files.map(file => file.status), ["artists", "invalid", "invalid"]);
    assert.deepEqual(items, []);
});

test("exported Apple Music history imports back unchanged", async () => {
    const items = await read(
        plays([play("Song", "10:00:00", 60), play("Nobody", "11:00:00", 60)]),
        summary([daily("Artist - Song")]),
    );

    assert.deepEqual(
        parseHistory(JSON.parse(JSON.stringify(items.map(toExportEntry)))),
        { items, skipped: 0 },
    );
});

test("the same song counts together for both services", async () => {
    const [apple] = await read(plays([play("Song", "10:00:00", 60)]), summary([daily("ARTIST - Song")]));
    const { items: [spotify] } = parseHistory([{
        ts: "2024-05-02T10:00:00Z", ms_played: 1000, spotify_track_uri: "spotify:track:a",
        master_metadata_track_name: "Song", master_metadata_album_artist_name: "Artist",
    }]);

    assert.equal(trackKey(apple), trackKey(spotify));
    assert.equal(artistKey(apple), artistKey(spotify));
});
