"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowRightIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ImageOffIcon,
  MinusIcon,
  PencilIcon,
  PlusIcon,
  RotateCcwIcon,
  XIcon,
} from "lucide-react";
import { ownImageUrl } from "@/components/item-image";
import { productImageUrl } from "@/components/product-image";
import { SpecialBadge } from "@/components/special-badge";
import { Button } from "@/components/ui/button";
import type { AssortmentRow } from "@/lib/assortment/queries";
import { formatInputNumber, formatPrice, formatShortDate } from "@/lib/format";
import type { LastBought } from "@/lib/products/purchases";
import { cn } from "@/lib/utils";

export type WalkStop = { item: AssortmentRow; categoryName: string };

// A swipe is a sideways move of this far, or a quick flick of a shorter
// distance. Anything less is a tap that wobbled.
const SWIPE_PX = 30;
const FLICK_PX = 12;
const FLICK_MS = 250;

// One item at a time, full screen, for walking past the shelves with a phone:
// big − and +, and Next (or a swipe) to move on. Amounts save the same way as
// on the list, through the callbacks.
export function WalkMode({
  stops,
  index,
  onIndexChange,
  quantityOf,
  onAdjust,
  lastBought,
  lineCount,
  onReview,
  onEdit,
  onClose,
}: {
  // Fixed when the walk starts, so an item doesn't vanish mid-walk.
  stops: WalkStop[];
  // Kept by the list, so closing and reopening carries on where you were.
  // stops.length is the end screen.
  index: number;
  onIndexChange: (index: number) => void;
  quantityOf: (item: AssortmentRow) => number;
  onAdjust: (item: AssortmentRow, delta: number) => void;
  lastBought: Record<string, LastBought>;
  lineCount: number;
  onReview: () => void;
  // Leaves the walk for the item's dialog.
  onEdit: (item: AssortmentRow) => void;
  onClose: () => void;
}) {
  const [direction, setDirection] = useState<"forward" | "back">("forward");
  const touchStart = useRef<{ x: number; y: number; at: number } | null>(
    null,
  );
  const atEnd = index >= stops.length;
  const stop = atEnd ? null : stops[index];

  function go(next: number) {
    const clamped = Math.max(0, Math.min(stops.length, next));
    if (clamped === index) return;
    setDirection(clamped > index ? "forward" : "back");
    onIndexChange(clamped);
  }

  // The page underneath shouldn't scroll, and the screen shouldn't dim while
  // you're counting a shelf.
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    let lock: WakeLockSentinel | null = null;
    let released = false;
    const requestLock = async () => {
      try {
        lock = (await navigator.wakeLock?.request("screen")) ?? null;
        if (released) void lock?.release();
      } catch {
        // Not supported or not allowed; the screen just dims as usual.
      }
    };
    void requestLock();
    // The browser drops the lock when the tab is hidden.
    const onVisible = () => {
      if (document.visibilityState === "visible") void requestLock();
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      document.body.style.overflow = previous;
      released = true;
      void lock?.release();
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  // Arrow keys and +/− for when it's open on a laptop.
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      // The category picker uses the arrows itself.
      if (event.target instanceof HTMLSelectElement) return;
      if (event.key === "Escape") onClose();
      else if (event.key === "ArrowRight") go(index + 1);
      else if (event.key === "ArrowLeft") go(index - 1);
      else if (stop && (event.key === "+" || event.key === "=" || event.key === "ArrowUp")) {
        event.preventDefault();
        onAdjust(stop.item, 1);
      } else if (stop && (event.key === "-" || event.key === "ArrowDown")) {
        event.preventDefault();
        onAdjust(stop.item, -1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Warm the next picture, so it's there by the time you tap Next.
  useEffect(() => {
    const next = stops[index + 1];
    const src = next && imageSrc(next.item);
    if (src) new Image().src = src;
  }, [stops, index]);

  const categoryStarts = stops.flatMap((s, i) =>
    i === 0 || stops[i - 1].categoryName !== s.categoryName
      ? [{ name: s.categoryName, index: i }]
      : [],
  );

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-background select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Walk through the order list"
      onTouchStart={(e) => {
        const t = e.touches[0];
        touchStart.current = { x: t.clientX, y: t.clientY, at: e.timeStamp };
      }}
      onTouchEnd={(e) => {
        const start = touchStart.current;
        touchStart.current = null;
        if (!start) return;
        const t = e.changedTouches[0];
        const dx = t.clientX - start.x;
        const dy = t.clientY - start.y;
        const distance = Math.abs(dx);
        const flick =
          distance >= FLICK_PX && e.timeStamp - start.at <= FLICK_MS;
        // Mostly sideways, so a vertical nudge doesn't skip an item.
        if ((distance < SWIPE_PX && !flick) || distance <= Math.abs(dy)) return;
        go(dx < 0 ? index + 1 : index - 1);
      }}
    >
      {/* Top: where you are, the way out, and back/next for when swiping
          isn't handy. */}
      <div className="flex items-center gap-2 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-2">
        <Button
          variant="ghost"
          size="icon"
          className="size-11"
          onClick={onClose}
          aria-label="Back to the list"
        >
          <XIcon className="size-6" />
        </Button>
        <Button
          variant="outline"
          size="icon"
          className="size-11"
          onClick={() => go(index - 1)}
          disabled={index === 0}
          aria-label="Previous item"
        >
          <ChevronLeftIcon className="size-6" />
        </Button>
        <select
          value={stop?.categoryName ?? ""}
          onChange={(e) => {
            const target = categoryStarts.find((c) => c.name === e.target.value);
            if (target) go(target.index);
            // Hand the arrow keys back to the walk.
            e.target.blur();
          }}
          aria-label="Jump to a category"
          className="h-10 min-w-0 flex-1 truncate rounded-md bg-muted px-3 text-sm font-semibold tracking-wide uppercase outline-none"
        >
          {atEnd && <option value="">Done</option>}
          {categoryStarts.map((c) => (
            <option key={c.index} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
        <Button
          variant="outline"
          size="icon"
          className="size-11"
          onClick={() => go(index + 1)}
          disabled={atEnd}
          aria-label={index === stops.length - 1 ? "Finish" : "Next item"}
        >
          <ChevronRightIcon className="size-6" />
        </Button>
      </div>
      <div className="mx-3 flex items-center gap-3">
        <div className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full bg-brand transition-[width]"
            style={{
              width: `${stops.length ? (Math.min(index, stops.length) / stops.length) * 100 : 0}%`,
            }}
          />
        </div>
        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
          {Math.min(index + 1, stops.length)}/{stops.length}
        </span>
      </div>

      {stop ? (
        <ItemCard
          key={stop.item.id}
          stop={stop}
          direction={direction}
          quantity={quantityOf(stop.item)}
          lastBought={stop.item.itemNo ? lastBought[stop.item.itemNo] : undefined}
          onAdjust={(delta) => onAdjust(stop.item, delta)}
          onEdit={() => onEdit(stop.item)}
        />
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-6 px-6 pb-[env(safe-area-inset-bottom)] text-center animate-in fade-in">
          <div className="text-6xl font-bold tabular-nums">{lineCount}</div>
          <p className="text-lg text-muted-foreground">
            item{lineCount === 1 ? "" : "s"} on the order
          </p>
          <div className="flex w-full max-w-xs flex-col gap-3">
            {lineCount > 0 && (
              <Button size="lg" className="h-14 text-base" onClick={onReview}>
                Review order
                <ArrowRightIcon />
              </Button>
            )}
            <Button
              size="lg"
              variant="outline"
              className="h-14 text-base"
              onClick={() => go(0)}
            >
              <RotateCcwIcon />
              Walk again from the start
            </Button>
            <Button size="lg" variant="ghost" className="h-12" onClick={onClose}>
              Back to the list
            </Button>
          </div>
        </div>
      )}

    </div>
  );
}

function ItemCard({
  stop,
  direction,
  quantity,
  lastBought,
  onAdjust,
  onEdit,
}: {
  stop: WalkStop;
  direction: "forward" | "back";
  quantity: number;
  lastBought: LastBought | undefined;
  onAdjust: (delta: number) => void;
  onEdit: () => void;
}) {
  const { item } = stop;
  const active = quantity > 0;

  return (
    <div
      className={cn(
        "flex min-h-0 flex-1 flex-col px-4 pt-4 animate-in fade-in duration-200",
        direction === "forward" ? "slide-in-from-right-8" : "slide-in-from-left-8",
      )}
    >
      <div className="flex min-h-0 flex-1 items-center justify-center">
        <BigImage item={item} />
      </div>

      <div className="mt-4 text-center">
        <h2 className="text-2xl leading-tight font-semibold">
          {item.name}
          <button
            type="button"
            onClick={onEdit}
            aria-label={`Edit ${item.name}`}
            className="ml-1.5 inline-flex size-8 translate-y-0.5 items-center justify-center rounded-md align-baseline text-muted-foreground/60 hover:bg-muted hover:text-foreground"
          >
            <PencilIcon className="size-4" />
          </button>
        </h2>
        <div className="mt-1 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
          {item.special && <SpecialBadge />}
          {item.unitOfMeasure && <span>{item.unitOfMeasure}</span>}
          {item.unitPrice != null && <span>{formatPrice(item.unitPrice)}</span>}
          {lastBought && (
            <span
              className={cn(
                "tabular-nums",
                lastBought.ordered && "font-medium text-amber-700 dark:text-amber-400",
              )}
            >
              {lastBought.ordered ? "Ordered" : "Bought"}{" "}
              {formatInputNumber(lastBought.quantity)} on{" "}
              {formatShortDate(lastBought.date)}
            </span>
          )}
        </div>
        {item.note && (
          <p className="mt-1 text-sm text-muted-foreground italic">{item.note}</p>
        )}
      </div>

      {/* The target is what the shelf should hold; the amount is what to order. */}
      <div className="mt-4 flex items-center justify-center gap-6 text-center">
        <div>
          <div className="text-xs tracking-wide text-muted-foreground uppercase">
            Target
          </div>
          <div className="text-2xl font-semibold text-muted-foreground tabular-nums">
            {item.target == null ? "–" : formatInputNumber(item.target)}
          </div>
        </div>
      </div>

      {/* At the bottom, where your thumb is. */}
      <div className="mt-4 flex items-center gap-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <Button
          variant="outline"
          className="h-24 flex-1 rounded-2xl"
          onClick={() => onAdjust(-1)}
          disabled={quantity <= 0}
          aria-label={`One less ${item.name}`}
        >
          <MinusIcon className="size-10" />
        </Button>
        <div
          className={cn(
            "w-24 text-center text-6xl font-bold tabular-nums transition-colors",
            active ? "text-brand" : "text-muted-foreground/40",
          )}
          aria-live="polite"
          aria-label={`Amount ${item.name}: ${formatInputNumber(quantity) || 0}`}
        >
          {formatInputNumber(quantity) || 0}
        </div>
        <Button
          className="h-24 flex-1 rounded-2xl bg-brand text-brand-foreground hover:bg-brand/90"
          onClick={() => onAdjust(1)}
          aria-label={`One more ${item.name}`}
        >
          <PlusIcon className="size-10" />
        </Button>
      </div>
    </div>
  );
}

function imageSrc(item: AssortmentRow) {
  if (item.hasOwnImage) return ownImageUrl(item.id);
  if (item.itemNo && item.imageStatus !== "none") return productImageUrl(item.itemNo);
  return null;
}

// The full-size picture. A supplier image that isn't cached yet answers 202
// first, so it gets a few more tries before giving up.
function BigImage({ item }: { item: AssortmentRow }) {
  const src = imageSrc(item);
  const [attempt, setAttempt] = useState(0);
  const [failed, setFailed] = useState(src == null);

  if (failed || !src) {
    return (
      <div className="flex aspect-square h-full max-h-72 items-center justify-center rounded-2xl bg-muted">
        <ImageOffIcon className="size-12 text-muted-foreground/40" />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      key={attempt}
      src={attempt ? `${src}${src.includes("?") ? "&" : "?"}try=${attempt}` : src}
      alt={item.supplierDescription ?? item.name}
      draggable={false}
      className="h-full max-h-72 w-full rounded-2xl bg-white object-contain"
      onError={() => {
        if (attempt >= 3) setFailed(true);
        else setTimeout(() => setAttempt((a) => a + 1), 1200 * (attempt + 1));
      }}
    />
  );
}
