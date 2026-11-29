"use client";

import Link, { useLinkStatus } from "next/link";
import { usePathname } from "next/navigation";
import { PackageIcon } from "lucide-react";
import { MemberMenu } from "@/components/member-menu";
import type { Member } from "@/lib/auth/member";
import { NAV } from "@/lib/nav";
import { findActiveHref } from "@/lib/section-nav";
import { cn } from "@/lib/utils";

// Pages read the database on every visit, so a clicked link lights up while
// its page is still on the way.
function PendingDot() {
  const { pending } = useLinkStatus();
  return (
    <span
      aria-hidden
      className={cn(
        "ml-auto size-1.5 rounded-full bg-brand transition-opacity",
        pending ? "animate-pulse opacity-100" : "opacity-0",
      )}
    />
  );
}

// The sections down the left side on a wider screen. On a phone the top bar
// keeps them, since a column would take too much of the width.
export function AppSidebar({ member }: { member: Member | null }) {
  const pathname = usePathname();
  // The pages around logging in are for people who aren't in yet.
  if (pathname === "/auth" || pathname.startsWith("/auth/")) return null;

  const activeHref = findActiveHref(
    pathname,
    NAV.map((item) => item.href),
  );
  // What needs doing sits apart from the sections it collects from.
  const sections = NAV.filter((item) => item.href !== "/attention");
  const attention = NAV.find((item) => item.href === "/attention");

  function navLink(item: (typeof NAV)[number]) {
    const active = item.href === activeHref;
    // A section's own pages open up under it while you're in it.
    const pages = active ? (item.pages ?? []) : [];
    const activePage = findActiveHref(
      pathname,
      pages.map((page) => page.href),
    );
    return (
      <li key={item.href}>
        <Link
          href={item.href}
          aria-current={active && !pages.length ? "page" : undefined}
          className={cn(
            "flex h-9 items-center gap-2.5 rounded-md px-2.5 text-sm font-medium text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50",
            // The section you're in carries the brand color, and only that.
            active && "text-brand hover:text-brand",
            active && !pages.length && "bg-brand/8 hover:bg-brand/12",
          )}
        >
          <item.icon
            aria-hidden
            className="size-4 shrink-0"
          />
          <span className="truncate">{item.label}</span>
          <PendingDot />
        </Link>
        {pages.length > 0 && (
          <ul className="mt-0.5 mb-1.5 ml-[1.0625rem] flex flex-col gap-0.5 border-l border-border pl-2.5">
            {pages.map((page) => {
              const current = page.href === activePage;
              return (
                <li key={page.href}>
                  <Link
                    href={page.href}
                    aria-current={current ? "page" : undefined}
                    className={cn(
                      "flex h-8 items-center gap-2 rounded-md px-2.5 text-[0.8125rem] text-muted-foreground outline-none transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50",
                      current && "bg-muted font-medium text-foreground",
                    )}
                  >
                    <span className="truncate">{page.label}</span>
                    <PendingDot />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </li>
    );
  }

  return (
    <aside
      data-app-sidebar
      className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-border bg-background text-foreground md:flex"
    >
      <div className="flex h-14 shrink-0 items-center px-5">
        <Link href="/" className="flex items-center gap-2.5 font-semibold">
          <span className="flex size-7 items-center justify-center rounded-md bg-brand text-brand-foreground">
            <PackageIcon className="size-4" />
          </span>
          BarBack
        </Link>
      </div>
      <nav aria-label="Main" className="flex min-h-0 flex-1 flex-col overflow-y-auto px-3 py-2">
        <ul className="flex flex-col gap-0.5">{sections.map(navLink)}</ul>
        {attention && (
          <>
            <div className="mx-2.5 my-3 h-px bg-border" />
            <ul className="flex flex-col gap-0.5">{navLink(attention)}</ul>
          </>
        )}
      </nav>
      {member && (
        <div className="shrink-0 border-t border-border p-3">
          <MemberMenu member={member} placement="sidebar" />
        </div>
      )}
    </aside>
  );
}
