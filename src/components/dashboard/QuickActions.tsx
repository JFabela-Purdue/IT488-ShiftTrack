import Link from "next/link";

const actions = [
    {
        title: "Manage Schedule",
        description:
            "Create, edit, and view your work shifts.",
        href: "/scheduling",
    },
    {
        title: "Shift Temeplates",
        description:
            "Create reusable work shfit configurations.",
        href: "/templates",
    },
    {
        title: "Personal Events",
        description:
            "View the personal events page.",
        href: "/events",
    },
    {
        title: "Work Hours",
        description:
            "View the work hours page.",
        href: "/hours",
    },
    {
        title: "Settings",
        description:
            "View application preferences",
        href: "/settings",
    },
];

export default function QuickActions() {
    return (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="mb-4 text-xl font-semibold">
                Quick Actions
            </h2>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {actions.map((action) => (
                    <Link
                        key={action.href}
                        href={action.href}
                        className="block rounded-lg border border-slate-200 p-4 transtion-colors hover:border-blue-300 hover:bg-blue-50"
                    >
                        <h3 className="font-semibold text-blue-600">
                            {action.title}
                        </h3>

                        <p className="mt-1 text-sm text-slate-500">
                            {action.description}
                        </p>
                    </Link>
                ))}
            </div>
        </section>
    );
}