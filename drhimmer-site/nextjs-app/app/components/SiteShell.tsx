import { stegaClean } from "next-sanity";

import Block from "@/app/components/Block";
import FormBehavior from "@/app/components/FormBehavior";
import NotesToggle from "@/app/components/NotesToggle";
import { resolveTarget } from "@/app/lib/targets";
import { getPageSlugs, getSettings, type PageContent } from "@/sanity/lib/content";

const FORM_BLOCKS = ["optInForm", "inquiryForm"];

/**
 * Draws a whole page: the draft bar, the name and menu, the page's blocks, and the footer.
 * Links are plain <a> tags on purpose: a full page load is what lets pages slide sideways
 * (see the script in app/layout.tsx and "view-transition" in globals.css).
 */
export default async function SiteShell({ page }: { page: PageContent }) {
  const [settings, slugs] = await Promise.all([getSettings(), getPageSlugs()]);
  const pageSlugs = new Set(slugs);
  const slug = stegaClean(page.slug);
  const isHome = slug === "home";
  const isDraft = stegaClean(settings.status) !== "approved";
  const openItems = [...(settings.openItems ?? []), ...(page.openItems ?? [])];
  const menu = settings.menu ?? [];
  const footerLinks = settings.footerLinks ?? [];
  const headerAction = settings.headerAction?.label ? settings.headerAction : null;
  const pageType = stegaClean(page.pageType);
  const blocks = page.blocks ?? [];
  const firstFormIndex = blocks.findIndex((b) => FORM_BLOCKS.includes(b._type));

  return (
    <div className="site" data-page={slug}>
      {isDraft && (
        <aside className="draft" aria-label="Draft notice" data-draft>
          <div className="wrap">
            <NotesToggle />
            <details>
              <summary>Draft. Not approved for publication. {openItems.length} open items.</summary>
              <ul>{openItems.map((item, i) => <li key={i}>{item}</li>)}</ul>
            </details>
          </div>
        </aside>
      )}

      <header className="wrap masthead">
        {isHome
          ? <span className="firm firm-home" aria-current="page">{settings.name}</span>
          : (
            <a className="firm firm-home firm-back" href="/" aria-label={`${stegaClean(settings.name)}, back to the home page`}>
              <span className="firm-arrow" aria-hidden="true">&larr;</span>
              <span className="firm-name">{settings.name}</span>
              <span className="firm-hint">Home</span>
            </a>
          )}
        {headerAction && (
          <a className="masthead-phone" href={stegaClean(headerAction.target) === "#form" && !isHome ? "/#form" : resolveTarget(stegaClean(headerAction.target))}>
            {headerAction.label}
          </a>
        )}
      </header>

      {menu.length > 0 && (
        <nav className="wrap site-menu" aria-label="Main">
          <ul>
            {menu.map((m) => {
              const target = stegaClean(m.target);
              const built = !target.startsWith("page:") || pageSlugs.has(target.slice(5));
              return (
                <li key={m._key}>
                  {built
                    ? <a href={resolveTarget(target)} aria-current={target === `page:${slug}` ? "page" : undefined}>{m.label}</a>
                    : <span className="pending" title="Page not built yet">{m.label}</span>}
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      <main className="wrap" id="main-content">
        <div className={`page page-${pageType} template-${pageType === "home" ? "H1" : pageType === "info" ? "I1" : "T1"}${pageType === "thank-you" ? "" : " page-hub"}`}>
          {blocks.map((b, i) => (
            <Block key={b._key} block={b} index={i} firstFormIndex={firstFormIndex} pageSlugs={pageSlugs} isDraft={isDraft} emailConsent={settings.emailConsent} />
          ))}
        </div>
      </main>

      <footer className="site-footer" data-disclosures>
        <div className="wrap">
          <div className="disclosure-text">
            {settings.footerText?.map((p, i) => <p key={i}>{p}</p>)}
            <p className="legal">&copy; {new Date().getFullYear()} {settings.legalName}</p>
          </div>
          {footerLinks.length > 0 && (
            <ul className="footer-links">
              {footerLinks.map((l) => <li key={l._key}><a href={stegaClean(l.href)}>{l.label}</a>{l.note && <span>{l.note}</span>}</li>)}
            </ul>
          )}
        </div>
      </footer>
      <FormBehavior />
    </div>
  );
}
