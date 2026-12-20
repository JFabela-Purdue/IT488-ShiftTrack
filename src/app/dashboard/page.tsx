"use client";

import{ useState, useEffect, startTransition } from "react";
import { useShiftTrack } from "@/hooks/useShiftTrack";
import SummaryCard from "@/components/dashboard/SummaryCard";
import ScheduleOverview from "@/components/dashboard/ScheduleOverview";
import UpcomingShifts from "@/components/dashboard/UpcomingShifts";
import QuickActions from "@/components/dashboard/QuickActions";
import {
    getTodayShifts,
    getNextShift,
    getActiveShifts,
    getUpcomingShifts,
    getWeeklySummary,
    getMonthlySummary,
} from "@/utils/dashboardUtils";
import Link from "next/link";
import {
    getUpcomingEvents,
    getEventTypeLabel,
} from "@/utils/eventUtils";
import { formatDateTime } from "@/utils/dateUtils";

export default function DashboardPage() {
    const {
        data,
        isLoading,
        error,
    } = useShiftTrack();

    const [now, setNow] = useState<Date | null>(null);

    useEffect(() => {
        function updateTime() {
            startTransition(() => {
                setNow(new Date());
            });
        }

        updateTime();

        const timer = window.setInterval(
            updateTime,
            60000
        );

        return () => {
            window.clearInterval(timer);
        };
    }, []);

    if (isLoading || !now) {
        return <p>Loading your dashboard...</p>;
    }

    if (error || !data) {
        return (
            <p role="alert" className="text-red-600">
                {error ?? "Unable to load dashboard."}
            </p>
        );
    }

    const todayShifts = getTodayShifts(
        data.shifts,
        now
    );

    const activeShifts = getActiveShifts(
        data.shifts,
        now
    );

    const nextShift = getNextShift(
        data.shifts,
        now
    );

    const upcomingShifts = getUpcomingShifts(
        data.shifts,
        5,
        now
    );

    const upcomingEvents = getUpcomingEvents(
        data.events,
        now,
        5
    );

    const weeklySummary = getWeeklySummary(
        data.shifts,
        data.settings.weekStartsOn,
        now
    );

    const monthlySummary = getMonthlySummary(
        data.shifts,
        now
    );

    const formattedDate = now.toLocaleDateString(
        "en-US",
        {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric",
        }
    );

    const nextShiftDate = nextShift
        ? new Date(
            nextShift.startDateTime
        ).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
        })
        : "None";

    const nextShiftDescription = nextShift
        ? `${nextShift.title} at ${new Date(
            nextShift.startDateTime
        ).toLocaleTimeString("en-US", {
            hour: "2-digit",
            minute: "2-digit",
            hourCycle:
                data.settings.timeFormat === "12h"
                    ? "h12"
                    : "h23",
        })}`
        : "No upcoming shifts scheduled";

    return (
        <div className="space-y-6">
            {/* Dashboard Header */}
            <div>
                <h1 className="text-3xl font-bold">
                    Dashboard
                </h1>

                <p className="mt-2 text-slate-500">
                    {formattedDate}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                    Welcome to your personal scheduling overview.
                </p>
            </div>

            {/* Dashboard Stats */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <SummaryCard
                    title="Today's Shifts"
                    value={todayShifts.length}
                    description={
                        activeShifts.length > 0
                            ? `${activeShifts.length} in progress`
                            : todayShifts.length > 0
                            ? "View today's schedule"
                            : "No shifts scheduled today"
                    }
                    accentColor="#2563eb"
                />

                <SummaryCard
                    title="Next Shift"
                    value={nextShiftDate}
                    description={nextShiftDescription}
                    accentColor="#9333ea"
                />

                <SummaryCard
                    title="Hours This Week"
                    value={
                        weeklySummary.totalHours.toFixed(2)
                    }
                    description={
                        `${weeklySummary.shiftCount} scheduled shifts`
                    }
                    accentColor="#16a34a"
                />

                <SummaryCard
                    title="Hours This Month"
                    value={
                        monthlySummary.totalHours.toFixed(2)
                    }
                    description={
                        `${monthlySummary.shiftCount} scheduled shifts`
                    }
                    accentColor="#ea580c"
                />
                </div>

                {/* Seven-Day schedule overview */}
                <ScheduleOverview
                    shifts={data.shifts}
                    settings={data.settings}
                    today={now}
                />

                {/* Todays and upcoming shifts */}
                <div className="grid gap-6 xl:grid-cols-2">
                    <UpcomingShifts
                        title="Today's Schedule"
                        shifts={todayShifts}
                        timeFormat={
                            data.settings.timeFormat
                        }
                        emptyMessage="You have no shifts scheduled for today."
                        now={now}
                    />

                    <UpcomingShifts
                        title="Upcoming Shifts"
                        shifts={upcomingShifts}
                        timeFormat={
                            data.settings.timeFormat
                        }
                        emptyMessage="You have no upcoming shifts scheduled."
                        now={now}
                    />
                </div>
                {/* Upcoming Personal Events */}
                <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="mb-4 flex items-center justify-between gap-3">
                            <h2 className="text-xl font-semibold">
                                Upcoming Personal Events
                            </h2>

                            <Link
                                href="/events"
                                className="text-sm font-medium text-blue-600 hover:underline"
                            >
                                View Events
                            </Link>
                        </div>

                        {upcomingEvents.length === 0 ? (
                            <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center">
                                <p className="text-sm text-slate-500">
                                    No upcoming personal events.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {upcomingEvents.map((event) => (
                                    <article
                                        key={event.id}
                                        className="rounded-lg border border-slate-200 border-1-4 p-4"
                                        style={{
                                            borderLeftColor: event.color,
                                        }}
                                    >
                                        <h3 className="font-semibold">
                                            {event.title}
                                        </h3>

                                        <p className="mt-1 text-sm text-slate-500">
                                            {getEventTypeLabel(event.type)}
                                        </p>

                                        {event.allDay ? (
                                            <p className="mt-1 text-sm text-slate-600">
                                                {new Date(
                                                    event.startDateTime
                                                ).toLocaleDateString("en-US")}
                                                {" - "}
                                                {new Date(
                                                    Date.parse(event.endDateTime) - 1
                                                ).toLocaleDateString("en-US")}
                                                {" All day "}
                                            </p>
                                        ) : (
                                            <p className="mt-1 text-sm text-slate-600">
                                                {formatDateTime(
                                                    event.startDateTime,
                                                    data.settings.timeFormat
                                                )}
                                                {" - "}
                                                {formatDateTime(
                                                    event.endDateTime,
                                                    data.settings.timeFormat
                                                )}
                                            </p>
                                        )}
                                    </article>
                                ))}
                            </div>
                        )}
                </section>           
                <QuickActions />
            </div>
    );
}