"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigationItems = [
    {
        name: "Dashboard",
        href: "/dashboard",
    },
    {
        name: "Scheduling",
        href: "/scheduling",
    },
    {
        name: "Shift Templates",
        href: "/templates",
    },
    {
        name: "Recurring Schedules",
        href: "/recurring",
    },
    {
        name: "Events",
        href: "/events",
    },
    {
        name: "Work Hours",
        href: "/hours",
    },
    {
        name: "Settings",
        href: "/settings",
    },
];

export default function Sidebar() {
    const pathname = usePathname();

    return (
        <aside className="flex w-full shrink-0 flex-col bg-slate-800 text-slate-200 md:w-64">
            <div className="hidden px-6 pb-3 pt-6 text-xs font-semibold uppercase tracking-wider text-slate-400 md:block">
                Workspace
            </div>

            <nav
                aria-label="Main navigation"
                className="flex flex-wrap gap-2 p-4 md:flex-col"
            >
                {navigationItems.map((item) => {
                    const isActive =
                        pathname === item.href ||
                        pathname.startsWith(`${item.href}/`);

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            aria-current={isActive ? "page" : undefined}
                            className={`rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                                isActive
                                    ? "bg-slate-700 text-blue-400"
                                    : "text-slate-300 hover:bg-slate-700 hover:text-white"
                            }`}
                        >
                            {item.name}
                        </Link>
                    );
                })}
            </nav>

            <div className="mt-auto hidden border-t border-slate-700 p-6 md:block">
                <p className="text-xs text-slate-400">
                    Browser-based storage
                </p>

                <p className="mt-1 text-xs text-slate-500">
                    Your schedule stays on this device.
                </p>
            </div>
        </aside>
    );
}