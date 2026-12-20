"use client";

import { useState } from "react";
import type { SubmitEvent } from "react";
import type { ShiftTemplate, AppSettings } from "@/types";
import {
    validateTemplate,
    calculateTemplatePaidHours,
    isOvernightTemplate,
    type TemplateInput,
} from "@/utils/templateUtils";

interface TemplateFormProps {
    template?: ShiftTemplate;
    settings: AppSettings;
    onSave: (input: TemplateInput) => void;
    onCancel: () => void;
}

export default function TemplateForm({
    template,
    settings,
    onSave,
    onCancel,
}: TemplateFormProps) {
    const [form, setForm] = useState({
        name: template?.name ?? "",
        startTime: template?.startTime ?? "08:00",
        endTime: template?.endTime ?? "16:00",
        breakMinutes: String(
            template?.breakMinutes ??
            settings.defaultBreakMinutes
        ),
        color: template?.color ?? "#2563eb",
    });

    const [error, setError] = useState("");

    const inputClass = "mt-1 w-full rounded-lg border border-slate-300 bg-white p-3 text-slate-900";

    const paidHours = calculateTemplatePaidHours({
        ...form,
        breakMinutes: Number(form.breakMinutes),
    });

    const overnight = isOvernightTemplate(form);

    function handleSubmit(
        event: SubmitEvent<HTMLFormElement>
    ) {
        event.preventDefault();
        setError("");

        try {
            if (!form.breakMinutes.trim()) {
                throw new Error("Enter a break duration.");
            }

            const input: TemplateInput = {
                ...form,
                breakMinutes: Number(form.breakMinutes),
            };

            validateTemplate(input);

            onSave(input);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to save template."
            );
        }
    }

    return (
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-semibold">
                {template
                    ? "Edit Template"
                    : "Create a Template"}
            </h2>

            <form
                onSubmit={handleSubmit}
                className="space-y-4"
            >
                <label className="block text-sm font-medium">
                    Template Name

                    <input
                        type="text"
                        required
                        value={form.name}
                        placeholder="Example: Night Shift"
                        className={inputClass}
                        onChange={(event) =>
                            setForm({
                                ...form,
                                name: event.target.value,
                            })
                        }
                    />
                </label>

                <div className="grid gap-4 md:grid-cols-2">
                    <label className="block text-sm font-medium">
                        Start Time

                        <input
                            type="time"
                            required
                            value={form.startTime}
                            className={inputClass}
                            onChange={(event) =>
                                setForm({
                                    ...form,
                                    startTime:
                                        event.target.value,
                                })
                            }
                        />
                    </label>

                    <label className="block text-sm font-medium">
                        End Time

                        <input
                            type="time"
                            required
                            value={form.endTime}
                            className={inputClass}
                            onChange={(event) =>
                                setForm({
                                    ...form,
                                    endTime:
                                        event.target.value,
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
                                    breakMinutes:
                                        event.target.value,
                                })
                            }
                        />
                    </label>

                    <label className="block text-sm font-medium">
                        Template Color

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

                {overnight && (
                    <p className="rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
                        This is an overnight shift.
                        The end time occurs on the following day.
                    </p>
                )}

                <div className="rounded-lg bg-slate-100 p-4">
                    <p className="text-sm text-slate-500">
                        Net Scheduled Hours
                    </p>

                    <p className="text-2xl font-bold">
                        {Number.isFinite(paidHours) &&
                        paidHours > 0 &&
                        form.breakMinutes.trim() !== ""
                            ? paidHours.toFixed(2)
                            : "-"}{" "}
                        hours
                    </p>
                </div>

                {error && (
                    <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-7000">
                        {error}
                    </p>
                )}

                <div className="flex flex-wrap gap-3">
                    <button
                        type="submit"
                        className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700"
                    >
                        {template
                            ? "Update Template"
                            : "Save Template"}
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