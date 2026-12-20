import Link from "next/link";
import type {
    Shift,
    AppSettings,
} from "@/types";
import {
    getSevenDayOverview,
} from "@/utils/dashboardUtils";
import {
    isSameDay,
} from "@/utils/calendarUtils";

interface ScheduleOverviewProps {
    shifts: Shift[];
    settings: AppSettings;
    today: Date;
}

export default function ScheduleOverview({
    shifts,
    settings,
    today,
}: ScheduleOverviewProps) {
    const days = getSevenDayOverview(
        shifts,
        today
    );

    function formatTime(value: string): string {
        return new Date(value).toLocaleTimeString(
            "en-US",
            {
                hour: "2-digit",
                minute: "2-digit",
                hourCycle:
                    settings.timeFormat === "12h"
                        ? "h12"
                        : "h23",
            }
        );
    }

    function getTimeLabel(
        shift: Shift,
        date: Date
    ): string {
        const startsToday = isSameDay(
            new Date(shift.startDateTime),
            date
        );

        const endsToday = isSameDay(
            new Date(shift.endDateTime),
            date
        );

        if (startsToday && endsToday) {
            return `${formatTime(
                shift.startDateTime
            )} - ${formatTime(
                shift.endDateTime
            )}`;
        }

        if (startsToday) {
            return `Starts ${formatTime(
                shift.startDateTime
            )}`;
        }

        if (endsToday) {
            return `Ends ${formatTime(
                shift.endDateTime
            )}`;
        }

        return "Continues all day";
    }

    return (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-xl font-semibold">
                        Schedule Overview
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        Your next seven days
                    </p>
                </div>

                <Link
                    href="/scheduling"
                    className="text-sm font-medium text-blue-600 hover:underline"
                >
                    View Full Schedule
                </Link>
            </div>

            <div className="overflow-x-auto">
                <div className="grid min-w-[700px] grid-cols-7 gap-2">
                    {days.map(({ date, shifts }) => {
                        const currentDay = isSameDay(
                            date,
                            today
                        );

                        return (
                            <div
                                key={date.toDateString()}
                                className={`min-h-40 rounded-lg border p-3 ${
                                    currentDay
                                        ? "border-blue-500 bg-blue-50"
                                        : "border-slate-200 bg-slate-50"
                                }`}
                            >
                                <div className="mb-3 text-center">
                                    <p className="text-xs font-medium uppercase text-slate-500">
                                        {date.toLocaleDateString(
                                            "en-US",
                                            {
                                                weekday: "short",
                                            }
                                        )}
                                    </p>

                                    <p className="mt-1 text-xl font-bold">
                                        {date.getDate()}
                                    </p>

                                    {currentDay && (
                                        <p className="text-xs font-medium text-blue-600">
                                            Today
                                        </p>
                                    )}
                                </div>

                                {shifts.length === 0 ? (
                                    <p className="mt-4 text-center text-xs text-slate-400">
                                        No shifts
                                    </p>
                                ) : (
                                    <div className="space-y-2">
                                        {shifts.map((shift) => (
                                            <Link
                                                key={shift.id}
                                                href="/scheduling"
                                                className="block rounded border-1-4 p-2 transition-opacity hover:opacity-80"
                                                style={{
                                                    backgroundColor:
                                                        `${shift.color}40`,
                                                    borderLeftColor:
                                                        shift.color,
                                                }}
                                                title={shift.title}
                                            >
                                                <p className="truncate text-xs font-semibold text-slate-900">
                                                    {shift.title}
                                                </p>

                                                <p className="mt-1 text-xs text-slate-600">
                                                    {getTimeLabel(
                                                        shift,
                                                        date
                                                    )}
                                                </p>
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}