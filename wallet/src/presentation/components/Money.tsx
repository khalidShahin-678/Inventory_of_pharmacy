import { formatNumber } from '../../domain/money'

interface Props {
  /** المبلغ بالقرش. سالب يعني مصروف. */
  value: number
  currency?: boolean
  /** يظهر + أو − قبل الرقم */
  signed?: boolean
  className?: string
}

/**
 * المبلغ دايمًا جوّه عنصر LTR، عشان علامة السالب و+ تظهر في مكانها
 * الصح جوه واجهة عربية RTL.
 */
export default function Money({ value, currency = false, signed = false, className }: Props) {
  const sign = value < 0 ? '−' : signed ? '+' : ''
  return (
    <span className={className ? `money ${className}` : 'money'}>
      <span className="num" dir="ltr">
        {sign}
        {formatNumber(Math.abs(value))}
      </span>
      {currency && <span className="money-cur">جنيه</span>}
    </span>
  )
}
