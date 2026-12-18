import { addDays } from "@/utils/calendarUtils";

export type RecurrencePattern =
    | "daily"
    | "workweek"
    | "weekly"
    | "biweekly"
    | "panama"
    | "fixed"
    | "custom";

export interface RecurrenceOptions {
    startDate: string;
    endDate: string;
    pattern: RecurrencePattern;
    weekdays: number[];
    daysOn: number;
    daysOff: number;
    customCycle: string;
}

const PANAMA_CYCLE = [
    true, true, false, false, true, true, true,
    false, false, true, true, false, false, false,
];

function parseLocalDate(value: string): Date {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        throw new Error("Select valid start and end dates.");
    }

    const [year, month, day] = value.split("-").map(Number);

    const date = new Date(year, month - 1, day);

    if (
        date.getFullYear() !== year ||
        date.getMonth() !== month - 1 ||
        date.getDate() !== day
    ) {
        throw new Error("Invalid schedule date.");
    }

    return date;
}

export function validateRecurrence(
    options: RecurrenceOptions
): void {
    const start = parseLocalDate(options.startDate);
    const end = parseLocalDate(options.endDate);

    if (end < start) {
        throw new Error("The end date cannot be before the start date.");
    }

    if (end >= addDays(start, 366)) {
        throw new Error("The maximum schedule date range is 366 days.");
    }

    if (
        options.pattern === "weekly" ||
        options.pattern === "biweekly"
    ) {
        if (
            options.weekdays.length === 0 ||
            options.weekdays.some(
                (day) =>
                    !Number.isInteger(day) ||
                    day < 0 ||
                    day > 6
            )
        ) {
            throw new Error("Select at least one valid weekday.");
        }
    }

    if (options.pattern === "fixed") {
        if (
            !Number.isInteger(options.daysOn) ||
            !Number.isInteger(options.daysOff) ||
            options.daysOn < 1 ||
            options.daysOff < 1 ||
            options.daysOn > 366 ||
            options.daysOff > 366
        ) {
            throw new Error("Days on and days off must be between 1 and 366");
        }
    }

    if (options.pattern === "custom") {
        const cycle = options.customCycle
            .toUpperCase()
            .replace(/\s/g, "");

        if (
            !/^[WO]+$/.test(cycle) ||
            !cycle.includes("W") ||
            cycle.length > 366
        ) {
            throw new Error("Enter a valid custom cycle using W for work and O for off.");
        }
    }
}

function isWorkingDay(
    date: Date,
    dayIndex: number,
    options: RecurrenceOptions
): boolean {
    const weekday = date.getDay();

    switch (options.pattern) {
        case "daily":
            return true;

        case "workweek":
            return weekday >= 1 && weekday <= 5;

        case "weekly":
            return options.weekdays.includes(weekday);

        case "biweekly": {
            const weekIndex = Math.floor(dayIndex / 7);

            return (
                weekIndex % 2 === 0 &&
                options.weekdays.includes(weekday)
            );
        }

        case "panama":
            return PANAMA_CYCLE[
                dayIndex % PANAMA_CYCLE.length
            ];

        case "fixed": {
            const cycleLength =
                options.daysOn + options.daysOff;

            return (
                dayIndex % cycleLength < options.daysOn
            );
        }

        case "custom": {
            const cycle = options.customCycle
                .toUpperCase()
                .replace(/\s/g, "");

            return cycle[dayIndex % cycle.length] === "W";
        }
    }
}

export function generateRecurringDates(
    options: RecurrenceOptions
): Date[] {
    validateRecurrence(options);

    const start = parseLocalDate(options.startDate);
    const end = parseLocalDate(options.endDate);

    const workingDates: Date[] = [];

    let currentDate = new Date(start);
    let dayIndex = 0;

    while (currentDate <= end) {
        if (
            isWorkingDay(
                currentDate,
                dayIndex,
                options
            )
        ) {
            workingDates.push(new Date(currentDate));
        }

        currentDate = addDays(currentDate, 1);
        dayIndex++;
    }

    return workingDates;
}