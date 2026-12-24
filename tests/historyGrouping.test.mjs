import test from "node:test";
import assert from "node:assert/strict";
import { createGrouping } from "../src/services/history/historyGrouping.ts";

const song = (trackName, artistName, albumName = "Album") => ({ trackName, artistName, albumName });

test("a featured single and the album version are one track", () => {
    const short = song("SONG", "Ann");
    const full = song("Song", "Ann, Bob & Cat", "Song - Single");
    const titled = song("Song (feat. Bob & Cat)", "Ann");
    const { trackKey } = createGrouping([short, full, titled]);

    assert.equal(trackKey(full), trackKey(short));
    assert.equal(trackKey(titled), trackKey(short));
});

test("a track matches when the other artist is credited first", () => {
    const own = song("Song", "Bob");
    const shared = song("Song", "Ann & Bob");
    const { trackKey } = createGrouping([own, shared]);

    assert.equal(trackKey(shared), trackKey(own));
});

test("two songs with one title are not joined through a duet", () => {
    const [ann, bob, cat, duet] = [
        song("Intro", "Ann"), song("Intro", "Bob"), song("Intro", "Cat"),
        song("Intro", "Dan, Ann & Bob"),
    ];
    const { trackKey } = createGrouping([ann, bob, cat, duet]);

    assert.equal(new Set([ann, bob, cat, duet].map(trackKey)).size, 4);
});

test("features count for the main artist", () => {
    const items = [song("a", "Ann"), song("b", "Ann & Bob"), song("c", "Cat & Dan"), song("d", "Cat, Eve")];
    const { mainArtist, artistKey, albumKey } = createGrouping(items);

    assert.deepEqual(items.map(mainArtist), ["Ann", "Ann", "Cat", "Cat"]);
    assert.equal(artistKey(items[0]), artistKey(items[1]));
    assert.equal(albumKey(items[0]), albumKey(items[1]));
});

test("names with a comma or & stay whole", () => {
    const items = [
        song("a", "Sun, The Moon"), song("b", "Sun, The Moon & Guest"), song("c", "Salt & Sand"),
    ];
    const { mainArtist } = createGrouping(items);

    assert.deepEqual(items.map(mainArtist), ["Sun, The Moon", "Sun, The Moon", "Salt & Sand"]);
});

test("without an artist only plays from one album are joined", () => {
    const items = [song("Intro", null, "One"), song("Intro", null, "One"), song("Intro", null, "Two"), song("Intro", "Ann", "One")];
    const { trackKey, artistKey } = createGrouping(items);

    assert.equal(trackKey(items[0]), trackKey(items[1]));
    assert.equal(new Set(items.map(trackKey)).size, 3);
    assert.equal(artistKey(items[0]), null);
});
