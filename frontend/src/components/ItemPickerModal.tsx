import { useEffect, useMemo, useRef, useState } from 'react'
import type { Item } from '../api/client'
import { CloseIcon, PlusIcon, SearchIcon } from './icons'

interface Props {
  open: boolean
  items: Item[]
  onClose: () => void
  onAdd: (item: Item, quantity: number) => void
}

export default function ItemPickerModal({ open, items, onClose, onAdd }: Props) {
  const [search, setSearch] = useState('')
  const [quantities, setQuantities] = useState<Record<number, string>>({})
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setSearch('')
      setQuantities({})
      const timer = window.setTimeout(() => searchRef.current?.focus(), 60)
      return () => window.clearTimeout(timer)
    }
    return undefined
  }, [open])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const results = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return items
    return items.filter(
      (item) =>
        item.arabicName.toLowerCase().includes(query) ||
        item.englishName.toLowerCase().includes(query) ||
        (item.barcode ?? '').includes(query),
    )
  }, [items, search])

  if (!open) return null

  function add(item: Item) {
    const raw = quantities[item.id]
    const quantity = Number(raw ?? '1')
    if (!Number.isFinite(quantity) || quantity <= 0) return
    onAdd(item, Math.floor(quantity))
  }

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal" onMouseDown={(event) => event.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-head">
          <h3>أضف صنف للفاتورة</h3>
          <button className="modal-close" onClick={onClose} aria-label="إغلاق">
            <CloseIcon />
          </button>
        </div>

        <div className="modal-search">
          <SearchIcon />
          <input
            ref={searchRef}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="اكتب اسم الصنف أو الباركود"
          />
        </div>

        <div className="modal-results">
          {results.length === 0 ? (
            <p className="muted center pad">مفيش صنف بالاسم ده.</p>
          ) : (
            results.map((item) => (
              <div key={item.id} className="pick-row">
                <div className="pick-main">
                  <div className="item-name">{item.arabicName}</div>
                  <div className="item-sub">
                    {item.englishName} · {item.categoryName} · المتاح {item.quantity}
                  </div>
                </div>

                <input
                  className="pick-qty"
                  type="number"
                  min={1}
                  value={quantities[item.id] ?? '1'}
                  onChange={(event) =>
                    setQuantities((current) => ({ ...current, [item.id]: event.target.value }))
                  }
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') add(item)
                  }}
                  aria-label={`كمية ${item.arabicName}`}
                />

                <button className="btn primary small" onClick={() => add(item)}>
                  <PlusIcon size={15} />
                  إضافة
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
