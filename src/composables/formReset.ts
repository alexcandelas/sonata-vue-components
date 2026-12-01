import { type TemplateRef } from 'vue';
import type { FieldInternalState } from '../types/form';

/**
 * Reset the form to its initial state.
 */
export function useFormReset(
    formRef: TemplateRef<HTMLFormElement>,
    fields: Map<string, FieldInternalState>,
): {
    clear: () => void;
    reset: () => void;
} {
    /**
     * Clear all fields.
     */
    const clear = () => {
        formRef.value?.reset();

        for (const [fieldName, fieldState] of fields) {
            fieldState.value = null; // Force UI update when the value stays the same
            fieldState.value = fields.get(fieldName)?.defaultValue;
        }
    };

    /**
     * Return the model to the initial state.
     */
    const reset = () => {
        formRef.value?.reset();

        for (const [fieldName, fieldState] of fields) {
            fieldState.value = null; // Force UI update when the value stays the same
            fieldState.value = fields.get(fieldName)?.initialValue;
        }
    };

    return { clear, reset };
}
