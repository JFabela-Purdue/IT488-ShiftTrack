import type { Shift } from "@/types";

export type ShiftInput = Pick<
    Shift,
    | "title"
    | "startDateTime"
    | "endDateTime"
    | "breakMinutes"
    | "color"
    | "notes"
>;

export function calculateShiftMinutes(
    startDateTime: string,
    endDateTime: string
): number {
    const start = new Date(startDateTime).getTime();
    const end = new Date(endDateTime).getTime();

    return (end - start) / 60000;
}

export function calculatePaidHours(
    shift: Pick<
        Shift,
        "startDateTime" | "endDateTime" | "breakMinutes"
    >
): number {
    const totalMinutes = calculateShiftMinutes(
        shift.startDateTime,
        shift.endDateTime
    );

    return Math.max(
        0,
        (totalMinutes - shift.breakMinutes) / 60
    );
}

export function validateShift(input: ShiftInput): void {
    if (!input.title.trim()) {
        throw new Error("A shift title is required.");
    }

    const start = new Date(input.startDateTime).getTime();
    const end = new Date(input.endDateTime).getTime();

    if (!Number.isFinite(start) || !Number.isFinite(end)) {
        throw new Error("Valid start and end dates are required.");
    }

    if (end <= start) {
        throw new Error(
            "The shift end time must be after the start time."
        );
    }

    if (
        !Number.isInteger(input.breakMinutes) ||
        input.breakMinutes < 0
    ) {
        throw new Error(
            "Break duration must be a non-negative whole number."
        );
    }

    const totalMinutes = calculateShiftMinutes(
        input.startDateTime,
        input.endDateTime
    );

    if (input.breakMinutes >= totalMinutes) {
        throw new Error(
            "Break duration must be shorter than the shift."
        );
    }

    if (!/^#[0-9a-fA-F]{6}$/.test(input.color)) {
        throw new Error("Please select a valid shift color.");
    }
}