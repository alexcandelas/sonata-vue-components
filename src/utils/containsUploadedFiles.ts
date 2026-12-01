import type { FormInputValue, FormModelValue } from '../types/form';

/**
 * Check if the given value contains uploaded files.
 */
export function containsUploadedFiles(value: FormModelValue | FormInputValue): boolean {
    if (value === null || value === undefined) {
        return false;
    }

    if (value instanceof File || value instanceof Blob || value instanceof FileList) {
        return true;
    }

    if (typeof value === 'object') {
        const children: FormInputValue[] = Array.isArray(value)
            ? value
            : Object.values(value as FormModelValue);

        for (const child of children) {
            if (containsUploadedFiles(child)) return true;
        }
    }

    return false;
}
