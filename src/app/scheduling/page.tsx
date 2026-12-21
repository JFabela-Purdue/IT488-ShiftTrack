"use client";

import { useState } from "react";
import type { Shift } from "@/types";
import { useShiftTrack } from "@/hooks/useShiftTrack";
import {
    createShift,
    updateShift,
    deleteShift,
} from "@/services/scheduling.service";
import {
    calculatePaidHours,
    type ShiftInput,
} from "@/utils/shiftUtils";
import ShiftForm from "@/components/scheduling/ShiftForm";
import ShiftList from "@/components/scheduling/ShiftList";
import Calendar from "@/components/calendar/Calendar";
import {
    findScheduleConflicts,
    formatConflictMessage,
} from "@/utils/conflictUtils";

export default function SchedulingPage() {
    const {
        data,
        isLoading,
        error,
    } = useShiftTrack();

    const [showForm, setShowForm] = useState(false);
    const [editingShift, setEditingShift] = useState<Shift | undefined>(undefined);
    const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
    const [message, setMessage] = useState("");
    const [actionError, setActionError] = useState("");

    function handleAdd(date?: Date) {
        setEditingShift(undefined);
        setSelectedDate(date);
        setMessage("");
        setActionError("");
        setShowForm(true);
    }

    function handleEdit(shift: Shift) {
        setEditingShift(shift);
        setSelectedDate(undefined);
        setMessage("");
        setActionError("");
        setShowForm(true);
    }

    function handleCancel() {
        setEditingShift(undefined);
        setSelectedDate(undefined);
        setShowForm(false);
    }

    function handleSave(input: ShiftInput) {
        setActionError("");

        if (!data) {
            throw new Error("Unable to access schedule data.");
        }

        const conflicts = findScheduleConflicts(
            input,
            data.shifts,
            data.events,
            editingShift
                ? {
                    id: editingShift.id,
                    type: "shift",
                }
                : undefined
        );

        if (conflicts.length > 0) {
            const confirmed = window.confirm(
                formatConflictMessage(conflicts)
            );

            if (!confirmed) {
                return;
            }
        }

        if (editingShift) {
            updateShift(editingShift.id, input);
            setMessage("Shift updated successfully.");
        } else {
            createShift(input);
            setMessage("Shift created successfully.");
        }

        handleCancel();
    }

    function handleDelete(id: string) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this shift?"
        );

        if (!confirmed) {
            return;
        }

        try {
            deleteShift(id);

            if (editingShift?.id === id) {
                handleCancel();
            }

            setMessage("Shift deleted successfully.");
            setActionError("");
        } catch (err) {
            setMessage("");
            setActionError(
                err instanceof Error
                    ? err.message
                    : "Unable to delete shift."
            );
        }
    }

    if (isLoading) {
        return <p>Loading your schedule...</p>;
    }

    if (error || !data) {
        return (
            <p role="alert" className="text-red-600">
                {error ?? "Unable to load your schedule."}
            </p>
        );
    }

    const totalHours = data.shifts.reduce(
        (total, shift) =>
            total + calculatePaidHours(shift),
        0
    );

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold">
                        My Schedule
                    </h1>

                    <p className="mt-2 text-slate-500">
                        Create and manage your personal work shifts.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => handleAdd()}
                    className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
                >
                    + Add Shift
                </button>
            </div>

            {/* Schedule Summary */}
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="text-sm text-slate-500">
                        Total Saved Shifts
                    </p>

                    <p className="mt-2 text-3xl font-bold">
                        {data.shifts.length}
                    </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="text-sm text-slate-500">
                        Total Scheduled Hours (All Dates)
                    </p>

                    <p className="mt-2 text-3xl font-bold">
                        {totalHours.toFixed(2)}
                    </p>
                </div>
            </div>

            {/* Status Messages */}
            {message && (
                <p
                    role="status"
                    className="rounded-lg border border-green-200 bg-green-50 p-4 text-green-700"
                >
                    {message}
                </p>
            )}

            {actionError && (
                <p
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700"
                >
                    {actionError}
                </p>
            )}

            {/* Create / Edit Shift Form */}
            {showForm && (
                <ShiftForm
                    key={editingShift?.id ?? selectedDate?.toDateString() ?? "new-shift"}
                    shift={editingShift}
                    initialDate={selectedDate}
                    templates={data.shiftTemplates}
                    settings={data.settings}
                    onSave={handleSave}
                    onCancel={handleCancel}
                />
            )}

            {/* Shceduling Calendar */}
            <Calendar
                shifts={data.shifts}
                events={data.events}
                settings={data.settings}
                onAddShift={handleAdd}
                onEditShift={handleEdit}
            />

            {/* Saved Shifts */}
            <section className="space-y-4">
                <h2 className="text-xl font-semibold">
                    Saved Shifts
                </h2>

                <ShiftList
                    shifts={data.shifts}
                    timeFormat={data.settings.timeFormat}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                />
            </section>
        </div>
    );
}