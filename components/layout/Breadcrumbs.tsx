import Link from "next/link";
import { ChevronRight } from "lucide-react";

export type Crumb = { label: string; href?: string };

/** Accessible breadcrumb trail. Current page is unlinked. */
export function Breadcrumbs({
  items,
  onDark = false,
}: {
  items: Crumb[];
  onDark?: boolean;
}) {
  const muted = onDark ? "text-green-100/70" : "text-neutral-500";
  const current = onDark ? "text-ivory" : "text-green-800";
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-1.5 text-caption">
        {items.map((item, i) => {
          const last = i === items.length - 1;
          return (
            <li key={`${item.label}-${i}`} className="flex items-center gap-1.5">
              {item.href && !last ? (
                <Link
                  href={item.href}
                  className={`${muted} transition-colors hover:text-gold-600`}
                >
                  {item.label}
                </Link>
              ) : (
                <span className={`${current} font-medium`} aria-current="page">
                  {item.label}
                </span>
              )}
              {!last ? (
                <ChevronRight
                  className={`h-3.5 w-3.5 ${onDark ? "text-green-100/40" : "text-neutral-400"}`}
                  aria-hidden
                />
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
