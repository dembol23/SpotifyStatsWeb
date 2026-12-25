import { createRandom } from "./random.ts";

export interface DemoTrack {
    name: string;
    artistName: string;
    albumName: string;
    durationMs: number;
}

export interface DemoArtist {
    name: string;
    tracks: DemoTrack[];
}

// Every artist, album and track here is made up.
const artistNames = [
    "Velvet Harbour", "Nora Quill", "Paper Satellites", "The Slow Commute",
    "Mira Halvorsen-Bay", "Tin Orchard", "Kessler & the Lamps", "Low Tide Radio",
    "Juno Marrow", "Glasshouse Parade", "Oskar Fennimore", "Neon Allotment",
    "Saltwater Clerks", "Ida Brambleford", "Midnight Stationery", "Cobalt Heron Club",
    "The Understudies of Rain", "Pavel Winterly", "Honey Static", "Marble Escalator",
    "Tessa Corvane", "Quiet Machinery Dept.", "Lanternfish Avenue", "Rook & Barley",
];

const albumNames = [
    "Rooms Without Clocks", "Soft Machinery", "Postcards to Nowhere", "The Long Exposure",
    "Electric Orchard", "Weather for Two", "Borrowed Light", "Night Bus Atlas",
    "Paper Moons, Vol. 2", "A Map of Small Hours", "Saltwater Letters", "Second Balcony",
    "Low Winter Sun", "Distant Neighbours", "Copper & Rain", "Unsent",
    "The Quiet Year", "Overgrown", "Signal Fires", "Summer, Abridged",
    "Glass Weather", "Field Notes", "All the Unlit Windows", "Tidal Memory",
    "Afterimages", "Hotel Corridor", "Northbound", "Small Appliances",
    "Kitchen Dancing", "Lost Property", "Every Other Sunday", "Parallel Parks",
    "Mild Thunder", "Slow Confetti", "Museum of Tuesdays", "Fluorescent",
    "Gardens at Speed", "The Spare Key", "Half-Remembered", "Longhand",
    "Low Ceilings", "Orbiting You", "Blue Hour Service", "Static Bloom",
    "Greenhouse", "Last Tram Home", "Loose Change", "Aftersun Season",
];

const firstWords = [
    "Paper", "Silver", "Midnight", "Hollow", "Golden", "Broken", "Electric", "Quiet",
    "Distant", "Velvet", "Crooked", "Burning", "Frozen", "Hidden", "Neon", "Wooden",
];

const secondWords = [
    "Harbour", "Windows", "Telephone", "Garden", "Satellite", "Staircase", "Letters", "Avenue",
    "Mirrors", "Umbrella", "Engines", "Holiday", "Lanterns", "Weather", "Balcony", "Tides",
    "Carousel", "Shadows", "Postcards", "Motorway", "Rivers", "Elevator", "Orchard", "Signals",
];

const tracksPerAlbum = 8;

function createCatalog(): DemoArtist[] {
    const random = createRandom(11);
    const titles = firstWords.flatMap(first => secondWords.map(second => `${first} ${second}`));

    for (let index = titles.length - 1; index > 0; index--) {
        const other = Math.floor(random() * (index + 1));
        [titles[index], titles[other]] = [titles[other], titles[index]];
    }

    return artistNames.map((artistName, artistIndex) => ({
        name: artistName,
        tracks: Array.from({ length: 2 * tracksPerAlbum }, (_, trackIndex) => ({
            name: titles[artistIndex * 2 * tracksPerAlbum + trackIndex],
            artistName,
            albumName: albumNames[artistIndex * 2 + Math.floor(trackIndex / tracksPerAlbum)],
            durationMs: Math.round(140_000 + random() * 150_000),
        })),
    }));
}

export const demoCatalog = createCatalog();
