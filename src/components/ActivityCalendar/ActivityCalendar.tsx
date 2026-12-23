import type { HistoryServiceFilter } from "../../types/history";
import { useNavigate } from "react-router";
import { DSSkeleton } from "../../design-system/components/DSSkeleton/DSSkeleton";
import { useMemo, useState } from "react";
import type { KeyboardEvent } from "react";
import { DSCard, DSSelect, DSTypography } from "../../design-system";
import { availableYears, buildCalendar, duration, level } from "./calendar";
import type { Activity } from "./calendar";
import "./ActivityCalendar.css";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const keys: Record<string, number> = {
    ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1,
};

interface Props {
    activity: Activity | null;
    loading?: boolean;
    service?: HistoryServiceFilter;
}

export function ActivityCalendar({ activity, loading, service = "all" }: Props) {
    if (loading) return <CalendarSkeleton />;
    return activity ? <LoadedCalendar activity={activity} service={service} /> : null;
}

function LoadedCalendar({ activity, service }: {
    activity: Activity;
    service: HistoryServiceFilter;
}) {
    const years = useMemo(() => availableYears(activity), [activity]);
    const [selected, setSelected] = useState<number | null>(null);
    const year = selected !== null && years.includes(selected) ? selected : years[0];

    if (!year) return null;

    return (
        <DSCard padding="lg" className="min-w-0">
            <section aria-label="Annual listening activity" className="ac">
                <header className="flex flex-wrap items-center justify-between gap-3">
                    <DSTypography variant="title2" as="h2">Listening calendar</DSTypography>
                    <DSSelect
                        accessibilityLabel="Calendar year"
                        options={years.map(y => ({ value: String(y), label: String(y) }))}
                        value={String(year)}
                        onChange={value => setSelected(Number(value))}
                    />
                </header>
                <YearGrid key={year} activity={activity} service={service} year={year} />
            </section>
        </DSCard>
    );
}

function YearGrid({ activity, service, year }: {
    activity: Activity;
    service: HistoryServiceFilter;
    year: number;
}) {
    const navigate = useNavigate();
    const { days, bestIndex, activeDays, longest, weeks } = useMemo(
        () => buildCalendar(year, activity), [year, activity]
    );
    const [selected, setSelected] = useState(bestIndex);
    const [hovered, setHovered] = useState<number | null>(null);
    const current = days[hovered ?? selected];
    const peak = days[bestIndex];

    function move(event: KeyboardEvent<HTMLButtonElement>, index: number) {
        const delta = keys[event.key];
        if (delta === undefined) return;
        event.preventDefault();
        const target = event.currentTarget.parentElement
            ?.querySelector<HTMLButtonElement>('[data-day="' + (index + delta) + '"]');
        target?.focus();
    }

    return (
        <>
            <div className="ac-scroll">
                <div className="ac-grid" style={{
                    gridTemplateColumns: "2.2rem repeat(" + weeks + ", minmax(13px, 1fr))"
                }}>
                    {["Mon", "Wed", "Fri", "Sun"].map((label, index) => (
                        <span key={label} aria-hidden="true"
                            style={{ gridColumn: 1, gridRow: 2 + index * 2 }}>{label}</span>
                    ))}
                    {days.map(day => day.month !== null && (
                        <span aria-hidden="true" key={day.key}
                            style={{ gridColumn: day.week + 2, gridRow: 1 }}>
                            {months[day.month]}
                        </span>
                    ))}
                    {days.map((day, index) => (
                        <button key={day.key} type="button" className="ac-day"
                            data-day={index} data-level={level(day.ms)}
                            style={{ gridRow: day.weekday + 2, gridColumn: day.week + 2 }}
                            aria-label={day.label + " · " + duration(day.ms) + (day.ms > 0 ? " · View history" : "")}
                            title={day.label + " · " + duration(day.ms)}
                            aria-pressed={selected === index}
                            tabIndex={selected === index ? 0 : -1}
                            onKeyDown={event => move(event, index)}
                            onFocus={() => { setHovered(null); setSelected(index); }}
                            onClick={() => {
                                setSelected(index);
                                if (day.ms > 0) navigate("/history?day=" + day.key +
                                    (service === "all" ? "" : "&service=" + service));
                            }}
                            onMouseEnter={() => setHovered(index)}
                            onMouseLeave={() => setHovered(null)}
                        />
                    ))}
                </div>
            </div>
            <div className="flex flex-wrap justify-between gap-3 text-ds-footnote">
                <span>{current.label} · <strong>{duration(current.ms)}</strong></span>
                <div className="ac-legend">
                    {["None", "<30m", "30m+", "1h+", "2h+"].map((label, i) => (
                        <span key={label}><i data-level={i} />{label}</span>
                    ))}
                </div>
            </div>
            <dl className="ac-summary">
                <div><dt>Active days</dt><dd>{activeDays} / {days.length}</dd></div>
                <div><dt>Longest streak</dt><dd>{longest} {longest === 1 ? "day" : "days"}</dd></div>
                <div><dt>Most active day</dt><dd>{peak.label} · {duration(peak.ms)}</dd></div>
            </dl>
        </>
    );
}

function CalendarSkeleton() {
    return (
        <DSCard padding="lg">
            <div aria-hidden="true" className="space-y-5">
                <div className="flex items-center justify-between gap-3">
                    <DSTypography variant="title2" as="h2">Listening calendar</DSTypography>
                    <DSSkeleton className="h-11 w-24" />
                </div>
                <DSSkeleton className="h-36 w-full" />
                <div className="flex flex-wrap gap-6">
                    <DSSkeleton className="h-12 w-28" />
                    <DSSkeleton className="h-12 w-36" />
                    <DSSkeleton className="h-12 w-32" />
                </div>
            </div>
        </DSCard>
    );
}
