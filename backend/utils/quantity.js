export const MAX_LINE_QUANTITY = 99;

export function mergeProductQuantities(items) {
  const merged = new Map();
  for (const { productId, quantity } of items) {
    merged.set(productId, (merged.get(productId) || 0) + quantity);
  }
  const overLimitProductId = [...merged].find(([, quantity]) => quantity > MAX_LINE_QUANTITY)?.[0] || null;
  return { merged, overLimitProductId };
}
