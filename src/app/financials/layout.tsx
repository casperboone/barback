import { SectionBar } from "@/components/section-tabs";
import { sectionPages } from "@/lib/nav";

// Everything that comes from Rust Food's own bookkeeping sits behind one nav
// entry, since it is a secondary feature next to ordering. The import that
// fills it sits in each page's header.
export default function FinancialsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <SectionBar label="Rust Financials" sections={sectionPages("/financials")} />
      {children}
    </>
  );
}
