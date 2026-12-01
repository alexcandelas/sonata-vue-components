import { computed, inject, reactive, watch } from 'vue';
import type { FieldInternalState } from '../types/form';
import { ValidationErrorsKey } from '../types/injectionKeys';

export interface FieldInternalStateProps<TValue> {
    name: string;
    modelValue?: TValue;
    id?: string;
    errorsId?: string;
    errors?: string[];
    validate?: boolean;
}

type ModelValueEmit<TValue> = (event: 'update:modelValue', value: TValue) => void;

/**
 * Create the reactive state of the field.
 */
export function useFieldInternalState<TValue>(
    props: FieldInternalStateProps<TValue>,
    emit: ModelValueEmit<TValue>,
    defaultValue?: TValue,
): { internalState: FieldInternalState<TValue> } {
    const fieldId = props.id ?? props.name;
    const validationErrors = inject(ValidationErrorsKey, null);

    const internalState = reactive({
        name: props.name,
        id: fieldId,
        errors: computed(() => {
            if (Array.isArray(props.errors)) {
                return props.errors;
            }

            return props.validate === true
                ? validationErrors?.value?.[props.name] ?? []
                : [];
        }),
        errorsId: props.errorsId ?? `${fieldId}-errors`,
        value: props.modelValue ?? defaultValue,
        defaultValue,
        initialValue: defaultValue,
    }) as FieldInternalState<TValue>;

    // Update internal value when modelValue changes (outside -> inside)
    watch(() => props.modelValue, () => {
        if (props.modelValue !== undefined) internalState.value = props.modelValue;
    });

    // Emit internal value changes (inside -> outside)
    watch(
        () => internalState.value,
        () => emit('update:modelValue', internalState.value as TValue),
        { deep: true },
    );

    return { internalState };
}
