/**
 * عنوان السيرفر (الباك إند) اللي التطبيق بيوصل بيه.
 *
 * على الكمبيوتر: سيبان الحقل فاضي معناه إننا بنستخدم نفس العنوان اللي فتحنا بيه
 * الصفحة (البروكسي في التطوير، أو نفس السيرفر في الإنتاج).
 *
 * على الموبايل: لازم عنوان كامل، لأن مفيش بروكسي، فبنخزنه هنا.
 */

const SERVER_KEY = 'pharmacy.server'

/** العنوان المحفوظ، أو نص فاضي لو مش متسجل (يعني نسبي). */
export function getServerUrl(): string {
  return (localStorage.getItem(SERVER_KEY) ?? '').trim().replace(/\/+$/, '')
}

/**
 * يقبل "192.168.1.10" أو "192.168.1.10:8080" أو "http://192.168.1.10:8080".
 * لو مفيش بورت، بيحط 8080 (بورت السبرينج الافتراضي).
 */
export function normalizeServerUrl(input: string): string {
  const raw = input.trim().replace(/\/+$/, '')
  if (!raw) return ''
  const withScheme = /^https?:\/\//i.test(raw) ? raw : `http://${raw}`
  try {
    const url = new URL(withScheme)
    if (url.protocol === 'http:' && !url.port) url.port = '8080'
    return url.origin
  } catch {
    return withScheme
  }
}

/** بيحفظ العنوان، ويرجّع اللي اتحفظ فعلاً (أو نص فاضي لو اتمسح). */
export function saveServerUrl(input: string): string {
  const clean = normalizeServerUrl(input)
  if (clean) localStorage.setItem(SERVER_KEY, clean)
  else localStorage.removeItem(SERVER_KEY)
  return clean
}

/** هل إحنا جوه تطبيق الموبايل (Capacitor) ولا في المتصفح؟ */
export function isNativeApp(): boolean {
  if (typeof window === 'undefined') return false
  const capacitor = (window as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor
  return Boolean(capacitor?.isNativePlatform?.())
}

/**
 * هل نفتح على نسخة الموبايل (/m)؟
 * جوه تطبيق الموبايل أكيد، وكمان في أي متصفح على شاشة ضيقة (موبايل أو تاب).
 */
export function preferMobile(): boolean {
  if (isNativeApp()) return true
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia('(max-width: 760px)').matches
}
