import { computed, type ComputedRef, provide, reactive, type Ref } from 'vue';
import type { FieldInternalState, FormModelValue } from '../types/form';
import { FormFieldRegistrationKey } from '../types/injectionKeys';

/**
 * Manage the registration of form fields.
 */
export function useFormFieldRegistration(
    model: Ref<FormModelValue>,
    initial: FormModelValue = {},
): {
    fields: Map<string, FieldInternalState>;
    fieldValues: ComputedRef<FormModelValue>;
} {
    const fields: Map<string, FieldInternalState> = reactive(new Map());

    const fieldValues = computed(() => {
        const result: Record<string, unknown> = {};

        for (const [name, field] of fields.entries()) {
            if (field.value === undefined || field.value === null) continue;

            result[name] = field.value;
        }

        return result as FormModelValue;
    });

    const registerField = (field: FieldInternalState) => {
        field.value = model.value[field.name] ?? initial[field.name] ?? field.value;
        field.initialValue = field.value;

        fields.set(field.name, field);
    };

    const deleteField = (field: FieldInternalState | string) => {
        fields.delete(typeof field === 'string' ? field : field.name);
    };

    provide(FormFieldRegistrationKey, { registerField, deleteField });

    return { fields, fieldValues };
}
