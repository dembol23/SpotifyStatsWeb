import { DSSegmentedControl, DSSelect } from "../../design-system";
import { DSSkeleton } from "../../design-system/components/DSSkeleton/DSSkeleton";
import { useState } from "react";
import { Calendar } from "lucide-react";
import { DSDateRangePicker } from "../../design-system/components/DSDateRangePicker/DSDateRangePicker";
import type { AnalyticsPeriod, DateRange } from "../../types/analytics";
import { formatDateRange } from "../../utils/formatDateRange";

type PeriodOption = Extract<AnalyticsPeriod, string> | "custom";

const options: { value: PeriodOption; label: string }[] = [
    { value: "week", label: "7 days" },
    { value: "month", label: "30 days" },
    { value: "halfYear", label: "6 months" },
    { value: "year", label: "1 year" },
    { value: "all", label: "All time" },
    { value: "custom", label: "Custom" },
];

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

    function selectPeriod(value: PeriodOption) {
        setEditing(value === "custom");
        if (value !== "custom" && value !== selected) onChange(value);
    }

    return (
        <div className="min-w-0 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
                {/* Six segments don't fit on a phone, where the chosen one could be out of sight. */}
                <div className="sm:hidden">
                    <DSSelect<PeriodOption>
                        options={options}
                        value={editing ? "custom" : selected}
                        onChange={selectPeriod}
                        accessibilityLabel="Listening period"
                    />
                </div>
                <div className="-m-1 hidden min-w-0 max-w-[calc(100%+0.5rem)] overflow-x-auto sm:block">
                    <div className="flex w-max p-1">
                        <DSSegmentedControl<PeriodOption>
                            options={options}
                            value={editing ? "custom" : selected}
                            onChange={selectPeriod}
                            accessibilityLabel="Listening period"
                        />
                    </div>
                </div>
                <button type="button" aria-expanded={editing}
                    className="flex items-center gap-2 rounded-control text-sm text-secondary hover:text-primary"
                    onClick={() => setEditing(open => !open)}>
                    <Calendar size={16} aria-hidden="true" />
                    <span className="sr-only">Edit date range </span>
                    <span aria-live="polite">{formatDateRange(range.from, range.to)}</span>
                    {selected === "custom" && !editing && <span className="underline">Edit</span>}
                </button>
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
            <DSSkeleton className="h-11 w-32 sm:h-12 sm:w-[34rem]" />
            <DSSkeleton className="h-5 w-48" />
        </div>
    );
}
