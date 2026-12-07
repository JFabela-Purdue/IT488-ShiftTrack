import type { ShiftTemplate } from "@/types";
import type { ShiftInput } from "@/utils/shiftUtils";

export type TemplateInput = Omit<ShiftTemplate, "id">;

function isValidTime(value: string): boolean {
    return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

function timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(":").map(Number);

    return hours * 60 + minutes;
}

export function isOvernightTemplate(
    template: Pick<ShiftTemplate, "startTime" | "endTime">
): boolean {
    return (
        timeToMinutes(template.endTime) <
        timeToMinutes(template.startTime)
    );
}

export function calculateTemplateMinutes(
    template: Pick<ShiftTemplate, "startTime" | "endTime">
): number {
    const start = timeToMinutes(template.startTime);
    const end = timeToMinutes(template.endTime);

    let duration = end - start;

    if (duration < 0) {
        duration += 1440;
    }

    return duration;
}

export function calculateTemplatePaidHours(
    template: Pick<
        ShiftTemplate, "startTime" | "endTime" | "breakMinutes"
    >
): number {
    const duration = calculateTemplateMinutes(template);

    return (duration - template.breakMinutes) / 60;
}

export function validateTemplate(input: TemplateInput): void {
    if (!input.name.trim()) {
        throw new Error("Enter a template name.");
    }

    if (
        !isValidTime(input.startTime) ||
        !isValidTime(input.endTime)
    ) {
        throw new Error("Enter valid start and end times.");
    }

    if (input.startTime === input.endTime) {
        throw new Error("Start and end times cannot be identical.");
    }

    if (
        !Number.isInteger(input.breakMinutes) ||
        input.breakMinutes < 0
    ) {
        throw new Error(
            "Break duration must be a non-negative whole number."
        );
    }

    const duration = calculateTemplateMinutes(input);

    if (input.breakMinutes >= duration) {
        throw new Error(
            "Break duration must be shorter than the shift."
        );
    }

    if (!/^#[0-9a-fA-F]{6}$/.test(input.color)) {
        throw new Error("Select a valid template color.");
    }
}

export function formatTemplateTime(
    time: string,
    timeFormat: "12h" | "24h"
): string {
    const [hours, minutes] = time.split(":").map(Number);


    if (timeFormat === "24h") {
        return time;
    }

    const period = hours >= 12 ? "PM" : "AM";
    const displayHours = hours % 12 || 12;

    return `${displayHours}:${String(minutes).padStart(
        2,
        "0"
    )} ${period}`;
}

export function templateToShiftInput(
    template: ShiftTemplate,
    date: Date
): ShiftInput {
    validateTemplate(template);

    const [startHours, startMinutes] = template.startTime.split(":").map(Number);
    const [endHours, endMinutes] = template.endTime.split(":").map(Number);
    const start = new Date(date);
    start.setHours(startHours, startMinutes, 0, 0);

    const end = new Date(date);

    if (isOvernightTemplate(template)) {
        end.setDate(end.getDate() + 1);
    }

    end.setHours(endHours, endMinutes, 0, 0);

    if (
        start.getHours() !== startHours ||
        start.getMinutes() !== startMinutes ||
        end.getHours() !== endHours ||
        end.getMinutes() !== endMinutes
    ) {
        throw new Error(
            "A template time is invalid on the selected date."
        );
    }

    return {
        title: template.name,
        startDateTime: start.toISOString(),
        endDateTime: end.toISOString(),
        breakMinutes: template.breakMinutes,
        color: template.color,
        notes: "",
    };
}