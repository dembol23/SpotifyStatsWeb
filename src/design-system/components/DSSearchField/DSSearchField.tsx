import type { ComponentPropsWithoutRef } from "react";
import { Search } from "lucide-react";

import "./DSSearchField.css";

interface DSSearchFieldProps
    extends Omit<ComponentPropsWithoutRef<"input">, "type"> {
    label: string;
}

export function DSSearchField({
    label,
    disabled,
    className = "",
    placeholder = "Search...",
    ...props
}: DSSearchFieldProps) {
    return (
        <label
            className={`
                ds-search-field
                ${disabled ? "opacity-40" : ""}
                ${className}
            `}
        >
            <span className="sr-only">
                {label}
            </span>

            <Search
                size={18}
                aria-hidden="true"
                className="shrink-0 text-secondary"
            />

            <input
                {...props}
                type="search"
                placeholder={placeholder}
                disabled={disabled}
                className="ds-search-input"
            />
        </label>
    );
}