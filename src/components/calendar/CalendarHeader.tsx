"use client";

import type { CalendarView } from "@/utils/calendarUtils";

interface CalendarHeaderProps {
    title: string;
    view: CalendarView;
    onPrevious: () => void;
    onNext: () => void;
    onToday: () => void;
    onViewChange: (view: CalendarView) => void;
}

export default function CalendarHeader({
    title,
    view,
    onPrevious,
    onNext,
    onToday,
    onViewChange,
}: CalendarHeaderProps) {
    const buttonClass =
        "rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-100";

    return (
        <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
                <button
                    type="button"
                    onClick={onPrevious}
                    className={buttonClass}
                    aria-label="Previous calendar period"
                >
                    &larr;
                </button>

                <h2 className="text-lg font-semibold">
                    {title}
                </h2>

                <button
                    type="button"
                    onClick={onNext}
                    className={buttonClass}
                    aria-label="Next calendar period"
                >
                    &rarr;
                </button>

                <button
                    type="button"
                    onClick={onToday}
                    className={buttonClass}
                >
                    Today
                </button>
            </div>

            <div className="flex overflow-hidden rounded-lg border border-slate-300">
                <button
                    type="button"
                    aria-pressed={view === "month"}
                    onClick={() => onViewChange("month")}
                    className={`px-4 py-2 text-sm font-medium ${
                        view === "month"
                            ? "bg-blue-600 text-white"
                            : "bg-white text-slate-700 hover:bg-slate-100"
                    }`}
                >
                    Month
                </button>

                <button
                    type="button"
                    aria-pressed={view === "week"}
                    onClick={() => onViewChange("week")}
                    className={`px-4 py-2 text-sm font-medium ${
                        view === "week"
                            ? "bg-blue-600 text-white"
                            : "bg-white text-slate-700 hover:bg-slate-100"
                    }`}
                >
                    Week
                </button>
            </div>
        </div>
    );
}