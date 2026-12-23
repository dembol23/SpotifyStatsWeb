import type { ListeningHistoryItem } from "../../types/history";

// Uses Spotify's own field names, so an exported file can be imported again.
export function toSpotifyEntry(item: ListeningHistoryItem) {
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
