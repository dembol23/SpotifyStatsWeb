import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App";
import { SpotifyAuthProvider } from
    "./context/SpotifyAuthProvider";
import { ThemeProvider } from
    "./design-system/theme/ThemeProvider";
import "./index.css";

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <ThemeProvider>
            <SpotifyAuthProvider>
                <App />
            </SpotifyAuthProvider>
        </ThemeProvider>
    </StrictMode>
);