import { lazy, Suspense, useEffect, useState } from 'react'
import { LoaderCircle } from 'lucide-react'
import { InventoryCatalogView } from './components/inventory/InventoryCatalogView'
import { ProductStockDrawer, type ProductDrawerMode } from './components/inventory/ProductStockDrawer'
import { KardexInventoryView } from './components/kardex/KardexInventoryView'
import { Sidebar } from './components/layout/Sidebar'
import { TopHeader } from './components/layout/TopHeader'
import { PickingOrdersView } from './components/picking/PickingOrdersView'
import { SettingsView } from './components/settings/SettingsView'
import { useWmsStore } from './hooks/useWmsStore'
import type { AppModule } from './types/navigation'
import type { ProductSku } from './types/wms'
import { calculateAbcCurve } from './utils/abcEngine'
import { downloadCsv } from './utils/exportCsv'
import { getProductStockSummary } from './utils/wmsMetrics'

const DashboardView = lazy(() => import('./components/dashboard/DashboardView').then(module => ({ default: module.DashboardView })))

export default function App() {
  const store = useWmsStore(); const [module, setModule] = useState<AppModule>('overview'); const [drawerMode, setDrawerMode] = useState<ProductDrawerMode>('view'); const [productId, setProductId] = useState<string | undefined>(); const [drawerTab, setDrawerTab] = useState<'lots' | 'movement' | 'history'>('lots')
  const canManageProducts = store.can('manage_products'); const canExport = module === 'catalog'
  useEffect(() => { if (store.activeRole === 'operator' && module === 'warehouses') setModule('catalog') }, [module, store.activeRole])
  const openProduct = (id: string, tab: 'lots' | 'movement' | 'history' = 'lots'): void => { setProductId(id); setDrawerMode('view'); setDrawerTab(tab) }
  const closeDrawer = (): void => { setProductId(undefined); setDrawerMode('view'); setDrawerTab('lots') }
  const exportProducts = (rows: ProductSku[]): void => {
    const financial = store.activeRole !== 'operator'
    const headers = ['SKU', 'EAN-13', 'Produto', 'Categoria', 'Unidade', ...(financial ? ['Classe ABC', 'Custo unitário (R$)'] : []), 'Quantidade física', 'Reservado', 'Disponível', 'Fornecedor', 'Ativo']
    const lots = store.activeWarehouseId === 'all' ? store.lots : store.lots.filter(lot => lot.warehouseId === store.activeWarehouseId)
    const classes = financial ? new Map(calculateAbcCurve(rows, lots).products.map(item => [item.productId, item.abcClass])) : undefined
    const rowValues = rows.map(product => { const summary = getProductStockSummary(product.id, lots); return [product.sku, product.ean, product.name, product.category, product.unit, ...(financial ? [classes?.get(product.id) ?? 'C', product.unitCost] : []), summary.totalQty, summary.reservedQty, summary.availableQty, product.supplierName, product.active ? 'Sim' : 'Não'] })
    downloadCsv('nvx-wms-catalogo-estoque', headers, rowValues)
  }
  const exportAll = (): void => { exportProducts(store.products.filter(product => product.active)) }
  const count = module === 'catalog' ? store.products.filter(product => product.active).length : module === 'picking' ? store.pickingOrders.filter(order => (store.activeRole !== 'operator' || order.warehouseId === store.activeWarehouseId) && (order.status === 'pendente' || order.status === 'em_separacao')).length : module === 'kardex' ? store.inventoryCounts.filter(item => item.status === 'aberta' && (store.activeRole !== 'operator' || item.warehouseId === store.activeWarehouseId)).length : module === 'warehouses' ? store.warehouses.length : store.products.filter(item => item.active).length
  return <div className="flex min-h-screen bg-zinc-50 text-zinc-900">
    <Sidebar current={module} onNavigate={setModule} />
    <main className="flex min-w-0 flex-1 flex-col"><TopHeader module={module} count={count} products={store.products} canManageProducts={canManageProducts} canExport={canExport} onExport={exportAll} onNewSku={() => { setDrawerMode('create'); setProductId(undefined) }} onOpenProduct={id => openProduct(id)} />
      <div className="min-h-0 flex-1 overflow-y-auto">{module === 'overview' ? <Suspense fallback={<div className="flex h-64 items-center justify-center text-zinc-400"><LoaderCircle className="h-4 w-4 animate-spin" strokeWidth={1.75} /><span className="ml-2 text-xs">Carregando indicadores</span></div>}><DashboardView onOpenProduct={id => openProduct(id)} onNavigatePicking={() => setModule('picking')} /></Suspense> : module === 'catalog' ? <InventoryCatalogView onOpenProduct={openProduct} onExport={exportProducts} /> : module === 'picking' ? <PickingOrdersView onOpenProduct={id => openProduct(id)} /> : module === 'kardex' ? <KardexInventoryView onOpenProduct={id => openProduct(id)} /> : <SettingsView />}</div>
    </main>
    {drawerMode !== 'view' || productId ? <ProductStockDrawer mode={drawerMode} productId={productId} initialTab={drawerTab} onClose={closeDrawer} onEditProduct={id => { setProductId(id); setDrawerMode('edit') }} /> : null}
  </div>
}
