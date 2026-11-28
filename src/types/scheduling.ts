export interface Shift {
    id: string;
    title: string;
    startDateTime: string;
    endDateTime: string;
    breakMinutes: number;
    color: string;
    notes?: string;
    createdAt: string;
    updatedAt: string;
}

export interface ShiftTemplate {
    id: string;
    name: string;
    startTime: string;
    endTime: string;
    breakMinutes: number;
    color: string;
}