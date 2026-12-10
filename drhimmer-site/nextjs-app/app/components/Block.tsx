import { stegaClean } from "next-sanity";

import type { Block as BlockData } from "@/sanity/lib/content";
import { resolveTarget } from "@/app/lib/targets";

/**
 * Draws one block of a page. The blocks and their fields are defined in
 * studio/src/schemaTypes/objects/blocks.ts.
 */

type Props = {
  block: BlockData;
  index: number;
  /** The first form on a page is where "#form" buttons land. */
  firstFormIndex: number;
  /** Slugs of the pages that exist, so a link to an unwritten page can be shown as plain text. */
  pageSlugs: Set<string>;
  isDraft: boolean;
  emailConsent?: string | null;
};

const cx = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(" ");

function ErrorSummary() {
  return (
    <div className="error-summary" data-summary hidden tabIndex={-1} role="alert">
      <h3>Please fix these before sending</h3>
      <ul></ul>
    </div>
  );
}

const DraftFormNote = () => (
  <p className="draft-note" data-draft>Draft: this form does not send your details anywhere yet.</p>
);

export default function Block({ block: b, index, firstFormIndex, pageSlugs, isDraft, emailConsent }: Props) {
  const name = b._type;
  // The stylesheet names blocks with a capital letter: "block-HeroAction".
  const cssName = name[0].toUpperCase() + name.slice(1);
  // The first block's heading is the page's main heading.
  const H = index === 0 ? "h1" : "h2";
  const go = (target?: string) => resolveTarget(stegaClean(target));
  const built = (target?: string) => {
    const t = stegaClean(target);
    return !t || !t.startsWith("page:") || pageSlugs.has(t.slice(5));
  };
  const anchor = index === firstFormIndex ? "form" : undefined;
  const thanks = `/${stegaClean(b.thanks_page)}`;
  const uid = `f${index}`;

  return (
    <section className={`block block-${cssName}`} data-block={cssName}>
      {name === "heroAction" && (() => {
        const centered = stegaClean(b.align) === "center";
        const band = stegaClean(b.backdrop) === "layers";
        return (
          <div className={cx("hero", b.image_url && !centered && "hero-with-image", centered && "hero-center", band && "hero-band")}>
            {band && (
              <svg className="hero-layers" viewBox="0 0 1440 320" preserveAspectRatio="none" aria-hidden="true" focusable="false">
                <path className="l1" d="M0,120 C240,60 480,170 720,120 C960,70 1200,150 1440,100 L1440,320 L0,320 Z" />
                <path className="l2" d="M0,170 C200,130 420,220 700,180 C980,140 1180,210 1440,165 L1440,320 L0,320 Z" />
                <path className="seam" d="M0,170 C200,130 420,220 700,180 C980,140 1180,210 1440,165" />
                <path className="l3" d="M0,225 C260,190 520,260 760,232 C1000,204 1220,262 1440,228 L1440,320 L0,320 Z" />
                <path className="l4" d="M0,275 C300,250 560,300 820,280 C1080,260 1260,300 1440,282 L1440,320 L0,320 Z" />
              </svg>
            )}
            {b.image_url && centered && <img className="hero-portrait" src={b.image_url} alt={stegaClean(b.image_alt) ?? ""} loading="eager" decoding="async" />}
            <div className="hero-text">
              {b.eyebrow && <p className="eyebrow">{b.eyebrow}</p>}
              <H>{b.headline}</H>
              <p className="subhead">{b.subhead}</p>
              {b.action_label && <a className="button button-auto" href={go(b.action_target)}>{b.action_label}</a>}
              {b.reassurance_line && <p className="reassure">{b.reassurance_line}</p>}
            </div>
            {b.image_url && !centered && <img className="hero-image" src={b.image_url} alt={stegaClean(b.image_alt) ?? ""} loading="eager" decoding="async" />}
            {b.paths?.length > 0 && (
              <ul className="hero-paths">
                {b.paths.map((x: any) => (
                  <li key={x._key}>
                    {built(x.link_target)
                      ? <a className="link-card" href={go(x.link_target)}><h2>{x.title}</h2><p>{x.body}</p><span className="go">{x.link_label}</span></a>
                      : <div className="link-card pending"><h2>{x.title}</h2><p>{x.body}</p><span className="go">{x.link_label}</span><span className="pending-note" data-draft>Page not built yet</span></div>}
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })()}

      {name === "optInForm" && (
        <div className="lead-form card" id={anchor}>
          {b.heading && <h2 className="form-heading">{b.heading}</h2>}
          <form noValidate data-lead-form data-thanks={thanks}>
            <ErrorSummary />
            <div className="field" data-field="first_name">
              <label htmlFor={`first_name-${uid}`}>First name</label>
              <input id={`first_name-${uid}`} name="first_name" type="text" autoComplete="given-name" required data-msg="Enter your first name" />
            </div>
            <div className="field" data-field="email">
              <label htmlFor={`email-${uid}`}>Email address</label>
              <input id={`email-${uid}`} name="email" type="email" autoComplete="email" inputMode="email" autoCapitalize="off" spellCheck={false} required data-msg="Enter an email address, like name@example.com" />
            </div>
            <button className="button" type="submit">{b.submit_label}</button>
            {emailConsent && <div className="consent" data-disclosure><p>{emailConsent}</p></div>}
            {isDraft && <DraftFormNote />}
          </form>
        </div>
      )}

      {name === "prose" && (
        <div className="prose">
          <H>{b.heading}</H>
          {b.body?.map((p: string, i: number) => <p key={i}>{p}</p>)}
        </div>
      )}

      {name === "numberedSteps" && (
        <div className="steps">
          <H>{b.heading}</H>
          {b.intro && <p>{b.intro}</p>}
          <ol>
            {b.steps?.map((s: any) => (
              <li key={s._key}>
                <h3>{s.title}{s.duration && <span className="duration">{s.duration}</span>}</h3>
                <p>{s.body}</p>
              </li>
            ))}
          </ol>
          {b.after && <p className="after">{b.after}</p>}
        </div>
      )}

      {name === "keyFacts" && (
        <div className="facts">
          {b.heading && <H>{b.heading}</H>}
          <dl>{b.rows?.map((r: any) => <div key={r._key}><dt>{r.label}</dt><dd>{r.value}</dd></div>)}</dl>
        </div>
      )}

      {name === "feeRows" && (
        <div className="fees">
          <H>{b.heading}</H>
          <dl>
            {b.rows?.map((r: any) => (
              <div key={r._key}><dt>{r.label}</dt><dd><strong>{r.amount}</strong>{r.note && <span className="fee-note">{r.note}</span>}</dd></div>
            ))}
          </dl>
          {b.minimum_line && <p className="minimum">{b.minimum_line}</p>}
          {b.footnote && <p className="small-note" data-disclosure>{b.footnote}</p>}
        </div>
      )}

      {name === "confirmationPanel" && (
        <div className="confirm">
          <H>{b.heading}</H>
          <p>{b.body}</p>
        </div>
      )}

      {name === "points" && (
        <div className={cx("points", b.across && "points-across")}>
          {b.heading && <H>{b.heading}</H>}
          {b.intro && <p className="points-intro">{b.intro}</p>}
          <ul>
            {b.items?.map((x: any) => (
              <li key={x._key}>{x.label && <span className="point-label">{x.label}</span>}<h3>{x.title}</h3>{x.body && <p>{x.body}</p>}</li>
            ))}
          </ul>
        </div>
      )}

      {name === "linkCards" && (
        <div className="link-cards">
          {b.heading && <H>{b.heading}</H>}
          {b.intro && <p className="points-intro">{b.intro}</p>}
          <ul className={`cols-${b.columns ?? 3}`}>
            {b.items?.map((x: any) => (
              <li key={x._key}>
                {built(x.link_target)
                  ? (
                    <a className={cx("link-card", x.cover_url && "has-cover")} href={go(x.link_target)}>
                      {x.cover_url && <img className="card-cover" src={x.cover_url} alt={stegaClean(x.cover_alt) ?? ""} loading="lazy" decoding="async" />}
                      <div className="card-text">{x.label && <span className="point-label">{x.label}</span>}<h3>{x.title}</h3><p>{x.body}</p><span className="go">{x.link_label}</span></div>
                    </a>
                  )
                  : <div className="link-card pending">{x.label && <span className="point-label">{x.label}</span>}<h3>{x.title}</h3><p>{x.body}</p><span className="go">{x.link_label}</span><span className="pending-note" data-draft>Page not built yet</span></div>}
              </li>
            ))}
          </ul>
        </div>
      )}

      {name === "titleList" && (
        <div className="titles">
          <H>{b.heading}</H>
          {b.intro && <p className="points-intro">{b.intro}</p>}
          <ul>
            {b.items?.map((x: any) => (
              <li key={x._key}>
                {x.cover_url && <img className="cover cover-thumb" src={x.cover_url} alt={stegaClean(x.cover_alt) ?? ""} loading="lazy" decoding="async" />}
                <div>
                  {x.group && <span className="title-group">{x.group}</span>}
                  <span className="title-name">{x.title}</span>
                  {x.status && <span className="title-status">{x.status}</span>}
                </div>
              </li>
            ))}
          </ul>
          {b.action_label && b.action_target && (built(b.action_target)
            ? <p className="more"><a href={go(b.action_target)}>{b.action_label}</a></p>
            : <p className="more pending">{b.action_label} <span className="pending-note" data-draft>Page not built yet</span></p>)}
        </div>
      )}

      {name === "inquiryForm" && (
        <div className="lead-form card inquiry" id={anchor}>
          <H className="form-heading">{b.heading}</H>
          {b.intro && <p className="form-intro">{b.intro}</p>}
          <form noValidate data-lead-form data-thanks={thanks}>
            <ErrorSummary />
            {b.fields?.map((f: any) => {
              const field = stegaClean(f.name);
              const kind = stegaClean(f.kind);
              const label = stegaClean(f.label);
              const id = `${field}-${uid}`;
              return (
                <div className="field" data-field={field} key={f._key}>
                  <label htmlFor={id}>{f.label}{f.optional && <span className="hint">Optional</span>}{f.hint && <span className="hint">{f.hint}</span>}</label>
                  {kind === "long"
                    ? <textarea id={id} name={field} rows={5} required={!f.optional} data-msg={`Fill in: ${label}`}></textarea>
                    : <input id={id} name={field} type={kind === "email" ? "email" : "text"}
                        autoComplete={kind === "email" ? "email" : field === "name" ? "name" : field === "organization" ? "organization" : "off"}
                        required={!f.optional} data-msg={kind === "email" ? "Enter an email address, like name@example.com" : `Fill in: ${label}`} />}
                </div>
              );
            })}
            <button className="button" type="submit">{b.submit_label}</button>
            {b.note && <div className="consent" data-disclosure><p>{b.note}</p></div>}
            {isDraft && <DraftFormNote />}
          </form>
        </div>
      )}

      {name === "actionBand" && (
        <div className="band">
          {b.line && <p className="band-line">{b.line}</p>}
          <a className="button button-auto" href={go(b.action_target)}>{b.action_label}</a>
        </div>
      )}

      {/* Notes about what is still needed. Shown only while the site is a draft. */}
      {isDraft && b.missing?.map((item: string, i: number) => <p className="missing" data-draft key={i}>Still needed: {item}</p>)}
    </section>
  );
}
