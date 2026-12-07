"use client";

import type {
    ShiftTemplate,
    AppSettings,
} from "@/types";
import {
    calculateTemplatePaidHours,
    isOvernightTemplate,
    formatTemplateTime,
} from "@/utils/templateUtils";

interface TemplateCardProps {
    template: ShiftTemplate;
    timeFormat: AppSettings["timeFormat"];
    onEdit: (template: ShiftTemplate) => void;
    onDelete: (id: string) => void;
}

export default function TemplateCard({
    template,
    timeFormat,
    onEdit,
    onDelete,
}: TemplateCardProps) {
    const paidHours =
        calculateTemplatePaidHours(template);

    const overnight =
        isOvernightTemplate(template);

    return (
        <article
            className="rounded-xl border border-slate-200 border-1-4 bg-white p-5 shadow-sm"
            style={{
                borderLeftColor: template.color,
            }}
        >
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h3 className="text-lg font-semibold">
                        {template.name}
                    </h3>

                    <p className="mt-1 text-sm text-slate-600">
                        {formatTemplateTime(
                            template.startTime,
                            timeFormat
                        )}
                        {" - "}
                        {formatTemplateTime(
                            template.endTime,
                            timeFormat
                        )}
                        {overnight && " (+1 day)"}
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                        {template.breakMinutes}-minute unpaid break
                    </p>

                    {overnight && (
                        <p className="mt-2 text-xs font-medium text-blue-700">
                            Overnight shift
                        </p>
                    )}
                </div>

                <div className="text-right">
                    <p className="text-2xl font-bold">
                        {paidHours.toFixed(2)}
                    </p>

                    <p className="text-sm text-slate-500">
                        Scheduled hours
                    </p>
                </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
                <button
                    type="button"
                    onClick={() => onEdit(template)}
                    className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-100"
                >
                    Edit
                </button>

                <button
                    type="button"
                    onClick={() => onDelete(template.id)}
                    className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                >
                    Delete
                </button>
            </div>
        </article>
    );
}