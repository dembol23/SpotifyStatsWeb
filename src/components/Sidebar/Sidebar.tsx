import { NavLink } from "react-router";

import {
    AudioLines,
    LayoutDashboard,
    ChartNoAxesColumn,
    Trophy,
    History,
    Library,
    Upload,
    Settings,
} from "lucide-react";

const navigationItems = [
    { label: "Overview", path: "/", icon: LayoutDashboard },
    { label: "Statistics", path: "/statistics", icon: ChartNoAxesColumn },
    { label: "Rankings", path: "/rankings", icon: Trophy },
    { label: "History", path: "/history", icon: History },
    { label: "Library", path: "/library", icon: Library },
];

const managementItems = [
    { label: "Import History", path: "/import-history", icon: Upload },
    { label: "Settings", path: "/settings", icon: Settings },
];

export function Sidebar() {
    function renderItems(items: typeof navigationItems) {
        return items.map(({ label, path, icon: Icon }) => (
            <NavLink
                key={path}
                to={path}
                end={path === "/"}
                className={({ isActive }) => `
                    flex items-center gap-3
                    whitespace-nowrap rounded-control
                    px-3 py-2.5 text-ds-body font-medium
                    focus-visible:outline-2
                    focus-visible:outline-accent
                    ${isActive
                        ? "bg-accent/10 text-primary"
                        : "text-secondary hover:bg-control"
                    }
                `}
            >
                <Icon size={19} aria-hidden="true" />
                <span>{label}</span>
            </NavLink>
        ));
    }

    return (
        <aside
            className="
                flex flex-col gap-6
                border-b border-separator/40
                bg-glass p-4 backdrop-blur-xl
                md:sticky md:top-0
                md:h-dvh md:w-60 md:shrink-0
                md:border-r md:border-b-0
            "
        >
            <div className="flex items-center gap-3 px-2">
                <div
                    className="
                        flex size-9 items-center justify-center
                        rounded-control bg-[#292929] text-white
                    "
                >
                    <AudioLines size={22} />
                </div>

                <span className="font-semibold tracking-tight">
                    SpotifyStats
                </span>
            </div>

            <nav
                aria-label="Main navigation"
                className="
                    flex gap-2 overflow-x-auto
                    md:flex-col md:gap-6
                "
            >
                <div className="flex gap-1 md:flex-col">
                    <p className="hidden px-3 pb-2 text-ds-footnote text-secondary md:block">
                        Discover
                    </p>

                    {renderItems(navigationItems)}
                </div>

                <div className="flex gap-1 md:flex-col">
                    <p className="hidden px-3 pb-2 text-ds-footnote text-secondary md:block">
                        Management
                    </p>

                    {renderItems(managementItems)}
                </div>
            </nav>

            {import.meta.env.DEV && (
                <div className="hidden mt-auto space-y-2 px-3 md:block">
                    <p className="text-ds-caption text-secondary">
                        DEVELOPMENT
                    </p>

                    <NavLink
                        to="/design-system"
                        className="block text-ds-footnote text-secondary hover:text-primary"
                    >
                        Design System
                    </NavLink>

                    <NavLink
                        to="/debug"
                        className="block text-ds-footnote text-secondary hover:text-primary"
                    >
                        Debug View
                    </NavLink>
                </div>
            )}
        </aside>
    );
}