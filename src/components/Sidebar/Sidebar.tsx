import { NavLink } from "react-router";

import { AudioLines } from "lucide-react";

import {
    managementItems,
    navigationItems,
} from "../Navigation/navigationItems";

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
                sticky top-0 hidden
                h-dvh w-60 shrink-0 flex-col gap-6
                border-r border-separator/40
                bg-glass p-4 backdrop-blur-xl
                md:flex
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
                className="flex flex-col gap-6"
            >
                <div className="flex flex-col gap-1">
                    <p className="px-3 pb-2 text-ds-footnote text-secondary">
                        Discover
                    </p>

                    {renderItems(navigationItems)}
                </div>

                <div className="flex flex-col gap-1">
                    <p className="px-3 pb-2 text-ds-footnote text-secondary">
                        Management
                    </p>

                    {renderItems(managementItems)}
                </div>
            </nav>

            {import.meta.env.DEV && (
                <div className="mt-auto space-y-2 px-3">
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