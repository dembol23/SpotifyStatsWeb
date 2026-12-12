import type { HTMLAttributes } from "react";

export type DSTypographyVariant =
    | "largeTitle"
    | "title"
    | "title2"
    | "headline"
    | "body"
    | "footnote"
    | "caption";

interface DSTypographyProps
    extends HTMLAttributes<HTMLElement> {
    variant?: DSTypographyVariant;
    as?: "h1" | "h2" | "h3" | "h4" | "p" | "span";
    color?: "primary" | "secondary" | "accent";
    tabular?: boolean;
}

const variantStyles: Record<DSTypographyVariant, string> = {
    largeTitle: "text-ds-large-title font-bold tracking-tight",
    title: "text-ds-title font-bold tracking-tight",
    title2: "text-ds-title-2 font-semibold",
    headline: "text-ds-headline font-semibold",
    body: "text-ds-body font-normal",
    footnote: "text-ds-footnote font-normal",
    caption: "text-ds-caption font-normal",
};

const colorStyles = {
    primary: "text-primary",
    secondary: "text-secondary",
    accent: "text-accent",
};

export function DSTypography({
    variant = "body",
    as: Tag = "p",
    color = "primary",
    tabular = false,
    className = "",
    children,
    ...props
}: DSTypographyProps) {
    return (
        <Tag
            {...props}
            className={`
                ${variantStyles[variant]}
                ${colorStyles[color]}
                ${tabular ? "tabular-nums" : ""}
                ${className}
            `}
        >
            {children}
        </Tag>
    );
}