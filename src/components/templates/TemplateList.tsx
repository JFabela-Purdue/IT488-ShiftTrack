"use client";

import type {
    ShiftTemplate,
    AppSettings,
} from "@/types";
import TemplateCard from "./TemplateCard";

interface TemplateListProps {
    templates: ShiftTemplate[];
    timeFormat: AppSettings["timeFormat"];
    onEdit: (template: ShiftTemplate) => void;
    onDelete: (id: string) => void;
}

export default function TemplateList({
    templates,
    timeFormat,
    onEdit,
    onDelete,
}: TemplateListProps) {
    if (templates.length === 0) {
        return (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
                <h3 className="text-lg font-semibold">
                    No templates created
                </h3>

                <p className="mt-2 text-sm text-slate-500">
                    Create your first template to simplify
                    scheduling your regular work shifts.
                </p>
            </div>
        );
    }

    const sortedTemplates = [...templates].sort(
        (first, second) =>
            first.name.localeCompare(second.name)
    );

    return (
        <div className="grid gap-4 lg:grid-cols-2">
            {sortedTemplates.map((template) => (
                <TemplateCard
                    key={template.id}
                    template={template}
                    timeFormat={timeFormat}
                    onEdit={onEdit}
                    onDelete={onDelete}
                />
            ))}
        </div>
    );
}