"use client";

import Link from "next/link";
import { useState } from "react";
import { AttendanceChart } from "@/components/dashboard/attendance-chart";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { exportCsv } from "@/lib/export-csv";
import { activities, events, grades, metrics, school } from "@/lib/sample-data";

function OverviewCards() {
  const colors = { orange: "#e99565", purple: "#b09ad1", blue: "#83a9d3", green: "#7bb69c" };
  return (
    <section aria-label="School statistics" className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 xl:grid-cols-4">
      {metrics.map((metric) => (
        <Link key={metric.label} href={metric.href} className="panel group relative overflow-hidden p-5 transition-shadow hover:shadow-md hover:shadow-black/[0.035]">
          <div className="flex items-center justify-between"><span className={`tone-${metric.color} flex size-9 items-center justify-center rounded-[10px]`}><Icon name={metric.icon} size={19} /></span><Icon name="chevron" size={14} className="text-[#c2c6cc] transition-transform group-hover:translate-x-0.5" /></div>
          <p className="mt-4 text-[11px] font-medium text-muted">{metric.label}</p>
          <div className="mt-1.5 flex items-end justify-between gap-2">
            <p className="text-[29px] font-semibold leading-none tracking-[-1px]">{metric.value}</p>
            <svg viewBox="0 0 100 50" className="h-10 w-10 shrink-0 sm:w-[80px]" aria-hidden="true"><path d={`M 0 50 ${metric.points.map((point, index) => `L ${index * 11} ${60 - point}`).join(" ")} L 99 50 Z`} fill={colors[metric.color]} fillOpacity=".07" /><polyline points={metric.points.map((point, index) => `${index * 11},${60 - point}`).join(" ")} fill="none" stroke={colors[metric.color]} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round" /></svg>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-1.5 text-[9px]"><span className="flex items-center gap-0.5 font-medium text-[#589975]"><Icon name="trend" size={11} />{metric.change}</span><span className="text-subtle">{metric.detail}</span></div>
        </Link>
      ))}
    </section>
  );
}

function EventDetails({ event }: { event: (typeof events)[number] }) {
  return (
    <div className="rounded-xl border border-line p-4">
      <div className="flex items-center gap-3"><div className={`tone-${event.color} flex size-12 shrink-0 flex-col items-center justify-center rounded-lg`}><span className="text-[9px] font-semibold">{event.month}</span><span className="text-lg font-semibold leading-tight">{event.day}</span></div><div><h3 className="text-sm font-semibold">{event.title}</h3><p className="mt-1 text-xs text-muted">{event.time} · 2026</p></div></div>
      <p className="mt-4 text-sm leading-relaxed text-muted">{event.description}</p>
      <p className="mt-3 flex items-center gap-1.5 text-xs text-muted"><Icon name="location" size={14} />{event.location}</p>
    </div>
  );
}

