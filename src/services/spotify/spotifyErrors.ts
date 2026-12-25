export function describeSpotifyError(error: unknown, fallback: string): string {
    const message = error instanceof Error ? error.message : "";

    if (/429|rate limit/i.test(message)) {
        return "Spotify is limiting requests. Wait a moment, then try again.";
    }

    if (message.includes("403")) {
        return "Spotify refused access. While the app is in development, only accounts added by its owner can use it.";
    }

    if (/401|no active session|token refresh failed/i.test(message)) {
        return "Your Spotify connection has expired. Disconnect, then connect again.";
    }

    return fallback;
}
