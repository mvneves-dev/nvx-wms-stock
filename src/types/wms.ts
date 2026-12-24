export type UserRole = 'warehouse_manager' | 'operator' | 'auditor'
export type AbcClass = 'A' | 'B' | 'C'
export type ProductCategory = 'Eletrônicos' | 'Insumos Industriais' | 'Embalagens' | 'Componentes' | 'Equipamentos'
export type UnitOfMeasure = 'UN' | 'CX' | 'KG' | 'PCT' | 'RL'

export interface Warehouse { id: string; code: string; name: string; city: string; capacityUnits: number; managerName: string; active: boolean }
export interface ProductSku { id: string; sku: string; ean: string; name: string; category: ProductCategory; unit: UnitOfMeasure; unitCost: number; minStock: number; maxStock: number; trackExpiry: boolean; supplierName: string; active: boolean }
export interface InventoryLot { id: string; productId: string; warehouseId: string; lotCode: string; binLocation: string; expiryDate?: string; quantity: number; reservedQuantity: number; receivedAt: string }
export type MovementType = 'entrada_nf' | 'saida_picking' | 'transferencia' | 'ajuste_inventario' | 'avaria'
export interface StockMovement { id: string; code: string; type: MovementType; productId: string; lotId: string; warehouseId: string; destinationWarehouseId?: string; quantity: number; previousQty: number; newQty: number; unitCost: number; documentRef: string; operatorName: string; createdAt: string; notes?: string }
export type PickingStatus = 'pendente' | 'em_separacao' | 'conferido' | 'expedido' | 'cancelado'
export type PickingPriority = 'normal' | 'alta' | 'urgente'
export interface PickingItem { productId: string; lotId: string; requestedQty: number; pickedQty: number }
export interface PickingOrder { id: string; code: string; warehouseId: string; customerName: string; destinationCity: string; priority: PickingPriority; status: PickingStatus; items: PickingItem[]; assignedOperator?: string; createdAt: string; dispatchedAt?: string; notes?: string }
export type InventoryCountStatus = 'aberta' | 'concluida' | 'aplicada'
export interface InventoryCount { id: string; code: string; warehouseId: string; productId: string; lotId: string; systemQty: number; countedQty: number; divergence: number; status: InventoryCountStatus; countedBy: string; createdAt: string; appliedAt?: string; notes?: string }
export interface WmsCompany { name: string; cnpj: string; email: string; phone: string; expiryAlertDays: number }
export interface WmsState { company: WmsCompany; activeRole: UserRole; activeWarehouseId: string; warehouses: Warehouse[]; products: ProductSku[]; lots: InventoryLot[]; movements: StockMovement[]; pickingOrders: PickingOrder[]; inventoryCounts: InventoryCount[] }

export type Permission = 'view_all_warehouses' | 'view_costs' | 'view_abc' | 'manage_products' | 'manage_warehouses' | 'manage_stock' | 'manage_picking' | 'manage_counts' | 'approve_adjustments' | 'export_csv' | 'manage_backup'
