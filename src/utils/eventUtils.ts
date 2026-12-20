import type { PersonalEvent, EventType } from "@/types";
import { startOfDay, addDays } from "@/utils/calendarUtils";

export type EventInput = Omit<
    PersonalEvent,
    "id" | "createdAt" | "updatedAt"
>;

export const EVENT_CATEGORIES: {
    value: EventType;
    label: string;
    color: string;
}[] = [
    {
        value: "appointment",
        label: "Appointment",
        color: "#9333ea",
    },
    {
        value: "vacation",
        label: "Vacation",
        color: "#16a34a",
    },
    {
        value: "holiday",
        label: "Holiday",
        color: "#dc2626",
    },
    {
        value: "personal",
        label: "Personal",
        color: "#ea580c",
    },
    {
        value: "other",
        label: "Other",
        color: "#64748b",
    },
];

export function getEventTypeLabel(
    type: EventType
): string {
    return EVENT_CATEGORIES.find(
        (category) => category.value === type
    )?.label ?? "Other";
}

export function validateEvent(input: EventInput): void {
    if (!input.title.trim()) {
        throw new Error("An event title is required.");
    }

    if (
        !EVENT_CATEGORIES.some(
            (category) => category.value === input.type
        )
    ) {
        throw new Error("Select a valid event category.");
    }

    const start = new Date(
        input.startDateTime
    ).getTime();

    const end = new Date(
        input.endDateTime
    ).getTime();

    if (
        !Number.isFinite(start) ||
        !Number.isFinite(end)
    ) {
        throw new Error("Enter valid start and end dates.");
    }

    if (end <= start) {
        throw new Error("The event end time must be after the start time.");
    }

    if (!/^#[0-9a-fA-F]{6}$/.test(input.color)) {
        throw new Error("Select a valid event color.");
    }
}

export function getEventsForDate(
    events: PersonalEvent[],
    date: Date
): PersonalEvent[] {
    const dayStart = startOfDay(date).getTime();
    const dayEnd = addDays(
        startOfDay(date),
        1
    ).getTime();

    return events
        .filter((event) => {
            const start = new Date(
                event.startDateTime
            ).getTime();

            const end = new Date(
                event.endDateTime
            ).getTime();

            return start < dayEnd && end > dayStart;
        })
        .sort(
            (first, second) =>
                Date.parse(first.startDateTime) -
                Date.parse(second.startDateTime)
        );
}

export function getUpcomingEvents(
    events: PersonalEvent[],
    now: Date,
    limit: number = 5
): PersonalEvent[] {
    return events
        .filter(
            (event) =>
                Date.parse(event.endDateTime) >
                now.getTime()
        )
        .sort(
            (first, second) =>
                Date.parse(first.startDateTime) -
                Date.parse(second.startDateTime)
        )
        .slice(0, limit);
}