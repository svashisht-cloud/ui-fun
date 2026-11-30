import { createHighlighterCore, type HighlighterCore } from '@shikijs/core'
import { createJavaScriptRegexEngine } from '@shikijs/engine-javascript'

let instance: Promise<HighlighterCore> | null = null

/** Lazily created highlighter with only the langs/theme we need (keeps the bundle small). */
export function getHighlighter() {
  instance ??= createHighlighterCore({
    themes: [import('@shikijs/themes/github-light')],
    langs: [import('@shikijs/langs/html'), import('@shikijs/langs/css'), import('@shikijs/langs/jsx'), import('@shikijs/langs/javascript')],
    engine: createJavaScriptRegexEngine(),
  })
  return instance
}
