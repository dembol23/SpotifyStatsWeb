import { DSSkeleton } from "../../design-system/components/DSSkeleton/DSSkeleton";
import { useState } from "react";
import { Calendar } from "lucide-react";
import { DSDateRangePicker } from "../../design-system/components/DSDateRangePicker/DSDateRangePicker";
import type { AnalyticsPeriod, DateRange } from "../../types/analytics";
import { formatDateRange } from "../../utils/formatDateRange";

const options = [
    ["week", "7 days"], ["month", "30 days"], ["halfYear", "6 months"],
    ["year", "1 year"], ["all", "All time"], ["custom", "Custom"],
] as const;

interface Props {
    loading?: boolean;
    bounds: DateRange | null | undefined;
    range: DateRange | null | undefined;
    period: AnalyticsPeriod;
    onChange: (value: AnalyticsPeriod) => void;
}

export function AnalyticsPeriodSelector({ bounds, range, period, onChange, loading }: Props) {
    const [editing, setEditing] = useState(false);
    if (loading) return <PeriodSkeleton />;
    if (!bounds || !range) return null;
    const selected = typeof period === "string" ? period : "custom";

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
                <div role="group" aria-label="Listening period"
                    className="inline-flex flex-wrap gap-1 rounded-xl p-1"
                    style={{ background: "var(--ds-control)" }}>
                    {options.map(([key, label]) => (
                        <button key={key} type="button" aria-pressed={selected === key}
                            aria-expanded={key === "custom" ? editing : undefined}
                            className="cursor-pointer rounded-lg px-3 py-2 text-sm font-semibold whitespace-nowrap text-secondary hover:text-primary aria-pressed:text-primary"
                            style={selected === key ? {
                                background: "color-mix(in srgb, var(--ds-text-primary) 12%, transparent)",
                            } : undefined}
                            onClick={() => {
                                if (key === "custom") setEditing(!editing);
                                else {
                                    setEditing(false);
                                    onChange(key);
                                }
                            }}>
                            {label}
                        </button>
                    ))}
                </div>
                <span className="flex items-center gap-2 text-sm text-secondary" aria-live="polite">
                    <Calendar size={16} aria-hidden="true" />
                    {formatDateRange(range.from, range.to)}
                </span>
            </div>
            {editing && (
                <DSDateRangePicker bounds={bounds} value={range}
                    onCancel={() => setEditing(false)}
                    onApply={value => {
                        setEditing(false);
                        onChange(value);
                    }} />
            )}
        </div>
    );
}

function PeriodSkeleton() {
    return (
        <div aria-hidden="true" className="flex flex-wrap items-center gap-3">
            <DSSkeleton className="h-20 w-full sm:h-11 sm:w-[30rem]" />
            <DSSkeleton className="h-5 w-48" />
        </div>
    );
}
