import { useLayoutEffect, useRef } from "react";
import type { ReactNode } from "react";
import type { DateRange } from "../../types/analytics";
import { formatDateRange } from "../../utils/formatDateRange";
import "./AnalyticsResults.css";

interface Props {
    result: object | null;
    previousRange: DateRange | null;
    children: ReactNode;
}

export function AnalyticsResults({ result, previousRange, children }: Props) {
    const content = useRef<HTMLDivElement>(null);

    // Keep the subtree mounted so switching dates preserves focus and chart controls.
    useLayoutEffect(() => {
        const node = content.current;
        if (!result || !node?.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            return;
        }
        const animation = node.animate(
            [
                { opacity: 0.68, transform: "translateY(3px)" },
                { opacity: 1, transform: "translateY(0)" },
            ],
            { duration: 230, easing: "cubic-bezier(.22, 1, .36, 1)" }
        );
        return () => animation.cancel();
    }, [result]);

    return (
        <div className="analytics-results">
            <span className="analytics-results__status" role="status">
                {previousRange && `Updating… Showing ${formatDateRange(previousRange.from, previousRange.to)}`}
            </span>
            <div ref={content} aria-busy={!!previousRange} className="analytics-results__body space-y-6">
                {children}
            </div>
        </div>
    );
}
