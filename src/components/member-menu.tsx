"use client";

import { LogOutIcon, UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import type { Member } from "@/lib/auth/member";
import { cn } from "@/lib/utils";

export function MemberMenu({
  member,
  placement = "header",
}: {
  member: Member;
  placement?: "header" | "sidebar";
}) {
  const inSidebar = placement === "sidebar";
  const name = member.name ?? "Logged in";
  const firstName = name.split(" ")[0];

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="sm"
            className={cn(
              "font-medium",
              inSidebar
                ? "w-full justify-start text-muted-foreground hover:text-foreground aria-expanded:text-foreground"
                : // It sits in the colored top bar.
                  "text-brand-foreground/80 hover:bg-white/10 hover:text-brand-foreground aria-expanded:bg-white/15 aria-expanded:text-brand-foreground dark:hover:bg-white/10",
            )}
            aria-label={`${name}: account`}
          />
        }
      >
        <UserIcon />
        <span
          className={cn(
            "truncate",
            inSidebar ? "min-w-0" : "hidden max-w-32 md:inline",
          )}
        >
          {inSidebar ? name : firstName}
        </span>
      </PopoverTrigger>
      <PopoverContent
        align={inSidebar ? "start" : "end"}
        side={inSidebar ? "top" : "bottom"}
        className="w-60"
      >
        <div className="flex flex-col gap-0.5 px-1">
          <span className="truncate font-medium">{name}</span>
          <span className="text-xs text-muted-foreground">
            Logged in with My DWH
          </span>
        </div>
        <form action="/auth/logout" method="post">
          <Button type="submit" variant="outline" size="sm" className="w-full">
            <LogOutIcon />
            Log out
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  );
}
