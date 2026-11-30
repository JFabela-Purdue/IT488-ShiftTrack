import type { AppSettings, ShiftTrackData } from "@/types";

export const STORAGE_KEY = "shifttrack-data";
export const SCHEMA_VERSION = 1;

export function createDefaultSettings(): AppSettings {
    return {
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        weekStartsOn: "sunday",
        timeFormat: "12h",
        defaultShiftLengthHours: 8,
        defaultBreakMinutes: 30,
        showWeekends: true,
    };
}

export function createDefaultData(): ShiftTrackData {
    return {
        schemaVersion: SCHEMA_VERSION,
        shifts: [],
        shiftTemplates: [],
        events: [],
        settings: createDefaultSettings(),
        lastUpdated: new Date().toISOString(),
    };
}