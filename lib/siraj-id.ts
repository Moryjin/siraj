export const SIRAJ_ID_MAX_LENGTH = 20;
const RESERVED_IDS = new Set([
  "admin",
  "administrator",
  "support",
  "siraj",
  "system",
  "root",
]);

export function sanitizeSirajIdInput(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/^@+/, "")
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9_]/g, "")
    .replace(/_+/g, "_")
    .slice(0, SIRAJ_ID_MAX_LENGTH);
}

export function normalizeSirajId(value: string) {
  const compact = sanitizeSirajIdInput(value).replace(/_+$/, "");
  const withLetter =
    compact && /^[a-z]/.test(compact) ? compact : `siraj_${compact || "user"}`;
  return (
    withLetter.slice(0, SIRAJ_ID_MAX_LENGTH).replace(/_+$/, "") || "siraj_user"
  );
}

export function validateSirajId(value: string) {
  if (!/^[a-z][a-z0-9_]{1,19}$/.test(value))
    return "استخدم حرفين إلى 20 حرفاً إنجليزياً أو رقماً أو شرطة سفلية، ويجب أن يبدأ بحرف.";
  if (RESERVED_IDS.has(value)) return "هذا المعرّف محجوز. اختر اقتراحاً آخر.";
  return undefined;
}

export function createSirajIdSuggestions(seed: string) {
  const base = normalizeSirajId(seed);
  const suggestions = [base, `${base}_1`, `${base}_2`, `${base}_3`].map(
    normalizeSirajId,
  );
  return [...new Set(suggestions)].filter((item) => !validateSirajId(item));
}

export function isLocalSirajIdAvailable(candidate: string, knownIds: string[]) {
  const normalized = normalizeSirajId(candidate);
  return !knownIds.some((item) => normalizeSirajId(item) === normalized);
}
