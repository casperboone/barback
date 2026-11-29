"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BellIcon,
  BookOpenIcon,
  ClipboardListIcon,
  FileUpIcon,
  PackageIcon,
  TagIcon,
  TruckIcon,
  WalletIcon,
} from "lucide-react";
import { MemberMenu } from "@/components/member-menu";
import { ScrollRow } from "@/components/scroll-row";
import type { Member } from "@/lib/auth/member";
import { findActiveHref } from "@/lib/section-nav";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/order-list", label: "Order list", icon: ClipboardListIcon },
  { href: "/orders", label: "Orders", icon: TruckIcon },
  { href: "/pricing", label: "Pricing", icon: TagIcon },
  { href: "/catalog", label: "Catalog", icon: BookOpenIcon },
  { href: "/financials", label: "Rust Financials", icon: WalletIcon },
  { href: "/imports", label: "Imports", icon: FileUpIcon },
  // What needs doing, from all of the above.
  { href: "/attention", label: "Attention", icon: BellIcon },
];

export function AppHeader({ member }: { member: Member | null }) {
  const pathname = usePathname();
  // The pages around logging in are for people who aren't in yet.
  const loggedOutPage = pathname === "/auth" || pathname.startsWith("/auth/");
  const activeHref = findActiveHref(
    pathname,
    NAV.map((item) => item.href),
  );

  return (
    <header className="border-b border-black/10 bg-brand text-brand-foreground">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-3 px-4 sm:gap-6">
        {/* The logo and the menu share the room on either side equally, so the
            links sit in the middle of the bar. */}
        <div className="flex flex-1 basis-0">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2 font-semibold"
          >
            <PackageIcon className="size-5" />
            <span className="hidden sm:inline">BarBack</span>
          </Link>
        </div>
        {!loggedOutPage && (
          <nav
            aria-label="Main"
            // Without the menu, the row scrolls right up to the screen edge on
            // a phone.
            className={cn("min-w-0 text-sm", !member && "-mr-4 md:mr-0")}
          >
            <ScrollRow
              activeKey={activeHref}
              // Room above and below, or the row would clip the focus ring.
              className={cn(
                "items-center gap-1 py-1",
                !member && "pr-4 md:pr-0"
              )}
            >
              {NAV.map((item) => {
                const active = item.href === activeHref;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    data-active={active || undefined}
                    className={cn(
                      "flex shrink-0 items-center gap-1.5 rounded-md px-3 py-1.5 font-medium whitespace-nowrap text-brand-foreground/80 outline-none transition-colors hover:bg-white/10 hover:text-brand-foreground focus-visible:ring-2 focus-visible:ring-white/60",
                      active && "bg-white/15 font-bold text-brand-foreground"
                    )}
                  >
                    {/* On a phone the row scrolls, so it keeps to the words. */}
                    <item.icon
                      aria-hidden
                      className={cn(
                        "hidden size-4 md:block",
                        active ? "opacity-100" : "opacity-70"
                      )}
                    />
                    {item.label}
                  </Link>
                );
              })}
            </ScrollRow>
          </nav>
        )}
        {!loggedOutPage && (
          <div
            className={cn(
              "flex flex-1 basis-0 justify-end",
              // Without a menu it only holds the links in the middle.
              !member && "hidden md:flex"
            )}
          >
            {member && (
              <div className="-mr-2">
                <MemberMenu member={member} />
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
