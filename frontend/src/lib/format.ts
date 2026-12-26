const DATE_TIME = new Intl.DateTimeFormat('ar-EG', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

const DATE_ONLY = new Intl.DateTimeFormat('ar-EG', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

/** تاريخ ووقت بصيغة ثابتة، من غير ص/م عشان السطر يفضل مقروء في واجهة RTL. */
export function formatDateTime(value: string): string {
  return DATE_TIME.format(new Date(value)).replace('،', ' ·')
}

export function formatDate(value: string): string {
  return DATE_ONLY.format(new Date(value))
}
