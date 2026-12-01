/**
 * Check if the given key exists in the object.
 */
export function hasKey<TObject extends object>(
    key: PropertyKey,
    object: TObject
): key is keyof TObject {
    return key in object;
}
