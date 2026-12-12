import type {
    ComponentPropsWithoutRef,
    ReactNode,
} from "react";

import { LoaderCircle } from "lucide-react";
import "./DSButton.css";

export type DSButtonVariant =
    | "primary"
    | "secondary"
    | "ghost"
    | "destructive";

export type DSButtonSize = "sm" | "md" | "lg";

const iconSizeStyles = {
    sm: "size-9 min-h-0 px-0",
    md: "size-11 min-h-0 px-0",
    lg: "size-12 min-h-0 px-0",
};

export interface DSButtonProps
    extends ComponentPropsWithoutRef<"button"> {
    variant?: DSButtonVariant;
    size?: DSButtonSize;
    isLoading?: boolean;
    leadingIcon?: ReactNode;
    trailingIcon?: ReactNode;
    fullWidth?: boolean;
    iconOnly?: boolean;
}

const variantStyles: Record<DSButtonVariant, string> = {
    primary: "ds-button-primary",

    secondary: "bg-control text-primary hover:opacity-80",

    ghost: "bg-transparent text-primary hover:bg-control",

    destructive:
        "bg-danger text-on-danger hover:brightness-95",
};

const sizeStyles: Record<DSButtonSize, string> = {
    sm: "min-h-9 px-3 text-[13px]",
    md: "min-h-11 px-4 text-[15px]",
    lg: "min-h-12 px-6 text-[17px]",
};

export function DSButton({
    variant = "primary",
    size = "md",
    isLoading = false,
    leadingIcon,
    trailingIcon,
    fullWidth = false,
    disabled,
    children,
    className = "",
    type = "button",
    iconOnly = false,
    ...props
}: DSButtonProps) {
    return (
        <button
            {...props}
            type={type}
            disabled={disabled || isLoading}
            aria-busy={isLoading || undefined}
            className={`
                inline-flex items-center justify-center gap-2
                rounded-control font-medium
                transition-colors
                motion-reduce:transition-none
                focus-visible:outline-2
                focus-visible:outline-offset-2
                focus-visible:outline-accent
                disabled:pointer-events-none
                disabled:opacity-40
                ${variantStyles[variant]}
                ${iconOnly ? iconSizeStyles[size] : sizeStyles[size]}
                ${fullWidth ? "w-full" : ""}
                ${className}
            `}
        >
            {isLoading ? (
                <LoaderCircle
                    size={18}
                    aria-hidden="true"
                    className="animate-spin motion-reduce:animate-none"
                />
            ) : leadingIcon && (
                <span aria-hidden="true">
                    {leadingIcon}
                </span>
            )}

            {children}

            {!isLoading && trailingIcon && (
                <span aria-hidden="true">
                    {trailingIcon}
                </span>
            )}
        </button>
    );
}