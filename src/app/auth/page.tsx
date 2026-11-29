import type { Metadata } from "next";
import { LogInIcon, PackageIcon } from "lucide-react";
import { safeNextPath } from "@/lib/auth/rules";
import { NAV } from "@/lib/nav";
import { findActiveHref } from "@/lib/section-nav";
import { AuthNotice } from "./auth-notice";

export const metadata: Metadata = { title: "Log in" };

// Where the proxy sends anyone opening a page without a login, so they see
// where they're going before landing on My DWH.
export default async function LoginPage({ searchParams }: PageProps<"/auth">) {
  const { next } = await searchParams;
  const path = safeNextPath(typeof next === "string" ? next : null);
  const href =
    path === "/"
      ? "/auth/login"
      : `/auth/login?${new URLSearchParams({ next: path })}`;
  const sectionHref = findActiveHref(
    path.split(/[?#]/)[0],
    NAV.map((item) => item.href),
  );
  const section = NAV.find((item) => item.href === sectionHref);

  return (
    <AuthNotice
      icon={PackageIcon}
      title="Log in to BarBack"
      actions={[
        { href, label: "Log in with My DWH", icon: LogInIcon, primary: true },
      ]}
      note="BarBack uses your My DWH account. Only authorized members can log in."
    >
      <p>Supplier catalog, assortment and ordering for DWH.</p>
      {section && (
        <p>
          Afterwards you&apos;ll go straight to{" "}
          <span className="font-medium text-foreground">{section.label}</span>.
        </p>
      )}
    </AuthNotice>
  );
}
