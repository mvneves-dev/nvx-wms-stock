import { useSyncExternalStore } from 'react'
import { seedData } from '../data/seedData'
import type { InventoryCount, InventoryLot, Permission, PickingOrder, ProductSku, StockMovement, UserRole, Warehouse, WmsState } from '../types/wms'
import { generateId } from '../utils/wmsMetrics'

const STORAGE_KEY = 'nvx-wms-stock-v1'
const permissions: Record<UserRole, readonly Permission[]> = {
  warehouse_manager: ['view_all_warehouses', 'view_costs', 'view_abc', 'manage_products', 'manage_warehouses', 'manage_stock', 'manage_picking', 'manage_counts', 'approve_adjustments', 'export_csv', 'manage_backup'],
  operator: ['manage_stock', 'manage_picking', 'manage_counts'],
  auditor: ['view_all_warehouses', 'view_costs', 'view_abc', 'export_csv'],
}
const cloneSeed = (): WmsState => structuredClone(seedData)
const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null
function isWmsState(value: unknown): value is WmsState {
  if (!isRecord(value) || !isRecord(value.company)) return false
  const validRole = value.activeRole === 'warehouse_manager' || value.activeRole === 'operator' || value.activeRole === 'auditor'
  const validWarehouseScope = value.activeWarehouseId === 'all' ? value.activeRole !== 'operator' : Array.isArray(value.warehouses) && value.warehouses.some(warehouse => isRecord(warehouse) && warehouse.id === value.activeWarehouseId)
  return typeof value.company.name === 'string' && typeof value.company.cnpj === 'string' && typeof value.company.email === 'string' && typeof value.company.phone === 'string' && typeof value.company.expiryAlertDays === 'number'
    && validRole && typeof value.activeWarehouseId === 'string' && validWarehouseScope
    && Array.isArray(value.warehouses) && Array.isArray(value.products) && Array.isArray(value.lots) && Array.isArray(value.movements) && Array.isArray(value.pickingOrders) && Array.isArray(value.inventoryCounts)
}
function readState(): WmsState {
  try { const raw = globalThis.localStorage?.getItem(STORAGE_KEY); if (raw) { const parsed: unknown = JSON.parse(raw); if (isWmsState(parsed)) return parsed } } catch { /* Storage indisponível ou backup inválido: inicia com a carga padrão. */ }
  return cloneSeed()
}

type Listener = () => void
let state = readState()
const listeners = new Set<Listener>()
let snapshot: WmsStoreSnapshot
const emit = (): void => { snapshot = Object.assign({}, state, actions); try { globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(state)) } catch { /* O estado em memória segue disponível sem persistência. */ } listeners.forEach(listener => listener()) }
const update = (mutator: (draft: WmsState) => void): void => { const draft = structuredClone(state); mutator(draft); state = draft; emit() }
const assertPermission = (permission: Permission): void => { if (!permissions[state.activeRole].includes(permission)) throw new Error('Perfil sem permissão para esta operação.') }
const assertWarehouseScope = (warehouseId: string): void => { if (state.activeRole === 'operator' && warehouseId !== state.activeWarehouseId) throw new Error('Operação permitida somente no depósito ativo.') }
const assertQty = (quantity: number): void => { if (!Number.isFinite(quantity) || quantity <= 0) throw new Error('Informe uma quantidade maior que zero.') }
const getProduct = (productId: string): ProductSku => { const product = state.products.find(item => item.id === productId); if (!product) throw new Error('SKU não encontrado.'); return product }
const getLot = (lotId: string): InventoryLot => { const lot = state.lots.find(item => item.id === lotId); if (!lot) throw new Error('Lote não encontrado.'); return lot }
const makeMovement = (input: Omit<StockMovement, 'id' | 'code' | 'createdAt' | 'operatorName'>): StockMovement => ({ ...input, id: generateId('mov'), code: `MOV-${Date.now().toString().slice(-8)}`, createdAt: new Date().toISOString(), operatorName: state.activeRole === 'operator' ? 'Operador de Armazém' : state.activeRole === 'auditor' ? 'Auditor de Estoque' : 'Gerente de Logística' })

