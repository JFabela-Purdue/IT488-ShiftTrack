"use client";

import { useState } from "react";
import type { SubmitEvent } from "react";
import type { PersonalEvent, EventType } from "@/types";
import {
    EVENT_CATEGORIES,
    validateEvent,
    type EventInput,
} from "@/utils/eventUtils";
import { toDateTimeLocal } from "@/utils/dateUtils";
import { addDays } from "@/utils/calendarUtils";

interface EventFormProps {
    event?: PersonalEvent;
    onSave: (input: EventInput) => void;
    onCancel: () => void;
}

export default function EventForm({
    event,
    onSave,
    onCancel,
}: EventFormProps) {
    const [form, setForm] = useState(() => {
        const start = event
            ? toDateTimeLocal(event.startDateTime)
            : "";

        const end = event
            ? toDateTimeLocal(
                event.allDay
                    ? new Date(
                        Date.parse(event.endDateTime) - 1
                    ).toISOString()
                    : event.endDateTime
            )
            : "";

        return {
            title: event?.title ?? "",
            type: event?.type ?? "appointment",
            startDate: start.slice(0, 10),
            endDate: end.slice(0, 10),
            startTime: start.slice(11, 16) || "09:00",
            endTime: event?.allDay
                ? "10:00"
                : end.slice(11, 16) || "10:00",
            allDay: event?.allDay ?? false,
            color: event?.color ?? "#9333ea",
            notes: event?.notes ?? "",
        };
    });

    const [error, setError] = useState("");

    const inputClass =
        "mt-1 w-full rounded-lg border border-slate-300 bg-white p-3 text-slate-900";

    function handleCategoryChange(type: EventType) {
        const category = EVENT_CATEGORIES.find(
            (item) => item.value === type
        );

        if (!category) {
            return;
        }

        setForm((current) => ({
            ...current,
            type,
            color: category.color,
        }));
    }

    function handleSubmit(
        submitEvent: SubmitEvent<HTMLFormElement>
    ) {
        submitEvent.preventDefault();
        setError("");

        try {
            const startTime = form.allDay
                ? "00:00"
                : form.startTime;

            const endTime = form.allDay
                ? "00:00"
                : form.endTime;

            const startValue =
                `${form.startDate}T${startTime}`;

            const endValue =
                `${form.endDate}T${endTime}`;

            const start = new Date(startValue);
            let end = new Date(endValue);

            if (
                !Number.isFinite(start.getTime()) ||
                !Number.isFinite(end.getTime())
            ) {
                throw new Error(
                    "Select valid event dates and time."
                );
            }

            if (
                toDateTimeLocal(start.toISOString()) !==
                    startValue ||
                toDateTimeLocal(end.toISOString()) !==
                    endValue
            ) {
                throw new Error(
                    "Invalid date or time in your local time zone."
                );
            }

            if (form.allDay) {
                end = addDays(end, 1);
            }

            const input: EventInput = {
                title: form.title,
                type: form.type,
                startDateTime: start.toISOString(),
                endDateTime: end.toISOString(),
                allDay: form.allDay,
                color: form.color,
                notes: form.notes,
            };

            validateEvent(input);
            onSave(input);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to save event."
            );
        }
    }

    return (
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="mb-4 text-xl font-semibold">
                {event ? "Edit Event" : "Add an Event"}
            </h2>

            <form
                onSubmit={handleSubmit}
                className="space-y-4"
            >
                <label className="block text-sm font-medium">
                    Event Title

                    <input
                        type="text"
                        required
                        value={form.title}
                        placeholder="Example: Dentist Appointment"
                        className={inputClass}
                        onChange={(e) =>
                            setForm({
                                ...form,
                                title: e.target.value,
                            })
                        }
                    />
                </label>

                <div className="grid gap-4 md:grid-cols-2">
                    <label className="block text-sm font-medium">
                        Event Category

                        <select
                            value={form.type}
                            className={inputClass}
                            onChange={(e) =>
                                handleCategoryChange(
                                    e.target.value as EventType
                                )
                            }
                        >
                            {EVENT_CATEGORIES.map(
                                (category) => (
                                    <option
                                        key={category.value}
                                        value={category.value}
                                    >
                                        {category.label}
                                    </option>
                                )
                            )}
                        </select>
                    </label>

                    <label className="block text-sm font-medium">
                        Event Color

                        <input
                            type="color"
                            value={form.color}
                            className="mt-1 h-12 w-full rounded-lg border border-slate-300 p-1"
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    color: e.target.value,
                                })
                            }
                        />
                    </label>
                </div>

                <label className="flex items-center gap-3 text-sm font-medium">
                    <input
                        type="checkbox"
                        checked={form.allDay}
                        className="h-4 w-4 accent-blue-600"
                        onChange={(e) =>
                            setForm({
                                ...form,
                                allDay: e.target.checked,
                            })
                        }
                    />

                    All-Day Event
                </label>

                <div className="grid gap-4 md:grid-cols-2">
                    <label className="block text-sm font-medium">
                        Start Date

                        <input
                            type="date"
                            required
                            value={form.startDate}
                            className={inputClass}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    startDate: e.target.value,
                                })
                            }
                        />
                    </label>

                    <label className="block text-sm font-medium">
                        End Date

                        <input
                            type="date"
                            required
                            min={form.startDate}
                            value={form.endDate}
                            className={inputClass}
                            onChange={(e) =>
                                setForm({
                                    ...form,
                                    endDate: e.target.value,
                                })
                            }
                        />
                    </label>

                    {!form.allDay && (
                        <>
                            <label className="block text-sm font-medium">
                                Start Time

                                <input
                                    type="time"
                                    required
                                    value={form.startTime}
                                    className={inputClass}
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            startTime: e.target.value,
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
                                    onChange={(e) =>
                                        setForm({
                                            ...form,
                                            endTime: e.target.value,
                                        })
                                    }
                                />
                            </label>
                        </>
                    )}
                </div>

                <label className="block text-sm font-medium">
                    Notes (Optional)

                    <textarea
                        rows={3}
                        value={form.notes}
                        className={inputClass}
                        onChange={(e) =>
                            setForm({
                                ...form,
                                notes: e.target.value,
                            })
                        }
                    />
                </label>

                {error && (
                    <p
                        role="alert"
                        className="rounded-lg bg-red-50 p-3 text-red-700"
                    >
                        {error}
                    </p>
                )}

                <div className="flex flex-wrap gap-3">
                    <button
                        type="submit"
                        className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white hover:bg-blue-700"
                    >
                        {event ? "Update Event" : "Save Event"}
                    </button>

                    <button
                        type="button"
                        onClick={onCancel}
                        className="rounded-lg border border-slate-300 px-5 py-2.5 hover:bg-slate-100"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </section>
    );
}