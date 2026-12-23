import { memo, useEffect, useRef, useState } from "react";
import { Music } from "lucide-react";
import { DSButton, DSCard, DSTypography } from "../../design-system";
import { DSSkeleton } from "../../design-system/components/DSSkeleton/DSSkeleton";
import { readHistoryPage } from "../../services/history/historyRepository";
import type { HistoryDay } from "../../services/history/historyRepository";
import type { DateRange } from "../../types/analytics";
import type { HistoryServiceFilter, ListeningHistoryItem } from "../../types/history";

const dateLabel = new Intl.DateTimeFormat("en-GB", { dateStyle: "full" });
const clock = new Intl.DateTimeFormat("en-GB", { timeStyle: "medium" });

function duration(ms: number) {
    if (ms < 1000) return "<1s";
    const seconds = Math.floor(ms / 1000);
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor(seconds / 60) % 60;
    return [hours && hours + "h", minutes && minutes + "m", seconds % 60 && seconds % 60 + "s"]
        .filter(Boolean).join(" ");
}

function HistoryRow({ item, showService }: { item: ListeningHistoryItem; showService: boolean }) {
    return (
        <li className="flex items-center gap-3 p-4">
            <div className="hidden size-11 shrink-0 items-center justify-center rounded-artwork bg-control sm:flex">
                <Music size={19} className="text-secondary" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
                <DSTypography variant="headline" className="truncate">{item.trackName}</DSTypography>
                <DSTypography variant="footnote" color="secondary" className="truncate">
                    {item.artistName ?? "Unknown artist"}{item.albumName && " · " + item.albumName}
                </DSTypography>
                {(showService || item.skipped !== null || item.shuffle !== null) && (
                    <div className="mt-1 flex flex-wrap gap-2 text-xs text-secondary">
                        {showService && <span>{item.source === "apple" ? "Apple Music" : "Spotify"}</span>}
                        {item.skipped !== null && <span>{item.skipped ? "Skipped" : "Not skipped"}</span>}
                        {item.shuffle !== null && <span>{item.shuffle ? "Shuffle on" : "Shuffle off"}</span>}
                    </div>
                )}
            </div>
            <div className="shrink-0 text-right text-sm tabular-nums">
                <time dateTime={item.playedAt}>{clock.format(new Date(item.playedAt))}</time>
                <div className="text-secondary">{duration(item.msPlayed)}</div>
            </div>
        </li>
    );
}

const DayCard = memo(function DayCard({ day, filtered, showService }: {
    day: HistoryDay;
    filtered: boolean;
    showService: boolean;
}) {
    const count = day.items.length;
    return (
        <DSCard padding="none">
            <header className="flex flex-wrap items-center justify-between gap-2 border-b border-separator/40 p-4">
                <DSTypography variant="headline" as="h2">
                    {dateLabel.format(new Date(day.date + "T12:00:00"))}
                </DSTypography>
                <DSTypography variant="footnote" color="secondary" tabular>
                    {count} {filtered ? "matching " : ""}{count === 1 ? "play" : "plays"} · {duration(day.totalMs)}
                </DSTypography>
            </header>
            <ol className="divide-y divide-separator/40">
                {day.items.map(item => <HistoryRow key={item.id} item={item} showService={showService} />)}
            </ol>
        </DSCard>
    );
});

export function HistorySkeleton() {
    return (
        <DSCard padding="none">
            <span className="sr-only" role="status">Loading listening history…</span>
            <div aria-hidden="true" className="divide-y divide-separator/40">
                <div className="flex justify-between gap-3 p-4">
                    <DSSkeleton className="h-5 w-48" />
                    <DSSkeleton className="h-5 w-28" />
                </div>
                {Array.from({ length: 6 }, (_, index) => (
                    <div className="flex items-center gap-3 p-4" key={index}>
                        <div className="hidden sm:block"><DSSkeleton className="size-11" /></div>
                        <div className="min-w-0 flex-1 space-y-2">
                            <DSSkeleton className="h-4 w-44" />
                            <DSSkeleton className="h-3 w-28" />
                        </div>
                        <DSSkeleton className="h-4 w-16" />
                    </div>
                ))}
            </div>
        </DSCard>
    );
}

interface Props {
    range: DateRange;
    service: HistoryServiceFilter;
    showService: boolean;
    search: string;
    onReset: () => void;
}

type FeedState = {
    days: HistoryDay[];
    before: string | null;
    status: "loading" | "ready" | "error";
};

export function HistoryFeed({ range: { from, to }, service, showService, search, onReset }: Props) {
    const [feed, setFeed] = useState<FeedState>({ days: [], before: null, status: "loading" });
    const trigger = useRef<HTMLButtonElement>(null);
    const { before, days, status } = feed;

    useEffect(() => {
        if (status !== "loading") return;
        const controller = new AbortController();
        const { signal } = controller;
        readHistoryPage({ from, to }, service, search, before, signal).then(page => {
            if (signal.aborted) return;
            setFeed(prev => ({
                days: prev.days.concat(page.days),
                before: page.before,
                status: "ready",
            }));
        }).catch(() => {
            if (!signal.aborted) setFeed(prev => ({ ...prev, status: "error" }));
        });
        return () => controller.abort();
    }, [from, to, service, search, before, status]);

    function loadMore() {
        setFeed(prev => prev.status === "loading" ? prev : { ...prev, status: "loading" });
    }

    useEffect(() => {
        const node = trigger.current;
        if (!node || !before || status !== "ready" || !("IntersectionObserver" in window)) return;
        const observer = new IntersectionObserver(entries => {
            if (entries.some(entry => entry.isIntersecting)) {
                setFeed(prev => prev.status === "ready" && prev.before === before
                    ? { ...prev, status: "loading" } : prev);
            }
        }, { rootMargin: "400px 0px" });
        observer.observe(node);
        return () => observer.disconnect();
    }, [before, status]);

    if (status === "ready" && !days.length) {
        return (
            <DSCard padding="lg">
                <p role="status">{search ? "No matching plays." : "No plays in this date range."}</p>
                <button className="mt-3 text-accent underline" onClick={onReset}>Clear filters</button>
            </DSCard>
        );
    }

    return (
        <div className="space-y-6">
            {days.map(day => <DayCard key={day.date} day={day} filtered={!!search}
                showService={showService} />)}
            {status === "loading" && <HistorySkeleton />}
            {status === "error" && (
                <div role="alert">
                    Could not load listening history.{" "}
                    <button className="text-accent underline" onClick={loadMore}>Try again</button>
                </div>
            )}
            {status === "ready" && before && (
                <DSButton ref={trigger} variant="secondary" fullWidth onClick={loadMore}>
                    Load older plays
                </DSButton>
            )}
        </div>
    );
}
