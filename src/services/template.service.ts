import type { ShiftTemplate } from "@/types";
import { getData, updateData } from "@/services/storage.service";
import { validateTemplate, type TemplateInput, } from "@/utils/templateUtils";

export function getTemplates(): ShiftTemplate[] {
    return [...getData().shiftTemplates].sort(
        (first, second) =>
            first.name.localeCompare(second.name)
    );
}

export function getTemplateById(
    id: string
): ShiftTemplate | undefined {
    return getData().shiftTemplates.find(
        (template) => template.id === id
    );
}

export function createTemplate(
    input: TemplateInput
): ShiftTemplate {
    validateTemplate(input);

    const newTemplate: ShiftTemplate = {
        ...input,
        id: crypto.randomUUID(),
        name: input.name.trim(),
    };

    updateData((currentData) => ({
        ...currentData,
        shiftTemplates: [
            ...currentData.shiftTemplates,
            newTemplate,
        ],
    }));

    return newTemplate;
}

export function updateTemplate(
    id: string,
    input: TemplateInput
): ShiftTemplate {
    validateTemplate(input);

    const existingTemplate = getTemplateById(id);

    if (!existingTemplate) {
        throw new Error("Template not found.");
    }

    const updatedTemplate: ShiftTemplate = {
        ...existingTemplate,
        ...input,
        id,
        name: input.name.trim(),
    };

    updateData((currentData) => ({
        ...currentData,
        shiftTemplates: currentData.shiftTemplates.map(
            (template) =>
                template.id === id
                    ? updatedTemplate
                    : template
        ),
    }));

    return updatedTemplate;
}

export function deleteTemplate(id: string): void {
    if (!getTemplateById(id)) {
        throw new Error("Template not found.");
    }

    updateData((currentData) => ({
        ...currentData,
        shiftTemplates: currentData.shiftTemplates.filter(
            (template) => template.id !== id
        ),
    }));
}