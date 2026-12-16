import type { ComponentProps } from "react";
import { DSCard, DSTypography } from "../../design-system";
import { DSSkeleton } from "../../design-system/components/DSSkeleton/DSSkeleton";
import { DistributionChart } from "./DistributionChart";

type Props = ComponentProps<typeof DistributionChart> & {
    title: string;
    subtitle: string;
    loading?: boolean;
};

export function DistributionChartCard({ title, subtitle, loading, ...chart }: Props) {
    return (
        <DSCard padding="lg">
            <DSTypography variant="title2" as="h2">{title}</DSTypography>
            <DSTypography color="secondary" className="mb-6">
                {loading ? (
                    <span className="flex h-[1lh] items-center">
                        <DSSkeleton className="h-4 w-56" />
                    </span>
                ) : subtitle}
            </DSTypography>
            {loading ? <DSSkeleton className="h-56 w-full" /> : <DistributionChart {...chart} />}
        </DSCard>
    );
}
