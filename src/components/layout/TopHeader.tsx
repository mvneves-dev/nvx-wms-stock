import { useEffect, useRef, useState } from 'react'
import { Download, Plus, Search } from 'lucide-react'
import type { ProductSku } from '../../types/wms'
import type { AppModule } from '../../types/navigation'

interface TopHeaderProps { module: AppModule; count: number; products: ProductSku[]; canManageProducts: boolean; canExport: boolean; onExport: () => void; onNewSku: () => void; onOpenProduct: (productId: string) => void }
const titles: Record<AppModule, string> = { overview: 'Visão Geral & Curva ABC', catalog: 'Catálogo & Estoque', picking: 'Picking & Expedição', kardex: 'Kardex & Inventário', warehouses: 'Depósitos & Configurações' }

export function TopHeader({ module, count, products, canManageProducts, canExport, onExport, onNewSku, onOpenProduct }: TopHeaderProps) {
  const [query, setQuery] = useState(''); const [focused, setFocused] = useState(false); const wrapRef = useRef<HTMLDivElement>(null)
  const matches = query.trim() ? products.filter(product => `${product.sku} ${product.ean} ${product.name} ${product.supplierName}`.toLocaleLowerCase('pt-BR').includes(query.trim().toLocaleLowerCase('pt-BR'))).slice(0, 6) : []
  useEffect(() => { const close = (event: MouseEvent): void => { if (event.target instanceof Node && !wrapRef.current?.contains(event.target)) setFocused(false) }; document.addEventListener('mousedown', close); return () => document.removeEventListener('mousedown', close) }, [])
  return <header className="relative z-20 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-zinc-200/80 bg-white pl-14 pr-3 sm:px-5">
    <div className="flex min-w-0 items-center gap-2 text-[13px]"><span className="hidden text-zinc-400 sm:inline">Operação</span><span className="hidden text-zinc-300 sm:inline">/</span><h1 className="truncate font-semibold tracking-tight text-zinc-900">{titles[module]}</h1><span className="hidden rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-zinc-600 sm:inline">{count}</span></div>
    <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
      <div ref={wrapRef} className="relative hidden md:block"><label className="flex h-8 w-48 items-center gap-2 rounded-md border border-zinc-200 bg-zinc-50/60 px-2.5 focus-within:border-zinc-400 focus-within:bg-white lg:w-60"><Search className="h-3.5 w-3.5 shrink-0 text-zinc-400" strokeWidth={1.75} /><input value={query} onChange={event => setQuery(event.target.value)} onFocus={() => setFocused(true)} placeholder="Buscar SKU, EAN, produto..." className="min-w-0 flex-1 bg-transparent text-xs text-zinc-800 outline-none placeholder:text-zinc-400" /><kbd className="rounded border border-zinc-200 bg-white px-1 text-[9px] text-zinc-400">/</kbd></label>{focused && query && <div className="absolute right-0 top-9 z-30 w-80 overflow-hidden rounded-lg border border-zinc-200 bg-white p-1 shadow-lg">{matches.length ? matches.map(product => <button key={product.id} type="button" onClick={() => { onOpenProduct(product.id); setQuery(''); setFocused(false) }} className="flex w-full items-center justify-between rounded-md px-2 py-2 text-left hover:bg-zinc-50"><span className="min-w-0"><span className="block truncate text-[12px] font-medium text-zinc-800">{product.name}</span><span className="font-mono text-[10px] text-zinc-400">{product.sku} · {product.ean}</span></span><span className="ml-3 text-[10px] text-zinc-400">Abrir</span></button>) : <p className="px-2 py-3 text-xs text-zinc-500">Nenhum SKU encontrado.</p>}</div>}</div>
      {canExport && <button type="button" onClick={onExport} className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2 sm:px-2.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"><Download className="h-3.5 w-3.5" strokeWidth={1.75} /><span className="hidden sm:inline">Exportar CSV</span></button>}
      {module === 'catalog' && canManageProducts && <button type="button" onClick={onNewSku} className="inline-flex h-8 items-center gap-1.5 rounded-md bg-zinc-900 px-2.5 text-xs font-medium text-white hover:bg-zinc-800"><Plus className="h-3.5 w-3.5" strokeWidth={1.75} /><span className="hidden sm:inline">Novo SKU</span></button>}
    </div>
  </header>
}
