import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { DSCard, DSTypography } from "../../index";
import { DSSkeleton } from "../DSSkeleton/DSSkeleton";

interface Props {
    label: string;
    icon: LucideIcon;
    value: string | number | undefined;
    loading?: boolean;
    layout?: "standard" | "compact" | "featured";
    children?: ReactNode;
}

export function DSStatCard({
    label, icon: Icon, value, loading = false, layout = "standard", children,
}: Props) {
    const compact = layout === "compact";
    const featured = layout === "featured";

    return (
        <DSCard {...(compact ? {} : { padding: "lg" as const })}>
            <div className={compact ? "flex flex-col-reverse items-start" : "flex items-center justify-between"}>
                <DSTypography color="secondary">{label}</DSTypography>
                <Icon size={layout === "standard" ? 18 : 20} aria-hidden="true"
                    className={compact ? "mb-3 text-secondary" : "text-secondary"} />
            </div>
            <DSTypography variant={featured ? "largeTitle" : "title"} tabular
                className={compact ? "" : featured ? "mt-2" : "mt-3"}>
                {loading ? (
                    <span className="flex h-[1lh] items-center">
                        <DSSkeleton className={featured ? "h-[0.8em] w-40" : "h-[0.8em] w-24"} />
                    </span>
                ) : typeof value === "number" ? value.toLocaleString() : value ?? "—"}
            </DSTypography>
            {children}
        </DSCard>
    );
}
