import { useEffect, useRef } from 'react'

export type PreviewBg = 'light' | 'dark' | 'checker'

interface Props {
  html: string
  css: string
  js?: string
  bg?: PreviewBg
  className?: string
  title?: string
}

/**
 * Renders the component's exact HTML + CSS in isolation, so its styles never
 * leak into the app (and vice versa). What you see is exactly what you copy.
 *
 * - CSS-only components -> Shadow DOM (cheap, no extra document)
 * - Components with a script -> sandboxed iframe (scripts run in their own
 *   document, and leaving the page tears down listeners / animation loops)
 */
export function Preview({ html, css, js, bg = 'light', className = '', title = 'Component preview' }: Props) {
  const hostRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host || js) return
    registerProperties(css)
    const root = host.shadowRoot ?? host.attachShadow({ mode: 'open' })
    root.innerHTML = `<style>
      :host { all: initial; display: grid; place-items: center; width: 100%; height: 100%; }
      .__stage { display: grid; place-items: center; padding: 16px; }
    </style><style>${css}</style><div class="__stage">${html}</div>`
  }, [html, css, js])

  if (js) {
    return (
      <div className={`preview preview--${bg} ${className}`}>
        <iframe
          className="preview__frame"
          title={title}
          sandbox="allow-scripts"
          loading="lazy"
          srcDoc={frameDoc(html, css, js)}
        />
      </div>
    )
  }

  return <div ref={hostRef} className={`preview preview--${bg} ${className}`} />
}

/**
 * Browsers ignore `@property` rules inside a shadow root, so components that
 * animate registered custom properties (countdowns, flicker, ...) would freeze.
 * Hoist those rules into one document-level <style>, once per property name.
 * (Copied snippets don't need this: on a normal page they work as written.)
 */
const PROPERTY_RULE = /@property\s+(--[\w-]+)\s*\{[^}]*\}/g
const registered = new Set<string>()

function registerProperties(css: string) {
  const rules: string[] = []
  for (const match of css.matchAll(PROPERTY_RULE)) {
    if (registered.has(match[1])) continue
    registered.add(match[1])
    rules.push(match[0])
  }
  if (!rules.length) return
  let sheet = document.getElementById('preview-properties')
  if (!sheet) {
    sheet = document.createElement('style')
    sheet.id = 'preview-properties'
    document.head.appendChild(sheet)
  }
  sheet.textContent += rules.join('\n') + '\n'
}

const frameDoc = (html: string, css: string, js: string) => `<!doctype html>
<html><head><meta charset="utf-8">
<style>html,body{margin:0;height:100%;background:transparent}body{display:grid;place-items:center;overflow:hidden}</style>
<style>${css}</style>
</head><body>${html}<script>${js.replace(/<\/script/gi, '<\\/script')}</script></body></html>`
