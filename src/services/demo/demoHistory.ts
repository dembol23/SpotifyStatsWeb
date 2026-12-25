import { parseHistory } from "../history/historyParser.ts";
import { demoCatalog } from "./demoCatalog.ts";
import type { DemoTrack } from "./demoCatalog.ts";
import { createRandom, pickWeighted } from "./random.ts";
import type { Random } from "./random.ts";

const historyDays = 3 * 365;

// How likely a listening session is to start at each hour.
const workdayHours = [1, 0, 0, 0, 0, 0, 2, 9, 10, 4, 3, 3, 4, 3, 3, 5, 9, 11, 8, 6, 7, 8, 6, 3];
const weekendHours = [4, 2, 1, 0, 0, 0, 0, 1, 2, 5, 8, 9, 8, 7, 7, 7, 6, 6, 7, 8, 9, 9, 8, 6];

// Favourites change over time: each artist has months when they are played more.
function artistWeights(day: number): number[] {
    return demoCatalog.map((_, index) => {
        const popularity = 1 / (index + 2);
        const season = 1 + Math.sin(day / 75 + index * 2.4);
        return popularity * (0.25 + season * season);
    });
}

function pickTrack(tracks: DemoTrack[], random: Random): DemoTrack {
    return tracks[Math.floor(random() ** 1.8 * tracks.length)];
}

// Uses the same entries as a real export, so the demo goes through the real parser.
export function createDemoHistory(now: Date) {
    const random = createRandom(42);
    const entries: Record<string, unknown>[] = [];

    for (let day = 0; day < historyDays; day++) {
        const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - historyDays + 1 + day);
        const isWeekend = date.getDay() === 0 || date.getDay() === 6;
        const isToday = day === historyDays - 1;

        if (!isToday && random() < 0.07) continue;

        const weights = artistWeights(day);
        const hours = isWeekend ? weekendHours : workdayHours;
        const starts = Array.from({ length: 1 + Math.floor(random() * 3) },
            () => (pickWeighted(hours, random) + random()) * 3_600_000).sort((a, b) => a - b);
        let time = 0;

        for (const start of starts) {
            // Some sessions come from the second service, so its filter has something to show.
            const isApple = random() < 0.2;
            const shuffle = random() < 0.45;
            const length = 3 + Math.floor(random() * 9);
            let artist = demoCatalog[pickWeighted(weights, random)];

            time = Math.max(time, start);

            for (let index = 0; index < length; index++) {
                if (shuffle || random() < 0.3) artist = demoCatalog[pickWeighted(weights, random)];

                const track = pickTrack(artist.tracks, random);
                const skipped = random() < 0.16;
                const msPlayed = skipped
                    ? Math.round(4_000 + random() * 50_000)
                    : track.durationMs;

                time += msPlayed + 1_000;
                const playedAt = new Date(date.getTime() + time);
                if (playedAt > now) break;

                entries.push(isApple ? {
                    source: "apple",
                    trackName: track.name,
                    artistName: track.artistName,
                    albumName: track.albumName,
                    playedAt: playedAt.toISOString(),
                    msPlayed,
                    skipped,
                    shuffle,
                } : {
                    ts: playedAt.toISOString(),
                    ms_played: msPlayed,
                    master_metadata_track_name: track.name,
                    master_metadata_album_artist_name: track.artistName,
                    master_metadata_album_album_name: track.albumName,
                    spotify_track_uri: null,
                    skipped,
                    shuffle,
                });
            }
        }
    }

    return parseHistory(entries).items;
}
