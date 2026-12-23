import { useRef } from "react";
import type { ComponentPropsWithoutRef } from "react";
import { Search, X } from "lucide-react";

import "./DSSearchField.css";

interface DSSearchFieldProps
    extends Omit<ComponentPropsWithoutRef<"input">, "type"> {
    label: string;
    onClear?: () => void;
}

export function DSSearchField({
    label,
    onClear,
    disabled,
    className = "",
    placeholder = "Search...",
    ...props
}: DSSearchFieldProps) {
    const inputRef = useRef<HTMLInputElement>(null);

    return (
        <div
            className={`
                ds-search-field
                ${disabled ? "opacity-40" : ""}
                ${className}
            `}
        >
            <Search
                size={18}
                aria-hidden="true"
                className="shrink-0 text-secondary"
            />

            <input
                {...props}
                ref={inputRef}
                aria-label={label}
                type="search"
                placeholder={placeholder}
                disabled={disabled}
                className="ds-search-input"
            />

            {onClear && props.value && !disabled && (
                <button
                    type="button"
                    aria-label="Clear search"
                    className="ds-search-clear"
                    onClick={() => {
                        onClear();
                        inputRef.current?.focus();
                    }}
                >
                    <X size={16} aria-hidden="true" />
                </button>
            )}
        </div>
    );
}