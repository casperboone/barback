import Link from "next/link";
import { ImportButton } from "@/components/import-button";
import { SyncStatusLine } from "@/components/sync-status-line";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/format";
import { getOpenEntries } from "@/lib/products/open-entries";
import { getSyncStatus } from "@/lib/products/queries";

// The import that brings in Rust's orders, invoices and what is still open,
// next to the title of every page that shows them: the button, with when it
// last ran under it.
export async function DocumentSync({
  showOverdue = false,
}: {
  // Something past its due date is worth seeing without clicking.
  showOverdue?: boolean;
}) {
  const [status, open] = await Promise.all([
    getSyncStatus("documents"),
    showOverdue ? getOpenEntries() : null,
  ]);

  return (
    <div className="flex shrink-0 flex-col items-start gap-1 sm:items-end">
      <div className="flex items-center gap-2">
        {open && open.overdue > 0 && (
          <Badge
            variant="destructive"
            render={<Link href="/financials/outstanding" />}
          >
            {formatPrice(open.overdue)} overdue
          </Badge>
        )}
        <ImportButton kind="documents" running={status.running} compact />
      </div>
      <SyncStatusLine status={status} className="text-xs" />
    </div>
  );
}
