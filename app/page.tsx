import { Generator } from "@/components/generator/Generator";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getCatalogs } from "@/lib/catalog";

export default function Page() {
  const catalogs = getCatalogs();

  return (
    <div className="flex min-h-full flex-1 flex-col bg-aurora">
      <SiteHeader />
      <Generator catalogs={catalogs} />
      <SiteFooter />
    </div>
  );
}
