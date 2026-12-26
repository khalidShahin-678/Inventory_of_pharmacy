import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import type { Category, InvoiceStatus, Item } from '../api/client'
import { useAuth } from '../auth/AuthContext'
import {
  ArrowDownIcon,
  ClipboardIcon,
  LogoutIcon,
  MinusIcon,
  PlusIcon,
  SearchIcon,
} from '../components/icons'

type Step = 'start' | 'pick' | 'sent'

const byEnglishName = (a: Item, b: Item) =>
  a.englishName.localeCompare(b.englishName, 'en', { sensitivity: 'base' })

export default function MobileShortagesPage() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const [step, setStep] = useState<Step>('start')
  const [items, setItems] = useState<Item[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loadError, setLoadError] = useState<string | null>(null)

  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState<string | null>(null)

  const [draft, setDraft] = useState<Record<number, number>>({})
  const [basket, setBasket] = useState<Record<number, number>>({})
  const [added, setAdded] = useState<Record<number, number>>({})
  const [activeId, setActiveId] = useState<number | null>(null)

  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [requestId, setRequestId] = useState<number | null>(null)
  const [status, setStatus] = useState<InvoiceStatus | null>(null)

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

  const hasFilter = search.trim() !== '' || categoryId !== null

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase()
    return items
      .filter((item) => {
        if (categoryId === null || categoryId === 'all') return true
        return String(item.categoryId) === categoryId
      })
      .filter(
        (item) =>
          query === '' ||
          item.arabicName.toLowerCase().includes(query) ||
          item.englishName.toLowerCase().includes(query) ||
          (item.barcode ?? '').includes(query),
      )
      .sort(byEnglishName)
  }, [items, search, categoryId])

  const basketLines = Object.entries(basket)
    .map(([id, quantity]) => ({ id: Number(id), quantity }))
    .filter((line) => line.quantity > 0)
  const totalQuantity = basketLines.reduce((sum, line) => sum + line.quantity, 0)

  useEffect(() => {
    if (step !== 'sent' || requestId === null) return undefined

    let alive = true
    let timer = 0

    const tick = async () => {
      try {
        const invoice = await api.invoice(requestId)
        if (!alive) return
        setStatus(invoice.status)
        if (invoice.status !== 'PENDING') window.clearInterval(timer)
      } catch {
        // الشبكة قطعت لحظة، بنحاول تاني في اللفة اللي بعدها
      }
    }

    void tick()
    timer = window.setInterval(tick, 3000)

    return () => {
      alive = false
      window.clearInterval(timer)
    }
  }, [step, requestId])

  function setDraftQuantity(item: Item, value: number) {
    let quantity = Math.floor(value)
    if (!Number.isFinite(quantity) || quantity < 0) quantity = 0
    if (quantity > item.quantity) quantity = item.quantity
    setDraft((current) => ({ ...current, [item.id]: quantity }))
  }

  function moveNext(item: Item) {
    const index = visible.findIndex((row) => row.id === item.id)
    const next = index >= 0 ? visible[index + 1] : undefined
    setActiveId(next ? next.id : null)
    if (next) {
      window.setTimeout(() => {
        document
          .getElementById(`m-item-${next.id}`)
          ?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      }, 40)
    }
  }

  /** السهم: الكمية المختارة تتضاف للفاتورة، والاختيار ينزل للصنف اللي بعده. */
  function confirmAndNext(item: Item) {
    const quantity = draft[item.id] ?? 0
    if (quantity > 0) {
      setBasket((current) => ({ ...current, [item.id]: (current[item.id] ?? 0) + quantity }))
      setAdded((current) => ({ ...current, [item.id]: quantity }))
      setDraft((current) => ({ ...current, [item.id]: 0 }))
    }
    moveNext(item)
  }

  function startOver() {
    setStep('start')
    setBasket({})
    setDraft({})
    setAdded({})
    setActiveId(null)
    setSearch('')
    setCategoryId(null)
    setRequestId(null)
    setStatus(null)
    setError(null)
  }

  async function submit() {
    if (basketLines.length === 0) return
    setError(null)
    setBusy(true)
    try {
      const created = await api.requestWithdraw({
        type: null,
        records: basketLines.map((line) => ({ itemId: line.id, quantity: line.quantity })),
      })
      setRequestId(created.id)
      setStatus(created.status)
      setStep('sent')
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'مش قادر أوصل للسيرفر')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="m-shell">
      <header className="m-head">
        <span className="brand-mark">Rx</span>
        <div className="m-head-text">
          <h1>اعمل النواقص</h1>
          <span className="muted">{user?.name}</span>
        </div>
        <button
          className="icon-btn"
          onClick={() => {
            logout()
            navigate('/login', { replace: true })
          }}
          aria-label="خروج"
        >
          <LogoutIcon />
        </button>
      </header>

      {loadError && <p className="alert m-alert">{loadError}</p>}

      {step === 'start' && (
        <div className="m-start">
          <div className="m-start-icon">
            <ClipboardIcon size={40} />
          </div>
          <h2>ابدأ بعمل النواقص</h2>
          <p className="muted">
            اختار الأصناف والكميات، وابعت الطلب للكمبيوتر اللي على نفس الشبكة يأكده.
          </p>
          <button className="btn primary block m-big" onClick={() => setStep('pick')}>
            ابدأ
          </button>
        </div>
      )}

      {step === 'pick' && (
        <>
          <div className="m-tools">
            <div className="search-box m-search">
              <SearchIcon />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="ابحث بالاسم أو الباركود"
                aria-label="بحث في الأصناف"
              />
            </div>
            <div className="m-chips">
              <button
                className={categoryId === 'all' ? 'm-chip active' : 'm-chip'}
                onClick={() => setCategoryId('all')}
              >
                كل الأصناف
              </button>
              {categories.map((category) => (
                <button
                  key={category.id}
                  className={categoryId === String(category.id) ? 'm-chip active' : 'm-chip'}
                  onClick={() => setCategoryId(String(category.id))}
                >
                  {category.name}
                </button>
              ))}
            </div>
          </div>

          <div className="m-list">
            {!hasFilter ? (
              <p className="empty-note">اكتب اسم الصنف فوق، أو اختار تصنيف، والأصناف هتظهر هنا.</p>
            ) : visible.length === 0 ? (
              <p className="empty-note">مفيش صنف مطابق.</p>
            ) : (
              visible.map((item) => {
                const quantity = draft[item.id] ?? 0
                const addedQuantity = added[item.id] ?? 0
                const classes = ['m-row']
                if (activeId === item.id) classes.push('active')
                if (addedQuantity > 0) classes.push('done')
                return (
                  <div key={item.id} id={`m-item-${item.id}`} className={classes.join(' ')}>
                    <button
                      className="m-next"
                      onClick={() => confirmAndNext(item)}
                      aria-label={`خلّص ${item.arabicName} وروح للي بعده`}
                      title="أضف للفاتورة وروح للي بعده"
                    >
                      <ArrowDownIcon />
                    </button>

                    <div className="m-row-main">
                      <div className="item-name">{item.arabicName}</div>
                      <div className="item-sub">
                        المتاح {item.quantity}
                        {addedQuantity > 0 && (
                          <span className="m-added"> · اتضاف {addedQuantity}</span>
                        )}
                      </div>
                    </div>

                    <div className="stepper m-stepper">
                      <button
                        type="button"
                        onClick={() => setDraftQuantity(item, quantity - 1)}
                        disabled={quantity === 0}
                        aria-label="قلل"
                      >
                        <MinusIcon />
                      </button>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        max={item.quantity}
                        value={quantity}
                        onChange={(event) => setDraftQuantity(item, Number(event.target.value))}
                        aria-label={`كمية ${item.arabicName}`}
                      />
                      <button
                        type="button"
                        onClick={() => setDraftQuantity(item, quantity + 1)}
                        disabled={item.quantity === 0 || quantity >= item.quantity}
                        aria-label="زوّد"
                      >
                        <PlusIcon size={16} />
                      </button>
                    </div>
                  </div>
                )
              })
            )}
          </div>

          {error && <p className="alert m-alert">{error}</p>}

          <div className="m-bar">
            <div className="m-bar-info">
              <strong>{basketLines.length} صنف</strong>
              <span className="muted">{totalQuantity} وحدة</span>
            </div>
            <button
              className="btn danger"
              onClick={submit}
              disabled={busy || basketLines.length === 0}
            >
              {busy ? 'بيتبعت...' : 'إنهاء'}
            </button>
          </div>
        </>
      )}

      {step === 'sent' && (
        <div className="m-sent">
          {status === 'CONFIRMED' ? (
            <>
              <div className="m-status-icon ok">✓</div>
              <h2>تم التأكيد</h2>
              <p className="muted">الفاتورة رقم {requestId} اتأكدت والكميات اتخصمت من المخزن.</p>
              <button className="btn primary block m-big" onClick={startOver}>
                ابدأ طلب جديد
              </button>
            </>
          ) : status === 'REJECTED' ? (
            <>
              <div className="m-status-icon bad">×</div>
              <h2>الطلب اترفض</h2>
              <p className="muted">
                الكمبيوتر رفض الطلب رقم {requestId}، ومفيش أي تغيير اتسجل في المخزن.
              </p>
              <button className="btn primary block m-big" onClick={startOver}>
                اعمل طلب تاني
              </button>
            </>
          ) : (
            <>
              <div className="m-spinner" />
              <h2>مستني تأكيد من الكمبيوتر</h2>
              <p className="muted">
                الطلب رقم {requestId} اتبعت، و{totalQuantity} وحدة في {basketLines.length} صنف. أول
                ما الكمبيوتر يأكده الصفحة هتتحدث لوحدها.
              </p>
              <button className="btn ghost" onClick={startOver}>
                إلغاء والرجوع
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}
