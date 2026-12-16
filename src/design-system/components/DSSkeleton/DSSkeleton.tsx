import "./DSSkeleton.css";

export function DSSkeleton({ className = "" }: { className?: string }) {
    return <span aria-hidden="true" className={`ds-skeleton ${className}`} />;
}
