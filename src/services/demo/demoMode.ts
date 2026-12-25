// Kept for this tab only, so the demo never replaces the app in another one.
const DEMO_KEY = "demo_mode";

export function isDemoMode(): boolean {
    return sessionStorage.getItem(DEMO_KEY) === "on";
}

export function setDemoMode(enabled: boolean): void {
    if (enabled) sessionStorage.setItem(DEMO_KEY, "on");
    else sessionStorage.removeItem(DEMO_KEY);
}
