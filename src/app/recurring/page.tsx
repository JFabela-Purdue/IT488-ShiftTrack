"use client";

import { useState } from "react";
import Link from "next/link";
import { useShiftTrack } from "@/hooks/useShiftTrack";
import {
    previewRecurringSchedule,
    createRecurringSchedule,
    type RecurringScheduleInput,
    type RecurringSchedulePreview,
} from "@/services/recurring.service";
import type { RecurrencePattern } from "@/utils/recurringUtils";
import { formatDateTime } from "@/utils/dateUtils";
import { calculatePaidHours } from "@/utils/shiftUtils";
import { findRecurringConflicts } from "@/utils/conflictUtils";
import { getData } from "@/services/storage.service";

const patterns: {
    value: RecurrencePattern;
    label: string;
}[] = [
    { value: "daily", label: "Every Day" },
    { value: "workweek", label: "Monday - Friday" },
    { value: "weekly", label: "Weekly" },
    { value: "biweekly", label: "Biweekly" },
    { value: "panama", label: "Panama (2-2-3)" },
    { value: "fixed", label: "Fixed Rotation" },
    { value: "custom", label: "Custom Rotation" },
];

const weekdays = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
];

export default function RecurringPage() {
    const { data, isLoading, error } = useShiftTrack();

    const [form, setForm] =
        useState<RecurringScheduleInput>({
            templateId: "",
            startDate: "",
            endDate: "",
            pattern: "weekly",
            weekdays: [1, 2, 3, 4, 5],
            daysOn: 4,
            daysOff: 4,
            customCycle: "WWOO",
        });

    const [preview, setPreview] =
        useState<RecurringSchedulePreview | null>(null);

    const [message, setMessage] = useState("");
    const [actionError, setActionError] = useState("");

    const inputClass = "mt-1 w-full rounded-lg border border-slate-300 bg-white p-3 text-slate-900";

    function updateField<
        K extends keyof RecurringScheduleInput
    >(
        key: K,
        value: RecurringScheduleInput[K]
    ) {
        setForm((current) => ({
            ...current,
            [key]: value,
        }));

        setPreview(null);
        setMessage("");
        setActionError("");
    }

    function toggleWeekday(day: number) {
        const selected = form.weekdays.includes(day);

        updateField(
            "weekdays",
            selected
                ? form.weekdays.filter(
                    (item) => item !== day
                )
                : [...form.weekdays, day]
        );
    }

    function handlePreview() {
        setMessage("");
        setActionError("");
        setPreview(null);

        try {
            setPreview(
                previewRecurringSchedule(form)
            );
        } catch (err) {
            setActionError(
                err instanceof Error
                    ? err.message
                    : "Unable to generate preview."
            );
        }
    }

    function handleGenerate() {
        if (!preview || preview.shifts.length === 0) {
            return;
        }

        try {
            const latestPreview = previewRecurringSchedule(form);

            if (latestPreview.shifts.length === 0) {
                setPreview(latestPreview);
                setMessage("");
                setActionError("No new shifts to generate.");
                return;
            }

            const currentData = getData();

            const conflictCount = findRecurringConflicts(
                latestPreview.shifts,
                currentData.shifts,
                currentData.events
            );

            const confirmationMessage =
                conflictCount > 0
                    ? `Scheduling conflict warning:\n\n` +
                        `${conflictCount} of the ` +
                        `${latestPreview.shifts.length} proposed shifts ` +
                        `have scheduling conflicts.\n\n` +
                        `Would you like to generate the schedule anyway?`
                    : "Add the generated shifts to your schedule?";

            const confirmed = window.confirm(
                confirmationMessage
            );

            if (!confirmed) {
                return;
            }

            const result = createRecurringSchedule(form);

            setMessage(
                `Successfully created ${result.createdCount} shifts. ` +
                `${result.duplicateCount} duplicate shifts skipped.`
            );

            setPreview(null);
            setActionError("");
        } catch (err) {
            setMessage("");

            setActionError(
                err instanceof Error
                    ? err.message
                    : "Unable to generate schedule."
            );
        }
    }

    if (isLoading) {
        return <p>Loading recurring schedules...</p>;
    }

    if (error || !data) {
        return (
            <p role="alert" className="text-red-600">
                {error ?? "Unabble to load scheduling data."}
            </p>
        );
    }

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div>
                <h1 className="text-3xl font-bold">
                    Recurring Schedules
                </h1>

                <p className="mt-2 text-slate-500">
                    Automatically generate work shifts using
                    reusable templates and rotation patterns.
                </p>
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

            {data.shiftTemplates.length === 0 ? (
                <section className="rounded-xl border border-slate-200 bg-white p-6">
                    <h2 className="text-xl font-semibold">
                        No Shift Templates
                    </h2>

                    <p className="mt-2 text-slate-500">
                        Create a shift template before
                        generating a recurring schedule.
                    </p>

                    <Link
                        href="/templates"
                        className="mt-4 inline-block rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                    >
                        Create Shift Template
                    </Link>
                </section>    
            ): (
                <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h2 className="text-xl font-semibold">
                        Schedule Configuration
                    </h2>

                    {/* Template Selection */}
                    <label className="block text-sm font-medium">
                        Shift Template

                        <select
                            value={form.templateId}
                            className={inputClass}
                            onChange={(event) =>
                                updateField(
                                    "templateId",
                                    event?.target.value
                                )
                            }
                        >
                            <option value="">
                                Select a template
                            </option>

                            {data.shiftTemplates.map(
                                (template) => (
                                    <option
                                        key={template.id}
                                        value={template.id}
                                    >
                                        {template.name}
                                        {" - "}
                                        {template.startTime}
                                        {" to "}
                                        {template.endTime}
                                    </option>
                                )
                            )}
                        </select>
                    </label>

                    {/* Date Range */}
                    <div className="grid gap-4 md:grid-cols-2">
                        <label className="block text-sm font-medium">
                            Start Date

                            <input
                                type="date"
                                value={form.startDate}
                                className={inputClass}
                                onChange={(event) =>
                                    updateField(
                                        "startDate",
                                        event.target.value
                                    )
                                }
                            />
                        </label>

                        <label className="block text-sm font-medium">
                            End Date

                            <input
                                type="date"
                                min={form.startDate}
                                value={form.endDate}
                                className={inputClass}
                                onChange={(event) =>
                                    updateField(
                                        "endDate",
                                        event.target.value
                                    )
                                }
                            />
                        </label>
                    </div>

                    {/* Rotation Pattern */}
                    <label className="block text-sm font-medium">
                        Schedule Pattern

                        <select
                            value={form.pattern}
                            className={inputClass}
                            onChange={(event) =>
                                updateField(
                                    "pattern",
                                    event?.target
                                        .value as RecurrencePattern
                                )
                            }
                        >
                            {patterns.map((pattern) => (
                                <option
                                    key={pattern.value}
                                    value={pattern.value}
                                >
                                    {pattern.label}
                                </option>
                            ))}
                        </select>
                    </label>

                    {/* Weekly Configuration */}
                    {(form.pattern === "weekly" ||
                        form.pattern === "biweekly") && (
                            <div>
                                <p className="mb-3 text-sm font-medium">
                                    Select Working Days
                                </p>

                                <div className="flex flex-wrap gap-2">
                                    {weekdays.map((day, index) => {
                                        const selected =
                                            form.weekdays.includes(
                                                index
                                            );

                                        return (
                                            <button
                                                key={day}
                                                type="button"
                                                aria-pressed={selected}
                                                onClick={() =>
                                                    toggleWeekday(index)
                                                }
                                                className={`rounded-lg border px-4 py-2 text-sm ${
                                                    selected
                                                        ? "border-blue-600 bg-blue-600 text-white"
                                                        : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                                                }`}
                                            >
                                                {day.slice(0, 3)}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                    )}

                    {/* Fixed Rotation */}
                    {form.pattern === "fixed" && (
                        <div className="grid gap-4 md:grid-cols-2">
                            <label className="block text-sm font-medium">
                                Days On

                                <input
                                    type="number"
                                    min={1}
                                    max={366}
                                    step={1}
                                    value={form.daysOn}
                                    className={inputClass}
                                    onChange={(event) =>
                                        updateField(
                                            "daysOn",
                                            Number(event.target.value)
                                        )
                                    }
                                />
                            </label>

                            <label className="block text-sm font-medium">
                                Days Off

                                <input
                                    type="number"
                                    min={1}
                                    max={366}
                                    step={1}
                                    value={form.daysOff}
                                    className={inputClass}
                                    onChange={(event) =>
                                        updateField(
                                            "daysOff",
                                            Number(event.target.value)
                                        )
                                    }
                                />
                            </label>
                        </div>
                    )}

                    {/* Custom Rotation */}
                    {form.pattern === "custom" && (
                        <label className="block text-sm font-medium">
                            Custom Rotation

                            <input
                                type="text"
                                value={form.customCycle}
                                className={inputClass}
                                placeholder="Example: WWWWOOOO"
                                onChange={(event) =>
                                    updateField(
                                        "customCycle",
                                        event.target.value.toUpperCase()
                                    )
                                }
                            />

                            <span className="mt-2 block text-sm text-slate-500">
                                W = Work, O = Off.
                                The pattern repeats until the end date.
                            </span>
                        </label>
                    )}

                    {form.pattern === "panama" && (
                        <p className="rounded-lg bg-blue-50 p-4 text-sm text-blue-700">
                            The Panaman rotation generates seven
                            shifts every fourteen days, beginning
                            with two consecutive working days.
                        </p>
                    )}

                    <button
                        type="button"
                        onClick={handlePreview}
                        className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
                    >
                        Preview Schedule
                    </button>
                </section>
            )}

            {/* Schedule Preview */}
            {preview && (
                <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
                    <h2 className="text-xl font-semibold">
                        Schedule Preview
                    </h2>

                    <div className="grid gap-4 sm:grid-cols-3">
                        <div className="rounded-lg bg-blue-50 p-4">
                            <p className="text-sm text-blue-700">
                                New Shifts
                            </p>
                            <p className="text-3xl font-bold">
                                {preview.shifts.length}
                            </p>
                        </div>

                        <div className="rounded-lg bg-green-50 p-4">
                            <p className="text-sm text-green-700">
                                Scheduled Hours
                            </p>
                            <p className="text-3xl font-bold">
                                {preview.totalHours.toFixed(2)}
                            </p>
                        </div>

                        <div className="rounded-lg bg-amber-50 p-4">
                            <p className="text-sm text-amber-700">
                                Duplicated Skipped
                            </p>
                            <p className="text-3xl font-bold">
                                {preview.duplicateCount}
                            </p>
                        </div>
                    </div>

                    {preview.shifts.length === 0 && (
                        <p className="text-sm text-slate-500">
                            No new shifts are available to generate.
                        </p>
                    )}

                    <div className="max-h-96 space-y-2 overflow-y-auto">
                        {preview.shifts.map((shift) => (
                            <article
                                key={shift.startDateTime}
                                className="rounded-lg border border-slate-2000 border-1-4 p-4"
                                style={{
                                    backgroundColor: `${shift.color}20`,
                                    borderLeftColor: shift.color,
                                }}
                            >
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div>
                                        <h3 className="font-semibold">
                                            {shift.title}
                                        </h3>

                                        <p className="mt-1 text-sm text-slate-600">
                                            {formatDateTime(
                                                shift.startDateTime,
                                                data.settings.timeFormat
                                            )}
                                        </p>

                                        <p className="text-sm text-slate-600">
                                            to{" "}
                                            {formatDateTime(
                                                shift.endDateTime,
                                                data.settings.timeFormat
                                            )}
                                        </p>
                                    </div>

                                    <p className="font-bold">
                                        {calculatePaidHours(
                                            shift
                                        ).toFixed(2)} hrs
                                    </p>
                                </div>
                            </article>
                        ))}
                    </div>

                    <div className="flex flex-wrap gap-3">
                        <button
                            type="button"
                            disabled={preview.shifts.length === 0}
                            onClick={handleGenerate}
                            className="rounded-lg bg-green-600 px-5 py-3 font-medium text-white hover:bg-green-700 disabled:opacity-50"
                        >
                            Generate and Save Shifts
                        </button>

                        <button
                            type="button"
                            onClick={() => setPreview(null)}
                            className="rounded-lg border border-slate-300 px-5 py-3 hover:bg-slate-100"
                        >
                            Cancel Preview
                        </button>
                    </div>
                </section>
            )}
        </div>
    );
}