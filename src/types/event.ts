export type EventType =
    | "appointment"
    | "vacation"
    | "holiday"
    | "personal"
    | "other";

export interface PersonalEvent {
    id: string;
    title: string;
    type: EventType;
    startDateTime: string;
    endDateTime: string;
    allDay: boolean;
    color: string;
    notes?: string;
    createdAt: string;
    updatedAt: string;
}