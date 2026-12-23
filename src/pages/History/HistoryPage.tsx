import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { DSCard, DSSearchField, DSTypography } from "../../design-system";
import { AnalyticsPeriodSelector } from "../../components/AnalyticsPeriodSelector/AnalyticsPeriodSelector";
import { HistoryServiceSelector } from "../../components/HistoryServiceSelector/HistoryServiceSelector";
import { useAnalyticsPeriod } from "../../hooks/useAnalyticsPeriod";
import type { AnalyticsPeriod, DateRange } from "../../types/analytics";
import type { HistoryServiceFilter } from "../../types/history";
import { clampRange, isValidRange, resolveDateRange } from "../../utils/analyticsRange";
import { HistoryFeed, HistorySkeleton } from "./HistoryFeed";

function readPeriod(
    params: URLSearchParams,
    bounds: DateRange,
    service: HistoryServiceFilter
): AnalyticsPeriod | null {
    const day = params.get("day");
    const from = day ?? params.get("from");
    const to = day ?? params.get("to");
    if (from !== null || to !== null) {
        if (!from || !to) return null;
        // One service may cover only a part of the chosen dates.
        if (service !== "all") return clampRange({ from, to }, bounds);
        return isValidRange({ from, to }, bounds) ? { from, to } : null;
    }
    const key = params.get("period");
    return key === "week" || key === "month" || key === "halfYear" || key === "year"
        ? key : "all";
}

function readService(params: URLSearchParams): HistoryServiceFilter {
    const service = params.get("service");
    return service === "spotify" || service === "apple" ? service : "all";
}

export function HistoryPage() {
    const [params, setParams] = useSearchParams();
    const selectedService = readService(params);
    const { bounds, boundsError, service, services } = useAnalyticsPeriod(selectedService);
    const [input, setInput] = useState("");
    const [search, setSearch] = useState("");

    useEffect(() => {
        const timer = window.setTimeout(() => setSearch(input.trim()), 280);
        return () => window.clearTimeout(timer);
    }, [input]);

    function changePeriod(period: AnalyticsPeriod) {
        const next = new URLSearchParams(params);
        for (const key of ["day", "from", "to", "period"]) next.delete(key);
        if (typeof period !== "string") {
            next.set("from", period.from);
            next.set("to", period.to);
        } else if (period !== "all") {
            next.set("period", period);
        }
        setParams(next);
    }

    function changeService(service: HistoryServiceFilter) {
        const next = new URLSearchParams(params);
        if (service === "all") next.delete("service");
        else next.set("service", service);
        setParams(next);
    }

    function reset() {
        setInput("");
        setSearch("");
        setParams({});
    }

    const period = bounds ? readPeriod(params, bounds, service) : "all";
    const range = bounds && period ? resolveDateRange(period, bounds) : null;

    return (
        <div className="space-y-6">
            <header>
                <DSTypography variant="largeTitle" as="h1">History</DSTypography>
                <DSTypography color="secondary">Explore your imported listening history.</DSTypography>
            </header>
            <HistoryServiceSelector
                services={services}
                value={selectedService}
                onChange={changeService}
            />

            {boundsError ? <p role="alert" className="text-danger">{boundsError}</p> :
                bounds === undefined ? <HistorySkeleton /> :
                bounds === null ? (
                    <DSCard padding="lg">
                        <DSTypography variant="title2" as="h2">No listening history</DSTypography>
                        <Link className="mt-3 inline-block text-accent underline" to="/import-history">
                            Import listening history
                        </Link>
                    </DSCard>
                ) : !range || !period ? (
                    <DSCard padding="lg">
                        <p>This date range is invalid or outside your imported history.</p>
                        <button className="mt-3 text-accent underline" onClick={reset}>Show all history</button>
                    </DSCard>
                ) : (
                    <>
                        <AnalyticsPeriodSelector bounds={bounds} range={range}
                            period={period} onChange={changePeriod} />
                        <DSSearchField
                            label="Search tracks, artists or albums"
                            placeholder="Search tracks, artists or albums"
                            value={input}
                            onChange={event => setInput(event.target.value)}
                            onClear={() => { setInput(""); setSearch(""); }}
                        />
                        <HistoryFeed key={JSON.stringify([range.from, range.to, service, search])}
                            range={range} service={service} showService={services.length > 1}
                            search={search} onReset={reset} />
                    </>
                )}
        </div>
    );
}
