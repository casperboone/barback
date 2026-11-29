import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// The few screens around logging in: a short message and where to go next.
// The links go to route handlers that redirect to My DWH, so they're plain
// anchors, never prefetched.
export function AuthNotice({
  icon: Icon,
  tone = "brand",
  title,
  children,
  actions,
  note,
}: {
  icon: LucideIcon;
  // "warning" for the screens where logging in didn't work.
  tone?: "brand" | "warning";
  title: string;
  children?: ReactNode;
  actions: { href: string; label: string; icon?: LucideIcon; primary?: boolean }[];
  // A line under the buttons, set apart from the message.
  note?: ReactNode;
}) {
  return (
    <div className="mx-auto mt-10 w-full max-w-sm rounded-xl border bg-background shadow-sm sm:mt-20">
      <div className="flex flex-col gap-6 p-6 sm:p-8">
        <div className="flex flex-col items-center gap-4 text-center">
          <div
            className={cn(
              "flex size-12 items-center justify-center rounded-xl",
              tone === "warning"
                ? "bg-amber-500/10 text-amber-600 dark:text-amber-400"
                : "bg-brand/10 text-brand dark:bg-brand/40 dark:text-brand-foreground"
            )}
          >
            <Icon aria-hidden className="size-6" />
          </div>
          <div className="flex flex-col gap-2">
            <h1 className="text-xl font-semibold tracking-tight text-balance">
              {title}
            </h1>
            {children && (
              <div className="flex flex-col gap-2 text-sm text-balance text-muted-foreground">
                {children}
              </div>
            )}
          </div>
        </div>
        <div className="flex flex-col gap-2">
          {actions.map((action) => (
            <Button
              key={action.href}
              size="lg"
              variant={action.primary ? "default" : "outline"}
              className="h-10 w-full"
              nativeButton={false}
              render={<a href={action.href} />}
            >
              {action.icon && <action.icon data-icon="inline-start" />}
              {action.label}
            </Button>
          ))}
        </div>
        {note && (
          <p className="border-t pt-4 text-center text-xs text-balance text-muted-foreground">
            {note}
          </p>
        )}
      </div>
    </div>
  );
}
