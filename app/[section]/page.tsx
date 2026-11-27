import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DirectoryView, SettingsView } from "@/components/dashboard/directory-view";
import { directories, navigation } from "@/lib/sample-data";

type SectionPageProps = { params: Promise<{ section: string }> };

export async function generateStaticParams() {
  return navigation.filter((item) => item.href !== "/").map((item) => ({ section: item.href.slice(1) }));
}

export async function generateMetadata({ params }: SectionPageProps): Promise<Metadata> {
  const { section } = await params;
  const page = navigation.find((item) => item.href === `/${section}`);
  return { title: page?.label ?? "Page not found" };
}

export default async function SectionPage({ params }: SectionPageProps) {
  const { section } = await params;
  const page = navigation.find((item) => item.href === `/${section}`);
  if (!page) notFound();
  if (section === "settings") return <SettingsView />;
  return <DirectoryView key={section} title={page.label} section={section} directory={directories[section]} />;
}
