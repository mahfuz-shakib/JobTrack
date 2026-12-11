import { useMemo, useState } from "react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import useAxios from "../Hooks/useAxios";

const pad = (value) => String(value).padStart(2, "0");
const monthKey = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;

const parseLocalDate = (value) => {
  if (!value) return null;
  // Parse YYYY-MM-DD as a local date to avoid UTC timezone shifting.
  const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
};

const dateKey = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const eventStyles = {
  deadline: {
    label: "Application deadline",
    short: "Deadline",
    dot: "bg-rose-500",
    pill: "bg-rose-50 text-rose-700 border-rose-100",
  },
  exam: {
    label: "Legacy / combined examination",
    short: "Exam",
    dot: "bg-blue-500",
    pill: "bg-blue-50 text-blue-700 border-blue-100",
  },
  preliminary: {
    label: "Preliminary examination",
    short: "Preliminary",
    dot: "bg-indigo-500",
    pill: "bg-indigo-50 text-indigo-700 border-indigo-100",
  },
  written: {
    label: "Written examination",
    short: "Written",
    dot: "bg-cyan-600",
    pill: "bg-cyan-50 text-cyan-700 border-cyan-100",
  },
  viva: {
    label: "Viva examination",
    short: "Viva",
    dot: "bg-fuchsia-500",
    pill: "bg-fuchsia-50 text-fuchsia-700 border-fuchsia-100",
  },
  admit: {
    label: "Admit card",
    short: "Admit",
    dot: "bg-violet-500",
    pill: "bg-violet-50 text-violet-700 border-violet-100",
  },
};

const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function buildCalendarDays(activeMonth) {
  const year = activeMonth.getFullYear();
  const month = activeMonth.getMonth();
  const firstDay = new Date(year, month, 1);
  // Monday-first calendar: Monday = 0 ... Sunday = 6.
  const offset = (firstDay.getDay() + 6) % 7;
  const gridStart = new Date(year, month, 1 - offset);

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(gridStart);
    date.setDate(gridStart.getDate() + index);
    return date;
  });
}

