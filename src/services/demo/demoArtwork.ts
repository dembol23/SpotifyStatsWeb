import type { RankingItem, RankingType } from "../../types/analytics";
import type { Artwork } from "../spotify/artworkLookup";
import { demoCatalog } from "./demoCatalog.ts";

const albumByTrack = new Map(demoCatalog.flatMap(({ tracks }) =>
    tracks.map(track => [track.name, track.albumName])
));

function hash(text: string): number {
    let value = 2_166_136_261;
    for (const char of text) value = Math.imul(value ^ char.charCodeAt(0), 16_777_619);
    return value >>> 0;
}

// A drawn cover, so the demo doesn't need anybody's artwork.
export function createCover(name: string): string {
    const seed = hash(name);
    const hue = seed % 360;
    const second = (hue + 40 + (seed >>> 9) % 120) % 360;
    const x = 20 + (seed >>> 4) % 60;
    const y = 20 + (seed >>> 12) % 60;
    const radius = 18 + (seed >>> 18) % 22;

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="300" height="300">
<linearGradient id="g" x2="1" y2="1"><stop stop-color="hsl(${hue} 62% 58%)"/><stop offset="1" stop-color="hsl(${second} 58% 34%)"/></linearGradient>
<path fill="url(#g)" d="M0 0h100v100H0z"/>
<circle cx="${x}" cy="${y}" r="${radius}" fill="hsl(${second} 80% 78%)" opacity=".75"/>
<path d="M0 ${y + 14}Q30 ${y - 6} 55 ${y + 12}T100 ${y + 4}V100H0z" fill="hsl(${hue} 50% 22%)" opacity=".55"/>
</svg>`;

    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

export function getDemoArtwork(type: RankingType, items: RankingItem[]): Map<string, Artwork> {
    return new Map(items.map(item => [item.id, {
        imageUrl: createCover(type === "tracks" ? albumByTrack.get(item.name) ?? item.name : item.name),
        spotifyUrl: null,
    }]));
}
