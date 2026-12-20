"use client";

import { useState } from "react";
import type { ShiftTemplate } from "@/types";
import { useShiftTrack } from "@/hooks/useShiftTrack";
import {
    createTemplate,
    updateTemplate,
    deleteTemplate,
} from "@/services/template.service";
import {
    isOvernightTemplate,
    type TemplateInput,
} from "@/utils/templateUtils";
import TemplateForm from "@/components/templates/TemplateForm";
import TemplateList from "@/components/templates/TemplateList";

export default function TemplatesPage() {
    const {
        data,
        isLoading,
        error,
    } = useShiftTrack();

    const [showForm, setShowForm] = useState(false);
    const [editingTemplate, setEditingTemplate] =
        useState<ShiftTemplate | undefined>(undefined);
    const [message, setMessage] = useState("");
    const [actionError, setActionError] = useState("");

    function handleAdd() {
        setEditingTemplate(undefined);
        setMessage("");
        setActionError("");
        setShowForm(true);
    }

    function handleEdit(template: ShiftTemplate) {
        setEditingTemplate(template);
        setMessage("");
        setActionError("");
        setShowForm(true);
    }

    function handleCancel() {
        setEditingTemplate(undefined);
        setShowForm(false);
    }

    function handleSave(input: TemplateInput) {
        setActionError("");

        if (editingTemplate) {
            updateTemplate(
                editingTemplate.id,
                input
            );

            setMessage("Template updated successfully.");
        } else {
            createTemplate(input);

            setMessage("Template created successfully.");
        }

        handleCancel();
    }

    function handleDelete(id: string) {
        const confirmed = window.confirm(
            "Delete this template? Existing scheduled shifts will not be affected."
        );

        if (!confirmed) {
            return;
        }

        try {
            deleteTemplate(id);

            if (editingTemplate?.id === id) {
                handleCancel();
            }

            setMessage("Template deleted successfully.");

            setActionError("");
        } catch (err) {
            setMessage("");

            setActionError(
                err instanceof Error
                    ? err.message
                    : "Unable to delete template."
            );
        }
    }

    if (isLoading) {
        return <p>Loading your templates...</p>;
    }

    if (error || !data) {
        return (
            <p role="alert" className="text-red-600">
                {error ?? "Unable to load templates."}
            </p>
        );
    }

    const overnightCount =
        data.shiftTemplates.filter(
            isOvernightTemplate
        ).length;

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold">
                        Shift Templates
                    </h1>

                    <p className="mt-2 text-slate-500">
                        Create reusable templates for
                        your regular work shifts.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={handleAdd}
                    className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-bblue-700"
                >
                    + Add Template
                </button>
            </div>

            {/* Template Summary */}
            <div className="grid gap-4 sm:grid-cols-2">
                <div className="grounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="text-sm text-slate-500">
                        Total Templates
                    </p>

                    <p className="mt-2 text-3xl font-bold">
                        {data.shiftTemplates.length}
                    </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <p className="text-sm text-slate-500">
                        Overnight Templates
                    </p>

                    <p className="mt-2 text-3xl font-bold">
                        {overnightCount}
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

            {/* Template Form */}
            {showForm && (
                <TemplateForm
                    key={editingTemplate?.id ?? "new-template"}
                    template={editingTemplate}
                    settings={data.settings}
                    onSave={handleSave}
                    onCancel={handleCancel}
                />
            )}

            {/* Saved Templates */}
            <section className="space-y-4">
                <h2 className="text-xl font-semibold">
                    Saved Templates
                </h2>

                <TemplateList
                    templates={data.shiftTemplates}
                    timeFormat={data.settings.timeFormat}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                />
            </section>
        </div>
    );
}