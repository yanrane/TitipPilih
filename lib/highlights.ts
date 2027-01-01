/**
 * Three products with the most different categories and brands (first word of the title).
 * Ties keep the input order, so newer products win.
 */
// ponytail: tries every trio, O(n³). Callers cap the input; go greedy if that cap grows a lot.
export function pickDiverseTrio<T extends { title: string; category: string }>(products: T[]): T[] {
  const variety = (trio: T[]) =>
    new Set(trio.map((p) => p.category)).size +
    new Set(trio.map((p) => p.title.split(' ')[0].toLowerCase())).size

  let best = products.slice(0, 3)
  products.forEach((a, i) =>
    products.slice(i + 1).forEach((b, j) =>
      products.slice(i + j + 2).forEach((c) => {
        if (variety([a, b, c]) > variety(best)) best = [a, b, c]
      }),
    ),
  )
  return best
}
