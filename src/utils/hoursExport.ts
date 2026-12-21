import type { HoursReport } from "@/utils/hoursUtils";
import type { AppSettings } from "@/types";

function escapeCsv(value: string): string {
    const safeValue =
        /^\s*[=+\-@]^[\t\r\n]/.test(value)
            ? `'${value}`
            : value;

    return `"${safeValue.replace(/"/g, '""')}`;
}

export function buildHoursCsv(
    report: HoursReport,
    timeFormat: AppSettings["timeFormat"]
): string {
    const headers = [
        "Report Start Date",
        "Report End Date",
        "Shift Title",
        "Shift Start",
        "Shift End",
        "Gross Hours",
        "Break Hours",
        "Net Hours",
    ];

    const rows = report.rows.map((row) => [
        report.startDate,
        report.endDate,
        row.shift.title,
        new Date(
            row.shift.startDateTime
        ).toLocaleString("en-US", {
            hour12: timeFormat === "12h",
        }),
        new Date(
            row.shift.endDateTime
        ).toLocaleString("en-US", {
            hour12: timeFormat === "12h",
        }),
        row.grossHours.toFixed(2),
        row.breakHours.toFixed(2),
        row.netHours.toFixed(2),
    ]);

    const totals = [
        report.startDate,
        report.endDate,
        "TOTAL",
        "",
        "",
        report.totals.grossHours.toFixed(2),
        report.totals.breakHours.toFixed(2),
        report.totals.netHours.toFixed(2),
    ];

    return [headers, ...rows, totals]
        .map((row) =>
            row.map(escapeCsv).join(",")
        )
        .join("\r\n");
}

export function downloadHoursCsv(
    report: HoursReport,
    timeFormat: AppSettings["timeFormat"]
): void {
    const csv = buildHoursCsv(report, timeFormat);

    const blob = new Blob(
        ["\uFeFF", csv],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.download =
        `ShiftTrack-Hours-${report.startDate}` +
        `-to-${report.endDate}.csv`;

    document.body.appendChild(link);

    link.click();
    link.remove();

    window.setTimeout(() => {
        URL.revokeObjectURL(url);
    }, 1000);
}