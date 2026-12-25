import test from "node:test";
import assert from "node:assert/strict";
import { describeSpotifyError } from "../src/services/spotify/spotifyErrors.ts";

const describe = message => describeSpotifyError(new Error(message), "Fallback");

test("Spotify errors are explained without status codes", () => {
    assert.match(describe("Spotify API error: 403"), /accounts added by its owner/);
    assert.match(describe("Rate limit exceeded. Retry after 5s"), /limiting requests/);
    assert.match(describe("Spotify API error: 401"), /expired/);
    assert.equal(describe("Spotify API error: 500"), "Fallback");
    assert.equal(describeSpotifyError("unknown", "Fallback"), "Fallback");
});
