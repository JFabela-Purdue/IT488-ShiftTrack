interface SummaryCardProps {
    title: string;
    value: string | number;
    description?: string;
    accentColor?: string;
}

export default function SummaryCard({
    title,
    value,
    description,
    accentColor = "#2563eb",
}: SummaryCardProps) {
    return (
        <article
            className="rounded-xl border border-slate-200 border-t-4 bg-white p-5 shadow-sm"
            style={{
                borderTopColor: accentColor,
            }}
        >
            <p className="text-sm font-medium text-slate-5500">
                {title}
            </p>

            <p className="mt-2 text-3xl font-bold text-slate-900">
                {value}
            </p>

            {description && (
                <p className="mt-2 text-sm text-slate-500">
                    {description}
                </p>
            )}
        </article>
    );
}