import { useEffect, useMemo, useState } from "react";
import type { AnalyticsPeriod, DateRange } from "../types/analytics";
import { getHistoryBounds } from "../services/history/historyRepository";
import { resolveDateRange } from "../utils/analyticsRange";

export function useAnalyticsPeriod() {
    const [bounds, setBounds] = useState<DateRange | null>();
    const [boundsError, setBoundsError] = useState<string | null>(null);
    const [period, setPeriod] = useState<AnalyticsPeriod>("all");

    useEffect(() => {
        let active = true;
        getHistoryBounds().then(result => {
            if (active) setBounds(result);
        }).catch(() => {
            if (active) setBoundsError("Could not read the listening history.");
        });
        return () => { active = false; };
    }, []);

    const range = useMemo(() => bounds ? resolveDateRange(period, bounds) : bounds,
        [bounds, period]);

    return { bounds, boundsError, period, setPeriod, range };
}
