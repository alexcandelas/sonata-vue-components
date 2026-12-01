import type { FormInputValue } from '../types/form';

/**
 * Transform an object to FormData.
 */
export function toFormData(
    object: Record<string, unknown>,
    formData: FormData = new FormData(),
    namespace: string = '',
): FormData {
    for (const key of Object.keys(object)) {
        const property = namespace ? `${namespace}[${key}]` : key;
        const value = object[key];

        if (value === undefined) continue;

        if (value === null) {
            formData.append(property, '');
            continue;
        }

        if (value instanceof File || value instanceof Blob) {
            formData.append(property, value);
            continue;
        }

        if (value instanceof FileList) {
            Array.from(value).forEach((file: File, i: number) => toFormData({ [i]: file }, formData, property));
            continue;
        }

        if (Array.isArray(value)) {
            value.forEach((v: FormInputValue, i: number) => toFormData({ [i]: v }, formData, property));
            continue;
        }

        if (value instanceof Date) {
            formData.append(property, value.toISOString());
            continue;
        }

        if (typeof value === 'object') {
            toFormData(value as Record<string, unknown>, formData, property);
            continue;
        }

        if (typeof value === 'boolean') {
            formData.append(property, value ? '1' : '0');
            continue;
        }

        formData.append(property, String(value));
    }

    return formData;
}
