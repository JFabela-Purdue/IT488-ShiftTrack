import type { Shift, AppSettings } from "@/types";
import {
    startOfDay,
    startOfWeek,
    addDays,
    getShiftsForDate,
} from "@/utils/calendarUtils";
import {
    calculatePaidHours,
} from "@/utils/shiftUtils";

export function getTodayShifts(
    shifts: Shift[],
    today: Date = new Date()
): Shift[] {
    return getShiftsForDate(shifts, today);
}

export function getUpcomingShifts(
    shifts: Shift[],
    limit: number = 5,
    now: Date = new Date()
): Shift[] {
    return shifts
        .filter(
            (shift) =>
                new Date(shift.startDateTime).getTime() >=
                now.getTime()
        )
        .sort(
            (first, second) =>
                new Date(first.startDateTime).getTime() -
                new Date(second.startDateTime).getTime()
        )
        .slice(0, limit);
}

export function getNextShift(
    shifts: Shift[],
    now: Date = new Date()
): Shift | undefined {
    return getUpcomingShifts(shifts, 1, now)[0];
}

export function getActiveShifts(
    shifts: Shift[],
    now: Date = new Date()
): Shift[] {
    const currentTime = now.getTime();

    return shifts.filter((shift) => {
        const start = new Date(
            shift.startDateTime
        ).getTime();

        const end = new Date(
            shift.endDateTime
        ).getTime();

        return start <= currentTime &&
            end > currentTime;
    });
}

export function getShiftsInRange(
    shifts: Shift[],
    start: Date,
    end: Date
): Shift[] {
    return shifts.filter((shift) => {
        const shiftStart = new Date(
            shift.startDateTime
        ).getTime();

        return shiftStart >= start.getTime() &&
            shiftStart < end.getTime();
    });
}

export function getTotalPaidHours(
    shifts: Shift[]
): number {
    return shifts.reduce(
        (total, shift) =>
            total + calculatePaidHours(shift),
        0
    );
}

export function getWeeklySummary(
    shifts: Shift[],
    weekStartsOn: AppSettings["weekStartsOn"],
    date: Date = new Date()
) {
    const start = startOfWeek(
        date,
        weekStartsOn
    );

    const end = addDays(start, 7);

    const weeklyShifts = getShiftsInRange(
        shifts,
        start,
        end
    );

    return {
        shifts: weeklyShifts,
        shiftCount: weeklyShifts.length,
        totalHours: getTotalPaidHours(weeklyShifts),
    };
}

export function getMonthlySummary(
    shifts: Shift[],
    date: Date = new Date()
) {
    const start = new Date(
        date.getFullYear(),
        date.getMonth(),
        1
    );

    const end = new Date(
        date.getFullYear(),
        date.getMonth() + 1,
        1
    );

    const monthlyShifts = getShiftsInRange(
        shifts,
        start,
        end
    );

    return {
        shifts: monthlyShifts,
        shiftCount: monthlyShifts.length,
        totalHours: getTotalPaidHours(monthlyShifts),
    };
}

export function getSevenDayOverview(
    shifts: Shift[],
    today: Date = new Date()
) {
    const start = startOfDay(today);

    return Array.from(
        { length: 7 },
        (_, index) => {
            const date = addDays(start, index);

            return {
                date,
                shifts: getShiftsForDate(
                    shifts,
                    date
                ),
            };
        }
    );
}