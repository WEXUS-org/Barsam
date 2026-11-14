/**
 * Removes undefined properties from an object, returning a clean partial object.
 * Used for declarative payload construction to avoid imperative if-chains.
 */
export const cleanPayload = <T extends Record<string, any>>(
	obj: T,
): Partial<T> => {
	return Object.fromEntries(
		Object.entries(obj).filter(([_, v]) => v !== undefined),
	) as Partial<T>
}
