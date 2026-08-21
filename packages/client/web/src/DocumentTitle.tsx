import { useEffect, useRef } from 'react'

/** Props for the shell-owned browser title projection. */
export interface DocumentTitleProps {
  /** Durable title of the selected session, or undefined for the product title. */
  title?: string
}

function hostProductTitle(): string {
  if (document.documentElement.dataset.dshHost === 'norma') return 'Norma Harness'
  const bridge = Reflect.get(window, 'dshDesktop') as unknown
  if (typeof bridge === 'object' && bridge !== null && 'productName' in bridge) {
    const productName = Reflect.get(bridge, 'productName')
    if (typeof productName === 'string' && productName.trim() !== '') return productName
  }
  return document.title
}

/**
 * Project the selected durable session title into the browser title and
 * restore the shell's original product title when unmounted.
 * @param props - selected session title projection.
 * @returns no rendered content.
 */
export function DocumentTitle({ title }: DocumentTitleProps): null {
  const original = useRef(hostProductTitle())
  useEffect(() => {
    document.title = title === undefined ? original.current : `${title} — ${original.current}`
    return () => { document.title = original.current }
  }, [title])
  return null
}
