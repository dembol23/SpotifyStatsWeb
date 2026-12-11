import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App";
import { SpotifyAuthProvider } from "./context/SpotifyAuthProvider";

import "./index.css";

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <SpotifyAuthProvider>
            <App />
        </SpotifyAuthProvider>
    </StrictMode>
);