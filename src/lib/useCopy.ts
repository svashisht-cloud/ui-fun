import { useCallback } from 'react'
import { useToast } from '../components/Toast'

export function useCopy() {
  const toast = useToast()
  return useCallback(
    async (text: string, label = 'Copied!') => {
      try {
        await navigator.clipboard.writeText(text)
        toast(label)
      } catch {
        toast('Copy failed — select & copy manually')
      }
    },
    [toast],
  )
}
