import { PRODUCTS } from '../data/products'
import type { Product } from '../data/types'

/**
 * Mock catalogue API. There's no backend, but the listing is written as if
 * there were one: async, with latency, and able to fail. Add ?catalog=fail
 * to the URL to see the error state.
 */
export async function fetchProducts(signal?: AbortSignal): Promise<Product[]> {
  const shouldFail = new URLSearchParams(window.location.search).get('catalog') === 'fail'
  await new Promise<void>((resolve, reject) => {
    const t = window.setTimeout(resolve, 650)
    signal?.addEventListener('abort', () => {
      window.clearTimeout(t)
      reject(new DOMException('Aborted', 'AbortError'))
    })
  })
  if (shouldFail) throw new Error('The shelf didn’t load.')
  return PRODUCTS
}
