"use client";

import { useId, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { attendancePeriods, school } from "@/lib/sample-data";

export function AttendanceChart() {
  const [period, setPeriod] = useState<keyof typeof attendancePeriods>("This week");
  const [activePoint, setActivePoint] = useState(4);
  const gradientId = useId();
  const chartTitleId = useId();
  const data = attendancePeriods[period];
  const points = data.values.map((value, index) => ({ horizontal: 48 + index * 128, vertical: 20 + (100 - value) * 8 }));
  const curve = points.reduce((path, point, index) => {
    if (index === 0) return `M ${point.horizontal} ${point.vertical}`;
    const previous = points[index - 1];
    const middle = (previous.horizontal + point.horizontal) / 2;
    return `${path} C ${middle} ${previous.vertical}, ${middle} ${point.vertical}, ${point.horizontal} ${point.vertical}`;
  }, "");
  const current = points[activePoint];

  return (
    <section className="panel flex h-full flex-col" aria-labelledby="attendance-title">
      <div className="panel-heading">
        <div><h2 id="attendance-title" className="panel-title">Attendance overview</h2><p className="panel-subtitle">Showing up is the first step to something great.</p></div>
        <div className="relative shrink-0">
          <select aria-label="Attendance period" value={period} onChange={(event) => { setPeriod(event.target.value as keyof typeof attendancePeriods); setActivePoint(4); }} className="appearance-none rounded-lg border border-line bg-white py-2 pl-3 pr-8 text-[10px] font-medium outline-offset-2">
            {Object.keys(attendancePeriods).map((label) => <option key={label}>{label}</option>)}
          </select>
          <Icon name="chevronDown" size={12} className="pointer-events-none absolute right-3 top-2.5 text-muted" />
        </div>
      </div>
      <div className="mt-5 flex items-end gap-3 px-5 sm:px-6">
        <p className="text-[28px] font-semibold leading-none tracking-[-1px]">{data.values[activePoint].toFixed(1)}<span className="ml-0.5 text-xl text-muted">%</span></p>
        <div className="pb-0.5"><p className="flex items-center gap-1 text-[9px] font-medium text-[#5b9d7e]"><span className="size-1.5 rounded-full bg-[#73b795]" />Present on {data.dates[activePoint]}</p></div>
        <p className="ml-auto hidden items-center gap-1.5 pb-0.5 text-[9px] text-muted sm:flex"><span className="h-0.5 w-3 rounded bg-accent" />Student attendance</p>
      </div>
      <div className="mt-4 flex-1 px-3 sm:px-5">
        <svg viewBox="0 0 600 190" className="h-auto min-h-[155px] w-full" role="img" aria-labelledby={chartTitleId}>
          <title id={chartTitleId}>{`${period} attendance: ${data.values.map((value, index) => `${data.dates[index]} ${value}%`).join(", ")}. Vertical axis starts at 80 percent.`}</title>
          <defs><linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#ec9667" stopOpacity=".2" /><stop offset="100%" stopColor="#ec9667" stopOpacity=".015" /></linearGradient></defs>
          {[100, 95, 90, 85, 80].map((tick) => <g key={tick}><text x="4" y={24 + (100 - tick) * 8} fill="#9297a1" fontSize="9">{tick}%</text><line x1="48" y1={20 + (100 - tick) * 8} x2="560" y2={20 + (100 - tick) * 8} stroke="#eceef0" strokeDasharray="3 4" /></g>)}
          <path d={`${curve} L 560 180 L 48 180 Z`} fill={`url(#${gradientId})`} />
          <path d={curve} fill="none" stroke="#e88b5b" strokeWidth="2.5" strokeLinecap="round" />
          <line x1={current.horizontal} y1={current.vertical} x2={current.horizontal} y2="180" stroke="#e9b392" strokeDasharray="4 4" />
          {points.map((point, index) => <g key={data.dates[index]} onMouseEnter={() => setActivePoint(index)} aria-hidden="true"><circle cx={point.horizontal} cy={point.vertical} r="15" fill="transparent" /><circle cx={point.horizontal} cy={point.vertical} r={activePoint === index ? 5 : 3} fill={activePoint === index ? "#e88b5b" : "#fff"} stroke={activePoint === index ? "#fff" : "#e88b5b"} strokeWidth={activePoint === index ? 3 : 1.5} /></g>)}
        </svg>
        <div className="mb-3 ml-[6%] mr-[4%] flex justify-between" aria-label="Daily attendance values">
          {data.values.map((value, index) => <button key={data.dates[index]} onClick={() => setActivePoint(index)} aria-pressed={activePoint === index} aria-label={`${data.dates[index]}: ${value}% attendance`} className={`rounded-md px-2 py-1.5 text-[9px] transition-colors ${activePoint === index ? "bg-orange-50 font-medium text-accent" : "text-subtle hover:bg-canvas"}`}>{["Mon", "Tue", "Wed", "Thu", "Fri"][index]}</button>)}
        </div>
      </div>
      <p className="border-t border-line px-5 pt-3 text-[9px] text-subtle sm:px-6">Today’s snapshot · Nov 27</p>
      <div className="grid grid-cols-3 divide-x divide-line px-2 py-3 sm:px-4">
        {[{ label: "Present", count: school.present, color: "#7dbb9c" }, { label: "Absent", count: school.absent, color: "#e99b8a" }, { label: "Late", count: school.late, color: "#e9c075" }].map((item) => <div key={item.label} className="flex items-center justify-center gap-2"><span className="size-1.5 rounded-full" style={{ background: item.color }} /><span className="text-[10px] text-muted">{item.label}</span><span className="text-[11px] font-semibold">{item.count.toLocaleString("en-US")}</span></div>)}
      </div>
      <p className="sr-only">Present, absent, and late totals are for today, November 27, 2026, regardless of the selected chart period.</p>
    </section>
  );
}
