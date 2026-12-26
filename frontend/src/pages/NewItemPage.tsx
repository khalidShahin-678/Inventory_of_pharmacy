import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import type { Category } from '../api/client'
import Shell from '../components/Shell'

export default function NewItemPage() {
  const navigate = useNavigate()
  const [categories, setCategories] = useState<Category[]>([])
  const [arabicName, setArabicName] = useState('')
  const [englishName, setEnglishName] = useState('')
  const [barcode, setBarcode] = useState('')
  const [categoryId, setCategoryId] = useState<string>('')
  const [quantity, setQuantity] = useState('0')
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let alive = true
    api
      .categories()
      .then((data) => {
        if (!alive) return
        setCategories(data)
        if (data.length > 0) setCategoryId(String(data[0].id))
      })
      .catch(() => {
        if (alive) setError('مش قادر أجيب التصنيفات')
      })
    return () => {
      alive = false
    }
  }, [])

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setFieldErrors({})
    setBusy(true)
    try {
      await api.createItem({
        arabicName: arabicName.trim(),
        englishName: englishName.trim(),
        barcode: barcode.trim() === '' ? null : barcode,
        categoryId: Number(categoryId),
        quantity: Number(quantity),
      })
      navigate('/items', { replace: true })
    } catch (e) {
      if (e instanceof ApiError) {
        setError(e.message)
        setFieldErrors(e.fieldErrors)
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
          <h2>صنف جديد</h2>
          <p className="muted">الاسم العربي والإنجليزي مطلوبين، الباركود اختياري</p>
        </div>
        <button className="btn ghost" onClick={() => navigate('/items')}>
          رجوع
        </button>
      </div>

      <form className="card form-card" onSubmit={onSubmit}>
        <div className="grid-2">
          <label className="field">
            <span>الاسم العربي</span>
            <input
              value={arabicName}
              onChange={(e) => setArabicName(e.target.value)}
              placeholder="بنادول 500"
              required
              autoFocus
            />
            {fieldErrors.arabicName && <em className="field-error">{fieldErrors.arabicName}</em>}
          </label>

          <label className="field">
            <span>الاسم الإنجليزي</span>
            <input
              value={englishName}
              onChange={(e) => setEnglishName(e.target.value)}
              placeholder="Panadol 500"
              required
            />
            {fieldErrors.englishName && <em className="field-error">{fieldErrors.englishName}</em>}
          </label>

          <label className="field">
            <span>الباركود (اختياري)</span>
            <input
              value={barcode}
              onChange={(e) => setBarcode(e.target.value)}
              placeholder="62210412"
              className="mono"
            />
            {fieldErrors.barcode && <em className="field-error">{fieldErrors.barcode}</em>}
          </label>

          <label className="field">
            <span>التصنيف</span>
            <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            {fieldErrors.categoryId && <em className="field-error">{fieldErrors.categoryId}</em>}
          </label>

          <label className="field">
            <span>الكمية الافتتاحية</span>
            <input
              type="number"
              min={0}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
            />
            {fieldErrors.quantity && <em className="field-error">{fieldErrors.quantity}</em>}
          </label>
        </div>

        {error && <p className="alert" role="alert">{error}</p>}

        <div className="form-actions">
          <button className="btn primary" type="submit" disabled={busy}>
            {busy ? 'بيتم الحفظ...' : 'حفظ الصنف'}
          </button>
          <button className="btn ghost" type="button" onClick={() => navigate('/items')}>
            إلغاء
          </button>
        </div>
      </form>
    </Shell>
  )
}
