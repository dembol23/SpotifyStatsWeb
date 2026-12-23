import type { ComponentPropsWithoutRef } from "react";
import { ChevronsUpDown } from "lucide-react";

import "./DSSelect.css";

export interface DSSelectOption<T extends string> {
    value: T;
    label: string;
}

export interface DSSelectProps<T extends string>
    extends Omit<
        ComponentPropsWithoutRef<"select">,
        "value" | "onChange" | "children" | "multiple" | "size"
    > {
    options: readonly DSSelectOption<T>[];
    value: T;
    onChange: (value: T) => void;

    accessibilityLabel: string;
}

export function DSSelect<T extends string>({
    options,
    value,
    onChange,
    accessibilityLabel,
    className = "",
    ...props
}: DSSelectProps<T>) {
    return (
        <span className={`ds-select ${className}`}>
            <select
                {...props}
                aria-label={accessibilityLabel}
                value={value}
                onChange={event => onChange(event.target.value as T)}
            >
                {options.map(option => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>

            <ChevronsUpDown size={14} aria-hidden="true" />
        </span>
    );
}
