import { set, cloneDeep } from 'lodash';

/**
 * Builds or patches a nested object from Excel columns prefixed with a given JSON path prefix.
 * When a base object is provided (loaded from a JSON template), only non-empty cells override it.
 * Empty cells leave the template field untouched.
 *
 * Example: prefix = "$.body", column "$.body.bookingdates.checkin" = "2025-01-01"
 * produces: { bookingdates: { checkin: "2025-01-01" } }
 */
export function buildObjectFromPaths(
  row: Record<string, string | number | undefined>,
  prefix: string,
  base: Record<string, unknown> = {}
): Record<string, unknown> {
  const result = cloneDeep(base);

  for (const [key, value] of Object.entries(row)) {
    if (
      key.startsWith(`${prefix}.`) &&
      value !== '' &&
      value !== null &&
      value !== undefined
    ) {
      const dotPath = key.slice(prefix.length + 1); // strip prefix + leading dot
      const coerced = coerceValue(value as string);
      set(result, dotPath, coerced);
    }
  }

  return result;
}

/**
 * Coerces string cell values to proper JS types.
 * "true"/"false" → boolean, numeric strings → number, rest stays string.
 */
function coerceValue(value: string | number): string | number | boolean {
  if (typeof value === 'number') return value;
  if (value === 'true') return true;
  if (value === 'false') return false;
  const num = Number(value);
  if (!isNaN(num) && value.trim() !== '') return num;
  return value;
}
