/** Minimal HTML -> JSX conversion for snippet display (class/for + self-closing voids). */
const VOID = /<(input|img|br|hr|meta|link|source|area|col|embed|track|wbr)(\s[^<>]*?)?\s*\/?>/gi

export function toJsx(html: string): string {
  return html
    .replace(/\sclass=/g, ' className=')
    .replace(/\sfor=/g, ' htmlFor=')
    .replace(/<!--([\s\S]*?)-->/g, '{/*$1*/}')
    .replace(VOID, (_m, tag: string, attrs = '') => `<${tag}${attrs.replace(/\s*\/$/, '')} />`)
}
