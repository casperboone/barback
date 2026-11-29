import {
  BellIcon,
  BookOpenIcon,
  ClipboardListIcon,
  FileUpIcon,
  TagIcon,
  TruckIcon,
  WalletIcon,
} from "lucide-react";

// The sections in the top bar. Kept out of the header so server pages (the
// login screen naming where you're headed) can read the labels too.
export const NAV = [
  { href: "/order-list", label: "Order list", icon: ClipboardListIcon },
  { href: "/orders", label: "Orders", icon: TruckIcon },
  { href: "/pricing", label: "Pricing", icon: TagIcon },
  { href: "/catalog", label: "Catalog", icon: BookOpenIcon },
  { href: "/financials", label: "Rust Financials", icon: WalletIcon },
  { href: "/imports", label: "Imports", icon: FileUpIcon },
  // What needs doing, from all of the above.
  { href: "/attention", label: "Attention", icon: BellIcon },
];
