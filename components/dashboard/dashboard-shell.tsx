"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import { Modal } from "@/components/ui/modal";
import { activities, directories, navigation, school } from "@/lib/sample-data";

export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [panel, setPanel] = useState<"notifications" | "profile" | "help" | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  const currentPage = navigation.find((item) => item.href === pathname)?.label ?? "Overview";
  const normalizedSearch = search.trim().toLowerCase();
  const searchResults = [
    ...navigation.map((item) => ({ title: item.label, detail: "Workspace", href: item.href, icon: item.icon })),
    ...Object.entries(directories).flatMap(([section, directory]) =>
      directory.rows.map((row) => ({ title: row[0], detail: `${section[0].toUpperCase()}${section.slice(1)} · ${row[2]}`, href: `/${section}#directory`, icon: navigation.find((item) => item.href === `/${section}`)!.icon })),
    ),
  ].filter((item) => `${item.title} ${item.detail}`.toLowerCase().includes(normalizedSearch)).slice(0, 6);

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key === "k") {
        event.preventDefault();
        searchRef.current?.focus();
        setSearchOpen(true);
      }
      if (event.key === "Escape") setSearchOpen(false);
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const sidebar = sidebarRef.current;
    const menuButton = menuButtonRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    sidebar?.querySelector<HTMLButtonElement>("button")?.focus();
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileOpen(false);
      if (event.key !== "Tab") return;
      const focusable = sidebar?.querySelectorAll<HTMLElement>("a[href], button");
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
    function handleResize() {
      if (window.innerWidth >= 1024) setMobileOpen(false);
    }
    document.addEventListener("keydown", handleKey);
    window.addEventListener("resize", handleResize);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKey);
      window.removeEventListener("resize", handleResize);
      menuButton?.focus();
    };
  }, [mobileOpen]);

  return (
    <div className="min-h-screen">
      <a href="#main-content" className="skip-link">Skip to content</a>
      {mobileOpen && <div className="fixed inset-0 z-40 bg-ink/30 backdrop-blur-[2px] lg:hidden" onClick={() => setMobileOpen(false)} aria-hidden="true" />}
      <aside ref={sidebarRef} className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`} aria-label="Main navigation" role={mobileOpen ? "dialog" : undefined} aria-modal={mobileOpen || undefined}>
        <div className="flex h-[88px] shrink-0 items-center justify-between px-7">
          <Link href="/" className="flex items-center gap-2.5" onClick={() => setMobileOpen(false)} aria-label="EduFlow home">
            <span className="brand-mark"><Icon name="classes" size={24} /></span>
            <span className="text-[25px] font-bold tracking-[-1.1px]">Edu<span className="text-accent">Flow.</span></span>
          </Link>
          <button className="icon-button lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close navigation"><Icon name="close" /></button>
        </div>
        <div className="mx-5 mb-8 flex items-center gap-2.5 rounded-xl border border-line bg-canvas/65 p-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-line bg-white text-muted"><Icon name="school" size={19} /></span>
          <div className="min-w-0"><p className="truncate text-[12px] font-semibold">{school.name}</p><p className="mt-0.5 text-[10px] text-muted">School workspace</p></div>
          <span className="ml-auto size-1.5 shrink-0 rounded-full bg-emerald-500" aria-label="Demo workspace" />
        </div>
        <p className="px-8 text-[10px] font-semibold tracking-[1.8px] text-subtle">WORKSPACE</p>
        <nav className="mt-3 space-y-1 px-4">
          {navigation.map((item) => (
            <Link key={item.href} href={item.href} aria-current={pathname === item.href ? "page" : undefined} onClick={() => setMobileOpen(false)} className={`nav-link ${pathname === item.href ? "nav-link-active" : ""} ${item.label === "Settings" ? "mt-5 border-t border-line pt-5" : ""}`}>
              <Icon name={item.icon} size={19} /><span>{item.label}</span>
              {item.label === "Students" && <span className="ml-auto rounded-md bg-black/[0.035] px-1.5 py-0.5 text-[10px] font-medium text-muted">1.2k</span>}
              {pathname === item.href && <span className="ml-auto size-1.5 rounded-full bg-accent" />}
            </Link>
          ))}
        </nav>
        <div className="mt-auto px-5 pt-10">
          <div className="relative overflow-hidden rounded-xl border border-[#f2e9df] bg-[#fcf8f3] p-4">
            <span className="mb-3 flex size-8 items-center justify-center rounded-lg border border-[#eddfd0] bg-white text-[#b68b64]"><Icon name="sparkles" size={17} /></span>
            <p className="text-[12px] font-semibold">A little help goes a long way.</p>
            <p className="mt-1.5 text-[11px] leading-relaxed text-muted">We’re here to make your school day a little easier.</p>
            <button onClick={() => { setMobileOpen(false); setPanel("help"); }} className="mt-3.5 flex w-full items-center justify-center gap-2 rounded-lg border border-[#e9dfd5] bg-white py-2 text-[11px] font-semibold transition-colors hover:bg-orange-50">Visit help center <Icon name="arrow" size={13} /></button>
          </div>
          <div className="flex items-center gap-2.5 px-1 py-6 text-[10px] text-muted"><span className="size-1.5 rounded-full bg-emerald-500" />Academic year {school.year}<Icon name="shield" size={13} className="ml-auto text-subtle" /></div>
        </div>
      </aside>
      <div className="lg:ml-[244px]" inert={mobileOpen || undefined}>
        <header className="topbar">
          <div className="flex items-center gap-3">
            <button ref={menuButtonRef} onClick={() => setMobileOpen(true)} className="icon-button lg:hidden" aria-label="Open navigation" aria-expanded={mobileOpen}><Icon name="menu" /></button>
            <Icon name="dashboard" size={17} className="hidden text-subtle sm:block" /><span className="hidden text-line sm:block">/</span><span className="hidden text-[12px] font-medium sm:block">{currentPage}</span>
          </div>
          <div className="flex flex-1 items-center justify-end gap-3 sm:gap-5">
            <div className="relative min-w-0 max-w-[290px] flex-1" onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setSearchOpen(false); }}>
              <div className="flex h-9 items-center gap-2 rounded-lg border border-line bg-canvas/70 px-3 focus-within:border-accent/50 focus-within:ring-2 focus-within:ring-accent/10">
                <Icon name="search" size={16} className="shrink-0 text-subtle" />
                <input ref={searchRef} type="search" value={search} onChange={(event) => { setSearch(event.target.value); setSearchOpen(true); }} onFocus={() => setSearchOpen(true)} onKeyDown={(event) => { if (event.key === "ArrowDown") { event.preventDefault(); event.currentTarget.closest(".relative")?.querySelector<HTMLAnchorElement>("a")?.focus(); } }} aria-label="Search the school workspace" aria-controls={searchOpen ? "workspace-search-results" : undefined} placeholder="Search anything..." className="w-full min-w-0 bg-transparent text-[11px] outline-none placeholder:text-subtle" />
                <kbd className="hidden shrink-0 rounded border border-line bg-white px-1 py-0.5 font-sans text-[10px] text-subtle md:block">⌘ K</kbd>
              </div>
              {searchOpen && <div id="workspace-search-results" className="absolute right-0 top-12 z-30 w-[min(340px,85vw)] rounded-xl border border-line bg-white p-2 shadow-lg shadow-black/5">
                <p className="px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-subtle">{search ? "Search results" : "Jump to a page"}</p>
                {searchResults.length ? searchResults.map((item, index) => <Link key={`${item.href}-${index}`} href={item.href} onClick={() => { setSearchOpen(false); setSearch(""); }} className="flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-canvas"><Icon name={item.icon} size={17} className="text-accent" /><span><span className="block text-xs font-medium">{item.title}</span><span className="mt-0.5 block text-[10px] text-muted">{item.detail}</span></span><Icon name="arrow" size={13} className="ml-auto text-subtle" /></Link>) : <p className="p-3 text-xs text-muted">No matches. Try a student, teacher, or page name.</p>}
              </div>}
            </div>
            <button className="icon-button relative shrink-0" aria-label="View notifications, 3 new" onClick={() => setPanel("notifications")}><Icon name="bell" size={19} /><span className="absolute right-2 top-1.5 size-1.5 rounded-full border border-white bg-accent" /></button>
            <div className="h-7 w-px bg-line" />
            <button onClick={() => setPanel("profile")} className="flex shrink-0 items-center gap-2.5 rounded-lg text-left" aria-label="Open Alex Morgan's profile">
              <span className="avatar avatar-admin">AM</span>
              <span className="hidden md:block"><span className="block text-[11px] font-semibold">Alex Morgan</span><span className="mt-0.5 block text-[10px] text-muted">Administrator</span></span>
              <Icon name="chevronDown" size={14} className="hidden text-subtle md:block" />
            </button>
          </div>
        </header>
        <main id="main-content" className="mx-auto max-w-[1550px] px-4 py-7 sm:px-7 lg:px-8 xl:px-10" tabIndex={-1}>{children}</main>
        <footer className="mx-auto flex max-w-[1550px] flex-wrap items-center justify-between gap-2 px-4 pb-6 text-[10px] text-subtle sm:px-7 lg:px-8 xl:px-10"><p>Thoughtfully connected. Better together.</p><p>EduFlow <span className="mx-1.5">·</span> Demo workspace <span className="mx-1.5">·</span> Sample data</p></footer>
      </div>
      {panel && <Modal title={panel === "notifications" ? "You’re in the loop" : panel === "profile" ? "Your profile" : "A helping hand"} onClose={() => setPanel(null)}>
        {panel === "notifications" && <div className="space-y-4"><p className="text-sm text-muted">Recent updates from your demo workspace.</p>{activities.slice(0, 3).map((activity) => <Link key={activity.id} href={activity.href} onClick={() => setPanel(null)} className="flex gap-3 rounded-xl border border-line p-4 hover:bg-canvas"><span className={`tone-${activity.color} flex size-9 shrink-0 items-center justify-center rounded-lg`}><Icon name={activity.icon} size={18} /></span><span><span className="block text-sm font-medium">{activity.title}</span><span className="mt-1 block text-xs leading-relaxed text-muted">{activity.description}</span><span className="mt-2 block text-[10px] text-subtle">{activity.time}</span></span></Link>)}</div>}
        {panel === "profile" && <div><div className="flex items-center gap-4 rounded-xl bg-canvas p-5"><span className="avatar avatar-admin size-14 text-lg">AM</span><div><p className="font-semibold">Alex Morgan</p><p className="mt-1 text-sm text-muted">School administrator</p><p className="mt-1 text-xs text-muted">alex.morgan@oakridge.example</p></div></div><p className="my-5 text-sm leading-relaxed text-muted">This is a sample profile. Authentication and account management are not connected yet.</p><Link href="/settings" onClick={() => setPanel(null)} className="button button-primary w-full"><Icon name="settings" size={16} />School settings</Link></div>}
        {panel === "help" && <div className="space-y-5 text-sm leading-relaxed text-muted"><p>Welcome to your EduFlow preview. Here are a few things to try:</p><ul className="space-y-3"><li className="flex gap-3"><Icon name="search" className="shrink-0 text-accent" />Search for students, teachers, or a workspace page in the top bar.</li><li className="flex gap-3"><Icon name="download" className="shrink-0 text-accent" />Export a school overview or directory as a CSV file.</li><li className="flex gap-3"><Icon name="attendance" className="shrink-0 text-accent" />Compare weekly attendance and explore upcoming events.</li></ul><p className="rounded-xl bg-orange-50 p-4 text-xs text-orange-800">Everything you see is sample data. No database, authentication, or external services are connected.</p></div>}
      </Modal>}
    </div>
  );
}
