import type { InventoryLot, ProductSku, StockMovement, Warehouse } from '../types/wms'

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const dateFormatter = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' })
const dateTimeFormatter = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'UTC' })
export const formatBRL = (value: number): string => brl.format(value)
export const formatDateBR = (value: string): string => dateFormatter.format(new Date(`${value.slice(0, 10)}T12:00:00Z`))
export const formatDateTimeBR = (value: string): string => dateTimeFormatter.format(new Date(value))
export const formatPercent = (value: number, digits = 1): string => `${new Intl.NumberFormat('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value)}%`
export const generateId = (prefix = 'id'): string => `${prefix}-${globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`}`

export interface ProductStockSummary { totalQty: number; reservedQty: number; availableQty: number; lotCount: number; nextExpiryDate?: string }
export function getProductStockSummary(productId: string, lots: InventoryLot[], warehouseId?: string): ProductStockSummary {
  const relevant = lots.filter(lot => lot.productId === productId && (!warehouseId || lot.warehouseId === warehouseId))
  const expiring = relevant.map(lot => lot.expiryDate).filter((date): date is string => Boolean(date) && relevant.some(lot => lot.expiryDate === date && lot.quantity > 0)).sort()
  const totalQty = relevant.reduce((sum, lot) => sum + lot.quantity, 0)
  const reservedQty = relevant.reduce((sum, lot) => sum + lot.reservedQuantity, 0)
  return { totalQty, reservedQty, availableQty: totalQty - reservedQty, lotCount: relevant.length, ...(expiring[0] ? { nextExpiryDate: expiring[0] } : {}) }
}

export interface BelowMinStock { product: ProductSku; availableQty: number }
export interface ExpiringSoonLot { lot: InventoryLot; daysLeft: number }
export interface StockAlerts { outOfStock: ProductSku[]; belowMinStock: BelowMinStock[]; expiredLots: InventoryLot[]; expiringSoonLots: ExpiringSoonLot[] }
export function calculateStockAlerts(products: ProductSku[], lots: InventoryLot[], expiryAlertDays: number, now = new Date()): StockAlerts {
  const today = new Date(now); today.setHours(0, 0, 0, 0)
  const outOfStock: ProductSku[] = []; const belowMinStock: BelowMinStock[] = []
  for (const product of products.filter(item => item.active)) {
    const availableQty = getProductStockSummary(product.id, lots).availableQty
    if (availableQty === 0) outOfStock.push(product)
    else if (availableQty <= product.minStock) belowMinStock.push({ product, availableQty })
  }
  const expiredLots: InventoryLot[] = []; const expiringSoonLots: ExpiringSoonLot[] = []
  for (const lot of lots) {
    if (!lot.expiryDate || lot.quantity <= 0) continue
    const expiry = new Date(`${lot.expiryDate}T00:00:00`)
    const daysLeft = Math.ceil((expiry.getTime() - today.getTime()) / 86_400_000)
    if (daysLeft < 0) expiredLots.push(lot)
    else if (daysLeft <= expiryAlertDays) expiringSoonLots.push({ lot, daysLeft })
  }
  return { outOfStock, belowMinStock, expiredLots, expiringSoonLots }
}

export interface WarehouseOccupancy { warehouseId: string; warehouseCode: string; warehouseName: string; occupiedUnits: number; capacityUnits: number; occupancyPercent: number; inventoryValue: number }
export function calculateWarehouseOccupancy(warehouses: Warehouse[], lots: InventoryLot[], products: ProductSku[] = []): WarehouseOccupancy[] {
  const costs = new Map(products.map(product => [product.id, product.unitCost]))
  return warehouses.map(warehouse => {
    const localLots = lots.filter(lot => lot.warehouseId === warehouse.id)
    const occupiedUnits = localLots.reduce((sum, lot) => sum + lot.quantity, 0)
    return { warehouseId: warehouse.id, warehouseCode: warehouse.code, warehouseName: warehouse.name, occupiedUnits, capacityUnits: warehouse.capacityUnits, occupancyPercent: warehouse.capacityUnits ? occupiedUnits / warehouse.capacityUnits * 100 : 0, inventoryValue: localLots.reduce((sum, lot) => sum + lot.quantity * (costs.get(lot.productId) ?? 0), 0) }
  })
}

export interface MovementDay { date: string; entradas: number; saidas: number }
export function calculateMovementSeries(movements: StockMovement[], daysCount = 14, now = new Date()): MovementDay[] {
  const days = Math.max(1, Math.floor(daysCount)); const totals = new Map<string, MovementDay>()
  for (let offset = days - 1; offset >= 0; offset--) {
    const day = new Date(now); day.setDate(day.getDate() - offset)
    const date = `${day.getFullYear()}-${String(day.getMonth() + 1).padStart(2, '0')}-${String(day.getDate()).padStart(2, '0')}`
    totals.set(date, { date, entradas: 0, saidas: 0 })
  }
  for (const movement of movements) {
    const key = movement.createdAt.slice(0, 10); const day = totals.get(key)
    if (!day) continue
    if (movement.type === 'entrada_nf') day.entradas += movement.quantity
    else if (movement.type === 'saida_picking' || movement.type === 'avaria') day.saidas += movement.quantity
  }
  return [...totals.values()]
}
