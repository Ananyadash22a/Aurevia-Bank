const currencyFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function moneyToCents(value) {
  const match = /^([+-]?)(\d+)(?:\.(\d+))?$/.exec(String(value ?? '0'))
  if (!match) throw new TypeError('Amount must be a plain decimal value')
  const [, sign, whole, fraction = ''] = match
  const magnitude = BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0').slice(0, 2))
  return sign === '-' ? -magnitude : magnitude
}

export function formatCents(cents) {
  const sign = cents < 0n ? '-' : ''
  const absolute = cents < 0n ? -cents : cents
  return formatMoney(`${sign}${absolute / 100n}.${String(absolute % 100n).padStart(2, '0')}`)
}

export function formatMoney(value) {
  const match = /^([+-]?)(\d+)(?:\.(\d+))?$/.exec(String(value ?? '0'))
  if (!match) return currencyFormatter.format(Number(value) || 0)
  const [, sign, whole, fraction = ''] = match
  const parts = currencyFormatter.formatToParts(BigInt(`${sign}${whole}`))
  const exactFraction = fraction.padEnd(2, '0').slice(0, 2)
  return parts.map((part) => part.type === 'fraction' ? exactFraction : part.value).join('')
}

export function sumMoney(values) {
  const cents = values.reduce((sum, value) => sum + moneyToCents(value), 0n)
  return formatCents(cents)
}
