import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { session, timeoutSignal } from '../api/client'
import { getServerUrl, isNativeApp, normalizeServerUrl, preferMobile, saveServerUrl } from '../api/server'
import { useAuth } from '../auth/AuthContext'

/**
 * صفحة إعدادات السيرفر: هنا بتكتب عنوان الكمبيوتر اللي عليه الباك إند،
 * وبيتخزن على الجهاز، فمش محتاج تعيد بناء التطبيق لما الشبكة تتغير.
 */
export default function SettingsPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [value, setValue] = useState(getServerUrl().replace(/^https?:\/\//, ''))
  const [message, setMessage] = useState<string | null>(null)
  const [savedAddress, setSavedAddress] = useState<string | null>(null)
  const [ok, setOk] = useState(false)
  const [busy, setBusy] = useState(false)

  function onSave() {
    const before = getServerUrl()
    const after = saveServerUrl(value)
    // لو العنوان اتغير، التوكن القديم مش هينفع على السيرفر الجديد
    if (before !== after) session.clear()
    setValue(after.replace(/^https?:\/\//, ''))
    setOk(true)
    setSavedAddress(after)
    setMessage(after ? 'اتحفظ.' : 'اتحفظ. هيستخدم نفس عنوان الصفحة.')
  }

  async function onTest() {
    setBusy(true)
    setMessage(null)
    const target = normalizeServerUrl(value)
    try {
      const response = await fetch(`${target}/api/ping`, {
        headers: { Accept: 'application/json' },
        // عنوان غلط ممكن يعلّق، فبنقطع المحاولة بعد 6 ثواني
        signal: timeoutSignal(6000),
      })
      if (response.ok) {
        setOk(true)
        setMessage('تمام، السيرفر رد. اضغط حفظ وبعدها سجّل دخولك.')
      } else {
        setOk(false)
        setMessage(`السيرفر رد بكود ${response.status}. راجع إن الباك إند شغال.`)
      }
    } catch {
      setOk(false)
      setMessage('مش قادر أوصل. راجع الـ IP، والواي فاي على نفس الشبكة، والويندوز فايروول.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-screen">
      <div className="card auth-card">
        <div className="brand">
          <div className="brand-mark">Rx</div>
          <div>
            <h1>إعدادات السيرفر</h1>
            <p className="muted">العنوان اللي التطبيق بيوصل بيه للسيرفر</p>
          </div>
        </div>

        <label className="field">
          <span>عنوان السيرفر</span>
          <input
            dir="ltr"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="192.168.1.10:8080"
            autoComplete="off"
            spellCheck={false}
          />
        </label>

        <p className="muted">اكتب IP الكمبيوتر اللي عليه الباك إند. لو مكتبتش بورت هنستخدم 8080.</p>

        {message && <p className={ok ? 'success' : 'alert'}>{message}</p>}
        {savedAddress && (
          <p className="muted center" dir="ltr">
            {savedAddress}
          </p>
        )}

        <button className="btn primary block" onClick={onSave}>
          حفظ
        </button>
        <button className="btn block" onClick={onTest} disabled={busy}>
          {busy ? 'بيجرّب...' : 'جرّب الاتصال'}
        </button>
        <button
          className="btn block"
          onClick={() =>
            navigate(user ? (preferMobile() ? '/m' : '/items') : '/login', { replace: true })
          }
        >
          رجوع
        </button>

        {isNativeApp() && (
          <p className="muted center">ده تطبيق الموبايل، فالعنوان هنا هو اللي بيحدد السيرفر.</p>
        )}
      </div>
    </div>
  )
}
