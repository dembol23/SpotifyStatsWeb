import { spotifyConfig } from "../../config/spotifyConfig";

import {
    getValidAccessToken,
    refreshAccessToken,
} from "./spotifyAuthService";

import { getSession } from "./spotifySessionStore";

async function request(
    endpoint: string,
    accessToken: string
): Promise<Response> {
    return fetch(`${spotifyConfig.apiUrl}${endpoint}`, {
        headers: {
            Authorization: `Bearer ${accessToken}`,
        },
    });
}

export async function spotifyGet<T>(
    endpoint: string
): Promise<T> {
    const accessToken = await getValidAccessToken();

    let response = await request(endpoint, accessToken);

    if (response.status === 401) {
        const session = getSession();

        if (!session) {
            throw new Error("No active session");
        }

        const newSession =
            session.accessToken !== accessToken
                ? session
                : await refreshAccessToken();

        response = await request(
            endpoint,
            newSession.accessToken
        );
    }

    if (response.status === 429) {
        const retryAfter = response.headers.get("Retry-After");

        throw new Error(
            retryAfter
                ? `Rate limit exceeded. Retry after ${retryAfter}s`
                : "Spotify API rate limit or quota exceeded"
        );
    }

    if (!response.ok) {
        throw new Error(
            `Spotify API error: ${response.status}`
        );
    }

    return response.json();
}