export interface EntryInput { productId: string; warehouseId: string; quantity: number; lotCode: string; binLocation: string; documentRef: string; receivedAt?: string; expiryDate?: string; notes?: string }
export interface ExitInput { lotId: string; quantity: number; documentRef: string; type?: 'saida_picking' | 'avaria'; notes?: string }
export interface TransferInput { lotId: string; destinationWarehouseId: string; quantity: number; destinationBinLocation: string; documentRef: string; notes?: string }
export interface NewPickingOrder extends Omit<PickingOrder, 'id' | 'code' | 'createdAt' | 'status'> {}
export interface NewInventoryCount extends Omit<InventoryCount, 'id' | 'code' | 'createdAt' | 'status' | 'systemQty' | 'divergence'> { countedQty: number }
export interface WmsStoreActions {
  setActiveRole(role: UserRole): void; setActiveWarehouseId(warehouseId: string): void; can(permission: Permission): boolean
  createProduct(product: ProductSku): void; updateProduct(productId: string, changes: Partial<ProductSku>): void; deleteProduct(productId: string): void
  createWarehouse(warehouse: Warehouse): void; updateWarehouse(warehouseId: string, changes: Partial<Warehouse>): void; deleteWarehouse(warehouseId: string): void
  registerStockEntry(input: EntryInput): StockMovement; registerStockExit(input: ExitInput): StockMovement; transferBetweenWarehouses(input: TransferInput): StockMovement
  createPickingOrder(input: NewPickingOrder): PickingOrder; advancePickingOrder(orderId: string): void; cancelPickingOrder(orderId: string): void
  setPickingItemPickedQty(orderId: string, lotId: string, pickedQty: number): void
  createInventoryCount(input: NewInventoryCount): InventoryCount; applyInventoryAdjustment(countId: string): StockMovement
  updateCompany(changes: Partial<WmsState['company']>): void; exportBackup(): string; importBackup(json: string): void; restoreSeed(): void
}
export interface WmsStoreSnapshot extends WmsState, WmsStoreActions {}

