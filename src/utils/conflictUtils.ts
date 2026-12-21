import type { Shift, PersonalEvent } from "@/types";

export interface ScheduleConflict {
    id: string;
    title: string;
    type: "shift" | "event";
    startDateTime: string;
    endDateTime: string;
}

interface DateRange {
    startDateTime: string;
    endDateTime: string;
}

interface ExcludedEntry {
    id: string;
    type: "shift" | "event";
}

export function hasTimeOverlap(
    first: DateRange,
    second: DateRange
): boolean {
    const firstStart = Date.parse(first.startDateTime);
    const firstEnd = Date.parse(first.endDateTime);

    const secondStart = Date.parse(second.startDateTime);
    const secondEnd = Date.parse(second.endDateTime);

    return (
        firstStart < secondEnd &&
        firstEnd > secondStart
    );
}

export function findScheduleConflicts(
    input: DateRange,
    shifts: Shift[],
    events: PersonalEvent[],
    exclude?: ExcludedEntry
): ScheduleConflict[] {
    const conflicts: ScheduleConflict[] = [];

    for (const shift of shifts) {
        if (
            exclude?.type === "shift" &&
            exclude.id === shift.id
        ) {
            continue;
        }

        if (hasTimeOverlap(input, shift)) {
            conflicts.push({
                id: shift.id,
                title: shift.title,
                type: "shift",
                startDateTime: shift.startDateTime,
                endDateTime: shift.endDateTime,
            });
        }
    }

    for (const event of events) {
        if (
            exclude?.type === "event" &&
            exclude.id === event.id
        ) {
            continue;
        }

        if (hasTimeOverlap(input, event)) {
            conflicts.push({
                id: event.id,
                title: event.title,
                type: "event",
                startDateTime: event.startDateTime,
                endDateTime: event.endDateTime,
            });
        }
    }

    return conflicts.sort(
        (a, b) =>
            Date.parse(a.startDateTime) -
            Date.parse(b.startDateTime)
    );
}

export function formatConflictMessage(
    conflicts: ScheduleConflict[]
): string {
    const details = conflicts.map((conflict) => {
        const start = new Date(
            conflict.startDateTime
        ).toLocaleString();

        const end = new Date(
            conflict.endDateTime
        ).toLocaleString();

        return (
            `${conflict.title} (${conflict.type})\n` +
            `${start} - ${end}`
        );
    });

    return [
        "Scheduling conflicts detected:",
        "",
        ...details,
        "",
        "Would you like to save anyways?",
    ].join("\n");
}

export function findRecurringConflicts(
    proposedShifts: DateRange[],
    existingShifts: Shift[],
    events: PersonalEvent[]
): number {
    let conflictCount = 0;

    proposedShifts.forEach((shift, index) => {
        const existingConflicts = findScheduleConflicts(
            shift,
            existingShifts,
            events
        );

        const hasBatchConflict = proposedShifts.some(
            (otherShift, otherIndex) =>
                index !== otherIndex &&
                hasTimeOverlap(shift, otherShift)
        );

        if (
            existingConflicts.length > 0 ||
            hasBatchConflict
        ) {
            conflictCount++;
        }
    });

    return conflictCount;
}