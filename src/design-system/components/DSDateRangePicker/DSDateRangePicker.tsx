import { useState } from "react";
import type { DateRange } from "../../../types/analytics";
import { dayCount, isValidRange } from "../../../utils/analyticsRange";
import { DSButton } from "../DSButton/DSButton";
import "./DSDateRangePicker.css";

interface Props {
    bounds: DateRange;
    value: DateRange;
    onApply: (value: DateRange) => void;
    onCancel: () => void;
}

export function DSDateRangePicker({ bounds, value, onApply, onCancel }: Props) {
    const [draft, setDraft] = useState(value);
    const valid = isValidRange(draft, bounds);
    const days = valid ? dayCount(draft) : 0;

    return (
        <div className="ds-range-container">
            <form className="ds-range" aria-label="Custom date range"
                onKeyDown={event => {
                    if (event.key === "Escape") onCancel();
                }}
                onSubmit={event => {
                    event.preventDefault();
                    if (valid) onApply({ ...draft });
                }}>
                {(["from", "to"] as const).map(field => (
                    <label key={field}>
                        {field === "from" ? "From" : "To"}
                        <input type="date" required min={bounds.from} max={bounds.to}
                            value={draft[field]}
                            onChange={event => setDraft({ ...draft, [field]: event.target.value })} />
                    </label>
                ))}
                <div className="ds-range-actions">
                    <DSButton variant="secondary" onClick={onCancel}>Cancel</DSButton>
                    <DSButton type="submit" disabled={!valid}>Apply</DSButton>
                </div>
                <p role="status" className="ds-range-status">
                    {valid ? days + (days === 1 ? " day selected" : " days selected")
                        : draft.from && draft.to && draft.from > draft.to
                            ? "From must be on or before To."
                            : "Choose two dates within your history."}
                </p>
            </form>
        </div>
    );
}
