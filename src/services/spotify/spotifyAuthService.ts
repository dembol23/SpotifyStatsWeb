import { spotifyConfig } from "../../config/spotifyConfig";

function base64UrlEncode(bytes: Uint8Array): string {
    return btoa(String.fromCharCode(...bytes))
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "");
}

function generateRandomString(): string {
    const bytes = crypto.getRandomValues(
        new Uint8Array(32)
    );

    return base64UrlEncode(bytes);
}

async function generateCodeChallenge(
    verifier: string
): Promise<string> {
    const data = new TextEncoder().encode(verifier);

    const hash = await crypto.subtle.digest(
        "SHA-256",
        data
    );

    return base64UrlEncode(new Uint8Array(hash));
}

export async function login(): Promise<void> {
    const verifier = generateRandomString();
    const state = generateRandomString();

    const challenge = await generateCodeChallenge(verifier);

    sessionStorage.setItem("spotify_code_verifier", verifier);
    sessionStorage.setItem("spotify_auth_state", state);

    const params = new URLSearchParams({
        client_id: spotifyConfig.clientId,
        response_type: "code",
        redirect_uri: spotifyConfig.redirectUri,
        scope: spotifyConfig.scopes.join(" "),
        code_challenge_method: "S256",
        code_challenge: challenge,
        state: state,
    });

    window.location.assign(
        `${spotifyConfig.authorizationUrl}?${params}`
    );
}