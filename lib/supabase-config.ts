export function hasSupabaseConfig(url?: string, anonKey?: string) {
  return Boolean(url?.trim() && anonKey?.trim());
}
