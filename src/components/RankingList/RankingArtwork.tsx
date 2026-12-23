import { useState } from "react";
import { Disc3, Music, UserRound } from "lucide-react";

import type { RankingType } from "../../types/analytics";

interface Props {
    type: RankingType;
    imageUrl: string | undefined;
    size?: "sm" | "lg";
}

const icons = {
    tracks: Music,
    artists: UserRound,
    albums: Disc3,
};

const sizes = {
    sm: "size-11",
    lg: "size-28 sm:size-36",
};

export function RankingArtwork({ type, imageUrl, size = "sm" }: Props) {
    const [failedUrl, setFailedUrl] = useState<string | null>(null);
    const Icon = icons[type];

    if (!imageUrl || imageUrl === failedUrl) {
        return (
            <div className={`${sizes[size]} flex shrink-0 items-center justify-center rounded-artwork bg-control`}>
                <Icon
                    size={size === "lg" ? 40 : 20}
                    aria-hidden="true"
                    className="text-secondary"
                />
            </div>
        );
    }

    // Spotify asks for uncropped artwork with 4px corners, or 8px on large screens.
    return (
        <img
            src={imageUrl}
            alt=""
            loading="lazy"
            onError={() => setFailedUrl(imageUrl)}
            className={`${sizes[size]} shrink-0 rounded-sm object-contain md:rounded-lg`}
        />
    );
}
