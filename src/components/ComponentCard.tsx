import { Link } from 'react-router-dom'
import type { UIComponent } from '../lib/registry'
import { useCopy } from '../lib/useCopy'
import { Preview } from './Preview'

const ACCENTS = ['yellow', 'pink', 'blue', 'green'] as const

/**
 * The whole card opens the component's detail page. The title is a real link
 * stretched over the card (cmd/ctrl-click, middle-click and keyboard all work);
 * the mini preview is `inert` so clicks fall through to it. "Copy prompt" sits
 * above the stretched link, so it copies instead of navigating.
 */
export function ComponentCard({ component, index }: { component: UIComponent; index: number }) {
  const accent = ACCENTS[index % ACCENTS.length]
  const copy = useCopy()

  return (
    <article className={`card card--${accent}`}>
      {component.isNew && <span className="sticker">NEW!</span>}
      <div className="card__preview" inert>
        <Preview html={component.html} css={component.css} js={component.js} title={`${component.name} preview`} />
      </div>
      <div className="card__body">
        <h3 className="card__title" title={component.name}>
          <Link to={`/c/${component.slug}`} className="card__link">
            {component.name}
          </Link>
        </h3>
        <div className="card__meta">
          <span className="chip chip--small">{component.category}</span>
          {component.js && <span className="chip chip--small chip--js">+ JS</span>}
        </div>
        <div className="card__actions">
          {component.prompt && (
            <button
              type="button"
              className="btn btn--small card__prompt"
              onClick={() => copy(component.prompt!, 'Prompt copied! Paste it into your AI assistant ✨')}
            >
              Copy prompt
            </button>
          )}
          <span className="card__cta" aria-hidden="true">
            View code →
          </span>
        </div>
      </div>
    </article>
  )
}
