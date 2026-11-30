import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CodePanel } from '../components/CodePanel'
import { Preview, type PreviewBg } from '../components/Preview'
import { getComponent } from '../lib/registry'

const BGS: PreviewBg[] = ['light', 'dark', 'checker']

export function Detail() {
  const { slug = '' } = useParams()
  const component = getComponent(slug)
  const [bg, setBg] = useState<PreviewBg>('light')

  if (!component) {
    return (
      <div className="empty">
        No component called “{slug}”. <Link to="/">Back to the gallery →</Link>
      </div>
    )
  }

  return (
    <div className="detail">
      <Link to="/" className="back">
        ← All components
      </Link>
      <header className="detail__header">
        <h1 className="detail__title">{component.name}</h1>
        <div className="detail__tags">
          <span className="chip chip--active">{component.category}</span>
          {component.tags.map((t) => (
            <span key={t} className="chip chip--small">
              #{t}
            </span>
          ))}
        </div>
      </header>

      <div className="stage">
        <div className="stage__bar">
          <span className="stage__label">Preview</span>
          <div className="seg">
            {BGS.map((b) => (
              <button key={b} className={`seg__btn ${bg === b ? 'seg__btn--active' : ''}`} onClick={() => setBg(b)}>
                {b}
              </button>
            ))}
          </div>
        </div>
        <Preview
          html={component.html}
          css={component.css}
          js={component.js}
          bg={bg}
          className="stage__preview"
          title={`${component.name} preview`}
        />
      </div>

      <CodePanel component={component} />
    </div>
  )
}
