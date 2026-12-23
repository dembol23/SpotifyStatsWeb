import type { ListeningHistoryItem } from "../../types/history";

// Spotify entries keep Spotify's own field names. Apple's export is a table with
// personal details, so its entries use this app's names. Both import again.
export function toExportEntry(item: ListeningHistoryItem) {
    if (item.source === "apple") {
        return {
            source: item.source,
            playedAt: item.playedAt,
            msPlayed: item.msPlayed,
            trackName: item.trackName,
            artistName: item.artistName,
            leadArtist: item.leadArtist,
            albumName: item.albumName,
            skipped: item.skipped,
            shuffle: item.shuffle,
        };
    }

    if (item.source === "extended") {
        return {
            ts: item.playedAt,
            ms_played: item.msPlayed,
            master_metadata_track_name: item.trackName,
            master_metadata_album_artist_name: item.artistName,
            master_metadata_album_album_name: item.albumName,
            spotify_track_uri: item.spotifyUri,
            skipped: item.skipped,
            shuffle: item.shuffle,
        };
    }

    return {
        endTime: item.playedAt,
        artistName: item.artistName,
        trackName: item.trackName,
        msPlayed: item.msPlayed,
    };
}
