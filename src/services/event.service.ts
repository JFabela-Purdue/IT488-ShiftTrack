import type { PersonalEvent } from "@/types";
import {
    getData,
    updateData,
} from "@/services/storage.service";
import {
    validateEvent,
    type EventInput,
} from "@/utils/eventUtils";

export function getEvents(): PersonalEvent[] {
    return [...getData().events].sort(
        (first, second) =>
            Date.parse(first.startDateTime) -
            Date.parse(second.startDateTime)
    );
}

export function getEventById(
    id: string
): PersonalEvent | undefined {
    return getData().events.find(
        (event) => event.id === id
    );
}

export function createEvent(
    input: EventInput
): PersonalEvent {
    validateEvent(input);

    const now = new Date().toISOString();

    const newEvent: PersonalEvent = {
        ...input,
        id: crypto.randomUUID(),
        title: input.title.trim(),
        startDateTime: new Date(
            input.startDateTime
        ).toISOString(),
        endDateTime: new Date(
            input.endDateTime
        ).toISOString(),
        createdAt: now,
        updatedAt: now,
    };

    updateData((currentData) => ({
        ...currentData,
        events: [
            ...currentData.events,
            newEvent,
        ],
    }));

    return newEvent;
}

export function updateEvent(
    id: string,
    input: EventInput
): void {
    validateEvent(input);

    updateData((currentData) => {
        const existingEvent =
            currentData.events.find(
                (event) => event.id === id
            );

        if (!existingEvent) {
            throw new Error("Event not found.");
        }

        const updatedEvent: PersonalEvent = {
            ...existingEvent,
            ...input,
            title: input.title.trim(),
            startDateTime: new Date(
                input.startDateTime
            ).toISOString(),
            endDateTime: new Date(
                input.endDateTime
            ).toISOString(),
            updatedAt: new Date().toISOString(),
        };

        return {
            ...currentData,
            events: currentData.events.map(
                (event) =>
                    event.id === id
                        ? updatedEvent
                        : event
            ),
        };
    });
}

export function deleteEvent(id: string): void {
    updateData((currentData) => {
        const exists = currentData.events.some(
            (event) => event.id === id
        );

        if (!exists) {
            throw new Error("Event not found.");
        }

        return {
            ...currentData,
            events: currentData.events.filter(
                (event) => event.id !== id
            ),
        };
    });
}