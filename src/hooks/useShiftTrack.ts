"use client";

import { useEffect, useSyncExternalStore } from "react";
import type { ShiftTrackData } from "@/types";
import { STORAGE_KEY, createDefaultData } from "@/lib/defaults";
import { isValidShiftTrackData } from "@/services/storage.validation";
import {
    initializeStorage,
    updateData,
    exportData,
    importData,
    resetData,
    subscribe,
} from "@/services/storage.service";

interface StorageSnapshot {
    data: ShiftTrackData | null;
    isLoading: boolean;
    error: string | null;
}

const serverSnapshot: StorageSnapshot = {
    data: null,
    isLoading: true,
    error: null,
};

let cachedRaw: string | null | undefined;
let cachedSnapshot: StorageSnapshot = serverSnapshot;

function getServerSnapshot(): StorageSnapshot {
    return serverSnapshot;
}

function getSnapshot(): StorageSnapshot {
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);

        if (raw === cachedRaw && !cachedSnapshot.error) {
            return cachedSnapshot;
        }

        const parsedData: unknown =
            raw === null
                ? createDefaultData()
                : JSON.parse(raw);

        if (!isValidShiftTrackData(parsedData)) {
            throw new Error("Stored ShiftTrack data is invalid.");
        }

        cachedRaw = raw;

        cachedSnapshot = {
            data: parsedData,
            isLoading: false,
            error: null,
        };
    } catch (err) {
        const message =
            err instanceof Error
                ? err.message
                : "Unable to retrieve application data.";

        if (cachedSnapshot.error !== message) {
            cachedSnapshot = {
                data: null,
                isLoading: false,
                error: message,
            };
        }
    }

    return cachedSnapshot;
}

export function useShiftTrack() {
    const snapshot = useSyncExternalStore(
        subscribe,
        getSnapshot,
        getServerSnapshot
    );

    useEffect(() => {
        try {
            initializeStorage();
        } catch (err) {
            console.error(
                "Unable to initialize ShiftTrack storage.", err
            );
        }
    }, []);

    return {
        data: snapshot.data,
        isLoading: snapshot.isLoading,
        error: snapshot.error,
        updateData,
        exportData,
        importData,
        resetData,
    };
}