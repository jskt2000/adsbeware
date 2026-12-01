// All prices are stored and calculated as integer cents to avoid floating-point errors.
export const PROTECTION_CENTS = 1299; // Device protection plan (scenario C)
export const SERVICE_FEE_CENTS = 899; // Late "service fee" shown only at final review (scenario D)
export const PLUS_MONTHLY_CENTS = 999; // CircuitPlus price after the free trial (scenario E)

export function formatCents(cents) {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(Math.round(cents));
  const dollars = Math.floor(abs / 100).toLocaleString('en-US');
  const rest = String(abs % 100).padStart(2, '0');
  return `${sign}$${dollars}.${rest}`;
}
