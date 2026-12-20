import type { Shift, AppSettings } from "@/types";

export type CalendarView = "month" | "week";

type WeekStartsOn = AppSettings["weekStartsOn"];

export function startOfDay(date: Date): Date {
    const result = new Date(date);
    result.setHours(0, 0, 0, 0);

    return result;
}

export function addDays(date: Date, amount: number): Date {
    const result = new Date(date);
    result.setDate(result.getDate() + amount);

    return result;
}

export function isSameDay(first: Date, second: Date): boolean {
    return (
        first.getFullYear() === second.getFullYear() &&
        first.getMonth() === second.getMonth() &&
        first.getDate() === second.getDate()
    );
}

export function isSameMonth(first: Date, second: Date): boolean {
    return (
        first.getFullYear() === second.getFullYear() &&
        first.getMonth() === second.getMonth()
    );
}

export function startOfWeek(
    date: Date,
    weekStartsOn: WeekStartsOn
): Date {
    const result = startOfDay(date);
    const firstDay = weekStartsOn === "monday" ? 1 : 0;

    const difference =
        (result.getDay() - firstDay + 7) % 7;

    return addDays(result, -difference);
}

export function getCalendarDays(
    date: Date,
    view: CalendarView,
    weekStartsOn: WeekStartsOn
): Date[] {
    if (view === "week") {
        const firstDay = startOfWeek(date, weekStartsOn);

        return Array.from(
            { length: 7 },
            (_, index) => addDays(firstDay, index)
        );
    }

    const firstOfMonth = new Date(
        date.getFullYear(),
        date.getMonth(),
        1
    );

    const firstDay = startOfWeek(
        firstOfMonth,
        weekStartsOn
    );

    return Array.from(
        { length: 42 },
        (_, index) => addDays(firstDay, index)
    );
}

export function getWeekdayLabels(
    weekStartsOn: WeekStartsOn
): string[] {
    const labels = [
        "Sun",
        "Mon",
        "Tue",
        "Wed",
        "Thu",
        "Fri",
        "Sat",
    ];

    if (weekStartsOn === "monday") {
        return [...labels.slice(1), labels[0]];
    }

    return labels;
}

export function getShiftsForDate(
    shifts: Shift[],
    date: Date
): Shift[] {
    const dayStart = startOfDay(date).getTime();
    const dayEnd = addDays(startOfDay(date), 1).getTime();

    return shifts
        .filter((shift) => {
            const shiftStart = new Date(
                shift.startDateTime
            ).getTime();

            const shiftEnd = new Date(
                shift.endDateTime
            ).getTime();

            return (
                shiftStart < dayEnd &&
                shiftEnd > dayStart
            );
        })
        .sort(
            (first, second) =>
                new Date(first.startDateTime).getTime() -
                new Date(second.startDateTime).getTime()
        );
}

export function navigateCalendar(
    date: Date,
    view: CalendarView,
    direction: -1 | 1
): Date {
    if (view === "week") {
        return addDays(date, direction * 7);
    }

    return new Date(
        date.getFullYear(),
        date.getMonth() + direction,
        1
    );
}

export function formatCalendarTitle(
    date: Date,
    view: CalendarView,
    weekStartsOn: WeekStartsOn
): string {
    if (view === "month") {
        return date.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
        });
    }

    const firstDay = startOfWeek(date, weekStartsOn);
    const lastDay = addDays(firstDay, 6);

    const options: Intl.DateTimeFormatOptions = {
        month: "short",
        day: "numeric",
        year: "numeric",
    };

    return `${firstDay.toLocaleTimeString(
        "en-US",
        options
    )} - ${lastDay.toLocaleDateString(
        "en-US",
        options
    )}`;
}