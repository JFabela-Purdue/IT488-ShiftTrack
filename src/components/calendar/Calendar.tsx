"use client";

import { useState } from "react";
import type { Shift, PersonalEvent, AppSettings } from "@/types";
import CalendarHeader from "./CalendarHeader";
import CalendarDay from "./CalendarDay";
import {
    getCalendarDays,
    getWeekdayLabels,
    getShiftsForDate,
    navigateCalendar,
    formatCalendarTitle,
    isSameDay,
    isSameMonth,
    type CalendarView,
} from "@/utils/calendarUtils";
import { getEventsForDate } from "@/utils/eventUtils";

interface CalendarProps {
    shifts: Shift[];
    events: PersonalEvent[];
    settings: AppSettings;
    onAddShift: (date: Date) => void;
    onEditShift: (shift: Shift) => void;
}

export default function Calendar({
    shifts,
    events,
    settings,
    onAddShift,
    onEditShift,
}: CalendarProps) {
    const [currentDate, setCurrentDate] = useState(
        () => new Date()
    );

    const [view, setView] =
        useState<CalendarView>("month");

    const today = new Date();

    const days = getCalendarDays(
        currentDate,
        view,
        settings.weekStartsOn
    );

    const weekdayLabels = getWeekdayLabels(
        settings.weekStartsOn
    );

    const visibleDays = settings.showWeekends
        ? days
        : days.filter(
            (date) =>
                date.getDay() !== 0 &&
                date.getDay() !== 6
        );

    const visibleLabels = settings.showWeekends
        ? weekdayLabels
        : weekdayLabels.filter(
            (label) =>
                label !== "Sun" && label !== "Sat"
        );

    const gridClass = settings.showWeekends
        ? "grid grid-cols-7"
        : "grid grid-cols-5";

    function handlePrevious() {
        setCurrentDate((date) =>
            navigateCalendar(date, view, -1)
        );
    }

    function handleNext() {
        setCurrentDate((date) =>
            navigateCalendar(date, view, 1)
        );
    }

    function handleToday() {
        setCurrentDate(new Date());
    }

    return (
        <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <CalendarHeader
                title={formatCalendarTitle(
                    currentDate,
                    view,
                    settings.weekStartsOn
                )}
                view={view}
                onPrevious={handlePrevious}
                onNext={handleNext}
                onToday={handleToday}
                onViewChange={setView}
            />

            <div className="overflow-x-auto">
                <div className="min-w-[700px] overflow-hidden rounded-lg border-1 border-t border-slate-200">
                    <div className={gridClass}>
                        {visibleLabels.map((label) => (
                            <div
                                key={label}
                                className="border-b border-r border-slate-200 bg-slate-100 p-3 text-center text-sm font-semibold"
                            >
                                {label}
                            </div>
                        ))}
                    </div>

                    <div className={gridClass}>
                        {visibleDays.map((date) => (
                            <CalendarDay
                                key={date.toDateString()}
                                date={date}
                                shifts={getShiftsForDate(
                                    shifts,
                                    date
                                )}
                                events={getEventsForDate(events, date)}
                                isCurrentMonth={
                                    view === "week" ||
                                    isSameMonth(
                                        date,
                                        currentDate
                                    )
                                }
                                isToday={isSameDay(
                                    date,
                                    today
                                )}
                                timeFormat={
                                    settings.timeFormat
                                }
                                onAddShift={onAddShift}
                                onEditShift={onEditShift}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}