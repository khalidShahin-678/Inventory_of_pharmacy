/**
 * الفلوس بتتخزن بالقرش (عدد صحيح) مش بالجنيه العشري،
 * عشان الجمع والطرح ميعملوش أخطاء زي 0.1 + 0.2.
 */
export const PIASTRES_PER_POUND = 100

export type Piastres = number

export function fromPounds(pounds: number): Piastres {
  return Math.round(pounds * PIASTRES_PER_POUND)
}

export function toPounds(piastres: Piastres): number {
  return piastres / PIASTRES_PER_POUND
}

/**
 * 123456 قرش → «1,234.56»
 * أرقام لاتينية زي كل تطبيقات المحافظ المصرية، عشان نفس الأرقام
 * اللي بتتكتب في الكيبورد تظهر زي ما هي.
 */
export function formatNumber(piastres: Piastres): string {
  const negative = piastres < 0
  const absolute = Math.abs(Math.round(piastres))
  const pounds = Math.floor(absolute / PIASTRES_PER_POUND)
  const cents = absolute % PIASTRES_PER_POUND
  const centsText = cents === 0 ? '' : `.${String(cents).padStart(2, '0')}`
  return `${negative ? '-' : ''}${pounds.toLocaleString('en-US')}${centsText}`
}

/** 123456 قرش → «1,234.56 جنيه» */
export function formatMoney(piastres: Piastres, withCurrency = true): string {
  return `${formatNumber(piastres)}${withCurrency ? ' جنيه' : ''}`
}

/** بيحوّل نص المستخدم لقرش، وبيرجع null لو مش رقم صالح. */
export function parseAmount(input: string): Piastres | null {
  const cleaned = input
    .trim()
    .replace(/[٠-٩]/g, (digit) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit)))
    .replace(/٬/g, '')
    .replace(/,/g, '')
    .replace(/٫/g, '.')
    .replace(/[٫،\s]/g, '')

  if (!cleaned || !/^\d*\.?\d{0,2}$/.test(cleaned)) return null
  const value = Number(cleaned)
  if (!Number.isFinite(value)) return null
  return fromPounds(value)
}
