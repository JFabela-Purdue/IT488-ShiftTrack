import type { Shift } from "@/types";
import ShiftCard from "./ShiftCard";

interface ShiftListProps {
    shifts: Shift[];
    timeFormat: "12h" | "24h";
    onEdit: (shift: Shift) => void;
    onDelete: (id: string) => void;
}

export default function ShiftList({
    shifts,
    timeFormat,
    onEdit,
    onDelete,
}: ShiftListProps) {

    const sortedShifts = [...shifts].sort(
        (a, b) =>
            new Date(a.startDateTime).getTime() -
            new Date(b.startDateTime).getTime()
    );

    if (sortedShifts.length === 0) {
        return (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
                <h3 className="text-lg font-semibold">
                    No shifts scheduled
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                    Add your first shift to begin building your personal work schedule.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {sortedShifts.map((shift) => (
                <ShiftCard
                    key={shift.id}
                    shift={shift}
                    timeFormat={timeFormat}
                    onEdit={onEdit}
                    onDelete={onDelete}
                />
            ))}
        </div>
    );
}