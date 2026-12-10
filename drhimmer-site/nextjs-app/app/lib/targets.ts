/**
 * Turns a button target from the content into an address.
 * "page:speaking" is a page on this site, "#form" is the form on the same page, anything else is a full address.
 */
export function resolveTarget(target?: string | null): string {
  if (!target) return "#form";
  if (target === "page:home") return "/";
  if (target.startsWith("page:")) return `/${target.slice(5)}`;
  return target;
}
