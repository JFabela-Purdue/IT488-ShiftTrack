export interface AppSettings {
    timeZone: string;
    weekStartsOn: "sunday" | "monday";
    timeFormat: "12h" | "24h";
    defaultShiftLengthHours: number;
    defaultBreakMinutes: number;
    showWeekends: boolean;
}