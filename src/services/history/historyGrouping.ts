import type { ListeningHistoryItem } from "../../types/history";

type Names = Pick<ListeningHistoryItem, "trackName" | "artistName" | "albumName">;

export interface HistoryGrouping {
    mainArtist(item: Names): string | null;
    trackKey(item: Names): string;
    artistKey(item: Names): string | null;
    albumKey(item: Names): string | null;
}

function createKey(...parts: (string | null)[]) {
    return JSON.stringify(parts.map(part => part?.toLowerCase() ?? null));
}

// One service can write "Song" where the other writes "Song (feat. Guest)".
function plainTitle(title: string) {
    return title.replace(/\s*[([](?:feat|ft)\.?\s[^)\]]*[)\]]/gi, "").trim() || title;
}

export function artistNames(credit: string): string[] {
    return credit.split(/, | & /);
}

// "A, B & C" gives "A", "A, B" and "A, B & C".
function leadingNames(credit: string): string[] {
    return [
        ...Array.from(credit.matchAll(/, | & /g), match => credit.slice(0, match.index)),
        credit,
    ];
}

// The main artist is the name that most credits begin with. On a tie the longer
// one wins, so "Tyler, The Creator" isn't cut to "Tyler", and a duo without any
// other credits keeps its full name.
function findMainArtists(credits: Iterable<string>): Map<string, string> {
    const spellings = new Map(Array.from(credits, credit => [credit.toLowerCase(), credit]));
    const counts = new Map<string, number>();

    for (const credit of spellings.keys()) {
        for (const name of leadingNames(credit)) {
            counts.set(name, (counts.get(name) ?? 0) + 1);
        }
    }

    const artists = new Map<string, string>();

    for (const [key, credit] of spellings) {
        const main = leadingNames(key).reduce((best, name) =>
            counts.get(name)! >= counts.get(best)! ? name : best
        );

        artists.set(key, spellings.get(main) ?? credit.slice(0, main.length));
    }

    return artists;
}

// Joins "Song" by "A & B" with "Song" by "B". When several artists on the credit
// have their own song with this title, it isn't clear which one it is.
function findSameTracks(groups: Map<string, Set<string>>): Map<string, string> {
    const same = new Map<string, string>();

    for (const [main, names] of groups) {
        const matches = [...groups.keys()].filter(other =>
            other !== main && names.has(other)
        );

        if (matches.length === 1 && !same.has(matches[0])) same.set(main, matches[0]);
    }

    return same;
}

// Spotify and Apple Music share no IDs, and Apple credits every artist on a track
// while Spotify's export names only the main one. The whole history decides which
// names belong together, so the result doesn't change with the chosen dates.
export function createGrouping(items: Iterable<Names>): HistoryGrouping {
    const credits = new Map<string, Set<string>>();

    for (const { trackName, artistName } of items) {
        if (!artistName) continue;
        const titles = credits.get(artistName);
        if (titles) titles.add(trackName);
        else credits.set(artistName, new Set([trackName]));
    }

    const mainArtists = findMainArtists(credits.keys());
    const byTitle = new Map<string, Map<string, Set<string>>>();

    for (const [credit, titles] of credits) {
        const main = mainArtists.get(credit.toLowerCase())!.toLowerCase();

        for (const trackName of titles) {
            const title = plainTitle(trackName).toLowerCase();
            const groups = byTitle.get(title) ?? new Map<string, Set<string>>();
            const names = groups.get(main) ?? new Set<string>();

            for (const name of artistNames(credit.toLowerCase())) names.add(name);
            groups.set(main, names);
            byTitle.set(title, groups);
        }
    }

    const sameTracks = new Map<string, Map<string, string>>();

    for (const [title, groups] of byTitle) {
        if (groups.size < 2) continue;
        const same = findSameTracks(groups);
        if (same.size > 0) sameTracks.set(title, same);
    }

    function mainArtist({ artistName }: Names) {
        return artistName && (mainArtists.get(artistName.toLowerCase()) ?? artistName);
    }

    return {
        mainArtist,

        trackKey(item) {
            const title = plainTitle(item.trackName);
            const artist = mainArtist(item)?.toLowerCase();

            // Without an artist, only the album tells songs with one title apart.
            if (!artist) return createKey(title, null, item.albumName);

            return createKey(title, sameTracks.get(title.toLowerCase())?.get(artist) ?? artist);
        },

        artistKey(item) {
            const artist = mainArtist(item);
            return artist && createKey(artist);
        },

        albumKey(item) {
            return item.albumName && createKey(item.albumName, mainArtist(item));
        },
    };
}
