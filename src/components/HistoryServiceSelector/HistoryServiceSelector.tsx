import { DSSegmentedControl } from "../../design-system";
import type { HistoryService, HistoryServiceFilter } from "../../types/history";

const options = [
    { value: "all", label: "All" },
    { value: "spotify", label: "Spotify" },
    { value: "apple", label: "Apple Music" },
] as const;

interface Props {
    services: HistoryService[];
    value: HistoryServiceFilter;
    onChange: (value: HistoryServiceFilter) => void;
}

// There is nothing to choose until both services have been imported.
export function HistoryServiceSelector({ services, value, onChange }: Props) {
    if (services.length < 2) return null;

    return (
        <div>
            <DSSegmentedControl<HistoryServiceFilter>
                options={options}
                value={value}
                onChange={onChange}
                accessibilityLabel="Music service"
            />
        </div>
    );
}
