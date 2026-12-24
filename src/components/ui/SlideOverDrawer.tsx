import { useEffect, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'

interface SlideOverDrawerProps {
  open: boolean
  title: string
  description?: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
  widthClassName?: string
}

export function SlideOverDrawer({ open, title, description, onClose, children, footer, widthClassName = 'max-w-[440px]' }: SlideOverDrawerProps) {
  const panelRef = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!open) return
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const handleKeyDown = (event: KeyboardEvent): void => { if (event.key === 'Escape') onClose() }
    document.addEventListener('keydown', handleKeyDown)
    requestAnimationFrame(() => panelRef.current?.querySelector<HTMLElement>('input:not([disabled]), select:not([disabled]), button:not([disabled])')?.focus())
    return () => { document.removeEventListener('keydown', handleKeyDown); previous?.focus() }
  }, [open, onClose])
  if (!open) return null
  return <div className="fixed inset-0 z-50 flex justify-end bg-zinc-950/30 backdrop-blur-[1px]" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}>
    <aside ref={panelRef} role="dialog" aria-modal="true" aria-label={title} className={`flex h-full w-full flex-col border-l border-zinc-200/80 bg-white shadow-xl ${widthClassName}`}>
      <header className="flex h-14 shrink-0 items-center justify-between border-b border-zinc-200/80 px-4">
        <div className="min-w-0"><h2 className="truncate text-sm font-semibold tracking-tight text-zinc-900">{title}</h2>{description && <p className="truncate text-[11px] text-zinc-500">{description}</p>}</div>
        <button type="button" onClick={onClose} aria-label="Fechar painel" className="ml-3 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"><X className="h-4 w-4" strokeWidth={1.75} /></button>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">{children}</div>
      {footer && <footer className="flex shrink-0 items-center justify-end gap-2 border-t border-zinc-200/80 bg-zinc-50/60 px-4 py-3">{footer}</footer>}
    </aside>
  </div>
}
