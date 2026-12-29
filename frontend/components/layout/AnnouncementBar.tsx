import { contact, foundation } from "@/content/site";

/**
 * Low-priority, factual announcement strip. Contains only verified contact
 * info — no fabricated appeals or deadlines.
 */
export function AnnouncementBar() {
  return (
    <div className="bg-green-800 text-ivory">
      <div className="mx-auto flex max-w-wide items-center justify-center gap-x-6 gap-y-1 px-5 py-2 text-center text-caption">
        <span className="hidden sm:inline text-green-100">
          Serving Nashik since {foundation.servicesSince} · Reg. {foundation.registrationNo}
        </span>
        <span className="hidden sm:inline text-gold-400/40" aria-hidden>
          |
        </span>
        <a
          href={`mailto:${contact.email}`}
          className="font-medium text-ivory underline-offset-4 hover:text-gold-400 hover:underline"
        >
          {contact.email}
        </a>
        <span className="text-gold-400/40" aria-hidden>
          |
        </span>
        <a
          href={contact.phoneHref}
          className="font-medium text-ivory underline-offset-4 hover:text-gold-400 hover:underline"
        >
          {contact.phone}
        </a>
      </div>
    </div>
  );
}
