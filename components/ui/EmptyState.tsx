import type { ReactNode } from "react";
import { StarMotif } from "@/components/brand/StarMotif";

/** Tasteful empty-content state (used where verified content isn't yet available). */
export function EmptyState({
  icon,
  title,
  body,
  children,
}: {
  icon?: ReactNode;
  title: string;
  body?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 rounded-xl border border-dashed border-gold-300 bg-gold-50/50 px-8 py-14 text-center">
      <span className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-gold-300 bg-ivory text-gold-600">
        {icon ?? <StarMotif className="h-7 w-7" />}
      </span>
      <h3 className="font-display text-h4 text-green-900">{title}</h3>
      {body ? <p className="text-body-sm text-neutral-600">{body}</p> : null}
      {children}
    </div>
  );
}
