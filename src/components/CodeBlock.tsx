import { useEffect, useState } from 'react'
import { getHighlighter } from '../lib/highlighter'

export function CodeBlock({ code, lang }: { code: string; lang: 'html' | 'css' | 'jsx' | 'javascript' }) {
  const [highlighted, setHighlighted] = useState<{ key: string; html: string } | null>(null)
  const key = `${lang}:${code}`

  useEffect(() => {
    let alive = true
    getHighlighter().then((h) => {
      if (alive) setHighlighted({ key, html: h.codeToHtml(code, { lang, theme: 'github-light' }) })
    })
    return () => {
      alive = false
    }
  }, [code, lang, key])

  if (highlighted?.key !== key) {
    return (
      <pre className="code">
        <code>{code}</code>
      </pre>
    )
  }
  return <div className="code" dangerouslySetInnerHTML={{ __html: highlighted.html }} />
}
