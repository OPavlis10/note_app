/** Spojení tříd, vynechá falsy hodnoty */
export function cx(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(' ')
}
