import { DSButton, DSCard, DSTypography } from "../../design-system";
import { leaveDemo } from "../../services/demo/demoSession";

interface Props {
    children: string;
    action: string;
    leaveTo: string;
}

export function DemoNotice({ children, action, leaveTo }: Props) {
    return (
        <DSCard padding="lg" className="space-y-4">
            <div>
                <DSTypography variant="headline" as="h2">
                    You’re viewing the demo
                </DSTypography>

                <DSTypography color="secondary">{children}</DSTypography>
            </div>

            <DSButton size="sm" onClick={() => leaveDemo(leaveTo)}>
                {action}
            </DSButton>
        </DSCard>
    );
}
