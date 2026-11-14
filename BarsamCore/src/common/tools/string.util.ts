/**
 * String utility helpers for sanitization and regex safety.
 */

/**
 * Escapes characters that have special meaning in regular expressions.
 * Used when building RegExp patterns from untrusted user input to prevent ReDoS and SyntaxErrors.
 */
export const escapeRegex = (str: string): string => {
	return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
