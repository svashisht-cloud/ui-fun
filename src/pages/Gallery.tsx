import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ComponentCard } from '../components/ComponentCard'
import { FilterBar } from '../components/FilterBar'
import { categories, components } from '../lib/registry'

export function Gallery() {
  const [params, setParams] = useSearchParams()
  const category = params.get('cat')
  const query = params.get('q') ?? ''

  const update = (key: string, value: string | null) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return components.filter((c) => {
      if (category && c.category !== category) return false
      if (!q) return true
      return [c.name, c.category, ...c.tags].some((s) => s.toLowerCase().includes(q))
    })
  }, [category, query])

  return (
    <>
      <section className="hero">
        <h1 className="hero__title">
          Fun UI bits.
          <br />
          <span className="highlight">Copy. Paste. Done.</span>
        </h1>
        <p className="hero__sub">
          Plain HTML + CSS components. No frameworks, no build step — they work anywhere.
        </p>
      </section>

      <FilterBar
        categories={categories}
        active={category}
        onCategory={(c) => update('cat', c)}
        query={query}
        onQuery={(q) => update('q', q)}
      />

      {results.length ? (
        <div className="grid">
          {results.map((c, i) => (
            <ComponentCard key={c.slug} component={c} index={i} />
          ))}
        </div>
      ) : (
        <div className="empty">Nothing matches “{query}”. Try another word ✌️</div>
      )}
    </>
  )
}
