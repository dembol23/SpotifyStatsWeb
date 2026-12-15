import type { ListeningHistoryItem } from "./history";

export type AnalyticsPeriod = "week" | "month" | "all";

export interface ListeningActivityPoint {
    date: string;
    label: string;
    minutes: number;
}

export interface HistoryOverview {
    totalListeningMs: number;
    totalPlays: number;
    uniqueTracks: number;
    uniqueArtists: number;

    activity: ListeningActivityPoint[];
    recentHistory: ListeningHistoryItem[];
}