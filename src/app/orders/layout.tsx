import { SectionBar } from "@/components/section-tabs";
import { sectionPages } from "@/lib/nav";
import { getNotDelivered } from "@/lib/orders/queries";

// The import that makes Rust's orders and invoices show up here sits in each
// page's header.
export default async function OrdersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const notDelivered = await getNotDelivered();

  return (
    <>
      <SectionBar
        label="Orders"
        sections={sectionPages("/orders").map((page) =>
          page.href === "/orders/not-delivered"
            ? {
                ...page,
                count: notDelivered.lines.length + notDelivered.overdue.length,
              }
            : page,
        )}
      />
      {children}
    </>
  );
}
