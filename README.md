# SpotifyStats

[![CI](https://github.com/dembol23/SpotifyStatsWeb/actions/workflows/ci.yml/badge.svg)](https://github.com/dembol23/SpotifyStatsWeb/actions/workflows/ci.yml)

**[Open the live demo](https://dembol23.github.io/SpotifyStatsWeb/demo)**, with made-up data and nothing to install.

Turn your Spotify and Apple Music history into rankings, listening habits and a calendar of every day you pressed play. Everything runs in the browser: the history files are parsed, stored and analysed on your device.

![Overview in the dark theme](docs/screenshots/overview-dark.png)

## Run it locally

You don't need a Spotify account, your own files or any configuration.

```bash
git clone https://github.com/dembol23/SpotifyStatsWeb.git
cd SpotifyStatsWeb
npm install
npm run dev -- --host 127.0.0.1
```

Open <http://127.0.0.1:5173/demo>. The demo fills the app with three years of made-up plays by fictional artists. It uses its own database, so it never touches an imported history.

Requires Node.js 22.22 or newer.

## Features

| | |
|---|---|
| ![Rankings](docs/screenshots/rankings-light.png) | ![Statistics](docs/screenshots/statistics-light.png) |
| **Rankings** of tracks, artists and albums, by time or by plays | **Statistics** by hour and weekday, skip and shuffle rate |
| ![Activity calendar](docs/screenshots/calendar-light.png) | ![History](docs/screenshots/history-dark.png) |
| **Calendar** of daily listening that opens the plays of any day | **History** with search and infinite scrolling |

- **Import** of Spotify's account data and extended streaming history, and of Apple Music's activity files, with a result for each file
- **One view of both services**, or a filter for either; the same song counts once even when the services credit guests differently
- **Date ranges** from the last 7 days to any custom period
- **Export and delete** your saved history at any time
- **Spotify account (optional)** for liked songs, Spotify's own top lists and cover art
- **Light, dark and system themes**, and a layout for phones

<p>
  <img src="docs/screenshots/overview-phone.png" alt="Overview on a phone" width="260">
  <img src="docs/screenshots/rankings-phone.png" alt="Rankings on a phone" width="260">
</p>

## Built with

React 19, TypeScript, Vite, Tailwind CSS 4, React Router, Recharts and IndexedDB (through `idb`). Tests use Node's built-in test runner.

## How it works

```text
export files → parsers → IndexedDB → analytics → pages
                             ↑
                     demo data (separate database)
```

- `src/services/history` reads the exports, stores plays and calculates the statistics. Spotify's two JSON formats and Apple's CSV files become one common type. Fields that a format doesn't have stay empty instead of being guessed.
- `src/services/spotify` handles sign-in with OAuth 2.0 and PKCE, token refresh, rate limits and cover art. There is no client secret and no server.
- `src/services/demo` generates the demo. It uses a fixed seed, so every start on the same day looks alike, and it goes through the real parser.
- `src/design-system` holds the reusable components and color tokens. It knows nothing about music. In development, `/design-system` shows them all.

A few decisions worth knowing about:

- **Large files are read in parts.** Apple's activity file can be hundreds of megabytes, so it is never loaded as one string.
- **Importing twice is safe.** Every play gets an ID made from its own data, so repeated files don't create duplicates.
- **Spotify's top lists are kept apart** from the imported rankings, because Spotify doesn't say how many plays are behind them.

## Import your own history

1. Ask for your data on [Spotify's privacy page](https://www.spotify.com/account/privacy/) or [Apple's privacy page](https://privacy.apple.com/). Preparing it can take a few days or longer.
2. Unzip the download.
3. Add the files on the **Import History** page, which lists exactly which ones you need.

## Connect Spotify (optional)

1. Create an app in the [Spotify Developer Dashboard](https://developer.spotify.com/dashboard) and add `http://127.0.0.1:5173/callback` as a redirect URI.
2. Copy `.env.example` to `.env.local` and fill in your client ID.
3. Open the app at `127.0.0.1`, not `localhost`. The browser treats them as different sites, so signing in would fail.

Spotify limits apps in development to a few accounts that the app's owner adds in the dashboard. The owner also needs Spotify Premium.

Until both values are set, the app hides everything that needs an account. The [published version](https://dembol23.github.io/SpotifyStatsWeb/) runs this way: the demo and the import work, signing in to Spotify doesn't.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Starts the development server |
| `npm test` | Runs the tests |
| `npm run lint` | Checks the code with ESLint |
| `npm run build` | Checks the types and builds the app |

## Known limits

- The history stays in one browser. To move it, export it in Settings and import it in the other one.
- Spotify's account data covers about a year and has no albums, skips or shuffle.
- New plays appear only after another import.

---

This is a personal project. It is not made or endorsed by Spotify or Apple.
