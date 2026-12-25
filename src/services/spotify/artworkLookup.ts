import type { RankingItem, RankingType } from "../../types/analytics";
import type {
    SpotifyImage,
    SpotifyTopArtist,
    SpotifyTrack,
} from "../../types/spotify";

export interface Artwork {
    imageUrl: string;
    spotifyUrl: string | null;
}

export interface TrackArtwork {
    imageUrl: string | null;
    trackUrl: string;
    albumUrl: string;
    artists: { id: string; name: string }[];
}

export interface ArtistArtwork {
    imageUrl: string | null;
    artistUrl: string;
}

// null marks an ID that Spotify no longer returns, so it isn't requested again.
export interface ArtworkStore<T> {
    read(ids: string[]): Promise<Map<string, T | null>>;
    write(entries: Map<string, T | null>): Promise<void>;
}

interface ArtworkSources {
    tracks: ArtworkStore<TrackArtwork>;
    artists: ArtworkStore<ArtistArtwork>;
    getTracks(ids: string[]): Promise<(SpotifyTrack | null)[]>;
    getArtists(ids: string[]): Promise<(SpotifyTopArtist | null)[]>;
}

// Covers the largest artwork in the rankings, 144px, on a 2x display.
const minImageWidth = 288;

export function getTrackId(uri: string | undefined): string | null {
    return uri?.match(/^spotify:track:([A-Za-z0-9]+)$/)?.[1] ?? null;
}

// Spotify lists images widest first.
function pickImage(images: SpotifyImage[]): string | null {
    const large = images.filter(({ width }) =>
        width !== null && width >= minImageWidth
    );

    return (large.at(-1) ?? images[0])?.url ?? null;
}

async function readThrough<T, R>(
    ids: string[],
    store: ArtworkStore<T>,
    request: (ids: string[]) => Promise<(R | null)[]>,
    convert: (value: R) => T
): Promise<Map<string, T | null>> {
    const known = await store.read(ids);
    const missing = ids.filter(id => !known.has(id));

    if (missing.length === 0) return known;

    const values = await request(missing);
    const loaded = new Map(missing.map((id, index) => {
        const value = values[index];
        return [id, value ? convert(value) : null];
    }));

    await store.write(loaded);

    return new Map([...known, ...loaded]);
}

function toTrackArtwork({ album, artists, external_urls }: SpotifyTrack): TrackArtwork {
    return {
        imageUrl: pickImage(album.images),
        trackUrl: external_urls.spotify,
        albumUrl: album.external_urls.spotify,
        artists: artists.map(({ id, name }) => ({ id, name })),
    };
}

function toArtistArtwork({ images, external_urls }: SpotifyTopArtist): ArtistArtwork {
    return {
        imageUrl: pickImage(images),
        artistUrl: external_urls.spotify,
    };
}

export async function findArtwork(
    type: RankingType,
    items: RankingItem[],
    { tracks, artists, getTracks, getArtists }: ArtworkSources
): Promise<Map<string, Artwork>> {
    const found = new Map<string, Artwork>();
    const trackIds = new Map<string, string>();

    for (const item of items) {
        const trackId = getTrackId(item.trackUri);
        if (trackId) trackIds.set(item.id, trackId);
    }

    const trackArtwork = await readThrough(
        [...new Set(trackIds.values())], tracks, getTracks, toTrackArtwork
    );

    if (type !== "artists") {
        for (const [itemId, trackId] of trackIds) {
            const track = trackArtwork.get(trackId);
            if (!track?.imageUrl) continue;

            found.set(itemId, {
                imageUrl: track.imageUrl,
                spotifyUrl: type === "tracks" ? track.trackUrl : track.albumUrl,
            });
        }

        return found;
    }

    const artistIds = new Map<string, string>();

    // The history only has the artist's name, so the ID comes from their track.
    for (const item of items) {
        const track = trackArtwork.get(trackIds.get(item.id) ?? "");
        const name = item.name.toLowerCase();
        const artist = track?.artists.find(artist =>
            artist.name.toLowerCase() === name
        );

        if (artist) artistIds.set(item.id, artist.id);
    }

    const artistArtwork = await readThrough(
        [...new Set(artistIds.values())], artists, getArtists, toArtistArtwork
    );

    for (const [itemId, artistId] of artistIds) {
        const artist = artistArtwork.get(artistId);
        if (!artist?.imageUrl) continue;

        found.set(itemId, {
            imageUrl: artist.imageUrl,
            spotifyUrl: artist.artistUrl,
        });
    }

    return found;
}
