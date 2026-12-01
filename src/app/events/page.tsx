export default function EventsPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">
                    Personal Events
                </h1>
                <p className="mt-2 text-slate-500">
                    Manage appointments, vacations, and personal events.
                </p>
            </div>

            <section className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
                <h2 className="text-xl font-semibold">
                    Upcoming Events
                </h2>

                <p className="mt-2 text-slate-500">
                    Personal event management is underway.
                </p>
            </section>
        </div>
    );
}