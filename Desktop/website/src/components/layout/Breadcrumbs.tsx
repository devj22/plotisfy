import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { JsonLd, breadcrumbLd } from "@/lib/seo";

/** Visible breadcrumb bar plus matching BreadcrumbList structured data. */
export default function Breadcrumbs({ items }: { items: { name: string; path: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="bg-white border-b border-[#E2DDD6]">
      <JsonLd data={breadcrumbLd(items)} />
      <ol className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-2 text-xs text-[#6B7B94]">
        {items.map((it, i) => (
          <li key={it.path} className="flex items-center gap-2 min-w-0">
            {i > 0 && <ChevronRight className="w-3 h-3 flex-shrink-0" aria-hidden="true" />}
            {i < items.length - 1 ? (
              <Link href={it.path} className="hover:text-[#0D2F5B]">{it.name}</Link>
            ) : (
              <span aria-current="page" className="text-[#162338] font-medium truncate">{it.name}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
