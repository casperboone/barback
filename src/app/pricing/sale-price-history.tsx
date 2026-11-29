"use client";

import { useState, useTransition } from "react";
import { XIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { SalePriceChange } from "@/db/schema";
import { formatDate, formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { deleteSalePriceChange } from "./actions";

// Every sale price an item has had, newest first. A change that was only an
// experiment can be deleted, except the newest: that's the price it has now.
export function SalePriceHistoryList({
  history,
  className,
}: {
  history: SalePriceChange[];
  className?: string;
}) {
  // A delete answers with what's left, which the dialogs need since they
  // don't reload; a page that does passes new history, which then wins.
  const [shown, setShown] = useState({ from: history, list: history });
  if (shown.from !== history) setShown({ from: history, list: history });
  const list = shown.list;

  const [pending, startTransition] = useTransition();

  function remove(change: SalePriceChange) {
    const label = `${formatPrice(change.oldPrice)} → ${formatPrice(change.newPrice)}`;
    if (!confirm(`Delete the change ${label} of ${formatDate(change.createdAt)}?`)) {
      return;
    }
    startTransition(async () => {
      const result = await deleteSalePriceChange(change.id);
      if (result.ok) {
        setShown({ from: history, list: result.history });
        toast.success("Change deleted");
      } else {
        toast.error(result.error);
      }
    });
  }

  if (list.length === 0) {
    return <p className="text-xs text-muted-foreground">No changes yet.</p>;
  }

  return (
    <ul className={cn("divide-y rounded-lg border text-xs", className)}>
      {list.map((change, index) => (
        <li
          key={change.id}
          className="flex items-center gap-2 py-1 pr-1 pl-2.5 tabular-nums"
        >
          <span className="text-muted-foreground">
            {formatDate(change.createdAt)}
          </span>
          <span className="flex-1 text-center">
            {formatPrice(change.oldPrice)} → {formatPrice(change.newPrice)}
          </span>
          <span className="text-muted-foreground">
            cost {formatPrice(change.cost)}
          </span>
          {/* Keeps the rows lined up where there's no button. */}
          <span className="flex size-6 shrink-0 items-center justify-center">
            {index > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                className="text-muted-foreground"
                disabled={pending}
                onClick={() => remove(change)}
                aria-label={`Delete the change to ${formatPrice(change.newPrice)} of ${formatDate(change.createdAt)}`}
                title="Delete this change"
              >
                <XIcon />
              </Button>
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}
