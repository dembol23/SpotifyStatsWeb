import { useEffect, useState } from "react";
import type { ReactNode } from "react";

import { ThemeContext } from "./ThemeContext";
import type { Theme } from "./ThemeContext";

const THEME_KEY = "spotify-stats-theme";

function getStoredTheme(): Theme {
    const stored = localStorage.getItem(THEME_KEY);

    if (stored === "light" || stored === "dark") {
        return stored;
    }

    return "system";
}

export function ThemeProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [theme, setTheme] = useState<Theme>(getStoredTheme);

    useEffect(() => {
        const mediaQuery = window.matchMedia(
            "(prefers-color-scheme: dark)"
        );

        function applyTheme() {
            const resolvedTheme =
                theme === "system"
                    ? mediaQuery.matches
                        ? "dark"
                        : "light"
                    : theme;

            document.documentElement.dataset.theme =
                resolvedTheme;
        }

        localStorage.setItem(THEME_KEY, theme);

        applyTheme();

        if (theme === "system") {
            mediaQuery.addEventListener("change", applyTheme);
        }

        return () => {
            mediaQuery.removeEventListener("change", applyTheme);
        };
    }, [theme]);

    return (
        <ThemeContext.Provider value={{ theme, setTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}