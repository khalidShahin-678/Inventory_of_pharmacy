import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api, ApiError } from '../api/client'
import type { Category, Item } from '../api/client'
import Shell from '../components/Shell'

export default function EditItemPage() {
  const { id } = useParams()
  const itemId = Number(id)
  const navigate = useNavigate()

  const [item, setItem] = useState<Item | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [arabicName, setArabicName] = useState('')
  const [englishName, setEnglishName] = useState('')
  const [barcode, setBarcode] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    Promise.all([api.item(itemId), api.categories()])
      .then(([loadedItem, loadedCategories]) => {
        if (!alive) return
        setItem(loadedItem)
        setCategories(loadedCategories)
        setArabicName(loadedItem.arabicName)
        setEnglishName(loadedItem.englishName)
        setBarcode(loadedItem.barcode ?? '')
        setCategoryId(String(loadedItem.categoryId))
      })
      .catch((e) => {
        if (alive) setError(e instanceof ApiError ? e.message : 'مش قادر أجيب الصنف')
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [itemId])

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setFieldErrors({})
    setBusy(true)
    try {
      await api.updateItem(itemId, {
        arabicName: arabicName.trim(),
        englishName: englishName.trim(),
        barcode: barcode.trim() === '' ? null : barcode,
        categoryId: Number(categoryId),
      })
      navigate('/items', { replace: true, state: { flash: 'تم تعديل بيانات الصنف' } })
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
          <h2>تعديل صنف</h2>
          <p className="muted">الكمية مبتتعدلش من هنا، بتتغير بحركة مخزن</p>
        </div>
        <button className="btn ghost" onClick={() => navigate('/items')}>
          رجوع
        </button>
      </div>

      {loading ? (
        <p className="muted center">بيتم التحميل...</p>
      ) : !item ? (
        <p className="alert">{error ?? 'الصنف مش موجود'}</p>
      ) : (
        <form className="card form-card" onSubmit={onSubmit}>
          <div className="grid-2">
            <label className="field">
              <span>الاسم العربي</span>
              <input value={arabicName} onChange={(e) => setArabicName(e.target.value)} required autoFocus />
              {fieldErrors.arabicName && <em className="field-error">{fieldErrors.arabicName}</em>}
            </label>

            <label className="field">
              <span>الاسم الإنجليزي</span>
              <input value={englishName} onChange={(e) => setEnglishName(e.target.value)} required />
              {fieldErrors.englishName && <em className="field-error">{fieldErrors.englishName}</em>}
            </label>

            <label className="field">
              <span>الباركود (اختياري)</span>
              <input value={barcode} onChange={(e) => setBarcode(e.target.value)} className="mono" />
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
              <span>الكمية الحالية</span>
              <input value={item.quantity} readOnly className="readonly" />
            </label>

            <label className="field">
              <span>أضافه</span>
              <input value={item.createdByName ?? 'غير معروف'} readOnly className="readonly" />
            </label>
          </div>

          {error && <p className="alert" role="alert">{error}</p>}

          <div className="form-actions">
            <button className="btn primary" type="submit" disabled={busy}>
              {busy ? 'بيتم الحفظ...' : 'حفظ التعديلات'}
            </button>
            <button className="btn ghost" type="button" onClick={() => navigate('/items')}>
              إلغاء
            </button>
          </div>
        </form>
      )}
    </Shell>
  )
}
