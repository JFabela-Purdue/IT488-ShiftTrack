import type { Shift } from "@/types";

import {
    getData,
    updateData,
} from "./storage.service";

import {
    validateShift,
    type ShiftInput,
} from "@/utils/shiftUtils";

export function getShifts(): Shift[] {
    return [...getData().shifts].sort(
        (a, b) =>
            new Date(a.startDateTime).getTime() -
            new Date(b.startDateTime).getTime()
    );
}

export function getShiftById(
    id: string
): Shift | undefined {
    return getData().shifts.find(
        (shift) => shift.id === id
    );
}

export function createShift(input: ShiftInput): Shift {
    validateShift(input);

    const now = new Date().toISOString();

    const newShift: Shift = {
        ...input,
        id: crypto.randomUUID(),
        title: input.title.trim(),
        startDateTime: new Date(input.startDateTime).toISOString(),
        endDateTime: new Date(input.endDateTime).toISOString(),
        createdAt: now,
        updatedAt: now,
    };

    updateData((currentData) => ({
        ...currentData,
        shifts: [...currentData.shifts, newShift],
    }));

    return newShift;
}

export function updateShift(
    id: string,
    input: ShiftInput
): void {
    validateShift(input);

    updateData((currentData) => {
        const existingShift = currentData.shifts.find(
            (shift) => shift.id === id
        );

        if (!existingShift) {
            throw new Error("The selected shift was not found.");
        }

        const updatedShift: Shift = {
            ...existingShift,
            ...input,
            title: input.title.trim(),
            startDateTime: new Date(input.startDateTime).toISOString(),
            endDateTime: new Date(input.endDateTime).toISOString(),
            updatedAt: new Date().toISOString(),
        };

        return {
            ...currentData,
            shifts: currentData.shifts.map((shift) =>
                shift.id === id ? updatedShift : shift
            ),
        };
    });
}

export function deleteShift(id: string): void {
    updateData((currentData) => {
        const exists = currentData.shifts.some(
            (shift) => shift.id === id
        );

        if (!exists) {
            throw new Error("The selected shift was not found.");
        }

        return {
            ...currentData,
            shifts: currentData.shifts.filter(
                (shift) => shift.id !== id
            ),
        };
    });
}