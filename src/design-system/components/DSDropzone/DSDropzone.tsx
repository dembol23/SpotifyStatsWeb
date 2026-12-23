import { useEffect, useRef, useState } from "react";
import type { DragEvent, ReactNode } from "react";

import { DSButton } from "../DSButton/DSButton";
import { DSTypography } from "../DSTypography/DSTypography";
import "./DSDropzone.css";

export interface DSDropzoneProps {
    title: string;
    description?: string;
    buttonLabel: string;
    icon?: ReactNode;
    accept?: string;
    multiple?: boolean;
    disabled?: boolean;
    onFiles: (files: File[]) => void;
}

// `accept` only limits the file picker. Dropped files are passed on as they are.
export function DSDropzone({
    title,
    description,
    buttonLabel,
    icon,
    accept,
    multiple = false,
    disabled = false,
    onFiles,
}: DSDropzoneProps) {
    const input = useRef<HTMLInputElement>(null);
    const [dragging, setDragging] = useState(false);

    useEffect(() => {
        // A file dropped beside the zone would otherwise replace the page.
        function ignore(event: globalThis.DragEvent) {
            if (event.dataTransfer?.types.includes("Files")) event.preventDefault();
        }

        window.addEventListener("dragover", ignore);
        window.addEventListener("drop", ignore);

        return () => {
            window.removeEventListener("dragover", ignore);
            window.removeEventListener("drop", ignore);
        };
    }, []);

    function handleDragOver(event: DragEvent) {
        event.preventDefault();
        event.dataTransfer.dropEffect = disabled ? "none" : "copy";
        if (!disabled) setDragging(true);
    }

    function handleDragLeave(event: DragEvent<HTMLDivElement>) {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            setDragging(false);
        }
    }

    function handleDrop(event: DragEvent) {
        event.preventDefault();
        setDragging(false);

        const files = Array.from(event.dataTransfer.files);
        if (!disabled && files.length > 0) {
            onFiles(multiple ? files : files.slice(0, 1));
        }
    }

    return (
        <div
            className="ds-dropzone flex flex-col items-center px-6 py-10 text-center"
            data-dragging={dragging}
            data-disabled={disabled}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
        >
            {icon && (
                <span aria-hidden="true" className="mb-3 text-secondary">
                    {icon}
                </span>
            )}

            <DSTypography variant="headline">{title}</DSTypography>

            {description && (
                <DSTypography variant="footnote" color="secondary" className="mt-1 max-w-md">
                    {description}
                </DSTypography>
            )}

            <DSButton
                variant="secondary"
                className="mt-5"
                disabled={disabled}
                onClick={() => input.current?.click()}
            >
                {buttonLabel}
            </DSButton>

            <input
                ref={input}
                type="file"
                hidden
                accept={accept}
                multiple={multiple}
                onChange={event => {
                    const files = Array.from(event.target.files ?? []);
                    // Lets the same file be picked again after it was removed.
                    event.target.value = "";
                    if (files.length > 0) onFiles(files);
                }}
            />
        </div>
    );
}
