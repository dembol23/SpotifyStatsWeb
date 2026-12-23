import { Monitor, Sun, Moon } from "lucide-react";

import { useTheme } from "./theme/useTheme";
import type { Theme } from "./theme/ThemeContext";
import {
    Upload,
    Trash2,
    Settings,
    RefreshCw,
    Search,
} from "lucide-react";

import { DSButton, DSIconButton } from "./index";

import { useState } from "react";
import { 
    DSSegmentedControl,
    DSCard,
    DSTypography,
    DSSearchField,
    DSSelect,
    DSDropzone,
    DSProgressBar,
} from "./index";

type TimeRange = "day" | "week" | "month" | "year" | "all";

type RankingType = "tracks" | "artists" | "albums";

export function DesignSystemShowcase() {
    const { theme, setTheme } = useTheme();

    const [timeRange, setTimeRange] = useState<TimeRange>("month");

    const [ranking, setRanking] = useState<RankingType>("artists");

    const [search, setSearch] = useState("");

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

                <DSSegmentedControl<Theme>
                    options={[
                        {
                            value: "system",
                            label: "System",
                            icon: <Monitor size={16} />,
                        },
                        {
                            value: "light",
                            label: "Light",
                            icon: <Sun size={16} />,
                        },
                        {
                            value: "dark",
                            label: "Dark",
                            icon: <Moon size={16} />,
                        },
                    ]}
                    value={theme}
                    onChange={setTheme}
                    accessibilityLabel="Appearance"
                    fullWidth
                />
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

            <section className="rounded-card bg-surface p-6">
                <h2 className="mb-6 text-[22px] font-semibold">
                    Buttons
                </h2>

                <div className="space-y-6">
                    <div className="flex flex-wrap gap-3">
                        <DSButton>Primary</DSButton>

                        <DSButton variant="secondary">
                            Secondary
                        </DSButton>

                        <DSButton variant="ghost">
                            Ghost
                        </DSButton>

                        <DSButton variant="destructive">
                            Destructive
                        </DSButton>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <DSButton size="sm">Small</DSButton>
                        <DSButton size="md">Medium</DSButton>
                        <DSButton size="lg">Large</DSButton>
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <DSButton leadingIcon={<Upload size={18} />}>
                            Import history
                        </DSButton>

                        <DSButton isLoading>
                            Importing
                        </DSButton>

                        <DSButton disabled>
                            Disabled
                        </DSButton>
                    </div>

                    <DSButton fullWidth>
                        Full width
                    </DSButton>

                    <div className="flex flex-wrap gap-3">
                        <DSIconButton
                            icon={<Search size={20} />}
                            aria-label="Search"
                        />

                        <DSIconButton
                            icon={<Settings size={20} />}
                            aria-label="Settings"
                        />

                        <DSIconButton
                            icon={<RefreshCw size={20} />}
                            aria-label="Refresh"
                            variant="secondary"
                        />

                        <DSIconButton
                            icon={<Trash2 size={20} />}
                            aria-label="Delete"
                            variant="destructive"
                        />
                    </div>
                </div>
            </section>

            <section className="rounded-card bg-surface p-6">
                <h2 className="mb-6 text-[22px] font-semibold">
                    Segmented Control
                </h2>

                <div className="space-y-6">
                    <div>
                        <p className="mb-2 text-secondary">
                            Time range
                        </p>

                        <DSSegmentedControl<TimeRange>
                            options={[
                                { value: "day", label: "Day" },
                                { value: "week", label: "Week" },
                                { value: "month", label: "Month" },
                                { value: "year", label: "Year" },
                                { value: "all", label: "All" },
                            ]}
                            value={timeRange}
                            onChange={setTimeRange}
                            accessibilityLabel="Time range"
                            fullWidth
                        />
                    </div>

                    <div>
                        <p className="mb-2 text-secondary">
                            Rankings
                        </p>

                        <DSSegmentedControl<RankingType>
                            options={[
                                { value: "tracks", label: "Tracks" },
                                { value: "artists", label: "Artists" },
                                { value: "albums", label: "Albums" },
                            ]}
                            value={ranking}
                            onChange={setRanking}
                            accessibilityLabel="Ranking type"
                        />
                    </div>

                    <p className="text-secondary">
                        Selected: {timeRange} / {ranking}
                    </p>
                </div>
            </section>

            <DSCard padding="lg">
                <DSTypography variant="title2" as="h2">
                    Cards & Search
                </DSTypography>

                <div className="mt-6 space-y-4">
                    <DSCard>
                        <DSTypography color="secondary">
                            Total listening time
                        </DSTypography>

                        <DSTypography variant="largeTitle" tabular>
                            124h 36m
                        </DSTypography>
                    </DSCard>

                    <DSCard elevated>
                        <DSTypography variant="headline">
                            Elevated card
                        </DSTypography>

                        <DSTypography color="secondary">
                            Example content
                        </DSTypography>
                    </DSCard>

                    <DSSearchField
                        label="Search listening history"
                        placeholder="Search tracks or artists..."
                        value={search}
                        onChange={event => setSearch(event.target.value)}
                        onClear={() => setSearch("")}
                    />

                    <DSSelect<RankingType>
                        accessibilityLabel="Example select"
                        options={[
                            { value: "tracks", label: "Tracks" },
                            { value: "artists", label: "Artists" },
                            { value: "albums", label: "Albums" },
                        ]}
                        value={ranking}
                        onChange={setRanking}
                    />

                    <DSTypography color="secondary">
                        Search query: {search || "None"}
                    </DSTypography>

                    <DSSearchField
                        label="Disabled search"
                        disabled
                    />
                </div>
            </DSCard>

            <DSCard padding="lg" className="space-y-6">
                <DSTypography variant="title2" as="h2">
                    Dropzone & Progress
                </DSTypography>

                <DSDropzone
                    title="Drop files here"
                    description="Example description"
                    buttonLabel="Choose files"
                    icon={<Upload size={32} />}
                    multiple
                    onFiles={() => undefined}
                />

                <DSProgressBar label="Example progress" value={60} max={100} />
            </DSCard>
        </section>
    );
}