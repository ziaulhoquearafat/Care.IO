import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

/** Header and footer for every public page. A page that opens on navy marks that section with data-hero. */
export function SiteFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="fixed top-3 left-3 z-50 -translate-y-20 rounded-control bg-white px-[18px] py-3 text-[#0d2036] focus:translate-y-0"
      >
        Skip to the page
      </a>
      <SiteHeader />
      <main id="main" tabIndex={-1} className="flex-1 overflow-x-clip outline-none">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