export function DashboardOverview() {
  const [showAllActivity, setShowAllActivity] = useState(false);
  const [eventDialog, setEventDialog] = useState<number | "all" | null>(null);
  const [exported, setExported] = useState(false);

  function downloadReport() {
    exportCsv(`eduflow-overview-${school.reportDate}.csv`, [
      ["EduFlow school overview", "Sample data"], ["School", school.name], ["Report date", school.reportDate],
      ["Metric", "Value"], ...metrics.map((metric) => [metric.label, metric.value]),
      ["Present", school.present], ["Absent", school.absent], ["Late", school.late],
      ["Grade", "Students"], ...grades.map((grade) => [grade.label, grade.count]),
    ]);
    setExported(true);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-5 pb-1">
        <div><div className="mb-2.5 flex items-center gap-2"><span className="size-1.5 rounded-full bg-[#80ad8b]" /><p className="text-[10px] font-medium text-muted">A new day. New possibilities.</p></div><h1 className="text-[27px] font-semibold leading-tight tracking-[-1px] sm:text-[29px]">Good morning, Alex <span className="ml-1 inline-block text-[25px]" aria-hidden="true">☀️</span></h1><p className="mt-2 text-[11px] leading-relaxed text-muted sm:text-xs">Here’s what’s happening at your school today.</p></div>
        <div className="flex flex-wrap items-center gap-2.5"><div className="button cursor-default text-muted"><Icon name="calendar" size={14} /><span>Nov 27, 2026</span></div><button onClick={downloadReport} className="button button-primary"><Icon name={exported ? "check" : "download"} size={14} />{exported ? "Report downloaded" : "Export report"}</button></div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3"><div className="flex items-center gap-2"><Icon name="dashboard" size={14} className="text-accent" /><h2 className="text-[12px] font-semibold">School overview</h2></div><span className="rounded-md border border-line bg-white px-2 py-1 text-[9px] text-muted">{school.term} <span className="mx-1.5 text-subtle">/</span> {school.year}</span></div>
      <OverviewCards />
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.75fr)_minmax(290px,1fr)]">
        <AttendanceChart />
        <section className="panel flex flex-col" aria-labelledby="events-title">
          <div className="panel-heading"><div><h2 id="events-title" className="panel-title">Upcoming events</h2><p className="panel-subtitle">A few dates to look forward to.</p></div><span className="flex size-7 items-center justify-center rounded-lg bg-canvas text-subtle"><Icon name="calendar" size={15} /></span></div>
          <div className="mt-2 flex-1 px-5 sm:px-6">
            {events.map((event) => <button key={event.id} onClick={() => setEventDialog(event.id)} className="group flex w-full gap-3 border-b border-line py-4 text-left last:border-0"><span className={`tone-${event.color} flex h-[55px] w-[46px] shrink-0 flex-col items-center justify-center rounded-lg`}><span className="text-[9px] font-semibold tracking-wider">{event.month}</span><span className="mt-0.5 text-[21px] font-semibold leading-none">{event.day}</span></span><span className="min-w-0"><span className="block text-[11px] font-semibold transition-colors group-hover:text-accent">{event.title}</span><span className="mt-1.5 flex items-center gap-1.5 text-[9px] text-muted"><Icon name="clock" size={11} />{event.time}</span><span className="mt-1 flex items-center gap-1.5 text-[9px] text-muted"><Icon name="location" size={11} />{event.location}</span></span><Icon name="chevron" size={13} className="my-auto ml-auto shrink-0 text-[#c2c6cc] transition-transform group-hover:translate-x-0.5" /></button>)}
          </div>
          <div className="border-t border-line px-6 py-3.5"><button onClick={() => setEventDialog("all")} className="text-link w-full justify-center">View school calendar <Icon name="arrow" size={13} /></button></div>
        </section>
      </div>
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.75fr)_minmax(290px,1fr)]">
        <section className="panel" aria-labelledby="activity-title">
          <div className="panel-heading"><div><h2 id="activity-title" className="panel-title">Recent activity</h2><p className="panel-subtitle">The little updates that keep you connected.</p></div><button onClick={() => setShowAllActivity(!showAllActivity)} aria-expanded={showAllActivity} className="text-link">{showAllActivity ? "Show less" : "View all activity"}<Icon name="arrow" size={13} /></button></div>
          <div className="mt-2 px-5 pb-2 sm:px-6">
            {activities.slice(0, showAllActivity ? undefined : 4).map((activity) => <Link key={activity.id} href={activity.href} className="group flex gap-3.5 border-b border-line py-4 last:border-0"><span className={`tone-${activity.color} flex size-9 shrink-0 items-center justify-center rounded-full`}><Icon name={activity.icon} size={16} /></span><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1"><h3 className="text-[11px] font-semibold transition-colors group-hover:text-accent">{activity.title}</h3><span className="whitespace-nowrap text-[9px] text-subtle">{activity.time}</span></div><p className="mt-1 text-[10px] leading-relaxed text-muted">{activity.description}</p><span className={`badge tone-${activity.color} mt-2`}>{activity.category}</span></div></Link>)}
          </div>
        </section>
        <section className="panel" aria-labelledby="grades-title">
          <div className="panel-heading"><div><h2 id="grades-title" className="panel-title">Students by grade</h2><p className="panel-subtitle">Every learner has a place here.</p></div><span className="flex size-7 items-center justify-center rounded-lg bg-canvas text-subtle"><Icon name="students" size={15} /></span></div>
          <div className="px-5 pb-5 pt-5 sm:px-6"><div className="flex items-end gap-2"><span className="text-[27px] font-semibold leading-none tracking-tight">{school.students.toLocaleString("en-US")}</span><span className="pb-0.5 text-[10px] text-muted">students enrolled</span></div><div className="mt-4 flex h-2.5 gap-1 overflow-hidden rounded-full" aria-hidden="true">{grades.map((grade) => <div key={grade.label} style={{ width: `${grade.count / school.students * 100}%`, background: grade.color }} />)}</div>
            <div className="mt-5 space-y-5">{grades.map((grade) => <div key={grade.label}><div className="flex items-center text-[10px]"><span className="mr-2 size-1.5 rounded-full" style={{ background: grade.color }} /><span className="font-medium">{grade.label}</span><span className="ml-2 text-[9px] text-subtle">{grade.sections}</span><span className="ml-auto font-semibold">{grade.count}</span><span className="ml-2 w-9 text-right text-[9px] text-subtle">{(grade.count / school.students * 100).toFixed(1)}%</span></div><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-canvas" aria-hidden="true"><div className="h-full rounded-full" style={{ width: `${grade.count / 350 * 100}%`, background: grade.color, opacity: .8 }} /></div></div>)}</div>
          </div>
          <div className="border-t border-line px-6 py-3.5"><Link href="/students" className="text-link w-full justify-center">Explore all students <Icon name="arrow" size={13} /></Link></div>
        </section>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 pb-1 text-[9px] text-subtle"><p className="flex items-center gap-1.5"><Icon name="shield" size={12} />Your school, thoughtfully organized.</p><p>Sample snapshot · {school.date}</p></div>
      <span className="sr-only" role="status">{exported ? "Your sample school overview has been downloaded as a CSV file." : ""}</span>
      {eventDialog !== null && <Modal title={eventDialog === "all" ? "Your school calendar" : "Coming up at Oakridge"} onClose={() => setEventDialog(null)}><p className="mb-5 text-sm text-muted">A look ahead at what’s bringing our community together.</p><div className="space-y-4">{events.filter((event) => eventDialog === "all" || event.id === eventDialog).map((event) => <EventDetails key={event.id} event={event} />)}</div></Modal>}
    </div>
  );
}
