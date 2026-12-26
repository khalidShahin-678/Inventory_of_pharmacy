import { useEffect, useRef } from 'react'

/** أقصى فرق بين حرف والتاني عشان نعتبره سكانر (السكانر بيكتب أسرع بكتير من الإنسان). */
const MAX_GAP_MS = 30
/** أقل طول باركود مقبول. */
const MIN_LENGTH = 4

/**
 * بيسمع لضربات الكيبورد على مستوى الصفحة كلها، ولو الحروف جت ورا بعضها بسرعة
 * (زي ما السكانر بيكتب) وبعدها Enter، بينادي onScan بالباركود.
 */
export function useBarcodeScan(onScan: (code: string) => void) {
  const handler = useRef(onScan)
  handler.current = onScan

  useEffect(() => {
    let buffer = ''
    let lastKey = 0

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return

      if (event.key === 'Enter') {
        const code = buffer.trim()
        const wasFast = lastKey > 0 && Date.now() - lastKey <= MAX_GAP_MS * 4
        buffer = ''
        if (code.length >= MIN_LENGTH && wasFast) {
          event.preventDefault()
          event.stopPropagation()
          handler.current(code)
        }
        return
      }

      if (event.key.length !== 1) return

      const now = Date.now()
      buffer = now - lastKey <= MAX_GAP_MS ? buffer + event.key : event.key
      lastKey = now
    }

    window.addEventListener('keydown', onKeyDown, true)
    return () => window.removeEventListener('keydown', onKeyDown, true)
  }, [])
}
