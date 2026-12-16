/**
 * Escapes a string for safe interpolation into `innerHTML` template literals.
 * Every `${...}` slot carrying non-literal or externally sourced data
 * (profile email, error messages, trade/history identifiers) must pass through
 * this helper.
 */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
