import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** Formats a MySQL 'YYYY-MM-DD HH:MM:SS' timestamp string for display, or
 *  "Never" if the account has no recorded login yet. */
export function formatLastLogin(value: string | null): string {
  if (!value) return 'Never'
  const date = new Date(value.replace(' ', 'T'))
  if (Number.isNaN(date.getTime())) return 'Never'
  return date.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}
