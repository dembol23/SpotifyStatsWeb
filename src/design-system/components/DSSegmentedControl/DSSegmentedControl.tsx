import { useId } from "react";
import type { ReactNode } from "react";

import "./DSSegmentedControl.css";

export interface DSSegmentedOption<T extends string> {
    value: T;
    label: string;
    icon?: ReactNode;
    disabled?: boolean;
}

export interface DSSegmentedControlProps<T extends string> {
    options: readonly DSSegmentedOption<T>[];
    value: T;
    onChange: (value: T) => void;

    accessibilityLabel: string;

    disabled?: boolean;
    fullWidth?: boolean;
    className?: string;
}

export function DSSegmentedControl<T extends string>({
    options,
    value,
    onChange,
    accessibilityLabel,
    disabled = false,
    fullWidth = false,
    className = "",
}: DSSegmentedControlProps<T>) {
    const id = useId();

    return (
        <fieldset
            disabled={disabled}
            className={`
                ds-segmented-control
                ${fullWidth ? "grid w-full" : "inline-grid"}
                ${className}
            `}
        >
            <legend className="sr-only">
                {accessibilityLabel}
            </legend>

            {options.map(option => (
                <label
                    key={option.value}
                    className="relative"
                >
                    <input
                        type="radio"
                        name={id}
                        value={option.value}
                        checked={value === option.value}
                        disabled={option.disabled}
                        onChange={() => onChange(option.value)}
                        className="peer sr-only"
                    />

                    <span className="ds-segment">
                        {option.icon && (
                            <span aria-hidden="true">
                                {option.icon}
                            </span>
                        )}

                        <span
                            className="ds-segment-label"
                            data-label={option.label}
                        >
                            {option.label}
                        </span>
                    </span>
                </label>
            ))}
        </fieldset>
    );
}