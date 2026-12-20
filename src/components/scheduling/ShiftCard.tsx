import type { Shift } from "@/types";
import { formatDateTime } from "@/utils/dateUtils";
import { calculatePaidHours } from "@/utils/shiftUtils";

interface ShiftCardProps {
    shift: Shift;
    timeFormat: "12h" | "24h";
    onEdit: (shift: Shift) => void;
    onDelete: (id: string) => void;
}

export default function ShiftCard({
    shift,
    timeFormat,
    onEdit,
    onDelete,
}: ShiftCardProps) {
    const paidHours = calculatePaidHours(shift);

    return (
        <article
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            style={{
                borderLeft: `5px solid ${shift.color}`,
            }}
        >
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                    <h3 className="break-words text-lg font-semibold">
                        {shift.title}
                    </h3>

                    <p className="mt-2 text-sm text-slate-600">
                        <strong>Start:</strong>{" "}
                        {formatDateTime(
                            shift.startDateTime,
                            timeFormat
                        )}
                    </p>

                    <p className="mt-1 text-sm text-slate-600">
                        <strong>End:</strong>{" "}
                        {formatDateTime(
                            shift.endDateTime,
                            timeFormat
                        )}
                    </p>
                </div>

                <div className="rounded-lg bg-blue-50 px-4 py-3 text-center">
                    <p className="text-xs text-blue-700">
                        Scheduled Hours
                    </p>

                    <p className="text-xl font-bold text-blue-700">
                        {paidHours.toFixed(2)}
                    </p>
                </div>
            </div>

            <p className="mt-3 text-sm text-slate-500">
                Unpaid break: {shift.breakMinutes} minutes
            </p>

            {shift.notes && (
                <p className="mt-3 whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-3 text-sm text-slate-600">
                    {shift.notes}
                </p>
            )}

            <div className="mt-4 flex gap-2 border-t border-slate-100 pt-4">
                <button
                    type="button"
                    onClick={() => onEdit(shift)}
                    className="rounded-lg border border-blue-200 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
                >
                    Edit
                </button>

                <button
                    type="button"
                    onClick={() => onDelete(shift.id)}
                    className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50"
                >
                    Delete
                </button>
            </div>
        </article>
    );
}