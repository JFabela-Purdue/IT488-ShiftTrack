import type { Shift, ShiftTemplate } from "./scheduling";
import type { PersonalEvent } from "./event";
import type { AppSettings } from "./settings";

export interface ShiftTrackData {
    schemaVersion: number;
    shifts: Shift[];
    shiftTemplates: ShiftTemplate[];
    events: PersonalEvent[];
    settings: AppSettings;
    lastUpdated: string;
}