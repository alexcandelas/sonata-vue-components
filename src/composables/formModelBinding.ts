import { type ComputedRef, type Ref, watch } from 'vue';
import type { FieldInternalState, FormModelValue } from '../types/form';

/**
 * Handle the form two-way binding.
 */
export function useFormModelBinding(
    model: Ref<FormModelValue>,
    fields: Map<string, FieldInternalState>,
    fieldValues: ComputedRef<FormModelValue>,
): void {
    // Update fields when modelValue changes (outside -> inside)
    watch(model, (boundModel: FormModelValue) => {
        for (const [name, field] of fields) {
            if (boundModel?.[name] !== undefined) {
                field.value = boundModel[name];
            }
        }
    }, { deep: true });

    // Emit fields changes (inside -> outside)
    watch(fieldValues, (value: FormModelValue) => {
        model.value = value;
    });
}
