import { SectionBar } from "@/components/section-tabs";
import { sectionPages } from "@/lib/nav";


// Pricing works on the same assortment items as ordering, but on its own
// pages: what we charge changes far less often than what we order.
export default function PricingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <SectionBar label="Pricing" sections={sectionPages("/pricing")} />
      {children}
    </>
  );
}
