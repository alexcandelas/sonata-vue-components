/**
 * Wraps the subject in an array if it's not already one.
 */
export function toArray<T>(subject: T | T[]): T[] {
    if (Array.isArray(subject)) {
        return subject;
    }

    return [subject];
}
