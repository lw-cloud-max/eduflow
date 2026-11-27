import Link from "next/link";
import { Icon } from "@/components/ui/icon";

export default function NotFound() {
  return (
    <div className="flex min-h-[65vh] flex-col items-center justify-center text-center">
      <span className="tone-orange flex size-16 items-center justify-center rounded-2xl"><Icon name="classes" size={30} /></span>
      <p className="mt-6 text-xs font-medium text-accent">404 · Page not found</p>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight">Let’s get you back on track.</h1>
      <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">This page isn’t in your school workspace. Your dashboard is a good place to start.</p>
      <Link href="/" className="button button-primary mt-6">Back to dashboard<Icon name="arrow" size={15} /></Link>
    </div>
  );
}
