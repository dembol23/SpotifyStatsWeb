import { createContext } from "react";
import type { SpotifySession } from "../services/spotify/spotifySessionStore";

export interface SpotifyAuthContextValue {
    session: SpotifySession | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;

    login: () => Promise<void>;
    logout: () => void;
    refresh: () => Promise<void>;
}

export const SpotifyAuthContext =
    createContext<SpotifyAuthContextValue | null>(null);