import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import type { Category, Item, RecordProblem } from '../api/client'
import Shell from '../components/Shell'
import ScanNotice from '../components/ScanNotice'
import { MinusIcon, PlusIcon, SearchIcon, TrashIcon } from '../components/icons'
import { useBarcodeScan } from '../lib/useBarcodeScan'

const byEnglishName = (a: Item, b: Item) =>
  a.englishName.localeCompare(b.englishName, 'en', { sensitivity: 'base' })

export default function ShortagesPage() {
  const navigate = useNavigate()
  const [items, setItems] = useState<Item[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('all')
  const [chosen, setChosen] = useState<Record<number, number>>({})
  const [warnings, setWarnings] = useState<Record<number, string>>({})
  const [problems, setProblems] = useState<Record<number, RecordProblem>>({})
  const [type, setType] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [flashId, setFlashId] = useState<number | null>(null)
  const [scanNotice, setScanNotice] = useState<string | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    let alive = true
    Promise.all([api.items(), api.categories()])
      .then(([itemRows, categoryRows]) => {
        if (!alive) return
        setItems(itemRows)
        setCategories(categoryRows)
      })
      .catch(() => {
        if (alive) setLoadError('مش قادر أجيب الأصناف')
      })
    return () => {
      alive = false
    }
  }, [])

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase()
    return items
      // الأصناف اللي رصيدها صفر مش بتنفع تتسحب، فمش بنعرضها في قائمة النواقص
      .filter((item) => item.quantity > 0)
      .filter((item) => categoryId === 'all' || String(item.categoryId) === categoryId)
      .filter(
        (item) =>
          query === '' ||
          item.arabicName.toLowerCase().includes(query) ||
          item.englishName.toLowerCase().includes(query) ||
          (item.barcode ?? '').includes(query),
      )
      .sort(byEnglishName)
  }, [items, search, categoryId])

  const selected = useMemo(
    () => items.filter((item) => (chosen[item.id] ?? 0) > 0).sort(byEnglishName),
    [items, chosen],
  )
  const total = selected.reduce((sum, item) => sum + (chosen[item.id] ?? 0), 0)

  function flash(id: number) {
    setFlashId(id)
    window.setTimeout(() => setFlashId((current) => (current === id ? null : current)), 1200)
  }

  async function handleScan(raw: string) {
    const code = raw.trim()
    let found = items.find((item) => (item.barcode ?? '').trim() === code)

    if (!found) {
      try {
        const fresh = await api.items()
        setItems(fresh)
        found = fresh.find((item) => (item.barcode ?? '').trim() === code)
      } catch {
        // مش قادر أتأكد من السيرفر، هنقول مش موجود
      }
    }

    if (!found) {
      setScanNotice(code)
      return
    }

    setCategoryId('all')
    setSearch(code)
    flash(found.id)
  }

  useBarcodeScan((code) => {
    void handleScan(code)
  })

  function setQuantity(item: Item, raw: string | number, from?: HTMLElement | null) {
    const parsed = typeof raw === 'number' ? raw : Number(raw)
    let value = Number.isFinite(parsed) ? Math.floor(parsed) : 0
    if (value < 0) value = 0

    if (value > item.quantity) {
      value = item.quantity
      setWarnings((current) => ({
        ...current,
        [item.id]: `المتاح من "${item.arabicName}" ${item.quantity} بس`,
      }))
      const row = from?.closest('.pick-item')
      if (row) {
        window.setTimeout(() => row.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 40)
      }
    } else {
      setWarnings((current) => {
        if (!(item.id in current)) return current
        const next = { ...current }
        delete next[item.id]
        return next
      })
    }

    setError(null)
    setProblems({})
    setChosen((current) => {
      const next = { ...current }
      if (value === 0) delete next[item.id]
      else next[item.id] = value
      return next
    })
  }

  function onSearchSubmit(event: FormEvent) {
    event.preventDefault()
    // Enter في خانة فاضية أو فيها مسافات بس = اعرض كل الأصناف
    if (search.trim() === '') setSearch('')
    searchRef.current?.focus()
  }

  async function onConfirm() {
    setError(null)
    setProblems({})
    if (selected.length === 0) {
      setError('اختار صنف واحد على الأقل الأول')
      return
    }

    setBusy(true)
    try {
      const result = await api.createInvoice('withdraw', {
        type: type.trim() === '' ? null : type.trim(),
        records: selected.map((item) => ({ itemId: item.id, quantity: chosen[item.id] })),
      })
      navigate('/invoices', {
        replace: true,
        state: { flash: `تم تسجيل السحب في الفاتورة رقم ${result.id}` },
      })
    } catch (e) {
      if (e instanceof ApiError) {
        setError(e.message)
        const byItem: Record<number, RecordProblem> = {}
        e.recordProblems.forEach((problem) => {
          if (problem.itemId !== null) byItem[problem.itemId] = problem
        })
        setProblems(byItem)
      } else {
        setError('مش قادر أوصل للسيرفر')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <Shell>
      <div className="page-head">
        <div>
          <h2>اعمل النواقص</h2>
          <p className="muted">
            اختار الأصناف والكميات، أو اضرب الباركود بالسكانر، والجاهز للسحب هيظهر في النص التاني
          </p>
        </div>
        <button className="btn ghost" onClick={() => navigate('/invoices')}>
          رجوع
        </button>
      </div>

      {loadError && <p className="alert">{loadError}</p>}

      <div className="split">
        <section className="card split-pane">
          <div className="pane-head">
            <h3>الأصناف</h3>
            <span className="muted small">{visible.length} صنف</span>
          </div>

          <div className="pane-filters">
            <form className="search-box" onSubmit={onSearchSubmit}>
              <SearchIcon />
              <input
                ref={searchRef}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="ابحث بالاسم أو الباركود، وEnter يعرض الكل"
                aria-label="بحث في الأصناف"
              />
            </form>
            <select
              className="filter-select"
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              aria-label="فلتر التصنيف"
            >
              <option value="all">كل التصنيفات</option>
              {categories.map((category) => (
                <option key={category.id} value={String(category.id)}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="pane-body">
            {visible.length === 0 ? (
              <p className="empty-note">
                {items.length === 0 ? 'مفيش أصناف لسه.' : 'مفيش صنف مطابق برصيد موجود.'}
              </p>
            ) : (
              visible.map((item) => {
                const quantity = chosen[item.id] ?? 0
                const warning = warnings[item.id]
                return (
                  <div
                    key={item.id}
                    className={flashId === item.id ? 'pick-item flash' : 'pick-item'}
                  >
                    <div className="pick-info">
                      <div className="item-name">{item.arabicName}</div>
                      <div className="item-sub">
                        {item.englishName} · <span className="tag">{item.categoryName}</span>
                      </div>
                      {warning && <div className="pick-warning">{warning}</div>}
                    </div>

                    <div className="pick-stock">
                      <span className="stock-label">المتاح</span>
                      <span className={item.quantity === 0 ? 'qty zero' : 'qty'}>{item.quantity}</span>
                    </div>

                    <div className="stepper">
                      <button
                        type="button"
                        onClick={() => setQuantity(item, quantity - 1)}
                        disabled={quantity === 0}
                        aria-label={`قلل كمية ${item.arabicName}`}
                      >
                        <MinusIcon />
                      </button>
                      <input
                        type="number"
                        min={0}
                        max={item.quantity}
                        value={quantity}
                        onChange={(event) =>
                          setQuantity(item, event.target.value, event.currentTarget)
                        }
                        aria-label={`كمية ${item.arabicName}`}
                      />
                      <button
                        type="button"
                        onClick={() => setQuantity(item, quantity + 1)}
                        disabled={item.quantity === 0 || quantity >= item.quantity}
                        aria-label={`زوّد كمية ${item.arabicName}`}
                      >
                        <PlusIcon size={16} />
                      </button>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </section>

        <section className="card split-pane ready-pane">
          <div className="pane-head">
            <h3>جاهز للسحب</h3>
            <span className="basket-count">{selected.length}</span>
          </div>

          <div className="pane-body">
            {selected.length === 0 ? (
              <p className="empty-note">
                لسه مختارتش حاجة.
                <br />
                زوّد الكمية من الأصناف على اليمين وهيظهر هنا.
              </p>
            ) : (
              selected.map((item) => {
                const quantity = chosen[item.id] ?? 0
                const problem = problems[item.id]
                return (
                  <div key={item.id} className={problem ? 'ready-row has-error' : 'ready-row'}>
                    <div className="pick-info">
                      <div className="item-name">{item.arabicName}</div>
                      <div className="item-sub">
                        {item.englishName} · بعد السحب {item.quantity - quantity}
                      </div>
                      {problem && <div className="line-error">{problem.message}</div>}
                    </div>
                    <span className="ready-qty">{quantity}</span>
                    <button
                      type="button"
                      className="icon-btn"
                      onClick={() => setQuantity(item, 0)}
                      aria-label={`شيل ${item.arabicName}`}
                    >
                      <TrashIcon />
                    </button>
                  </div>
                )
              })
            )}
          </div>

          <div className="pane-foot">
            <label className="field">
              <span>نوع الفاتورة (اختياري)</span>
              <input
                value={type}
                onChange={(event) => setType(event.target.value)}
                placeholder="بيع"
              />
            </label>

            {error && (
              <p className="alert" role="alert">
                {error}
              </p>
            )}

            <button
              className="btn danger block"
              onClick={onConfirm}
              disabled={busy || selected.length === 0}
            >
              {busy ? 'بيتم التسجيل...' : 'تأكيد سحب الكميات المختارة'}
            </button>
            <span className="muted total-hint">
              {selected.length} صنف، إجمالي الكمية {total}
            </span>
          </div>
        </section>
      </div>

      <ScanNotice code={scanNotice} onClose={() => setScanNotice(null)} />
    </Shell>
  )
}
