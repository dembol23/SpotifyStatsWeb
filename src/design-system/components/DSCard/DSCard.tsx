import type { ComponentPropsWithoutRef } from "react";

interface DSCardProps
    extends ComponentPropsWithoutRef<"div"> {
    padding?: "none" | "sm" | "md" | "lg";
    elevated?: boolean;
}

const paddingStyles = {
    none: "p-0",
    sm: "p-3",
    md: "p-4",
    lg: "p-6",
};

export function DSCard({
    padding = "md",
    elevated = false,
    className = "",
    children,
    ...props
}: DSCardProps) {
    return (
        <div
            {...props}
            className={`
                rounded-card
                border border-separator/40
                ${elevated
                    ? "bg-surface-elevated shadow-sm"
                    : "bg-surface"
                }
                ${paddingStyles[padding]}
                ${className}
            `}
        >
            {children}
        </div>
    );
}