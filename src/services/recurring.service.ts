import type { Shift } from "@/types";
import {
    getData,
    updateData,
} from "@/services/storage.service";
import {
    generateRecurringDates,
    type RecurrenceOptions,
} from "@/utils/recurringUtils";
import {
    templateToShiftInput,
} from "@/utils/templateUtils";
import {
    validateShift,
    calculatePaidHours,
    type ShiftInput,
} from "@/utils/shiftUtils";

export interface RecurringScheduleInput
    extends RecurrenceOptions {
        templateId: string;
    }

export interface RecurringSchedulePreview {
    shifts: ShiftInput[];
    duplicateCount: number;
    totalHours: number;
}

function getShiftKey(
    shift: Pick<Shift, "startDateTime" | "endDateTime">
): string {
    return `${new Date(shift.startDateTime).getTime()}-${new Date(
        shift.endDateTime
    ).getTime()}`;
}

export function previewRecurringSchedule(
    input: RecurringScheduleInput
): RecurringSchedulePreview {
    const data = getData();

    const template = data.shiftTemplates.find(
        (item) => item.id === input.templateId
    );

    if (!template) {
        throw new Error("Select a valid shift template.");
    }

    const dates = generateRecurringDates(input);

    const existingKeys = new Set(
        data.shifts.map(getShiftKey)
    );

    const shifts: ShiftInput[] = [];

    let duplicateCount = 0;

    for (const date of dates) {
        const shiftInput = templateToShiftInput(
            template,
            date
        );

        validateShift(shiftInput);

        const key = getShiftKey(shiftInput);

        if (existingKeys.has(key)) {
            duplicateCount++;
            continue;
        }

        shifts.push(shiftInput);
        existingKeys.add(key);
    }

    const totalHours = shifts.reduce(
        (total, shift) =>
            total + calculatePaidHours(shift),
        0
    );

    return {
        shifts,
        duplicateCount,
        totalHours,
    };
}

export function createRecurringSchedule(
    input: RecurringScheduleInput
) {
    const preview = previewRecurringSchedule(input);

    if (preview.shifts.length === 0) {
        throw new Error(
            "There are no new shifts to add to your schedule."
        );
    }

    const now = new Date().toISOString();

    const newShifts: Shift[] = preview.shifts.map(
        (shift) => ({
            ...shift,
            id: crypto.randomUUID(),
            createdAt: now,
            updatedAt: now,
        })
    );

    updateData((currentData) => ({
        ...currentData,
        shifts: [
            ...currentData.shifts,
            ...newShifts,
        ],
    }));

    return {
        createdCount: newShifts.length,
        duplicateCount: preview.duplicateCount,
        totalHours: preview.totalHours,
    };
}