import { timeoutSignal } from '../api/client'

/**
 * تحديث التطبيق من جوه التطبيق نفسه.
 *
 * نسخة الـ APK بتتبنى من كوميت معيّن على GitHub، والكوميت ده بيتحط جوه
 * التطبيق وقت البناء (VITE_BUILD_SHA). كل مرة التطبيق يفتح بنسأل GitHub عن
 * آخر كوميت على main، ولو مختلف يبقى فيه نسخة أحدث.
 */

const REPO = 'khalidShahin-678/Inventory_of_pharmacy'

/** الكوميت اللي النسخة دي اتبنت منه (فاضي في التطوير على الكمبيوتر). */
export const BUILD_SHA = (import.meta.env.VITE_BUILD_SHA as string | undefined) ?? ''

/** لينك آخر APK، بيتحدث لوحده مع كل بناء. */
export const APK_URL = `https://github.com/${REPO}/releases/download/apk-latest/app-debug.apk`

export interface UpdateInfo {
  available: boolean
  latestSha?: string
}

/** بيسأل GitHub هل فيه نسخة أحدث من اللي متثبتة. أي فشل = مفيش تحديث. */
export async function checkForUpdate(): Promise<UpdateInfo> {
  if (!BUILD_SHA) return { available: false }
  try {
    const response = await fetch(`https://api.github.com/repos/${REPO}/commits/main`, {
      headers: { Accept: 'application/vnd.github+json' },
      signal: timeoutSignal(8000),
    })
    if (!response.ok) return { available: false }
    const payload = (await response.json()) as { sha?: string }
    if (!payload.sha) return { available: false }
    return { available: payload.sha !== BUILD_SHA, latestSha: payload.sha }
  } catch {
    return { available: false }
  }
}

/** بيفتح لينك الـ APK في المتصفح، والأندرويد هو اللي بينزّله ويثبّته. */
export async function openUpdate(): Promise<void> {
  const capacitor = (window as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor
  if (capacitor?.isNativePlatform?.()) {
    try {
      const { Browser } = await import('@capacitor/browser')
      await Browser.open({ url: APK_URL })
      return
    } catch {
      // لو البلجِن مش متاح، بنكمّل بالمتصفح العادي
    }
  }
  window.open(APK_URL, '_blank')
}
