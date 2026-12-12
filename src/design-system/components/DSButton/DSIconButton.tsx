import type { ReactNode } from "react";

import { DSButton } from "./DSButton";
import type { DSButtonProps } from "./DSButton";

interface DSIconButtonProps
    extends Omit<
        DSButtonProps,
        | "children"
        | "leadingIcon"
        | "trailingIcon"
        | "fullWidth"
        | "aria-label"
        | "iconOnly"
    > {
    icon: ReactNode;
    "aria-label": string;
}

export function DSIconButton({
    icon,
    variant = "ghost",
    size = "md",
    isLoading = false,
    className = "",
    "aria-label": ariaLabel,
    ...props
}: DSIconButtonProps) {
    return (
        <DSButton
            {...props}
            variant={variant}
            size={size}
            isLoading={isLoading}
            aria-label={ariaLabel}
            title={props.title ?? ariaLabel}
            className={className}
            leadingIcon={!isLoading ? icon : undefined}
            iconOnly
        />
    );
}