import Link from "next/link";

const groups = [
  { name: "Patients", links: [["Doctors", "/doctors"], ["Fees", "/#fees"], ["How it works", "/#how"], ["Sign in", "/login"]] },
  { name: "Clinic", links: [["About us", "/about"], ["Contact", "/contact"], ["For doctors", "/for-doctors"]] },
  { name: "Rules", links: [["Terms", "/terms"], ["Privacy", "/privacy"], ["Refunds", "/refund-policy"]] },
];

export function SiteFooter() {
  return (
    <footer className="on-navy bg-[#0d2036] pt-13 pb-9 text-[16px] text-on-navy-muted">
      <div className="wrap grid grid-cols-2 gap-x-6 gap-y-7 sm:grid-cols-[1fr_auto_auto_auto] sm:gap-x-[70px]">
        <Link
          href="/"
          className="justify-self-start font-display text-[44px] leading-none font-bold tracking-[-0.03em] text-white max-sm:col-span-full"
        >
          Care.IO
        </Link>
        {groups.map((group) => (
          <nav key={group.name} aria-label={group.name} className="grid content-start gap-1">
            {group.links.map(([label, href]) => (
              <Link key={href} href={href} className="py-1.5 underline-offset-[5px] hover:underline">
                {label}
              </Link>
            ))}
          </nav>
        ))}
        <p className="col-span-full border-t border-navy-line pt-[22px] text-ui">
          This site is still being built. You can’t book a visit here yet. Some photos are stock photos.
        </p>
      </div>
    </footer>
  );
}
