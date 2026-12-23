import { useState } from "react";
import { Link } from "react-router";
import { Download } from "lucide-react";

import { SavedHistoryCard } from
    "../../components/SavedHistory/SavedHistoryCard";
import { DSButton } from "../../design-system";
import { useSavedHistory } from "../../hooks/useSavedHistory";
import { exportHistory } from
    "../../services/history/historyExportService";
import { downloadFile } from "../../utils/downloadFile";

export function HistoryDataCard() {
    const history = useSavedHistory();
    const [isExporting, setIsExporting] = useState(false);
    const [exportFailed, setExportFailed] = useState(false);

    async function handleExport() {
        setIsExporting(true);
        setExportFailed(false);

        try {
            downloadFile(await exportHistory());
        } catch {
            setExportFailed(true);
        } finally {
            setIsExporting(false);
        }
    }

    return (
        <SavedHistoryCard
            history={history}
            disabled={isExporting}
            actions={
                <DSButton
                    size="sm"
                    variant="secondary"
                    leadingIcon={<Download size={16} />}
                    isLoading={isExporting}
                    onClick={handleExport}
                >
                    Export history
                </DSButton>
            }
        >
            {exportFailed && (
                <p role="alert" className="text-danger">
                    The history could not be exported. Try again.
                </p>
            )}

            {history.saved && (
                history.saved.count > 0 ? (
                    <p className="text-ds-footnote text-secondary">
                        The export is a JSON file that you can add again in{" "}
                        <Link to="/import-history" className="text-accent underline">
                            Import History
                        </Link>
                        , here or in another browser.
                    </p>
                ) : (
                    <Link to="/import-history" className="inline-block text-accent underline">
                        Import history
                    </Link>
                )
            )}
        </SavedHistoryCard>
    );
}
