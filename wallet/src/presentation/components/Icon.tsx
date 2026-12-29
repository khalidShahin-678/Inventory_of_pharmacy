import type { ReactElement } from 'react'
import type { Category } from '../../domain/types'

export type IconName =
  | 'food'
  | 'transport'
  | 'market'
  | 'health'
  | 'home'
  | 'study'
  | 'fun'
  | 'other'
  | 'salary'
  | 'gift'
  | 'transfer'
  | 'coffee'
  | 'shirt'
  | 'phone'
  | 'plane'
  | 'paw'
  | 'book'
  | 'heart'
  | 'star'
  | 'wallet'
  | 'lock'
  | 'chart'
  | 'tag'
  | 'plus'
  | 'minus'
  | 'close'
  | 'trash'
  | 'check'

const PATHS: Record<IconName, ReactElement> = {
  food: (
    <>
      <path d="M4 9.6a8 8 0 0 1 16 0" />
      <path d="M3.6 12.8h16.8" />
      <path d="M4.6 16.2h14.8v.6a3.2 3.2 0 0 1-3.2 3.2H7.8a3.2 3.2 0 0 1-3.2-3.2z" />
    </>
  ),
  transport: (
    <>
      <path d="M4.6 15.5l1.5-5.2A2.4 2.4 0 0 1 8.4 8.5h7.2a2.4 2.4 0 0 1 2.3 1.8l1.5 5.2" />
      <path d="M3.5 15.5h17M5 15.5V19M19 15.5V19M8 12.6h8" />
    </>
  ),
  market: (
    <>
      <path d="M3 4h2.2l2.3 9.6a1.7 1.7 0 0 0 1.6 1.3h7.6a1.7 1.7 0 0 0 1.7-1.3L20 7.2H6.1" />
      <circle cx="10" cy="19" r="1.3" />
      <circle cx="17.4" cy="19" r="1.3" />
    </>
  ),
  health: <path d="M9.8 3.6h4.4v6.2h6.2v4.4h-6.2v6.2H9.8v-6.2H3.6V9.8h6.2z" />,
  home: (
    <path d="M4 10.6 12 4l8 6.6V19a1.4 1.4 0 0 1-1.4 1.4h-3.8v-5.2H9.2v5.2H5.4A1.4 1.4 0 0 1 4 19z" />
  ),
  study: (
    <>
      <path d="M3 9.4 12 5l9 4.4-9 4.4z" />
      <path d="M7.2 11.6v4.2c0 1.4 2.2 2.4 4.8 2.4s4.8-1 4.8-2.4v-4.2" />
      <path d="M21 9.4v4.4" />
    </>
  ),
  fun: (
    <>
      <path d="M7 8.4h10a4 4 0 0 1 3.9 4.8l-.5 2.6a2.6 2.6 0 0 1-4.5 1.3l-1.2-1.3H9.3l-1.2 1.3a2.6 2.6 0 0 1-4.5-1.3l-.5-2.6A4 4 0 0 1 7 8.4z" />
      <path d="M8.6 12.2h2.6M9.9 10.9v2.6M15.2 12.4h.01M17.2 10.8h.01" />
    </>
  ),
  other: (
    <>
      <path d="M6.5 3.5h11v17l-2.7-1.5-2.8 1.5-2.8-1.5-2.7 1.5z" />
      <path d="M9.2 8.2h5.6M9.2 11.8h5.6" />
    </>
  ),
  salary: (
    <>
      <path d="M4.2 8.6h15.6v10.2a1.4 1.4 0 0 1-1.4 1.4H5.6a1.4 1.4 0 0 1-1.4-1.4z" />
      <path d="M9 8.6V6.8a1.2 1.2 0 0 1 1.2-1.2h3.6A1.2 1.2 0 0 1 15 6.8v1.8" />
      <path d="M4.2 13.2h15.6" />
    </>
  ),
  gift: (
    <>
      <path d="M3.6 8.2h16.8v3.2H3.6z" />
      <path d="M5 11.4h14v8.2a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z" />
      <path d="M12 8.2v12.4" />
      <path d="M12 8.2S10.8 4 8.6 4a2 2 0 0 0 0 4.2zM12 8.2S13.2 4 15.4 4a2 2 0 0 1 0 4.2z" />
    </>
  ),
  transfer: <path d="M4 8.5h13.5l-3-3M20 15.5H6.5l3 3" />,
  coffee: (
    <>
      <path d="M5 8.5h11v6a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4z" />
      <path d="M16 9.5h1.6a2.4 2.4 0 0 1 0 4.8H16" />
      <path d="M4.4 21.2h13.2" />
    </>
  ),
  shirt: <path d="M9 3.6 4.6 6l1.4 4.2 2.6-1v10.6h6.8V9.2l2.6 1L19.4 6 15 3.6l-1.3 2.2h-3.4z" />,
  phone: (
    <>
      <path d="M7.2 3.2h9.6a1.2 1.2 0 0 1 1.2 1.2v15.2a1.2 1.2 0 0 1-1.2 1.2H7.2A1.2 1.2 0 0 1 6 19.6V4.4a1.2 1.2 0 0 1 1.2-1.2z" />
      <path d="M10.6 18.4h2.8" />
    </>
  ),
  plane: (
    <>
      <path d="M3.4 13.2 20.6 4.4l-5.4 16.2-2.8-6.2z" />
      <path d="M12.4 14.4 20.6 4.4" />
    </>
  ),
  paw: (
    <>
      <ellipse cx="7" cy="9" rx="1.9" ry="2.3" />
      <ellipse cx="12" cy="7.2" rx="1.9" ry="2.3" />
      <ellipse cx="17" cy="9" rx="1.9" ry="2.3" />
      <path d="M12 12.4c2.8 0 4.8 2 4.8 4a2.7 2.7 0 0 1-3.5 2.5 4.6 4.6 0 0 0-2.6 0 2.7 2.7 0 0 1-3.5-2.5c0-2 2-4 4.8-4z" />
    </>
  ),
  book: (
    <>
      <path d="M6.4 3.4h11.2v17.2H6.4a1.8 1.8 0 0 1-1.8-1.8V5.2a1.8 1.8 0 0 1 1.8-1.8z" />
      <path d="M4.6 17.2h13M8.6 7.4h6.4" />
    </>
  ),
  heart: (
    <path d="M12 20.2S4.4 15.6 4.4 10.6a4.2 4.2 0 0 1 7.6-2.4 4.2 4.2 0 0 1 7.6 2.4c0 5-7.6 9.6-7.6 9.6z" />
  ),
  star: (
    <path d="M12 3.8l2.5 5.1 5.6.8-4.1 4 1 5.6-5-2.7-5 2.7 1-5.6-4.1-4 5.6-.8z" />
  ),
  wallet: (
    <>
      <path d="M4.2 9.2A2.6 2.6 0 0 1 6.8 6.6h10.4a1.8 1.8 0 0 1 1.8 1.8v9.8a1.8 1.8 0 0 1-1.8 1.8H6.8a2.6 2.6 0 0 1-2.6-2.6z" />
      <path d="M4.2 9.2h13.6" />
      <circle cx="16.2" cy="14" r="1.3" />
    </>
  ),
  lock: (
    <>
      <path d="M7.4 10.6V8.2a4.6 4.6 0 0 1 9.2 0v2.4" />
      <path d="M5.6 10.6h12.8v9.6H5.6z" />
      <path d="M12 14.2v2.6" />
    </>
  ),
  chart: <path d="M5 19V9M12 19V5M19 19v-6" />,
  tag: (
    <>
      <path d="M20.6 12.6 12 21.2 3.4 12.6V4.8a1.4 1.4 0 0 1 1.4-1.4h7.8z" />
      <circle cx="8" cy="9" r="1.4" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  trash: <path d="M4 7h16M9 7V5h6v2M6 7l1 12h10l1-12" />,
  check: <path d="M5 12.5 10 17.5 19 7" />,
}

export const ICON_NAMES = Object.keys(PATHS) as IconName[]

/** أيقونات التصنيفات اللي المستخدم يقدر يختارها. */
export const PICKABLE_ICONS: IconName[] = [
  'food',
  'coffee',
  'market',
  'transport',
  'home',
  'study',
  'book',
  'health',
  'fun',
  'shirt',
  'phone',
  'plane',
  'gift',
  'paw',
  'heart',
  'star',
  'salary',
  'transfer',
]

/** إيموجي من نسخة قديمة من البيانات → أيقونة. */
const LEGACY: Record<string, IconName> = {
  '🍔': 'food',
  '☕': 'coffee',
  '🛒': 'market',
  '🚕': 'transport',
  '🏠': 'home',
  '🎓': 'study',
  '📚': 'book',
  '💊': 'health',
  '🎮': 'fun',
  '👕': 'shirt',
  '📱': 'phone',
  '✈️': 'plane',
  '🎁': 'gift',
  '🐾': 'paw',
  '❤️': 'heart',
  '⭐': 'star',
  '💼': 'salary',
  '💰': 'transfer',
  '🧾': 'other',
}

export function iconNameOf(value: string | undefined): IconName {
  if (!value) return 'other'
  if (value in PATHS) return value as IconName
  return LEGACY[value] ?? 'other'
}

export function CategoryIcon({
  category,
  size = 20,
}: {
  category: Pick<Category, 'icon'> | undefined
  size?: number
}) {
  return <Icon name={iconNameOf(category?.icon)} size={size} />
}

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.85}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {PATHS[name]}
    </svg>
  )
}
