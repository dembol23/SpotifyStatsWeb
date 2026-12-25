import { useEffect, useMemo, useState } from "react";
import type { AnalyticsPeriod, DateRange } from "../types/analytics";
import type { HistoryService, HistoryServiceFilter } from "../types/history";
import { getHistoryBounds, getSavedServices } from "../services/history/historyRepository";
import { clampRange, resolveDateRange } from "../utils/analyticsRange";

interface Loaded {
    service: HistoryServiceFilter;
    services: HistoryService[];
    bounds: DateRange | null;
}

// Overview, Statistics and Rankings share the chosen period until the app is reloaded.
let rememberedPeriod: AnalyticsPeriod = "all";

function rememberPeriod(period: AnalyticsPeriod) {
    rememberedPeriod = period;
}

export function useAnalyticsPeriod(selectedService: HistoryServiceFilter = "all") {
    // Kept together, so a date range is never used with the other service's plays.
    const [loaded, setLoaded] = useState<Loaded>();
    const [boundsError, setBoundsError] = useState<string | null>(null);
    const [selectedPeriod, setSelectedPeriod] = useState<AnalyticsPeriod>(rememberedPeriod);

    useEffect(() => {
        let active = true;
        getSavedServices().then(async services => {
            // Without both services there is no filter, so an old link can't hide plays.
            const service = services.length > 1 ? selectedService : "all";
            const bounds = await getHistoryBounds(service);
            if (active) setLoaded({ service, services, bounds });
        }).catch(() => {
            if (active) setBoundsError("Could not read the listening history.");
        });
        return () => { active = false; };
    }, [selectedService]);

    const bounds = loaded?.bounds;
    const service = loaded?.service ?? "all";
    const services = loaded?.services ?? [];

    // The other service may cover only a part of the custom dates, or none.
    const period = useMemo(() => bounds && typeof selectedPeriod !== "string"
        ? clampRange(selectedPeriod, bounds) ?? "all"
        : selectedPeriod, [bounds, selectedPeriod]);

    const range = useMemo(() => bounds ? resolveDateRange(period, bounds) : bounds,
        [bounds, period]);

    function setPeriod(value: AnalyticsPeriod) {
        rememberPeriod(value);
        setSelectedPeriod(value);
    }

    return { bounds, boundsError, period, setPeriod, range, service, services };
}
