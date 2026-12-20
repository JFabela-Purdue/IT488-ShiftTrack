import type { PersonalEvent, AppSettings } from "@/types";
import { formatDateTime } from "@/utils/dateUtils";
import { getEventTypeLabel } from "@/utils/eventUtils";

interface EventCardProps {
    event: PersonalEvent;
    timeFormat: AppSettings["timeFormat"];
    onEdit: (event: PersonalEvent) => void;
    onDelete: (id: string) => void;
}

export default function EventCard({
    event,
    timeFormat,
    onEdit,
    onDelete,
}: EventCardProps) {
    const start = event.allDay
        ? new Date(
            event.startDateTime
        ).toLocaleDateString("en-US")
        : formatDateTime(
            event.startDateTime,
            timeFormat
        );

    const end = event.allDay
        ? new Date(
            Date.parse(event.endDateTime) - 1
        ).toLocaleDateString("en-US")
        : formatDateTime(
            event.endDateTime,
            timeFormat
        );

    return (
        <article
            className="rounded-xl border border-slate-200 border-1-4 bg-white p-5 shadow-sm"
            style={{
                borderLeftColor: event.color,
            }}
        >
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h3 className="text-lg font-semibold">
                        {event.title}
                    </h3>

                    <p className="mt-1 text-sm text-slate-600">
                        {start} - {end}
                    </p>

                    {event.allDay && (
                        <p className="mt-1 text-sm text-slate-500">
                            All-Day Event
                        </p>
                    )}
                </div>

                <span
                    className="rounded-full px-3 py-1 text-xs font-medium text-slate-900"
                    style={{
                        backgroundColor: `${event.color}30`,
                    }}
                >
                    {getEventTypeLabel(event.type)}
                </span>
            </div>

            {event.notes && (
                <p className="mt-3 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
                    {event.notes}
                </p>
            )}

            <div className="mt-4 flex gap-3 border-t border-slate-100 pt-4">
                <button
                    type="button"
                    onClick={() => onEdit(event)}
                    className="rounded-lg border border-blue-200 px-4 py-2 text-sm text-blue-700 hover:bg-blue-50"
                >
                    Edit
                </button>

                <button
                    type="button"
                    onClick={() => onDelete(event.id)}
                    className="rounded-lg border border-red-200 px-4 py-2 text-sm text-red-700 hover:bg-red-50"
                >
                    Delete
                </button>
            </div>
        </article>
    );
}