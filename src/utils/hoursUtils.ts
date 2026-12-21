import type { Shift, AppSettings } from "@/types";
import { calculatePaidHours } from "@/utils/shiftUtils";

export interface HoursTotals {
    shiftCount: number;
    grossHours: number;
    breakHours: number;
    netHours: number;
}

export interface HoursReportRow {
    shift: Shift;
    grossHours: number;
    breakHours: number;
    netHours: number;
}

export interface WeeklyHours extends HoursTotals {
    startDate: string;
    endDate: string;
}

export interface HoursReport {
    startDate: string;
    endDate: string;
    totals: HoursTotals;
    rows: HoursReportRow[];
    weeks: WeeklyHours[];
}

export type ReportPeriod = "today" | "week" | "month";

export function toDateInputValue(date: Date): string {
    const year = date.getFullYear();

    const month = String(
        date.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        date.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function addDays(date: Date, days: number): Date {
    const result = new Date(date);
    result.setDate(result.getDate() + days);

    return result;
}

function getWeekStart(
    date: Date,
    weekStartsOn: AppSettings["weekStartsOn"]
): Date {
    const start = new Date(date);

    start.setHours(0, 0, 0, 0);

    const firstDay = weekStartsOn === "monday" ? 1 : 0;

    const offset =
        (start.getDay() - firstDay + 7) % 7;

    start.setDate(start.getDate() - offset);

    return start;
}

export function getPresetRange(
    period: ReportPeriod,
    weekStartsOn: AppSettings["weekStartsOn"],
    now: Date
) {
    let start = new Date(now);
    let end = new Date(now);

    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);

    if (period === "week") {
        start = getWeekStart(now, weekStartsOn);
        end = addDays(start, 6);
    }

    if (period === "month") {
        start = new Date(
            now.getFullYear(),
            now.getMonth(),
            1
        );

        end = new Date(
            now.getFullYear(),
            now.getMonth() + 1,
            0
        );
    }

    return {
        startDate: toDateInputValue(start),
        endDate: toDateInputValue(end),
    };
}

function parseDateInput(value: string): Date {
    const date = new Date(`${value}T00:00:00`);

    if (
        !Number.isFinite(date.getTime()) ||
        toDateInputValue(date) !== value
    ) {
        throw new Error("Please select a valid date range.");
    }

    return date;
}

function getReportRows(
    shifts: Shift[],
    rangeStart: Date,
    rangeEnd: Date
): HoursReportRow[] {
    const rows: HoursReportRow[] = [];

    for (const shift of shifts) {
        const shiftStart = Date.parse(
            shift.startDateTime
        );

        const shiftEnd = Date.parse(
            shift.endDateTime
        );

        const fullDuration = shiftEnd - shiftStart;

        if (
            !Number.isFinite(fullDuration) ||
            fullDuration <= 0
        ) {
            continue;
        }

        const overlapStart = Math.max(
            shiftStart,
            rangeStart.getTime()
        );

        const overlapEnd = Math.min(
            shiftEnd,
            rangeEnd.getTime()
        );

        const overlapDuration =
            overlapEnd - overlapStart;

        if (overlapDuration <= 0) {
            continue;
        }

        const fraction =
            overlapDuration / fullDuration;

        const grossHours =
            overlapDuration / 3600000;

        const netHours = Math.max(
            0,
            Math.min(
                grossHours,
                calculatePaidHours(shift) * fraction
            )
        );

        rows.push({
            shift,
            grossHours,
            breakHours: grossHours - netHours,
            netHours,
        });
    }

    return rows.sort(
        (a, b) =>
            Date.parse(a.shift.startDateTime) -
            Date.parse(b.shift.startDateTime)
    );
}

function summarizeRows(
    rows: HoursReportRow[]
): HoursTotals {
    return rows.reduce<HoursTotals>(
        (totals, row) => ({
            shiftCount: totals.shiftCount + 1,
            grossHours:
                totals.grossHours + row.grossHours,
            breakHours:
                totals.breakHours + row.breakHours,
            netHours:
                totals.netHours + row.netHours,
        }),
        {
            shiftCount: 0,
            grossHours: 0,
            breakHours: 0,
            netHours: 0,
        }
    );
}

export function buildHoursReport(
    shifts: Shift[],
    startDate: string,
    endDate: string,
    weekStartsOn: AppSettings["weekStartsOn"]
): HoursReport {
    const start = parseDateInput(startDate);
    const end = parseDateInput(endDate);

    if (end < start) {
        throw new Error("The end date must not be before the start date.");
    }

    const endExclusive = addDays(end, 1);

    if (endExclusive > addDays(start, 366)) {
        throw new Error(
            "Select a reporting range of 366 days or fewer."
        );
    }

    const rows = getReportRows(
        shifts,
        start,
        endExclusive
    );

    const weeks: WeeklyHours[] = [];

    let cursor = new Date(start);

    while (cursor < endExclusive) {
        const nextWeek = addDays(
            getWeekStart(cursor, weekStartsOn),
            7
        );

        const weekEnd = new Date(
            Math.min(
                nextWeek.getTime(),
                endExclusive.getTime()
            )
        );

        const weekRows = getReportRows(
            shifts,
            cursor,
            weekEnd
        );

        weeks.push({
            startDate: toDateInputValue(cursor),
            endDate: toDateInputValue(
                addDays(weekEnd, -1)
            ),
            ...summarizeRows(weekRows),
        });

        cursor = weekEnd;
    }

    return {
        startDate,
        endDate,
        totals: summarizeRows(rows),
        rows,
        weeks,
    };
}