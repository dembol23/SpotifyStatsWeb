import { useContext } from "react";
import { SpotifyAuthContext } from "../context/SpotifyAuthContext";

export function useSpotifyAuth() {
    const context = useContext(SpotifyAuthContext);

    if (!context) {
        throw new Error(
            "useSpotifyAuth must be used within SpotifyAuthProvider"
        );
    }

    return context;
}