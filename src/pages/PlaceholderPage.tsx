import {
    DSCard,
    DSTypography,
} from "../design-system";

interface PlaceholderPageProps {
    title: string;
    description: string;
}

export function PlaceholderPage({
    title,
    description,
}: PlaceholderPageProps) {
    return (
        <div className="space-y-6">
            <header>
                <DSTypography variant="largeTitle" as="h1">
                    {title}
                </DSTypography>

                <DSTypography color="secondary">
                    {description}
                </DSTypography>
            </header>

            <DSCard padding="lg">
                <DSTypography variant="headline">
                    Coming soon
                </DSTypography>

                <DSTypography color="secondary">
                    This section is currently in development.
                </DSTypography>
            </DSCard>
        </div>
    );
}