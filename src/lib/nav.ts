import {
  BellIcon,
  BookOpenIcon,
  ClipboardListIcon,
  FileUpIcon,
  TagIcon,
  TruckIcon,
  WalletIcon,
} from "lucide-react";

type NavPage = { href: string; label: string };
type NavSection = NavPage & {
  icon: typeof BellIcon;
  // A section's own pages: under it in the sidebar, as tabs on a phone.
  pages?: NavPage[];
};

// The sections in the sidebar and the phone's top bar. Kept out of those so
// server pages (the login screen naming where you're headed, a section's
// layout) can read them too.
export const NAV: NavSection[] = [
  { href: "/order-list", label: "Order list", icon: ClipboardListIcon },
  {
    href: "/orders",
    label: "Orders",
    icon: TruckIcon,
    pages: [
      { href: "/orders", label: "Overview" },
      { href: "/orders/not-delivered", label: "Not delivered" },
    ],
  },
  {
    href: "/pricing",
    label: "Pricing",
    icon: TagIcon,
    pages: [
      { href: "/pricing", label: "Prices" },
      { href: "/pricing/calculator", label: "Calculator" },
      { href: "/pricing/categories", label: "Categories & settings" },
    ],
  },
  { href: "/catalog", label: "Catalog", icon: BookOpenIcon },
  {
    href: "/financials",
    label: "Rust Financials",
    icon: WalletIcon,
    pages: [
      { href: "/financials/purchase-history", label: "Purchase History" },
      { href: "/financials/invoices", label: "Invoices" },
      { href: "/financials/orders", label: "Placed orders" },
      { href: "/financials/outstanding", label: "Outstanding" },
      { href: "/financials/deposits", label: "Deposits" },
    ],
  },
  { href: "/imports", label: "Imports", icon: FileUpIcon },
  // What needs doing, from all of the above.
  { href: "/attention", label: "Attention", icon: BellIcon },
];

export function sectionPages(href: string) {
  return NAV.find((section) => section.href === href)?.pages ?? [];
}
