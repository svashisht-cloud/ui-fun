import { useState } from 'react'
import type { UIComponent } from '../lib/registry'
import { toJsx } from '../lib/toJsx'
import { useCopy } from '../lib/useCopy'
import { CodeBlock } from './CodeBlock'

type Tab = 'html' | 'css' | 'js' | 'jsx'

export function CodePanel({ component }: { component: UIComponent }) {
  const [tab, setTab] = useState<Tab>('html')
  const copy = useCopy()

  // Scripted components get a JS tab; the JSX tab only makes sense for markup-only ones.
  const tabs: { id: Tab; label: string; code: string; lang: 'html' | 'css' | 'javascript' | 'jsx' }[] = [
    { id: 'html', label: 'HTML', code: component.html, lang: 'html' },
    { id: 'css', label: 'CSS', code: component.css, lang: 'css' },
    component.js
      ? { id: 'js', label: 'JS', code: component.js, lang: 'javascript' }
      : { id: 'jsx', label: 'React JSX', code: toJsx(component.html), lang: 'jsx' },
  ]
  const current = tabs.find((t) => t.id === tab) ?? tabs[0]

  return (
    <section className="code-panel">
      <div className="code-panel__bar">
        <div className="tabs" role="tablist">
          {tabs.map((t) => (
            <button
              key={t.id}
              role="tab"
              aria-selected={current.id === t.id}
              className={`tab ${current.id === t.id ? 'tab--active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="code-panel__actions">
          <button className="btn btn--yellow" onClick={() => copy(current.code, `${current.label} copied!`)}>
            Copy {current.label}
          </button>
        </div>
      </div>
      <CodeBlock code={current.code} lang={current.lang} />
    </section>
  )
}
