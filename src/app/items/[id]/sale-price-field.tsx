"use client";

import { useState, useTransition } from "react";
import { ArrowLeftIcon, CheckIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatInputPrice, formatPrice } from "@/lib/format";
import { parseTypedNumber } from "@/lib/numbers";
import type { PricingRow } from "@/lib/pricing/queries";
import { setSalePrice } from "@/app/pricing/actions";
import { cn } from "@/lib/utils";

const roundCents = (value: number) => Math.round(value * 100) / 100;

// The sale price on the item's page, edited in place like on the pricing
// screen. A button to save instead of saving on blur, since on a phone the
// keyboard closing is no sign you're done.
export function SalePriceField({
  row,
  tone,
}: {
  row: Pick<
    PricingRow,
    | "id"
    | "name"
    | "salePrice"
    | "adviceRounded"
    | "composite"
    | "signals"
    | "usedIn"
  >;
  tone: { className: string; title: string } | null;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const value = draft ?? formatInputPrice(row.salePrice);

  function save(price: number | null) {
    startTransition(async () => {
      const result = await setSalePrice(row.id, price);
      if (result.ok) {
        setDraft(null);
        toast.success(
          price == null
            ? `Price of ${row.name} cleared.`
            : `${row.name} now sells for ${formatPrice(roundCents(price))}.`,
        );
      } else {
        toast.error(result.error);
      }
    });
  }

  // What the field holds: undefined while it is not a price.
  const typed =
    draft == null
      ? row.salePrice
      : draft.trim() === ""
        ? null
        : (() => {
            const price = parseTypedNumber(draft);
            return price == null || price < 0 ? undefined : roundCents(price);
          })();
  const dirty = typed !== undefined && typed !== row.salePrice;

  function commit() {
    if (typed === undefined) {
      toast.error("That is not a price.");
      return;
    }
    if (dirty) save(typed);
    else setDraft(null);
  }

  // A composite's suggestion is its sum; everything else has the advice.
  const suggested = row.composite ? row.composite.sum : row.adviceRounded;
  const suggestion = row.composite ? "sum" : "advice";
  const canUseSuggestion =
    suggested != null && Math.abs(suggested - (row.salePrice ?? -1)) >= 0.005;
  const canKeep =
    (row.signals.costChanged || row.signals.sumChanged) &&
    row.salePrice != null &&
    !dirty;

  // While a new price is typed: what it does to the composites it goes in.
  // Only the change in this one part, so it needs the old sum and price.
  const impact =
    dirty && typed != null && row.salePrice != null
      ? row.usedIn.map((use) => ({
          ...use,
          after:
            use.sum == null
              ? null
              : Math.round(
                  (use.sum + use.quantity * (typed - row.salePrice!)) * 10_000,
                ) / 10_000,
        }))
      : [];

  return (
    <div className="space-y-1.5">
      <form
        className="flex flex-wrap items-center gap-1.5"
        onSubmit={(e) => {
          e.preventDefault();
          commit();
        }}
      >
        <Input
          value={value}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setDraft(null);
          }}
          inputMode="decimal"
          enterKeyHint="done"
          placeholder="—"
          aria-label={`Sale price of ${row.name}`}
          disabled={pending}
          title={draft == null ? tone?.title : undefined}
          className={cn(
            "h-8 w-24 text-right tabular-nums",
            draft == null && tone?.className,
          )}
        />
        {draft != null ? (
          <>
            <Button type="submit" size="sm" disabled={pending || !dirty}>
              Save
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={pending}
              onClick={() => setDraft(null)}
            >
              Cancel
            </Button>
          </>
        ) : (
          <>
            {canUseSuggestion && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={pending}
                onClick={() => save(suggested)}
              >
                <ArrowLeftIcon />
                Use {suggestion} ({formatPrice(suggested)})
              </Button>
            )}
            {canKeep && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={pending}
                onClick={() => save(row.salePrice)}
              >
                <CheckIcon />
                Keep at new {row.signals.sumChanged ? "sum" : "cost"}
              </Button>
            )}
          </>
        )}
      </form>

      {impact.length > 0 && (
        <div role="status" className="space-y-1 rounded-md bg-muted px-2 py-1.5 text-xs">
          <p className="font-medium">Also changes</p>
          {impact.map((use) => (
            <p key={use.id} className="tabular-nums">
              {use.name}: sum {formatPrice(use.sum)} → {formatPrice(use.after)}
              <span className="text-muted-foreground">
                {" "}
                · price {formatPrice(use.salePrice)}
              </span>
            </p>
          ))}
          <p className="text-muted-foreground">
            Their own prices stay as they are until you change them.
          </p>
        </div>
      )}
    </div>
  );
}
