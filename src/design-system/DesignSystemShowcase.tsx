import { Monitor, Sun, Moon } from "lucide-react";

import { useTheme } from "./theme/useTheme";
import type { Theme } from "./theme/ThemeContext";

const themeOptions = [
    { value: "system", label: "System", icon: Monitor },
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
] as const;

export function DesignSystemShowcase() {
    const { theme, setTheme } = useTheme();

    return (
        <section className="mx-auto max-w-4xl space-y-8 p-8">
            <header>
                <h1 className="text-[34px] font-bold">
                    Design System
                </h1>

                <p className="mt-2 text-secondary">
                    SpotifyStats Web
                </p>
            </header>

            <section className="rounded-card bg-surface p-6">
                <h2 className="mb-4 text-[22px] font-semibold">
                    Appearance
                </h2>

                <div
                    role="group"
                    aria-label="Appearance"
                    className="flex flex-wrap gap-3"
                >
                    {themeOptions.map(option => {
                        const Icon = option.icon;
                        const isSelected = theme === option.value;

                        return (
                            <button
                                key={option.value}
                                aria-pressed={isSelected}
                                onClick={() =>
                                    setTheme(option.value as Theme)
                                }
                                className={`
                                    flex items-center gap-2
                                    rounded-control px-4 py-3
                                    focus-visible:outline-2
                                    focus-visible:outline-offset-2
                                    focus-visible:outline-accent
                                    ${isSelected
                                        ? "bg-action text-white"
                                        : "bg-background text-primary"
                                    }
                                `}
                            >
                                <Icon size={18} />
                                {option.label}
                            </button>
                        );
                    })}
                </div>
            </section>

            <section className="rounded-card bg-surface p-6">
                <h2 className="mb-4 text-[22px] font-semibold">
                    Typography
                </h2>

                <div className="space-y-4">
                    <p className="text-[34px] font-bold">
                        Large Title
                    </p>

                    <p className="text-[28px] font-bold">
                        Title 1
                    </p>

                    <p className="text-[22px] font-semibold">
                        Title 2
                    </p>

                    <p className="text-[17px] font-semibold">
                        Headline
                    </p>

                    <p className="text-[15px]">
                        Body text
                    </p>

                    <p className="text-[11px] text-secondary">
                        Caption
                    </p>
                </div>
            </section>
        </section>
    );
}