"use client";

import {
    useState,
    useEffect,
    startTransition,
} from "react";
import { useShiftTrack } from "@/hooks/useShiftTrack";
import SummaryCard from "@/components/dashboard/SummaryCard";
import {
    buildHoursReport,
    getPresetRange,
    type HoursReport,
    type ReportPeriod,
} from "@/utils/hoursUtils";
import { downloadHoursCsv } from "@/utils/hoursExport";

export default function HoursPage() {
    const { data, isLoading, error } = useShiftTrack();

    const [range, setRange] = useState<{
        startDate: string;
        endDate: string;
    } | null>(null);

    const [period, setPeriod] = useState<
        ReportPeriod | "custom"
    >("month");

    useEffect(() => {
        startTransition(() => {
            setRange(
                getPresetRange(
                    "month",
                    "sunday",
                    new Date()
                )
            );
        });
    }, []);

    if (isLoading || !range) {
        return <p>Loading your hours...</p>;
    }

    if (error || !data) {
        return (
            <p role="alert" className="text-red-600">
                {error ?? "Unable to load hours."}
            </p>
        );
    }

    function handlePeriodChange(
        selectedPeriod: ReportPeriod
    ) {
        if (!data) {
            return;
        }

        setPeriod(selectedPeriod);

        setRange(
            getPresetRange(
                selectedPeriod,
                data.settings.weekStartsOn,
                new Date()
            )
        );
    }

    let report: HoursReport | null = null;
    let reportError = "";

    try {
        report = buildHoursReport(
            data.shifts,
            range.startDate,
            range.endDate,
            data.settings.weekStartsOn
        );
    } catch (err) {
        reportError =
            err instanceof Error
                ? err.message
                : "Unable to calculate hours.";
    }

    const buttonClass = "rounded-lg border px-4 py-2 text-sm font-medium";

    const maximumWeeklyHours = Math.max(
        1,
        ...(report?.weeks.map(
            (week) => week.netHours
        ) ?? [])
    );

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div>
                <h1 className="text-3xl font-bold">
                    Hours & Reporting
                </h1>

                <p className="mt-2 text-slate-500">
                    Review your scheduled work hours
                    and unpaid breaks.
                </p>
            </div>

            {/* Reporting Period */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="mb-4 text-xl font-semibold">
                    Reporting Period
                </h2>

                <div className="flex flex-wrap gap-2">
                    {([
                        ["today", "Today"],
                        ["week", "This Week"],
                        ["month", "This Month"],
                    ] as const).map(([value, label]) => (
                        <button
                            key={value}
                            type="button"
                            onClick={() =>
                                handlePeriodChange(value)
                            }
                            className={`${buttonClass} ${
                                period === value
                                    ? "border-blue-600 bg-blue-600 text-white"
                                    : "border-slate-300 hover:bg-slate-100"
                            }`}
                        >
                            {label}
                        </button>
                    ))}
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <label className="block text-sm font-medium">
                        Start Date

                        <input
                            type="date"
                            value={range.startDate}
                            className="mt-1 w-full rounded-lg border border-slate-300 p-3"
                            onChange={(event) => {
                                setPeriod("custom");
                                setRange({
                                    ...range,
                                    startDate:
                                        event.target.value,
                                });
                            }}
                        />
                    </label>

                    <label className="block text-sm font-medium">
                        End Date

                        <input
                            type="date"
                            value={range.endDate}
                            className="mt-1 w-full rounded-lg border border-slate-300 p-3"
                            onChange={(event) => {
                                setPeriod("custom");
                                setRange({
                                    ...range,
                                    endDate:
                                        event.target.value,
                                });
                            }}
                        />
                    </label>
                </div>
            </section>

            {reportError && (
                <p
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
                        {reportError}
                    </p>
            )}

            {report && (
                <>
                    {/* Summary Cards */}
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <SummaryCard
                            title="Scheduled Shifts"
                            value={report.totals.shiftCount}
                            description="Selected date range"
                            accentColor="#2563eb"
                        />

                        <SummaryCard
                            title="Gross Hours"
                            value={
                                report.totals.grossHours
                                    .toFixed(2)   
                            }
                            description="Before unpaid breaks"
                            accentColor="#9333ea"
                        />

                        <SummaryCard
                            title="Unpaid Breaks"
                            value={
                                report.totals.breakHours
                                    .toFixed(2)   
                            }
                            description="Hours deducted"
                            accentColor="#ea580c"
                        />

                        <SummaryCard
                            title="Net Scheduled Hours"
                            value={
                                report.totals.netHours
                                    .toFixed(2)   
                            }
                            description="After unpaid breaks"
                            accentColor="#16a34a"
                        />
                    </div>

                    {/* Weekly Breakdown */}
                    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                            <h2 className="text-xl font-semibold">
                                Weekly Breakdown
                            </h2>

                            {report.weeks.map((week) => (
                                <div
                                    key={week.startDate}
                                    className="space-y-2"
                                >
                                    <div className="flex flex-wrap justify-between gap-2 text-sm">

                                        <span>
                                            {week.startDate}
                                            {" - "}
                                            {week.endDate}
                                        </span>

                                        <span className="font-semibold">
                                            {week.netHours.toFixed(2)}
                                            {" hours"}
                                        </span>
                                    </div>

                                    <div className="h-4 rounded-full bg-slate-100">
                                        <div 
                                            className="h-4 rounded-full bg-blue-600"
                                            style={{
                                                width: `${
                                                    week.netHours /
                                                    maximumWeeklyHours *
                                                    100
                                                }%`,
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                    </section>

                    {/* Shift Breakdown */}
                    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                        <h2 className="mb-4 text-xl font-semibold">
                            Individual Shift Breakdown
                        </h2>

                        <button
                            type="button"
                            disabled={report.rows.length === 0}
                            onClick={() =>
                                downloadHoursCsv(
                                    report,
                                    data.settings.timeFormat
                                )
                            }
                            className="rounded-lg bg-blue-600 px-4 py-2
                                text-sm font-medium text-white hover:bg-blue-700
                                diabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Export CSV
                        </button>

                        {report.rows.length === 0 ? (
                            <p className="text-slate-500">
                                No shifts found for the selected date range.
                            </p>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-sm">
                                    
                                    <thead className="border-b bg-slate-50">
                                        <tr>
                                            <th className="p-3">
                                                Shift
                                            </th>
                                            <th className="p-3">
                                                Start
                                            </th>
                                            <th className="p-3">
                                                End
                                            </th>
                                            <th className="p-3">
                                                Gross Hours
                                            </th>
                                            <th className="p-3">
                                                Break Hours
                                            </th>
                                            <th className="p-3">
                                                Net Hours
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {report.rows.map((row) => (
                                            <tr
                                                key={row.shift.id}
                                                className="border-b border-slate-200"
                                            >
                                                <td className="p-3 font-medium">
                                                    {row.shift.title}
                                                </td>

                                                <td className="p-3">
                                                    {new Date(
                                                        row.shift.startDateTime
                                                    ).toLocaleString("en-US", {
                                                        hour12:
                                                            data.settings.timeFormat === "12h",
                                                    })}
                                                </td>

                                                <td className="p-3">
                                                    {new Date(
                                                        row.shift.endDateTime
                                                    ).toLocaleString("en-US", {
                                                        hour12:
                                                            data.settings.timeFormat === "12h",
                                                    })}
                                                </td>

                                                <td className="p-3">
                                                    {row.grossHours.toFixed(2)}
                                                </td>

                                                <td className="p-3">
                                                    {row.breakHours.toFixed(2)}
                                                </td>

                                                <td className="p-3 font-semibold">
                                                    {row.netHours.toFixed(2)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>

                                    <tfoot className="bg-slate-50 font-semibold">
                                        <tr>
                                            <td
                                                colSpan={3}
                                                className="p-3"
                                            >
                                                Total
                                            </td>

                                            <td className="p-3">
                                                {report.totals.grossHours.toFixed(2)}
                                            </td>

                                            <td className="p-3">
                                                {report.totals.breakHours.toFixed(2)}
                                            </td>

                                            <td className="p-3">
                                                {report.totals.netHours.toFixed(2)}
                                            </td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        )}

                        <p className="mt-4 text-xs text-slate-500">
                            Hours reflect the portion of each
                            shift within the selected date range.
                            Partial shift breaks are estimated
                            proportionally. Overlapping shifts
                            are counted separately.
                        </p>
                    </section>
                </>
            )}
        </div>
    );
}