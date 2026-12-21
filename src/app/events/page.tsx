"use client";

import { useState } from "react";
import type { PersonalEvent } from "@/types";
import { useShiftTrack } from "@/hooks/useShiftTrack";
import {
    createEvent,
    updateEvent,
    deleteEvent,
} from "@/services/event.service";
import type { EventInput } from "@/utils/eventUtils";
import EventForm from "@/components/events/EventForm";
import EventCard from "@/components/events/EventCard";
import {
    findScheduleConflicts,
    formatConflictMessage,
} from "@/utils/conflictUtils";

export default function EventsPage() {
    const { data, isLoading, error } = useShiftTrack();
    const [showForm, setShowForm] = useState(false);
    const [editingEvent, setEditingEvent] =
        useState<PersonalEvent | undefined>(undefined);
    const [message, setMessage] = useState("");
    const [actionError, setActionError] = useState("");

    function handleAdd() {
        setEditingEvent(undefined);
        setMessage("");
        setActionError("");
        setShowForm(true);
    }

    function handleEdit(event: PersonalEvent) {
        setEditingEvent(event);
        setMessage("");
        setActionError("");
        setShowForm(true);
    }

    function handleCancel() {
        setEditingEvent(undefined);
        setShowForm(false);
    }

    function handleSave(input: EventInput) {
        setActionError("");

        if (!data) {
            throw new Error("Unable to access event data.");
        }

        const conflicts = findScheduleConflicts(
            input,
            data.shifts,
            data.events,
            editingEvent
                ? {
                    id: editingEvent.id,
                    type: "event",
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

        if (editingEvent) {
            updateEvent(editingEvent.id, input);
            setMessage("Event updated successfully.");
        } else {
            createEvent(input);
            setMessage("Event created successfully.");
        }

        handleCancel();
    }

    function handleDelete(id: string) {
        const confirmed = window.confirm(
            "Are you sure you want to delete this event?"
        );

        if (!confirmed) {
            return;
        }

        try {
            deleteEvent(id);

            if (editingEvent?.id === id) {
                handleCancel();
            }

            setMessage("Event deleted successfully.");
            setActionError("");
        } catch (err) {
            setMessage("");

            setActionError(
                err instanceof Error
                    ? err.message
                    : "Unable to delete event."
            );
        }
    }

    if (isLoading) {
        return <p>Loading your events...</p>;
    }

    if (error || !data) {
        return (
            <p role="alert" className="text-red-600">
                {error ?? "Unable to load events."}
            </p>
        );
    }

    const sortedEvents = [...data.events].sort(
        (first, second) =>
            Date.parse(first.startDateTime) -
            Date.parse(second.startDateTime)
    );

    const appointmentCount = data.events.filter(
        (event) => event.type === "appointment"
    ).length;

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bbold">
                        Personal Events
                    </h1>

                    <p className="mt-2 text-slate-500">
                        Manage appointments, vacations,
                        and personal commitments.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleAdd}
                    className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
                >
                    + Add Event
                </button>
            </div>

            {/* Event Summary */}
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="text-sm text-slate-500">
                        Total Events
                    </p>

                    <p className="mt-2 text-3xl font-bold">
                        {data.events.length}
                    </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="text-sm text-slate-500">
                        Appointments
                    </p>

                    <p className="mt-2 text-3xl font-bold">
                        {appointmentCount}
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

            {/* Event Form */}
            {showForm && (
                <EventForm
                    key={editingEvent?.id ?? "new-event"}
                    event={editingEvent}
                    onSave={handleSave}
                    onCancel={handleCancel}
                />
            )}

            {/* Saved Events */}
            <section className="space-y-4">
                <h2 className="text-xl font-semibold">
                    Saved Events
                </h2>

                {sortedEvents.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
                        <h3 className="text-lg font-semibold">
                            No events scheduled
                        </h3>

                        <p className="mt-2 text-sm text-slate-500">
                            Add your first personal event
                            to get started.
                        </p>
                    </div> 
                ) : (
                    <div className="grid gap-4 lg:grid-cols-2">
                        {sortedEvents.map((event) => (
                            <EventCard
                                key={event.id}
                                event={event}
                                timeFormat={
                                    data.settings.timeFormat
                                }
                                onEdit={handleEdit}
                                onDelete={handleDelete}
                            />
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

