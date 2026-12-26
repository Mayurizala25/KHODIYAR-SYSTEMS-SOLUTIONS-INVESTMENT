const MAX_INVENTORY_VALUE = 2_147_483_647;

export function parseInventoryValue(value: unknown): number | null {
  if (typeof value === "string" && value.trim() === "") return null;
  if (typeof value !== "number" && typeof value !== "string") return null;

  const parsed = Number(value);
  if (
    !Number.isSafeInteger(parsed) ||
    parsed < 0 ||
    parsed > MAX_INVENTORY_VALUE
  ) {
    return null;
  }

  return parsed;
}
