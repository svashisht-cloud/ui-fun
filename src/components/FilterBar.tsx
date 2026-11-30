interface Props {
  categories: string[]
  active: string | null
  onCategory: (c: string | null) => void
  query: string
  onQuery: (q: string) => void
}

export function FilterBar({ categories, active, onCategory, query, onQuery }: Props) {
  return (
    <div className="filter-bar">
      <input
        className="search"
        type="search"
        placeholder="Search buttons, loaders, glitch…"
        value={query}
        onChange={(e) => onQuery(e.target.value)}
        aria-label="Search components"
      />
      <div className="chips">
        <button className={`chip ${active === null ? 'chip--active' : ''}`} onClick={() => onCategory(null)}>
          All
        </button>
        {categories.map((c) => (
          <button key={c} className={`chip ${active === c ? 'chip--active' : ''}`} onClick={() => onCategory(c)}>
            {c}
          </button>
        ))}
      </div>
    </div>
  )
}
