"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/ui/icon";
import { exportCsv } from "@/lib/export-csv";
import { school, type SampleDirectory } from "@/lib/sample-data";

export function DirectoryView({ title, section, directory }: { title: string; section: string; directory: SampleDirectory }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All statuses");
  const [exported, setExported] = useState(false);
  const statuses = Array.from(new Set(directory.rows.map((row) => row[row.length - 1])));
  const filteredRows = directory.rows.filter((row) =>
    row.join(" ").toLowerCase().includes(query.trim().toLowerCase()) &&
    (status === "All statuses" || row[row.length - 1] === status),
  );

  function downloadDirectory() {
    exportCsv(`eduflow-${section}-${school.reportDate}.csv`, [directory.columns, ...filteredRows]);
    setExported(true);
  }

  return (
    <div className="min-h-[calc(100vh-190px)] space-y-6">
      <Link href="/" className="text-link"><Icon name="arrow" size={13} className="rotate-180" />Back to overview</Link>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-[28px] font-semibold tracking-tight">{title}</h1><p className="mt-2 text-xs leading-relaxed text-muted">{directory.description}</p></div>
        <button onClick={downloadDirectory} className="button button-primary"><Icon name="download" size={14} />Export {title.toLowerCase()}</button>
      </div>
      <div className="flex items-start gap-3 rounded-xl border border-[#f1e5d6] bg-[#fffbf5] px-4 py-3.5"><Icon name="sparkles" size={17} className="shrink-0 text-[#c69b66]" /><p className="text-[11px] leading-relaxed text-[#96774e]">A preview of your workspace. These are selected sample records, not the full school directory. Database and editing features will come later.</p></div>
      <section id="directory" className="panel overflow-hidden" aria-label={`${title} directory`}>
        <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
          <h2 className="panel-title">{title} directory <span className="ml-2 rounded-md bg-canvas px-2 py-1 text-[10px] font-normal text-muted">{directory.rows.length} sample records</span></h2>
          <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
            <div className="flex flex-1 items-center gap-2 rounded-lg border border-line px-3 py-2.5"><Icon name="search" size={14} className="text-subtle" /><input value={query} onChange={(event) => { setQuery(event.target.value); setExported(false); }} aria-label={`Search ${title.toLowerCase()}`} placeholder={`Search ${title.toLowerCase()}...`} className="min-w-0 flex-1 bg-transparent text-[11px] outline-none" /></div>
            {statuses.length > 1 && <select aria-label="Filter by status" value={status} onChange={(event) => { setStatus(event.target.value); setExported(false); }} className="rounded-lg border border-line bg-white px-3 py-2.5 text-[11px]"><option>All statuses</option>{statuses.map((value) => <option key={value}>{value}</option>)}</select>}
          </div>
        </div>
        <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={`${title} table, scroll horizontally on smaller screens`}>
          <table className="directory-table">
            <caption className="sr-only">Sample {title.toLowerCase()} at {school.name}</caption>
            <thead><tr>{directory.columns.map((column) => <th key={column} scope="col">{column}</th>)}</tr></thead>
            <tbody>{filteredRows.map((row, rowIndex) => <tr key={row.join("-")} className="transition-colors hover:bg-canvas/60">{row.map((cell, cellIndex) => <td key={`${directory.columns[cellIndex]}-${cell}`}>
              {cellIndex === 0 ? <div className="flex items-center gap-3"><span className={`avatar tone-${["orange", "purple", "blue", "green"][rowIndex % 4]} size-8 text-[10px]`}>{section === "classes" ? <Icon name="classes" size={15} /> : cell.split(" ").map((part) => part[0]).slice(0, 2).join("")}</span><span className="font-medium text-ink">{cell}</span></div> : cellIndex === row.length - 1 ? <span className={`badge ${cell === "Absent" ? "bg-rose-50 text-rose-600" : cell === "Late" ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}`}><span className="size-1 rounded-full bg-current" />{cell}</span> : cell}
            </td>)}</tr>)}</tbody>
          </table>
          {filteredRows.length === 0 && <div className="py-16 text-center"><Icon name="search" size={28} className="mx-auto text-subtle" /><p className="mt-4 text-sm font-medium">No matching records</p><p className="mt-1 text-xs text-muted">Try a different name, class, or status.</p><button onClick={() => { setQuery(""); setStatus("All statuses"); }} className="button mt-4">Clear filters</button></div>}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-6 py-4 text-[10px] text-muted"><p role="status">Showing {filteredRows.length} of {directory.rows.length} sample records</p><p>{school.year} academic year</p></div>
      </section>
      <p className="text-xs text-[#589975]" role="status">{exported ? `${filteredRows.length} sample records exported as CSV.` : ""}</p>
    </div>
  );
}

export function SettingsView() {
  return (
    <div className="min-h-[calc(100vh-190px)] space-y-6">
      <Link href="/" className="text-link"><Icon name="arrow" size={13} className="rotate-180" />Back to overview</Link>
      <div><h1 className="text-[28px] font-semibold tracking-tight">School settings</h1><p className="mt-2 text-xs text-muted">The details that make this workspace yours.</p></div>
      <section className="panel max-w-3xl p-6 sm:p-8" aria-labelledby="school-profile-heading">
        <div className="flex items-center gap-4"><span className="tone-orange flex size-14 items-center justify-center rounded-xl"><Icon name="school" size={28} /></span><div><h2 id="school-profile-heading" className="text-lg font-semibold">{school.name}</h2><p className="mt-1 text-xs text-muted">School workspace · Demo preview</p></div></div>
        <dl className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {[["School name", school.name], ["Academic year", school.year], ["Current term", school.term], ["Administrator", "Alex Morgan"], ["Contact email", "office@oakridge.example"], ["School hours", "8:00 AM – 3:00 PM"]].map(([label, value]) => <div key={label}><dt className="mb-2 text-[11px] font-medium text-muted">{label}</dt><dd className="rounded-lg border border-line bg-canvas/70 px-3.5 py-3 text-xs">{value}</dd></div>)}
        </dl>
        <p className="mt-8 flex items-start gap-2.5 rounded-lg bg-orange-50 p-4 text-[11px] leading-relaxed text-orange-800"><Icon name="shield" size={17} className="shrink-0" />Settings are read-only in this preview. Saving school details, authentication, and account management will be available when a backend is connected.</p>
      </section>
    </div>
  );
}