const actions: WmsStoreActions = {
  setActiveRole(role) { const activeExists = state.warehouses.some(item => item.id === state.activeWarehouseId); state = { ...state, activeRole: role, ...(role === 'operator' && (state.activeWarehouseId === 'all' || !activeExists) ? { activeWarehouseId: state.warehouses[0]?.id ?? '' } : {}) }; emit() },
  setActiveWarehouseId(warehouseId) { if (warehouseId !== 'all' && !state.warehouses.some(item => item.id === warehouseId)) throw new Error('Depósito não encontrado.'); if (state.activeRole === 'operator' && warehouseId === 'all') throw new Error('Operador deve atuar em um depósito ativo.'); state = { ...state, activeWarehouseId: warehouseId }; emit() },
  can(permission) { return permissions[state.activeRole].includes(permission) },
  createProduct(product) { assertPermission('manage_products'); if (state.products.some(item => item.sku === product.sku || item.ean === product.ean)) throw new Error('SKU ou EAN já cadastrado.'); update(draft => { draft.products.push(product) }) },
  updateProduct(productId, changes) { assertPermission('manage_products'); update(draft => { const index = draft.products.findIndex(item => item.id === productId); if (index < 0) throw new Error('SKU não encontrado.'); draft.products[index] = { ...draft.products[index], ...changes, id: productId } }) },
  deleteProduct(productId) { assertPermission('manage_products'); if (state.lots.some(item => item.productId === productId)) throw new Error('SKU com lote vinculado não pode ser removido.'); update(draft => { draft.products = draft.products.filter(item => item.id !== productId) }) },
  createWarehouse(warehouse) { assertPermission('manage_warehouses'); if (state.warehouses.some(item => item.code === warehouse.code)) throw new Error('Código de depósito já cadastrado.'); update(draft => { draft.warehouses.push(warehouse) }) },
  updateWarehouse(warehouseId, changes) { assertPermission('manage_warehouses'); update(draft => { const index = draft.warehouses.findIndex(item => item.id === warehouseId); if (index < 0) throw new Error('Depósito não encontrado.'); draft.warehouses[index] = { ...draft.warehouses[index], ...changes, id: warehouseId } }) },
  deleteWarehouse(warehouseId) { assertPermission('manage_warehouses'); if (state.lots.some(item => item.warehouseId === warehouseId)) throw new Error('Depósito com lote vinculado não pode ser removido.'); update(draft => { draft.warehouses = draft.warehouses.filter(item => item.id !== warehouseId); if (draft.activeWarehouseId === warehouseId) draft.activeWarehouseId = 'all' }) },
  registerStockEntry(input) {
    assertPermission('manage_stock'); assertWarehouseScope(input.warehouseId); assertQty(input.quantity); getProduct(input.productId)
    if (!state.warehouses.some(item => item.id === input.warehouseId)) throw new Error('Depósito não encontrado.')
    let movement: StockMovement | undefined
    update(draft => { let lot = draft.lots.find(item => item.productId === input.productId && item.warehouseId === input.warehouseId && item.lotCode === input.lotCode && item.binLocation === input.binLocation)
      const previousQty = lot?.quantity ?? 0
      if (lot) { lot.quantity += input.quantity; if (input.expiryDate) lot.expiryDate = input.expiryDate }
      else { lot = { id: generateId('lot'), productId: input.productId, warehouseId: input.warehouseId, lotCode: input.lotCode, binLocation: input.binLocation, quantity: input.quantity, reservedQuantity: 0, receivedAt: input.receivedAt ?? new Date().toISOString().slice(0, 10), ...(input.expiryDate ? { expiryDate: input.expiryDate } : {}) }; draft.lots.push(lot) }
      movement = makeMovement({ type: 'entrada_nf', productId: input.productId, lotId: lot.id, warehouseId: input.warehouseId, quantity: input.quantity, previousQty, newQty: lot.quantity, unitCost: getProduct(input.productId).unitCost, documentRef: input.documentRef, ...(input.notes ? { notes: input.notes } : {}) }); draft.movements.unshift(movement)
    }); return movement!
  },
  registerStockExit(input) {
    assertPermission('manage_stock'); assertQty(input.quantity); const current = getLot(input.lotId); assertWarehouseScope(current.warehouseId)
    if (current.quantity - current.reservedQuantity < input.quantity) throw new Error('Saldo disponível insuficiente no lote.')
    let movement: StockMovement | undefined
    update(draft => { const lot = draft.lots.find(item => item.id === input.lotId)!; const previousQty = lot.quantity; lot.quantity -= input.quantity; movement = makeMovement({ type: input.type ?? 'saida_picking', productId: lot.productId, lotId: lot.id, warehouseId: lot.warehouseId, quantity: input.quantity, previousQty, newQty: lot.quantity, unitCost: getProduct(lot.productId).unitCost, documentRef: input.documentRef, ...(input.notes ? { notes: input.notes } : {}) }); draft.movements.unshift(movement) }); return movement!
  },
  transferBetweenWarehouses(input) {
    assertPermission('manage_stock'); assertQty(input.quantity); const source = getLot(input.lotId); assertWarehouseScope(source.warehouseId)
    if (source.warehouseId === input.destinationWarehouseId) throw new Error('Origem e destino devem ser depósitos diferentes.')
    if (!state.warehouses.some(item => item.id === input.destinationWarehouseId)) throw new Error('Depósito de destino não encontrado.')
    if (source.quantity - source.reservedQuantity < input.quantity) throw new Error('Saldo disponível insuficiente no lote de origem.')
    let movement: StockMovement | undefined
    update(draft => { const origin = draft.lots.find(item => item.id === input.lotId)!; const previousQty = origin.quantity; origin.quantity -= input.quantity
      let destination = draft.lots.find(item => item.warehouseId === input.destinationWarehouseId && item.productId === origin.productId && item.lotCode === origin.lotCode && item.binLocation === input.destinationBinLocation)
      if (destination) destination.quantity += input.quantity
      else { destination = { ...origin, id: generateId('lot'), warehouseId: input.destinationWarehouseId, binLocation: input.destinationBinLocation, quantity: input.quantity, reservedQuantity: 0, receivedAt: new Date().toISOString().slice(0, 10) }; draft.lots.push(destination) }
      movement = makeMovement({ type: 'transferencia', productId: origin.productId, lotId: origin.id, warehouseId: origin.warehouseId, destinationWarehouseId: input.destinationWarehouseId, quantity: input.quantity, previousQty, newQty: origin.quantity, unitCost: getProduct(origin.productId).unitCost, documentRef: input.documentRef, ...(input.notes ? { notes: input.notes } : {}) }); draft.movements.unshift(movement)
    }); return movement!
  },
  createPickingOrder(input) {
    assertPermission('manage_picking'); assertWarehouseScope(input.warehouseId)
    if (!input.items.length) throw new Error('Inclua ao menos um item no pedido.')
    const requestedByLot = new Map<string, number>()
    for (const item of input.items) { assertQty(item.requestedQty); const lot = getLot(item.lotId); const expired = lot.expiryDate ? new Date(`${lot.expiryDate}T00:00:00`) < new Date(new Date().toDateString()) : false; if (expired || lot.warehouseId !== input.warehouseId || lot.productId !== item.productId) throw new Error('Lote vencido ou incompatível com o SKU e depósito selecionados.'); requestedByLot.set(lot.id, (requestedByLot.get(lot.id) ?? 0) + item.requestedQty) }
    for (const [id, requestedQty] of requestedByLot) { const lot = getLot(id); if (lot.quantity - lot.reservedQuantity < requestedQty) throw new Error('Saldo insuficiente para reservar todos os itens do pedido.') }
    const order: PickingOrder = { ...input, items: input.items.map(item => ({ ...item, pickedQty: 0 })), id: generateId('pick'), code: `SEP-${new Date().getFullYear()}-${String(Date.now()).slice(-5)}`, status: 'pendente', createdAt: new Date().toISOString() }
    update(draft => { for (const item of order.items) draft.lots.find(lot => lot.id === item.lotId)!.reservedQuantity += item.requestedQty; draft.pickingOrders.unshift(order) }); return order
  },
  advancePickingOrder(orderId) {
    assertPermission('manage_picking'); const order = state.pickingOrders.find(item => item.id === orderId); if (!order) throw new Error('Pedido de separação não encontrado.'); assertWarehouseScope(order.warehouseId)
    const next = ({ pendente: 'em_separacao', em_separacao: 'conferido', conferido: 'expedido' } as const)[order.status as 'pendente' | 'em_separacao' | 'conferido']
    if (!next || (order.status !== 'pendente' && order.status !== 'em_separacao' && order.status !== 'conferido')) throw new Error('Pedido não pode avançar a partir do status atual.')
    if (order.status === 'em_separacao' && order.items.some(item => item.pickedQty !== item.requestedQty)) throw new Error('Conclua a separação de todos os itens antes de marcar como conferido.')
    if (next === 'expedido') {
      const created: StockMovement[] = []
      update(draft => { const currentOrder = draft.pickingOrders.find(item => item.id === orderId)!; for (const item of currentOrder.items) { const lot = draft.lots.find(entry => entry.id === item.lotId)!; if (lot.quantity < item.requestedQty || lot.reservedQuantity < item.requestedQty) throw new Error('Saldo reservado insuficiente para expedição.'); const previousQty = lot.quantity; lot.quantity -= item.requestedQty; lot.reservedQuantity -= item.requestedQty; created.push(makeMovement({ type: 'saida_picking', productId: item.productId, lotId: item.lotId, warehouseId: lot.warehouseId, quantity: item.requestedQty, previousQty, newQty: lot.quantity, unitCost: getProduct(item.productId).unitCost, documentRef: currentOrder.code })) } currentOrder.items.forEach(item => { item.pickedQty = item.requestedQty }); currentOrder.status = 'expedido'; currentOrder.dispatchedAt = new Date().toISOString(); draft.movements.unshift(...created) })
    } else update(draft => { draft.pickingOrders.find(item => item.id === orderId)!.status = next })
  },
  setPickingItemPickedQty(orderId, lotId, pickedQty) { assertPermission('manage_picking'); const order = state.pickingOrders.find(item => item.id === orderId); if (!order) throw new Error('Pedido de separação não encontrado.'); assertWarehouseScope(order.warehouseId); if (order.status !== 'em_separacao') throw new Error('A quantidade separada só pode ser alterada durante a separação.'); const item = order.items.find(entry => entry.lotId === lotId); if (!item) throw new Error('Item não encontrado no pedido.'); if (!Number.isInteger(pickedQty) || pickedQty < 0 || pickedQty > item.requestedQty) throw new Error('A quantidade separada deve estar entre zero e a quantidade solicitada.'); update(draft => { draft.pickingOrders.find(entry => entry.id === orderId)!.items.find(entry => entry.lotId === lotId)!.pickedQty = pickedQty }) },
  cancelPickingOrder(orderId) { assertPermission('manage_picking'); const order = state.pickingOrders.find(item => item.id === orderId); if (!order) throw new Error('Pedido de separação não encontrado.'); assertWarehouseScope(order.warehouseId); if (order.status === 'expedido' || order.status === 'cancelado') throw new Error('Pedido expedido ou cancelado não pode ser cancelado novamente.'); update(draft => { const current = draft.pickingOrders.find(item => item.id === orderId)!; for (const item of current.items) { const lot = draft.lots.find(entry => entry.id === item.lotId); if (lot) lot.reservedQuantity = Math.max(0, lot.reservedQuantity - item.requestedQty) } current.status = 'cancelado' }) },
  createInventoryCount(input) { assertPermission('manage_counts'); assertWarehouseScope(input.warehouseId); const lot = getLot(input.lotId); if (lot.warehouseId !== input.warehouseId || lot.productId !== input.productId) throw new Error('Lote incompatível com o SKU ou depósito informado.'); if (!Number.isFinite(input.countedQty) || input.countedQty < 0) throw new Error('Informe uma contagem igual ou maior que zero.'); const count: InventoryCount = { ...input, id: generateId('cnt'), code: `INV-ROT-${String(Date.now()).slice(-5)}`, systemQty: lot.quantity, divergence: input.countedQty - lot.quantity, status: 'concluida', createdAt: new Date().toISOString() }; update(draft => { draft.inventoryCounts.unshift(count) }); return count },
  applyInventoryAdjustment(countId) { assertPermission('approve_adjustments'); const count = state.inventoryCounts.find(item => item.id === countId); if (!count || count.status !== 'concluida' && count.status !== 'aberta') throw new Error('Contagem não disponível para aplicação.'); const lot = getLot(count.lotId); const difference = count.countedQty - lot.quantity; let movement: StockMovement | undefined; update(draft => { const currentLot = draft.lots.find(item => item.id === count.lotId)!; const previousQty = currentLot.quantity; if (count.countedQty < currentLot.reservedQuantity) throw new Error('Contagem menor que o saldo já reservado.'); currentLot.quantity = count.countedQty; const currentCount = draft.inventoryCounts.find(item => item.id === countId)!; currentCount.systemQty = previousQty; currentCount.divergence = difference; currentCount.status = 'aplicada'; currentCount.appliedAt = new Date().toISOString(); movement = makeMovement({ type: 'ajuste_inventario', productId: count.productId, lotId: count.lotId, warehouseId: count.warehouseId, quantity: Math.abs(difference), previousQty, newQty: currentLot.quantity, unitCost: getProduct(count.productId).unitCost, documentRef: count.code, notes: `Ajuste de inventário: ${difference >= 0 ? '+' : ''}${difference} ${getProduct(count.productId).unit}.` }); draft.movements.unshift(movement) }); return movement! },
  updateCompany(changes) { assertPermission('manage_backup'); update(draft => { draft.company = { ...draft.company, ...changes } }) },
  exportBackup() { assertPermission('manage_backup'); return JSON.stringify(state, null, 2) },
  importBackup(json) { assertPermission('manage_backup'); let parsed: unknown; try { parsed = JSON.parse(json) } catch { throw new Error('Arquivo JSON inválido.') } if (!isWmsState(parsed)) throw new Error('Backup incompatível com o NVX WMS Stock.'); state = parsed; emit() },
  restoreSeed() { assertPermission('manage_backup'); state = cloneSeed(); emit() },
}

const getSnapshot = (): WmsStoreSnapshot => Object.assign({}, state, actions)
snapshot = getSnapshot()
const subscribe = (listener: Listener): (() => void) => { listeners.add(listener); return () => listeners.delete(listener) }
export function useWmsStore<T = WmsStoreSnapshot>(selector: (store: WmsStoreSnapshot) => T = (store => store as unknown as T)): T {
  const selected = useSyncExternalStore(subscribe, () => snapshot, () => snapshot)
  return selector(selected)
}
export { STORAGE_KEY }
