import {
    LayoutDashboard,
    ChartNoAxesColumn,
    Trophy,
    History,
    Library,
    Upload,
    Settings,
} from "lucide-react";

export const navigationItems = [
    { label: "Overview", path: "/", icon: LayoutDashboard },
    { label: "Statistics", path: "/statistics", icon: ChartNoAxesColumn },
    { label: "Rankings", path: "/rankings", icon: Trophy },
    { label: "History", path: "/history", icon: History },
    { label: "Library", path: "/library", icon: Library },
];

export const managementItems = [
    { label: "Import History", path: "/import-history", icon: Upload },
    { label: "Settings", path: "/settings", icon: Settings },
];
