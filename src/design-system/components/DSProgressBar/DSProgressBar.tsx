import "./DSProgressBar.css";

interface DSProgressBarProps {
    label: string;
    value: number;
    max: number;
}

export function DSProgressBar({ label, value, max }: DSProgressBarProps) {
    const percent = max > 0
        ? Math.min(100, Math.max(0, (value / max) * 100))
        : 0;

    return (
        <div
            role="progressbar"
            aria-label={label}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(percent)}
            className="ds-progress"
        >
            <div className="ds-progress-fill" style={{ width: `${percent}%` }} />
        </div>
    );
}
