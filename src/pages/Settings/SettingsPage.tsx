import {
    DSCard,
    DSSegmentedControl,
    DSTypography,
    useTheme,
} from "../../design-system";
import type { Theme } from "../../design-system";

import { version } from "../../../package.json";
import { DemoNotice } from "../../components/DemoNotice/DemoNotice";
import { isSpotifyConfigured } from "../../config/spotifyConfig";
import { isDemoMode } from "../../services/demo/demoMode";
import { HistoryDataCard } from "./HistoryDataCard";
import { SpotifyAccountCard } from "./SpotifyAccountCard";

const themes = [
    { value: "system", label: "System" },
    { value: "light", label: "Light" },
    { value: "dark", label: "Dark" },
] as const;

const privacy = [
    {
        name: "Listening history",
        details: "Stays in this browser. It is never uploaded or synced to other devices." + (
            isSpotifyConfigured
                ? " While Spotify is connected, Rankings sends it the IDs of the tracks it needs images for."
                : ""
        ),
    },
    ...(isSpotifyConfigured ? [{
        name: "Spotify connection",
        details: "Kept for this tab only. Your browser talks to Spotify directly, and your password never reaches this app.",
    }] : []),
    {
        name: "Tracking",
        details: "None. The app has no analytics, ads or server of its own.",
    },
];

export function SettingsPage() {
    const { theme, setTheme } = useTheme();

    return (
        <div className="max-w-3xl space-y-6">
            <header>
                <DSTypography variant="largeTitle" as="h1">
                    Settings
                </DSTypography>

                <DSTypography color="secondary">
                    Manage your account, your data and how the app looks.
                </DSTypography>
            </header>

            {isDemoMode() ? (
                <DemoNotice action="Exit demo" leaveTo="/settings">
                    {isSpotifyConfigured
                        ? "Leave it to connect Spotify or manage your own listening history."
                        : "Leave it to manage your own listening history."}
                </DemoNotice>
            ) : isSpotifyConfigured && <SpotifyAccountCard />}

            <DSCard
                padding="lg"
                className="flex flex-wrap items-center justify-between gap-4"
            >
                <div>
                    <DSTypography variant="headline" as="h2">
                        Appearance
                    </DSTypography>

                    <DSTypography variant="footnote" color="secondary">
                        System follows your device’s setting.
                    </DSTypography>
                </div>

                <DSSegmentedControl<Theme>
                    accessibilityLabel="Appearance"
                    options={themes}
                    value={theme}
                    onChange={setTheme}
                />
            </DSCard>

            {!isDemoMode() && <HistoryDataCard />}

            <DSCard padding="lg" className="space-y-4">
                <DSTypography variant="headline" as="h2">
                    Privacy
                </DSTypography>

                <dl className="divide-y divide-separator/40">
                    {privacy.map(({ name, details }) => (
                        <div
                            key={name}
                            className="grid gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-[12rem_1fr] sm:gap-4"
                        >
                            <dt>{name}</dt>
                            <dd className="text-secondary">{details}</dd>
                        </div>
                    ))}
                </dl>
            </DSCard>

            <DSTypography variant="footnote" color="secondary" tabular>
                SpotifyStats {version}
            </DSTypography>
        </div>
    );
}
