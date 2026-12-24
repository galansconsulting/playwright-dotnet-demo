/** Reads an amount such as "$ 1,234.50" as integer cents, which avoids floating-point sums. */
export function toCents(text: string): number {
  const match = /^\$?\s*([\d,]+)\.(\d{2})$/.exec(text.trim());
  if (!match) throw new Error(`Not an amount with two decimals: "${text}"`);
  return Number(match[1].replaceAll(',', '')) * 100 + Number(match[2]);
}
