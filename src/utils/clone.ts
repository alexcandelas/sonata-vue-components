import { isObject } from 'sonatacss/utils';
import { toRaw } from 'vue';

export function clone<T>(object: T): T {
    const raw = toRaw(object);

    if (raw instanceof Date) {
        return new Date(raw) as T;
    }

    // A FileList can't be modified, so the reference can be safely returned.
    // Check that FileList type exists to avoid SSR issues (FileList type does not exist in Node).
    if (typeof FileList !== 'undefined' && raw instanceof FileList) {
        return raw;
    }

    // Blob covers File.
    if (raw instanceof Blob) {
        return raw;
    }

    if (Array.isArray(raw)) {
        return raw.map(clone) as T;
    }

    if (isObject(raw)) {
        const cloned: Record<string, unknown> = {};

        for (const key of Object.keys(raw)) {
            cloned[key] = clone(raw[key]);
        }

        return cloned as T;
    }

    if (typeof raw === 'object') {
        return structuredClone(raw) as T;
    }

    return raw;
}
