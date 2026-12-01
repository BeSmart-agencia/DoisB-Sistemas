import { Toaster } from "sonner"
import { VendorTracker } from "@/components/site/vendor-tracker"
import { GclidTracker } from "@/components/site/gclid-tracker"
import { AttributionTracker } from "@/components/site/attribution-tracker"

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <>
      <VendorTracker />
      <GclidTracker />
      <AttributionTracker />
      {children}
      <Toaster richColors position="top-right" />
    </>
  )
}
