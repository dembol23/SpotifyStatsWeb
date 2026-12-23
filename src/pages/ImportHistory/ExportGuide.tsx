import { DSCard, DSTypography } from "../../design-system";

const exports = [
    {
        name: "Extended streaming history",
        note: "Recommended",
        covers: "Everything since you created your account",
        details: "Albums, skips and shuffle included",
        files: "Streaming_History_Audio_*.json",
    },
    {
        name: "Account data",
        note: null,
        covers: "The past year",
        details: "Tracks and artists only",
        files: "StreamingHistory_music_*.json",
    },
];

export function ExportGuide() {
    return (
        <DSCard padding="lg" className="space-y-5">
            <div>
                <DSTypography variant="title2" as="h2">
                    Get your files from Spotify
                </DSTypography>

                <DSTypography color="secondary" className="mt-1 max-w-2xl">
                    Request a copy of your data on{" "}
                    <a
                        href="https://www.spotify.com/account/privacy/"
                        target="_blank"
                        rel="noreferrer"
                        className="text-accent underline"
                    >
                        Spotify’s privacy page
                    </a>
                    . Spotify emails you a download link when it’s ready. Two of the packages
                    contain listening history. Import only one of them, because they can’t be combined.
                </DSTypography>
            </div>

            <div className="grid gap-6 border-t border-separator/40 pt-5 md:grid-cols-2">
                {exports.map(({ name, note, covers, details, files }) => (
                    <section key={name} className="min-w-0">
                        <DSTypography variant="headline" as="h3">{name}</DSTypography>
                        {note && (
                            <DSTypography variant="footnote" color="accent">{note}</DSTypography>
                        )}

                        <dl className="mt-3 space-y-2 [&_dt]:text-ds-footnote [&_dt]:text-secondary">
                            <div><dt>Covers</dt><dd>{covers}</dd></div>
                            <div><dt>Details</dt><dd>{details}</dd></div>
                            <div><dt>Files to add</dt><dd className="break-all">{files}</dd></div>
                        </dl>
                    </section>
                ))}
            </div>
        </DSCard>
    );
}
