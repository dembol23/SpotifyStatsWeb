import { NavLink } from "react-router";

import { navigationItems } from "./navigationItems";

export function MobileTabBar() {
    return (
        <nav
            aria-label="Main navigation"
            className="
                fixed inset-x-0 bottom-0 z-10 grid grid-cols-5
                border-t border-separator/40 bg-surface/90 backdrop-blur-xl
                pb-[env(safe-area-inset-bottom)] md:hidden
            "
        >
            {navigationItems.map(({ label, path, icon: Icon }) => (
                <NavLink
                    key={path}
                    to={path}
                    end={path === "/"}
                    className={({ isActive }) => `
                        flex min-w-0 flex-col items-center gap-1 py-2
                        text-[0.6875rem] leading-4 font-medium
                        focus-visible:outline-2 focus-visible:-outline-offset-2
                        focus-visible:outline-accent
                        ${isActive ? "text-accent" : "text-secondary"}
                    `}
                >
                    <Icon size={22} aria-hidden="true" />
                    <span>{label}</span>
                </NavLink>
            ))}
        </nav>
    );
}
