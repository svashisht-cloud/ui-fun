/**
 * Auto-discovers every component folder in src/library.
 * Each folder needs: markup.html, style.css, meta.json
 * Optional: script.js (component then previews in a sandboxed iframe)
 * Optional: prompt.md (an AI prompt to build something similar; shown as "Copy prompt")
 * Adding a component = adding a folder. No registration code.
 */
export interface Meta {
  name: string
  category: string
  tags?: string[]
  isNew?: boolean
}

export interface UIComponent extends Meta {
  slug: string
  html: string
  css: string
  js?: string
  prompt?: string
  tags: string[]
}

const htmlFiles = import.meta.glob<string>('../library/*/markup.html', {
  query: '?raw',
  import: 'default',
  eager: true,
})
const cssFiles = import.meta.glob<string>('../library/*/style.css', {
  query: '?raw',
  import: 'default',
  eager: true,
})
const jsFiles = import.meta.glob<string>('../library/*/script.js', {
  query: '?raw',
  import: 'default',
  eager: true,
})
const promptFiles = import.meta.glob<string>('../library/*/prompt.md', {
  query: '?raw',
  import: 'default',
  eager: true,
})
const metaFiles = import.meta.glob<Meta>('../library/*/meta.json', {
  import: 'default',
  eager: true,
})

const slugOf = (path: string) => path.split('/').at(-2)!

export const components: UIComponent[] = Object.entries(metaFiles)
  .map(([path, meta]) => {
    const slug = slugOf(path)
    const dir = `../library/${slug}`
    return {
      ...meta,
      tags: meta.tags ?? [],
      slug,
      html: (htmlFiles[`${dir}/markup.html`] ?? '').trim(),
      css: (cssFiles[`${dir}/style.css`] ?? '').trim(),
      js: jsFiles[`${dir}/script.js`]?.trim(),
      prompt: promptFiles[`${dir}/prompt.md`]?.trim(),
    }
  })
  .sort((a, b) => a.name.localeCompare(b.name))

export const categories: string[] = [...new Set(components.map((c) => c.category))].sort()

export const getComponent = (slug: string) => components.find((c) => c.slug === slug)
