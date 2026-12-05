import type { ShiftTrackData } from "@/types";
import { STORAGE_KEY, createDefaultData } from "@/lib/defaults";
import { isValidShiftTrackData } from "./storage.validation";

const STORAGE_EVENT = "shifttrack-storage-updated";

function getStorage(): Storage {
    if (typeof window === "undefined") {
        throw new Error("Browser storage is unavailable.");
    }

    return window.localStorage;
}

function notifyListeners(): void {
    window.dispatchEvent(new Event(STORAGE_EVENT));
}

export function getData(): ShiftTrackData {
    const storedData = getStorage().getItem(STORAGE_KEY);

    if (storedData === null) {
        return createDefaultData();
    }

    const parsedData: unknown = JSON.parse(storedData);

    if (!isValidShiftTrackData(parsedData)) {
        throw new Error("Stored ShiftTrack data is invalid.");
    }

    return parsedData;
}

export function saveData(data: ShiftTrackData): ShiftTrackData {
    const updatedData: ShiftTrackData = {
        ...data,
        lastUpdated: new Date().toISOString(),
    };

    if (!isValidShiftTrackData(updatedData)) {
        throw new Error("Cannot save invalid ShiftTrack data.");
    }

    getStorage().setItem(
        STORAGE_KEY,
        JSON.stringify(updatedData)
    );

    notifyListeners();

    return updatedData;
}

export function initializeStorage(): ShiftTrackData {
    const storedData = getStorage().getItem(STORAGE_KEY);

    if (storedData === null) {
        return saveData(createDefaultData());
    }

    return getData();
}

export function updateData(
    updater: (currentData: ShiftTrackData) => ShiftTrackData
): ShiftTrackData {
    const currentData = getData();

    console.log("Data before update:", currentData);

    const updatedData = updater(currentData);

    console.log("Data after update:", updatedData);

    const savedData = saveData(updatedData);

    console.log("Data returned after saving:", savedData);

    console.log("Actual LocalStorage:", getStorage().getItem(STORAGE_KEY));

    return savedData;
}

export function exportData(): string {
    return JSON.stringify(getData(), null, 2);
}

export function importData(json: string): ShiftTrackData {
    let parsedData: unknown;

    try {
        parsedData = JSON.parse(json);
    } catch {
        throw new Error("The imported file is not valid JSON.");
    }

    if (!isValidShiftTrackData(parsedData)) {
        throw new Error("The imported file is not compatible with ShiftTrack.")
    }

    return saveData(parsedData);
}

export function resetData(): ShiftTrackData {
    return saveData(createDefaultData());
}

export function subscribe(
    listener: () => void
): () => void {
    if (typeof window === "undefined") {
        return () => {};
    }

    function handleStorage(event: StorageEvent) {
        if (event.key === STORAGE_KEY || event.key === null) {
            listener();
        }
    }

    window.addEventListener(STORAGE_EVENT, listener);
    window.addEventListener("storage", handleStorage);

    return () => {
        window.removeEventListener(STORAGE_EVENT, listener);
        window.removeEventListener("storage", handleStorage);
    };
}