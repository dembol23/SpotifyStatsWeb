import {
    BrowserRouter,
    Routes,
    Route,
    Navigate,
} from "react-router";

import { AppLayout } from "./layouts/AppLayout";
import { PlaceholderPage } from "./pages/PlaceholderPage";
import { SpotifyCallbackPage } from "./pages/SpotifyCallbackPage";

import { HistoryImportDebug } from "./components/HistoryImportDebug";
import { DesignSystemShowcase } from "./design-system/DesignSystemShowcase";

import DebugView from "./DebugView";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route element={<AppLayout />}>
                    <Route
                        index
                        element={
                            <PlaceholderPage
                                title="Overview"
                                description="Your listening activity at a glance."
                            />
                        }
                    />

                    <Route
                        path="statistics"
                        element={
                            <PlaceholderPage
                                title="Statistics"
                                description="Explore your listening habits."
                            />
                        }
                    />

                    <Route
                        path="rankings"
                        element={
                            <PlaceholderPage
                                title="Rankings"
                                description="Your favorite artists and tracks."
                            />
                        }
                    />

                    <Route
                        path="history"
                        element={
                            <PlaceholderPage
                                title="History"
                                description="Explore your listening history."
                            />
                        }
                    />

                    <Route
                        path="library"
                        element={
                            <PlaceholderPage
                                title="Library"
                                description="Your personal music archive."
                            />
                        }
                    />

                    <Route
                        path="import-history"
                        element={<HistoryImportDebug />}
                    />

                    <Route
                        path="settings"
                        element={
                            <PlaceholderPage
                                title="Settings"
                                description="Manage your account and preferences."
                            />
                        }
                    />
                </Route>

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