"use client"

import type { Shift, AppSettings } from "@/types";
import { isSameDay } from "@/utils/calendarUtils";

interface CalendarDayProps {
    date: Date;
    shifts: Shift[];
    isCurrentMonth: boolean;
    isToday: boolean;
    timeFormat: AppSettings["timeFormat"];
    onAddShift: (date: Date) => void;
    onEditShift: (shift: Shift) => void;
}

export default function CalendarDay({
    date,
    shifts,
    isCurrentMonth,
    isToday,
    timeFormat,
    onAddShift,
    onEditShift,
}: CalendarDayProps) {
    function formatTime(value: string): string {
        return new Date(value).toLocaleTimeString(
            "en-US",
            {
                hour: "2-digit",
                minute: "2-digit",
                hourCycle:
                    timeFormat === "12h" ? "h12" : "h23",
            }
        );
    }

    function getShiftTimeLabel(shift: Shift): string {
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
            )} - ${formatTime(shift.endDateTime)}`;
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
        <div
            className={`min-h-32 min-w-0 border-b border-r border-slate-200 p-2 ${
                isToday
                    ? "bg-blue-50"
                    : isCurrentMonth
                    ? "bg-white"
                    : "bg-slate-50"
            }`}
        >
            <div className="mb-2 flex items-center justify-between">
                <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-medium ${
                        isToday
                            ? "bg-blue-600 text-white"
                            : isCurrentMonth
                            ? "text-slate-900"
                            : "text-slate-400"
                    }`}
                >
                    {date.getDate()}
                </span>

                <button
                    type="button"
                    onClick={() => onAddShift(date)}
                    className="rounded px-2 text-lg text-slate-500 hover:bg-slate-200 hover:text-blue-600"
                    aria-label={`Add shift on ${date.toLocaleDateString()}`}
                >
                    +
                </button>
            </div>

            <div className="space-y-1">
                {shifts.map((shift) => (
                    <button
                        key={shift.id}
                        type="button"
                        onClick={() => onEditShift(shift)}
                        className="block w-full rounded border-1-4 p-2 text-left transition-opacity hover:opacity-80"
                        style={{
                            backgroundColor: `${shift.color}20`,
                            borderLeftColor: shift.color,
                        }}
                        title={shift.title}
                    >
                        <p className="truncate text-xs font-semibold text-slate-900">
                            {shift.title}
                        </p>

                        <p className="mt-1 text-xs text-slate-600">
                            {getShiftTimeLabel(shift)}
                        </p>
                    </button>
                ))}
            </div>
        </div>
    );
}