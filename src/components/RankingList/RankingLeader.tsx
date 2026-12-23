import type { ReactNode } from "react";
import { DSCard, DSTypography } from "../../design-system";
import { DSSkeleton } from "../../design-system/components/DSSkeleton/DSSkeleton";

interface Props {
    loading: boolean;
    showSubtitle: boolean;
    artwork?: ReactNode;
    children: ReactNode;
}

export function RankingLeader({ loading, showSubtitle, artwork, children }: Props) {
    return (
        <DSCard padding="lg">
            <div className="flex items-center gap-4 sm:gap-6">
                {artwork}
                <div className="min-w-0 flex-1 wrap-break-word">
                    <DSTypography color="secondary">Most listened</DSTypography>
                    {loading ? (
                        <div aria-hidden="true">
                            <div className="flex h-10 items-center">
                                <DSSkeleton className="h-8 w-48" />
                            </div>
                            {showSubtitle && <DSSkeleton className="my-1 h-4 w-32" />}
                            <div className="mt-4 flex h-9 items-center">
                                <DSSkeleton className="h-6 w-32" />
                            </div>
                        </div>
                    ) : children}
                </div>
            </div>
        </DSCard>
    );
}
