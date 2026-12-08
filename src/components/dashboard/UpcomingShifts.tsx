import Link from "next/link";
import type {
    Shift,
    AppSettings,
} from "@/types";
import {
    calculatePaidHours,
} from "@/utils/shiftUtils";

interface UpcomingShiftsProps {
    title: string;
    shifts: Shift[];
    timeFormat: AppSettings["timeFormat"];
    emptyMessage: string;
    now: Date;
}

export default function UpcomingShifts({
    title,
    shifts,
    timeFormat,
    emptyMessage,
    now,
}: UpcomingShiftsProps) {
    function formatDateTime(
        value: string
    ): string {
        return new Date(value).toLocaleDateString(
            "en-US",
            {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
                hourCycle:
                    timeFormat === "12h"
                        ? "h12"
                        : "h23",
            }
        );
    }

    function getStatus(shift: Shift): string {
        const currentTime = now.getTime();

        const start = new Date(
            shift.startDateTime
        ).getTime();

        const end = new Date(
            shift.endDateTime
        ).getTime();

        if (end <= currentTime) {
            return "Scheduled time elapsed";
        }

        if (start <= currentTime) {
            return "In progress";
        }

        return "Upcoming";
    }

    return (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-xl font-semibold">
                    {title}
                </h2>

                <Link
                    href="/scheduling"
                    className="text-sm font-medium text-blue-600 hover:underline"
                >
                    View Schedule
                </Link>
            </div>

            {shifts.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center">
                    <p className="text-sm text-slate-500">
                        {emptyMessage}
                    </p>
                </div>
            ): (
                <div className="space-y-3">
                    {shifts.map((shift) => (
                        <article
                            key={shift.id}
                            className="rounded-lg border border-slate-200 border-1-4 p-4"
                            style={{
                                borderLeftColor:
                                    shift.color,
                            }}
                        >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <h3 className="font-semibold">
                                        {shift.title}
                                    </h3>

                                    <p className="mt-1 text-sm text-slate-500">
                                        {formatDateTime(
                                            shift.startDateTime
                                        )}
                                    </p>

                                    <p className="text-sm text-slate-500">
                                        to{" "}
                                        {formatDateTime(
                                            shift.endDateTime
                                        )}
                                    </p>

                                    <p className="mt-2 text-xs font-medium text-slate-600">
                                        {getStatus(shift)}
                                    </p>
                                </div>

                                <div className="text-right">
                                    <p className="text-lg font-bold">
                                        {calculatePaidHours(
                                            shift
                                        ).toFixed(2)}
                                    </p>

                                    <p className="text-xs text-slate-500">
                                        Scheduled hours
                                    </p>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}