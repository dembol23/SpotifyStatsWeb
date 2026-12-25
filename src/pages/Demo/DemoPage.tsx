import { useEffect, useRef, useState } from "react";
import { LoaderCircle } from "lucide-react";
import { Link, Navigate } from "react-router";

import { DSTypography } from "../../design-system";
import { startDemo } from "../../services/demo/demoSession";

// Opening /demo starts the demo, so it can be linked to directly.
export function DemoPage() {
    const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
    const start = useRef<Promise<void> | null>(null);

    useEffect(() => {
        let active = true;
        start.current ??= startDemo();

        start.current
            .then(() => {
                if (active) setStatus("ready");
            })
            .catch(() => {
                if (active) setStatus("error");
            });

        return () => {
            active = false;
        };
    }, []);

    if (status === "ready") return <Navigate to="/" replace />;

    return (
        <main className="flex min-h-dvh flex-col items-center justify-center gap-4 p-4 text-center">
            {status === "error" ? (
                <>
                    <p role="alert">
                        The demo could not start. Your browser may be blocking storage for this site.
                    </p>
                    <Link to="/" className="text-accent underline">Go to the app</Link>
                </>
            ) : (
                <>
                    <LoaderCircle
                        size={32}
                        aria-hidden="true"
                        className="animate-spin text-secondary motion-reduce:animate-none"
                    />
                    <DSTypography role="status" variant="headline">
                        Preparing the demo…
                    </DSTypography>
                </>
            )}
        </main>
    );
}
