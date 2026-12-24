import { useState } from 'react'
import { Boxes, ChartNoAxesCombined, ClipboardList, Layers3, Menu, PackageSearch, Warehouse as WarehouseIcon, X } from 'lucide-react'
import { useWmsStore } from '../../hooks/useWmsStore'
import type { AppModule } from '../../types/navigation'

interface SidebarProps { current: AppModule; onNavigate: (module: AppModule) => void }
const roleLabels = { warehouse_manager: 'Gerente de Logística', operator: 'Operador de Armazém', auditor: 'Auditor de Estoque' } as const

export function Sidebar({ current, onNavigate }: SidebarProps) {
  const store = useWmsStore(); const [mobileOpen, setMobileOpen] = useState(false)
  const pendingPicking = store.pickingOrders.filter(order => (store.activeRole !== 'operator' || order.warehouseId === store.activeWarehouseId) && (order.status === 'pendente' || order.status === 'em_separacao')).length
  const openCounts = store.inventoryCounts.filter(count => count.status === 'aberta' && (store.activeRole !== 'operator' || count.warehouseId === store.activeWarehouseId)).length
  const items: Array<{ id: AppModule; label: string; icon: typeof Boxes; count?: number; hidden?: boolean }> = [
    { id: 'overview', label: 'Visão Geral & Curva ABC', icon: ChartNoAxesCombined },
    { id: 'catalog', label: 'Catálogo & Estoque', icon: PackageSearch, count: store.products.filter(product => product.active).length },
    { id: 'picking', label: 'Picking & Expedição', icon: ClipboardList, count: pendingPicking },
    { id: 'kardex', label: 'Kardex & Inventário', icon: Layers3, count: openCounts },
    { id: 'warehouses', label: 'Depósitos & Configurações', icon: WarehouseIcon, hidden: store.activeRole === 'operator' },
  ]
  const navContent = <>
    <div className="flex h-14 shrink-0 items-center gap-2.5 border-b border-zinc-200/80 px-4">
      <div className="flex h-7 w-7 items-center justify-center rounded-md bg-zinc-900 text-xs font-semibold tracking-tight text-white">N</div>
      <div className="min-w-0"><p className="text-sm font-semibold tracking-tight text-zinc-900">NVX WMS</p><p className="truncate text-[10px] text-zinc-500">NVX Logística Ltda</p></div>
      <button type="button" className="ml-auto inline-flex h-7 w-7 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-100 md:hidden" aria-label="Fechar navegação" onClick={() => setMobileOpen(false)}><X className="h-4 w-4" strokeWidth={1.75} /></button>
    </div>
    <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
      <section><p className="mb-1.5 px-2 text-[11px] font-medium uppercase tracking-wider text-zinc-400">Operação</p><div className="space-y-0.5">{items.filter(item => !item.hidden && item.id !== 'warehouses').map(item => { const Icon = item.icon; const active = current === item.id; return <button type="button" key={item.id} onClick={() => { onNavigate(item.id); setMobileOpen(false) }} className={`flex h-8 w-full items-center justify-between rounded-md px-2 text-left text-[12px] transition-colors ${active ? 'bg-zinc-100 font-medium text-zinc-900' : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900'}`}><span className="flex min-w-0 items-center gap-2"><Icon className={`h-4 w-4 shrink-0 ${active ? 'text-zinc-700' : 'text-zinc-400'}`} strokeWidth={1.75} /><span className="truncate">{item.label}</span></span>{item.count !== undefined && <span className="ml-2 font-mono text-[10px] tabular-nums text-zinc-400">{item.count}</span>}</button> })}</div></section>
      <section><p className="mb-1.5 px-2 text-[11px] font-medium uppercase tracking-wider text-zinc-400">Estrutura</p><div className="space-y-0.5">{items.filter(item => item.id === 'warehouses' && !item.hidden).map(item => { const Icon = item.icon; const active = current === item.id; return <button type="button" key={item.id} onClick={() => { onNavigate(item.id); setMobileOpen(false) }} className={`flex h-8 w-full items-center gap-2 rounded-md px-2 text-left text-[12px] ${active ? 'bg-zinc-100 font-medium text-zinc-900' : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900'}`}><Icon className="h-4 w-4 shrink-0 text-zinc-400" strokeWidth={1.75} /><span className="truncate">{item.label}</span></button> })}</div></section>
    </nav>
    <div className="space-y-2 border-t border-zinc-200/80 p-3">
      <label className="block"><span className="mb-1 block px-1 text-[10px] font-medium uppercase tracking-wider text-zinc-400">Perfil de acesso</span><select value={store.activeRole} onChange={event => store.setActiveRole(event.target.value as typeof store.activeRole)} className="h-8 w-full rounded-md border border-zinc-200 bg-white px-2 text-[11px] text-zinc-700"><option value="warehouse_manager">Gerente de Logística</option><option value="operator">Operador de Armazém</option><option value="auditor">Auditor de Estoque</option></select></label>
      <label className="block"><span className="mb-1 block px-1 text-[10px] font-medium uppercase tracking-wider text-zinc-400">Depósito ativo</span><select value={store.activeWarehouseId} disabled={store.activeRole === 'operator'} onChange={event => store.setActiveWarehouseId(event.target.value)} className="h-8 w-full rounded-md border border-zinc-200 bg-white px-2 text-[11px] text-zinc-700 disabled:bg-zinc-50 disabled:text-zinc-500">{store.activeRole !== 'operator' && <option value="all">Todos os depósitos</option>}{store.warehouses.map(warehouse => <option key={warehouse.id} value={warehouse.id}>{warehouse.code} · {warehouse.city}</option>)}</select></label>
      <div className="flex items-center gap-2 border-t border-zinc-100 pt-2"><span className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-100 text-[10px] font-medium text-zinc-600">{store.activeRole === 'warehouse_manager' ? 'GL' : store.activeRole === 'operator' ? 'OA' : 'AE'}</span><div className="min-w-0"><p className="truncate text-[11px] font-medium text-zinc-700">{roleLabels[store.activeRole]}</p><p className="text-[10px] text-zinc-400">Acesso local simulado</p></div></div>
    </div>
  </>
  return <><button type="button" aria-label="Abrir navegação" onClick={() => setMobileOpen(true)} className="fixed left-3 top-3 z-30 inline-flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 bg-white text-zinc-600 shadow-sm md:hidden"><Menu className="h-4 w-4" strokeWidth={1.75} /></button><aside className="hidden h-screen w-60 shrink-0 flex-col border-r border-zinc-200/80 bg-white md:flex">{navContent}</aside>{mobileOpen && <div className="fixed inset-0 z-40 bg-zinc-950/30 md:hidden" onMouseDown={event => { if (event.target === event.currentTarget) setMobileOpen(false) }}><aside className="flex h-full w-60 flex-col border-r border-zinc-200/80 bg-white shadow-xl">{navContent}</aside></div>}</>
}
