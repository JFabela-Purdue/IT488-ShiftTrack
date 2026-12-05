export default function HoursPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">
                    Work Hours
                </h1>
                <p className="mt-2 text-slate-500">
                    Review and monitor your scheduled work hours.
                </p>
            </div>

            <section className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
                <h2 className="text-xl font-semibold">
                    Work Hours Summary
                </h2>
                <p className="mt-2 text-slate-500">
                    Work-hour calculations and reporting are underway.
                </p>
            </section>
        </div>
    );
}