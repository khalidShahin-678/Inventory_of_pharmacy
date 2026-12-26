import type { CapacitorConfig } from '@capacitor/cli'

/**
 * إعدادات نسخة الموبايل (Capacitor).
 *
 * - webDir: ملفات الفرونت بعد `npm run build` بتتحط جوه التطبيق،
 *   فمش محتاج تشغّل Vite على الكمبيوتر، الباك إند بس.
 * - androidScheme: 'http' عشان الويب فيو يقدر ينادي على سيرفر محلي
 *   بالـ http من غير ما المتصفح يعتبره mixed content.
 */
const config: CapacitorConfig = {
  appId: 'com.khalid.pharmacy',
  appName: 'مخزن الصيدلية',
  webDir: 'dist',
  android: {
    // السيرفر على الشبكة المحلية بـ http، فبنسمح بالمحتوى المختلط
    allowMixedContent: true,
  },
  server: {
    androidScheme: 'http',
  },
}

export default config
