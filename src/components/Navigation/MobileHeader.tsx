import { AudioLines } from "lucide-react";
import { NavLink } from "react-router";

import { managementItems } from "./navigationItems";

export function MobileHeader() {
    return (
        <div className="flex items-center justify-between gap-3 border-b border-separator/40 bg-glass px-4 py-2 md:hidden">
            <div className="flex items-center gap-3">
                <div className="flex size-9 items-center justify-center rounded-control bg-[#292929] text-white">
                    <AudioLines size={22} aria-hidden="true" />
                </div>

                <span className="font-semibold tracking-tight">SpotifyStats</span>
            </div>

            <nav aria-label="Management" className="flex gap-1">
                {managementItems.map(({ label, path, icon: Icon }) => (
                    <NavLink
                        key={path}
                        to={path}
                        aria-label={label}
                        className={({ isActive }) => `
                            flex size-11 items-center justify-center rounded-control
                            focus-visible:outline-2 focus-visible:outline-accent
                            ${isActive ? "bg-accent/10 text-primary" : "text-secondary"}
                        `}
                    >
                        <Icon size={21} aria-hidden="true" />
                    </NavLink>
                ))}
            </nav>
        </div>
    );
}