export default function Calendar() {
  const axios = useAxios();
  const [activeMonth, setActiveMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDate, setSelectedDate] = useState(() => dateKey(new Date()));

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["calendar-events"],
    queryFn: async () => {
      const response = await axios.get("/api/calendar/events");
      return response.data?.events || [];
    },
  });

  const events = useMemo(() => {
    return (data || [])
      .map((event) => ({ ...event, parsedDate: parseLocalDate(event.date) }))
      .filter((event) => event.parsedDate);
  }, [data]);

  const days = useMemo(() => buildCalendarDays(activeMonth), [activeMonth]);

  const eventsByDate = useMemo(() => {
    const grouped = {};
    events.forEach((event) => {
      const key = dateKey(event.parsedDate);
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(event);
    });
    Object.values(grouped).forEach((items) => items.sort((a, b) => String(a.type).localeCompare(String(b.type))));
    return grouped;
  }, [events]);

  const selectedEvents = eventsByDate[selectedDate] || [];
  const todayKey = dateKey(new Date());

  const changeMonth = (amount) => {
    const next = new Date(activeMonth.getFullYear(), activeMonth.getMonth() + amount, 1);
    setActiveMonth(next);
    setSelectedDate(dateKey(next));
  };

  const goToToday = () => {
    const today = new Date();
    setActiveMonth(new Date(today.getFullYear(), today.getMonth(), 1));
    setSelectedDate(dateKey(today));
  };

  const monthEvents = events.filter(
    (event) =>
      event.parsedDate.getFullYear() === activeMonth.getFullYear() &&
      event.parsedDate.getMonth() === activeMonth.getMonth(),
  );

  const formatDate = (value) =>
    value.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">Schedule overview</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Calendar</h1>
          <p className="mt-1 text-sm text-slate-500">
            Keep track of application deadlines, exams, and admit-card dates.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goToToday}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            Today
          </button>
          <Link
            to="/dashboard/jobs"
            className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
          >
            View jobs
          </Link>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {monthNames[activeMonth.getMonth()]} {activeMonth.getFullYear()}
              </h2>
              <p className="text-xs text-slate-500">
                {monthEvents.length} scheduled {monthEvents.length === 1 ? "event" : "events"} this month
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => changeMonth(-1)}
                className="rounded-lg border border-slate-200 px-3 py-2 text-slate-700 hover:bg-slate-50"
              >
                ←
              </button>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => changeMonth(1)}
                className="rounded-lg border border-slate-200 px-3 py-2 text-slate-700 hover:bg-slate-50"
              >
                →
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50/70">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
              <div key={day} className="py-3 text-center text-xs font-semibold text-slate-500">
                {day}
              </div>
            ))}
          </div>

          {isLoading ? (
            <div className="grid min-h-96 place-items-center text-sm text-slate-500">Loading calendar events...</div>
          ) : isError ? (
            <div className="m-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
              Could not load calendar events. {error?.message || "Please try again."}
            </div>
          ) : (
            <div className="grid grid-cols-7">
              {days.map((day) => {
                const key = dateKey(day);
                const inMonth = day.getMonth() === activeMonth.getMonth();
                const dayEvents = eventsByDate[key] || [];
                const isSelected = key === selectedDate;
                const isToday = key === todayKey;

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedDate(key)}
                    className={[
                      "min-h-24 border-b border-r border-slate-100 p-1.5 text-left transition sm:min-h-28 sm:p-2",
                      inMonth ? "bg-white" : "bg-slate-50/70",
                      isSelected ? "ring-2 ring-inset ring-sky-500" : "hover:bg-sky-50/50",
                    ].join(" ")}
                  >
                    <span
                      className={[
                        "inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold",
                        !inMonth ? "text-slate-300" : "text-slate-700",
                        isToday ? "bg-slate-900 text-white" : "",
                        isSelected && !isToday ? "bg-sky-100 text-sky-800" : "",
                      ].join(" ")}
                    >
                      {day.getDate()}
                    </span>
                    <div className="mt-1 space-y-1">
                      {dayEvents.slice(0, 2).map((event, index) => {
                        const style = eventStyles[event.type] || eventStyles.deadline;
                        return (
                          <div key={`${event.id || event.jobId}-${index}`} className="flex items-center gap-1.5">
                            <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${style.dot}`} />
                            <span className="hidden truncate text-[11px] text-slate-600 sm:block">
                              {event.title || style.short}
                            </span>
                            <span className="truncate text-[10px] text-slate-600 sm:hidden">{style.short}</span>
                          </div>
                        );
                      })}
                      {dayEvents.length > 2 && (
                        <p className="pl-3 text-[10px] font-medium text-slate-400">+{dayEvents.length - 2} more</p>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex flex-wrap gap-4 border-t border-slate-100 px-4 py-3 sm:px-5">
            {Object.entries(eventStyles).map(([type, style]) => (
              <div key={type} className="flex items-center gap-2 text-xs text-slate-500">
                <span className={`h-2.5 w-2.5 rounded-full ${style.dot}`} />
                {style.label}
              </div>
            ))}
          </div>
        </section>

        <aside className="space-y-4">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-bold text-slate-900">Selected date</h2>
            <p className="mt-1 text-sm text-slate-500">{formatDate(parseLocalDate(selectedDate))}</p>
            <div className="mt-4 space-y-3">
              {selectedEvents.length ? (
                selectedEvents.map((event, index) => {
                  const style = eventStyles[event.type] || eventStyles.deadline;
                  return (
                    <Link
                      key={`${event.id || event.jobId}-${index}`}
                      to={`/dashboard/jobs/${event.jobId}`}
                      className="block rounded-xl border border-slate-100 p-3 transition hover:border-sky-200 hover:bg-sky-50/50"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`rounded-full border px-2 py-1 text-[10px] font-semibold ${style.pill}`}>
                          {style.short}
                        </span>
                        <span className="text-xs text-slate-400">View job ↗</span>
                      </div>
                      <p className="mt-2 text-sm font-semibold text-slate-800">{event.title || "Untitled job"}</p>
                      {event.organization && <p className="mt-1 text-xs text-slate-500">{event.organization}</p>}
                    </Link>
                  );
                })
              ) : (
                <div className="rounded-xl bg-slate-50 px-4 py-6 text-center">
                  <p className="text-sm font-medium text-slate-700">No events scheduled</p>
                  <p className="mt-1 text-xs text-slate-500">Select another date or add dates to a job.</p>
                </div>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="font-bold text-slate-900">This month</h2>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {[
                ["Deadlines", "deadline", "text-rose-700 bg-rose-50"],
                ["Preliminary", "preliminary", "text-indigo-700 bg-indigo-50"],
                ["Written", "written", "text-cyan-700 bg-cyan-50"],
                ["Viva", "viva", "text-fuchsia-700 bg-fuchsia-50"],
                ["Admit cards", "admit", "text-violet-700 bg-violet-50"],
                ["Other exams", "exam", "text-blue-700 bg-blue-50"],
              ].map(([label, type, tone]) => (
                <div key={type} className={`rounded-xl p-3 ${tone}`}>
                  <p className="text-xl font-bold">{monthEvents.filter((event) => event.type === type).length}</p>
                  <p className="mt-1 text-[11px]">{label}</p>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
