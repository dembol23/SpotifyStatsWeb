import { LibraryPage } from "./pages/Library/LibraryPage";
import { HistoryPage } from "./pages/History/HistoryPage";
import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
} from "react-router";

import { AppLayout } from "./layouts/AppLayout";
import { SpotifyCallbackPage } from "./pages/SpotifyCallbackPage";
import { DemoPage } from "./pages/Demo/DemoPage";
import { OverviewPage } from "./pages/Overview/OverviewPage";
import { RankingsPage } from "./pages/Rankings/RankingsPage";
import { SettingsPage } from "./pages/Settings/SettingsPage";
import { StatisticsPage } from "./pages/Statistics/StatisticsPage";

import { ImportHistoryPage } from "./pages/ImportHistory/ImportHistoryPage";
import { DesignSystemShowcase } from "./design-system/DesignSystemShowcase";

import DebugView from "./DebugView";

function App() {
    return (
        <BrowserRouter basename={import.meta.env.BASE_URL}>
            <Routes>
                <Route element={<AppLayout />}>
                    <Route index element={<OverviewPage />} />

                    <Route path="statistics" element={<StatisticsPage />} />

                    <Route path="rankings" element={<RankingsPage />} />

                    <Route path="history" element={<HistoryPage />} />

                    <Route path="library" element={<LibraryPage />} />

                    <Route
                        path="import-history"
                        element={<ImportHistoryPage />}
                    />

                    <Route path="settings" element={<SettingsPage />} />
                </Route>

                <Route path="/demo" element={<DemoPage />} />

                <Route
                    path="/callback"
                    element={<SpotifyCallbackPage />}
                />

                {import.meta.env.DEV && (
                    <>
                        <Route
                            path="/debug"
                            element={<DebugView />}
                        />

                        <Route
                            path="/design-system"
                            element={<DesignSystemShowcase />}
                        />
                    </>
                )}

                <Route
                    path="*"
                    element={<Navigate to="/" replace />}
                />
            </Routes>
        </BrowserRouter>
    );
}

export default App;