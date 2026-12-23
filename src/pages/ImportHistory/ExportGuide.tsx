import type { ReactNode } from "react";

import { DSCard, DSTypography } from "../../design-system";

interface GuideColumn {
    name: string;
    note?: string;
    facts: { label: string; value: string }[];
}

const spotifyExports: GuideColumn[] = [
    {
        name: "Extended streaming history",
        note: "Recommended",
        facts: [
            { label: "Covers", value: "Everything since you created your account" },
            { label: "Details", value: "Albums, skips and shuffle included" },
            { label: "Files to add", value: "Streaming_History_Audio_*.json" },
        ],
    },
    {
        name: "Account data",
        facts: [
            { label: "Covers", value: "The past year" },
            { label: "Details", value: "Tracks and artists only" },
            { label: "Files to add", value: "StreamingHistory_music_*.json" },
        ],
    },
];

const appleFiles: GuideColumn[] = [
    {
        name: "Play history",
        facts: [
            { label: "Contains", value: "Every play, with albums, skips and shuffle" },
            { label: "File to add", value: "Apple Music Play Activity.csv" },
        ],
    },
    {
        name: "Artist names",
        facts: [
            { label: "Contains", value: "The artists, which the play history leaves out" },
            { label: "File to add", value: "Apple Music - Play History Daily Tracks.csv" },
        ],
    },
];

function Guide({ title, columns, children }: {
    title: string;
    columns: GuideColumn[];
    children: ReactNode;
}) {
    return (
        <DSCard padding="lg" className="space-y-5">
            <div>
                <DSTypography variant="title2" as="h2">{title}</DSTypography>
                <DSTypography color="secondary" className="mt-1 max-w-2xl">{children}</DSTypography>
            </div>

            <div className="grid gap-6 border-t border-separator/40 pt-5 md:grid-cols-2">
                {columns.map(({ name, note, facts }) => (
                    <section key={name} className="min-w-0">
                        <DSTypography variant="headline" as="h3">{name}</DSTypography>
                        {note && (
                            <DSTypography variant="footnote" color="accent">{note}</DSTypography>
                        )}

                        <dl className="mt-3 space-y-2 [&_dt]:text-ds-footnote [&_dt]:text-secondary">
                            {facts.map(({ label, value }) => (
                                <div key={label}>
                                    <dt>{label}</dt>
                                    <dd className="wrap-anywhere">{value}</dd>
                                </div>
                            ))}
                        </dl>
                    </section>
                ))}
            </div>
        </DSCard>
    );
}

function GuideLink({ href, children }: { href: string; children: ReactNode }) {
    return (
        <a href={href} target="_blank" rel="noreferrer" className="text-accent underline">
            {children}
        </a>
    );
}

export function ExportGuide() {
    return (
        <>
            <Guide title="Get your files from Spotify" columns={spotifyExports}>
                Request a copy of your data on{" "}
                <GuideLink href="https://www.spotify.com/account/privacy/">
                    Spotify’s privacy page
                </GuideLink>
                . Spotify emails you a download link when it’s ready. Two of the packages
                contain listening history. Import only one of them, because they can’t be combined.
            </Guide>

            <Guide title="Get your files from Apple Music" columns={appleFiles}>
                Request a copy of your Apple Media Services information on{" "}
                <GuideLink href="https://privacy.apple.com/">
                    Apple’s privacy page
                </GuideLink>
                . In the download, unzip Apple_Media_Services.zip and open the Apple Music Activity
                folder. Add both files below together. Apple Music and Spotify history can be combined.
            </Guide>
        </>
    );
}
