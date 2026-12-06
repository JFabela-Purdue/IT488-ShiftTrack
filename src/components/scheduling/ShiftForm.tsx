"use client";

import { useState } from "react";
import type { SubmitEvent } from "react";
import type { Shift, AppSettings } from "@/types";
import { toDateTimeLocal } from "@/utils/dateUtils";
import {
    validateShift,
    calculatePaidHours,
    type ShiftInput,
} from "@/utils/shiftUtils";

interface ShiftFormProps {
    shift?: Shift;
    initialDate?: Date;
    settings: AppSettings;
    onSave: (input: ShiftInput) => void;
    onCancel: () => void;
}

export default function ShiftForm({
    shift,
    initialDate,
    settings,
    onSave,
    onCancel,
}: ShiftFormProps) {
    const [form, setForm] = useState(() => {
        const start = initialDate
            ? new Date(initialDate)
            : new Date();

        start.setHours(8, 0, 0, 0);

        const end = new Date(
            start.getTime() +
            settings.defaultShiftLengthHours * 3600000
        );

        return {
            title: shift?.title ?? "",
            startDateTime: toDateTimeLocal(
                shift?.startDateTime ?? start.toISOString()
            ),
            endDateTime: toDateTimeLocal(
                shift?.endDateTime ?? end.toISOString()
            ),
            breakMinutes: String(
                shift?.breakMinutes ?? settings.defaultBreakMinutes
            ),
            color: shift?.color ?? "#2563eb",
            notes: shift?.notes ?? "",
        };
    });

    const [error, setError] = useState("");

    const inputClass =
        "mt-1 w-full rounded-lg border border-slate-300 bg-white p-3 text-slate-900";

    const paidHours = calculatePaidHours({
        startDateTime: form.startDateTime,
        endDateTime: form.endDateTime,
        breakMinutes: Number(form.breakMinutes),
    });

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        setError("");

        try {
            if (!form.breakMinutes.trim()) {
                throw new Error("Enter a break duration.");
            }

            const input: ShiftInput = {
                ...form,
                breakMinutes: Number(form.breakMinutes),
            };

            validateShift(input);

            const start = new Date(input.startDateTime);
            const end = new Date(input.endDateTime);

            if (
                toDateTimeLocal(start.toISOString()) !==
                    input.startDateTime ||
                toDateTimeLocal(end.toISOString()) !==
                    input.endDateTime
            ) {
                throw new Error(
                    "One of the selected times is not valid in your local time zone."
                );
            }

            onSave({
                ...input,
                startDateTime: start.toISOString(),
                endDateTime: end.toISOString(),
            });
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to save shift."
            );
        }
    }

    return (
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-semibold">
                {shift ? "Edit Shift" : "Add a Shift"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
                <label className="block text-sm font-medium">
                    Shift Title

                    <input
                        type="text"
                        required
                        value={form.title}
                        placeholder="Example: Morning Shift"
                        className={inputClass}
                        onChange={(event) =>
                            setForm({
                                ...form,
                                title: event.target.value,
                            })
                        }
                    />
                </label>

                <div className="grid gap-4 md:grid-cols-2">
                    <label className="block text-sm font-medium">
                        Start Date and Time

                        <input
                            type="datetime-local"
                            required
                            value={form.startDateTime}
                            className={inputClass}
                            onChange={(event) =>
                                setForm({
                                    ...form,
                                    startDateTime: event.target.value,
                                })
                            }
                        />
                    </label>

                    <label className="block text-sm font-medium">
                        End Date and Time

                        <input
                            type="datetime-local"
                            required
                            value={form.endDateTime}
                            className={inputClass}
                            onChange={(event) =>
                                setForm({
                                    ...form,
                                    endDateTime: event.target.value,
                                })
                            }
                        />
                    </label>

                    <label className="block text-sm font-medium">
                        Unpaid Break (Minutes)

                        <input
                            type="number"
                            min={0}
                            step={1}
                            required
                            value={form.breakMinutes}
                            className={inputClass}
                            onChange={(event) =>
                                setForm({
                                    ...form,
                                    breakMinutes: event.target.value,
                                })
                            }
                        />
                    </label>

                    <label className="block text-sm font-medium">
                        Shift Color

                        <input
                            type="color"
                            value={form.color}
                            className="mt-1 block h-12 w-full rounded-lg border border-slate-300 p-1"
                            onChange={(event) =>
                                setForm({
                                    ...form,
                                    color: event.target.value,
                                })
                            }
                        />
                    </label>
                </div>

                <label className="block text-sm font-medium">
                    Notes (Optional)

                    <textarea
                        rows={3}
                        value={form.notes}
                        className={inputClass}
                        placeholder="Additional shift information..."
                        onChange={(event) =>
                            setForm({
                                ...form,
                                notes: event.target.value,
                            })
                        }
                    />
                </label>

                <div className="rounded-lg bg-slate-100 p-4">
                    <p className="text-sm text-slate-500">
                        Net Scheduled Hours
                    </p>

                    <p className="text-2xl font-bold">
                        {Number.isFinite(paidHours)
                            ? paidHours.toFixed(2)
                            : "-"} hours
                    </p>
                </div>

                {error && (
                    <p
                        role="alert"
                        className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
                    >
                        {error}
                    </p>
                )}

                <div className="flex flex-wrap gap-3">
                    <button
                        type="submit"
                        className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700"
                    >
                        {shift ? "Update Shift" : "Save Shift"}
                    </button>

                    <button
                        type="button"
                        onClick={onCancel}
                        className="rounded-lg border border-slate-300 px-5 py-2.5 font-medium hover:bg-slate-100"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </section>
    );
}