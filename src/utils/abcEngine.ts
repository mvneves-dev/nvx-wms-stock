import type { AbcClass, InventoryLot, ProductSku } from '../types/wms'

export interface AbcProductResult { productId: string; sku: string; name: string; totalQty: number; totalValue: number; sharePercent: number; cumulativePercent: number; abcClass: AbcClass }
export interface AbcClassSummary { skuCount: number; totalValue: number; stockPercent: number }
export interface AbcCurveResult { products: AbcProductResult[]; summary: Record<AbcClass, AbcClassSummary>; totalValue: number }

export function calculateAbcCurve(products: ProductSku[], lots: InventoryLot[], warehouseId?: string): AbcCurveResult {
  const rows = products.map(product => {
    const totalQty = lots.filter(lot => lot.productId === product.id && (!warehouseId || lot.warehouseId === warehouseId)).reduce((sum, lot) => sum + lot.quantity, 0)
    return { productId: product.id, sku: product.sku, name: product.name, totalQty, totalValue: totalQty * product.unitCost, sharePercent: 0, cumulativePercent: 0, abcClass: 'C' as AbcClass }
  }).sort((a, b) => b.totalValue - a.totalValue || a.sku.localeCompare(b.sku))
  const totalValue = rows.reduce((sum, row) => sum + row.totalValue, 0)
  let cumulative = 0
  for (const row of rows) {
    row.sharePercent = totalValue ? row.totalValue / totalValue * 100 : 0
    cumulative += row.sharePercent
    row.cumulativePercent = cumulative
    row.abcClass = cumulative <= 80 ? 'A' : cumulative <= 95 ? 'B' : 'C'
  }
  const summary: Record<AbcClass, AbcClassSummary> = { A: { skuCount: 0, totalValue: 0, stockPercent: 0 }, B: { skuCount: 0, totalValue: 0, stockPercent: 0 }, C: { skuCount: 0, totalValue: 0, stockPercent: 0 } }
  for (const row of rows) { const group = summary[row.abcClass]; group.skuCount += 1; group.totalValue += row.totalValue }
  for (const group of Object.values(summary)) group.stockPercent = totalValue ? group.totalValue / totalValue * 100 : 0
  return { products: rows, summary, totalValue }
}
