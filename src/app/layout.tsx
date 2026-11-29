import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AppHeader } from "@/components/app-header";
import { AppSidebar } from "@/components/app-sidebar";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { getCurrentMember } from "@/lib/auth/member";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "BarBack", template: "%s · BarBack" },
  description: "Supplier catalog, assortment and ordering",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const member = await getCurrentMember();
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      {/* The fixed sidebar leaves the rest of the page its own room. */}
      <body className="flex min-h-full flex-col overflow-x-clip bg-muted/30 md:has-[[data-app-sidebar]]:pl-60">
        <TooltipProvider>
          <AppSidebar member={member} />
          <AppHeader member={member} />
          <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">
            {children}
          </main>
        </TooltipProvider>
        <Toaster richColors />
      </body>
    </html>
  );
}
