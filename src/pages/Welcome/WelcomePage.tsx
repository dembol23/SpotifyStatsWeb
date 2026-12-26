import { useNavigate } from "react-router";

import { DSButton, DSTypography } from "../../design-system";
import { isSpotifyConfigured } from "../../config/spotifyConfig";
import { createCover } from "../../services/demo/demoArtwork";
import { demoCatalog } from "../../services/demo/demoCatalog";

const covers = demoCatalog.slice(0, 9).map(({ tracks }) => tracks[0].albumName);

const facts = [
    {
        title: "Your whole history",
        details: "Import the files Spotify or Apple Music gives you and see every play, not just the recent ones.",
    },
    {
        title: "Private by design",
        details: "Files are read on this device. Your listening history is never uploaded.",
    },
    {
        title: "No account needed",
        details: isSpotifyConfigured
            ? "Connecting Spotify is optional. It adds your liked songs, top lists and cover art."
            : "There is nothing to sign up for. Import your files or start with the demo.",
    },
];

export function WelcomePage() {
    const navigate = useNavigate();

    return (
        <div className="space-y-12 py-4 md:py-10">
            <div className="grid items-center gap-10 lg:grid-cols-[1fr_20rem]">
                <div className="max-w-xl">
                    <h1 className="text-4xl font-bold tracking-tight text-balance md:text-5xl">
                        See what you’ve really been listening to
                    </h1>

                    <DSTypography color="secondary" className="mt-4 text-lg leading-7">
                        Turn your music history into rankings, habits and a calendar
                        of every day you pressed play.
                    </DSTypography>

                    <div className="mt-8 flex flex-wrap gap-3">
                        <DSButton onClick={() => navigate("/demo")}>
                            Explore the demo
                        </DSButton>

                        <DSButton variant="secondary" onClick={() => navigate("/import-history")}>
                            Import your history
                        </DSButton>
                    </div>

                    <DSTypography variant="footnote" color="secondary" className="mt-3">
                        The demo uses fictional artists and made-up listening data.
                    </DSTypography>
                </div>

                <div aria-hidden="true" className="hidden grid-cols-3 gap-3 lg:grid">
                    {covers.map(name => (
                        <img key={name} src={createCover(name)} alt="" className="aspect-square w-full rounded-lg" />
                    ))}
                </div>
            </div>

            <dl className="grid gap-6 border-t border-separator/40 pt-8 md:grid-cols-3">
                {facts.map(({ title, details }) => (
                    <div key={title}>
                        <dt className="text-ds-headline font-semibold">{title}</dt>
                        <dd className="mt-1 text-secondary">{details}</dd>
                    </div>
                ))}
            </dl>
        </div>
    );
}
