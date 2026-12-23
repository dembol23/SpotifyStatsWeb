import test from "node:test";
import assert from "node:assert/strict";
import { findArtwork, getTrackId } from "../src/services/spotify/artworkLookup.ts";

const link = (type, id) => ({ spotify: `https://open.spotify.com/${type}/${id}` });

function images(id) {
    return [640, 300, 64].map(width => ({ url: `${id}-${width}`, width, height: width }));
}

function track(id, artists) {
    return {
        id, name: id, duration_ms: 1000,
        artists: artists.map(name => ({ id: `id-${name}`, name })),
        album: { id: `album-${id}`, name: "Album", images: images(id), external_urls: link("album", id) },
        external_urls: link("track", id),
    };
}

function item(id, trackUri, name = id) {
    return { id, name, trackUri, playCount: 1, totalListeningMs: 1 };
}

function memoryStore() {
    const saved = new Map();
    return {
        saved,
        read: async ids => new Map(ids.filter(id => saved.has(id)).map(id => [id, saved.get(id)])),
        write: async entries => entries.forEach((value, id) => saved.set(id, value)),
    };
}

function setup(catalog, photos = {}) {
    const requests = [];
    return {
        requests,
        tracks: memoryStore(),
        artists: memoryStore(),
        getTracks: async ids => {
            requests.push(["tracks", ...ids]);
            return ids.map(id => catalog[id] ?? null);
        },
        getArtists: async ids => {
            requests.push(["artists", ...ids]);
            return ids.map(id => ({ id, name: id, images: photos[id] ?? images(id), external_urls: link("artist", id) }));
        },
    };
}

test("only Spotify track URIs have a track ID", () => {
    assert.equal(getTrackId("spotify:track:abc123"), "abc123");
    assert.equal(getTrackId("spotify:local:Artist:Album:Song:120"), null);
    assert.equal(getTrackId("spotify:episode:abc"), null);
    assert.equal(getTrackId(undefined), null);
});

test("tracks and albums share a cover but link to their own pages", async () => {
    const sources = setup({ a: track("a", ["One"]) });
    const items = [item("row", "spotify:track:a")];

    assert.deepEqual((await findArtwork("tracks", items, sources)).get("row"), {
        imageUrl: "a-300", spotifyUrl: "https://open.spotify.com/track/a",
    });
    assert.deepEqual((await findArtwork("albums", items, sources)).get("row"), {
        imageUrl: "a-300", spotifyUrl: "https://open.spotify.com/album/a",
    });
    assert.deepEqual(sources.requests, [["tracks", "a"]]);
});

test("an artist photo comes from the artist with the same name", async () => {
    const sources = setup({ a: track("a", ["Guest", "Main"]), b: track("b", ["Someone"]) });
    const artwork = await findArtwork("artists", [
        item("1", "spotify:track:a", "main"),
        item("2", "spotify:track:b", "Other"),
    ], sources);

    assert.deepEqual([...artwork], [
        ["1", { imageUrl: "id-Main-300", spotifyUrl: "https://open.spotify.com/artist/id-Main" }],
    ]);
    assert.deepEqual(sources.requests, [["tracks", "a", "b"], ["artists", "id-Main"]]);
});

test("known and unavailable tracks are not requested again", async () => {
    const sources = setup({ a: track("a", ["One"]), b: track("b", ["Two"]) });
    const first = [item("1", "spotify:track:a"), item("2", "spotify:track:gone")];

    assert.deepEqual([...(await findArtwork("tracks", first, sources)).keys()], ["1"]);
    await findArtwork("tracks", [...first, item("3", "spotify:track:b")], sources);
    assert.deepEqual(sources.requests, [["tracks", "a", "gone"], ["tracks", "b"]]);
});

test("history without track IDs makes no requests", async () => {
    const sources = setup({});
    assert.equal((await findArtwork("tracks", [item("1")], sources)).size, 0);
    assert.equal((await findArtwork("artists", [item("1")], sources)).size, 0);
    assert.deepEqual(sources.requests, []);
});

test("artists without a photo are left out", async () => {
    const sources = setup({ a: track("a", ["One"]) }, { "id-One": [] });
    assert.equal((await findArtwork("artists", [item("1", "spotify:track:a", "One")], sources)).size, 0);
});
