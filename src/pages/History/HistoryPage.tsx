import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Search, X } from "lucide-react";
import { DSCard, DSTypography } from "../../design-system";
import { AnalyticsPeriodSelector } from "../../components/AnalyticsPeriodSelector/AnalyticsPeriodSelector";
import { useAnalyticsPeriod } from "../../hooks/useAnalyticsPeriod";
import type { AnalyticsPeriod, DateRange } from "../../types/analytics";
import { isValidRange, resolveDateRange } from "../../utils/analyticsRange";
import { HistoryFeed, HistorySkeleton } from "./HistoryFeed";

function readPeriod(params: URLSearchParams, bounds: DateRange): AnalyticsPeriod | null {
    const day = params.get("day");
    const from = day ?? params.get("from");
    const to = day ?? params.get("to");
    if (from !== null || to !== null) {
        return from && to && isValidRange({ from, to }, bounds) ? { from, to } : null;
    }
    const key = params.get("period");
    return key === "week" || key === "month" || key === "halfYear" || key === "year"
        ? key : "all";
}

export function HistoryPage() {
    const { bounds, boundsError } = useAnalyticsPeriod();
    const [params, setParams] = useSearchParams();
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

    function reset() {
        setInput("");
        setSearch("");
        changePeriod("all");
    }

    const period = bounds ? readPeriod(params, bounds) : "all";
    const range = bounds && period ? resolveDateRange(period, bounds) : null;

    return (
        <div className="space-y-6">
            <header>
                <DSTypography variant="largeTitle" as="h1">History</DSTypography>
                <DSTypography color="secondary">Explore your imported listening history.</DSTypography>
            </header>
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
                        <div className="flex items-center gap-3 rounded-control bg-control px-4 focus-within:ring-2 focus-within:ring-accent">
                            <Search size={18} aria-hidden="true" className="shrink-0 text-secondary" />
                            <input type="text" inputMode="search" aria-label="Search tracks, artists or albums"
                                placeholder="Search tracks, artists or albums" value={input}
                                className="min-w-0 flex-1 bg-transparent py-3 outline-none"
                                onChange={event => setInput(event.target.value)} />
                            {input && (
                                <button type="button" aria-label="Clear search" className="p-2"
                                    onClick={() => { setInput(""); setSearch(""); }}>
                                    <X size={18} aria-hidden="true" />
                                </button>
                            )}
                        </div>
                        <HistoryFeed key={JSON.stringify([range.from, range.to, search])}
                            range={range} search={search} onReset={reset} />
                    </>
                )}
        </div>
    );
}
