import type { ShiftTrackData } from "@/types";
import { SCHEMA_VERSION } from "@/lib/defaults";

function isObject(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" &&
        value !== null &&
        !Array.isArray(value);
}

function isString(value: unknown): value is string {
    return typeof value === "string";
}

function isDate(value: unknown): value is string {
    return isString(value) && Number.isFinite(Date.parse(value));
}

function isTime(value: unknown): boolean {
    return isString(value) &&
    /^\([01]\d|2[0-3]:[0-5]\d$/.test(value);
}

function isNonNegativeNumber(value: unknown): value is number {
    return typeof value === "number" &&
        Number.isFinite(value) &&
        value >= 0;
}

function hasValidDateRange(
    start: unknown,
    end: unknown
): boolean {
    return isDate(start) &&
        isDate(end) &&
        Date.parse(end) > Date.parse(start);
}

function isOptionalString(value: unknown): boolean {
    return value === undefined || isString(value);
}

function isShift(value: unknown): boolean {
    return isObject(value) &&
        isString(value.id) &&
        isString(value.title) &&
        hasValidDateRange(value.startDateTime, value.endDateTime) &&
        isNonNegativeNumber(value.breakMinutes) &&
        isString(value.color) &&
        isOptionalString(value.notes) &&
        isDate(value.createdAt) &&
        isDate(value.updatedAt);
}

function isShiftTemplate(value: unknown): boolean {
    return isObject(value) &&
        isString(value.id) &&
        isString(value.name) &&
        isTime(value.startTime) &&
        isTime(value.endTime) &&
        isNonNegativeNumber(value.breakMinutes) &&
        isString(value.color);
}

function isEvent(value: unknown): boolean {
    return isObject(value) &&
        isString(value.id) &&
        isString(value.title) &&
        typeof value.type === "string" &&
        [
            "appointment",
            "vacation",
            "holiday",
            "personal",
            "other"
        ].includes(value.type) &&
        hasValidDateRange(value.startDateTime, value.endDateTime) &&
        typeof value.allDay === "boolean" &&
        isString(value.color) &&
        isOptionalString(value.notes) &&
        isDate(value.createdAt) &&
        isDate(value.updatedAt);
}

function isSettings(value: unknown): boolean {
    return isObject(value) &&
        isString(value.timeZone) &&
        ["sunday", "monday"].includes(String(value.weekStartsOn)) &&
        ["12h", "24h"].includes(String(value.timeFormat)) &&
        isNonNegativeNumber(value.defaultShiftLengthHours) &&
        value.defaultShiftLengthHours > 0 &&
        isNonNegativeNumber(value.defaultBreakMinutes) &&
        typeof value.showWeekends === "boolean";
}

export function isValidShiftTrackData(
    value: unknown
): value is ShiftTrackData {
    return isObject(value) &&
        value.schemaVersion === SCHEMA_VERSION &&
        Array.isArray(value.shifts) &&
        value.shifts.every(isShift) &&
        Array.isArray(value.shiftTemplates) &&
        value.shiftTemplates.every(isShiftTemplate) &&
        Array.isArray(value.events) &&
        value.events.every(isEvent) &&
        isSettings(value.settings) &&
        isDate(value.lastUpdated);
}

