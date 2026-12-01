import { inject, onUnmounted } from 'vue';
import type { FieldInternalState } from '../types/form';
import { FormFieldRegistrationKey } from '../types/injectionKeys';

/**
 * Register the reactive state of the field in the parent form
 * and remove it when the component is unmounted.
 */
export function useFieldRegistration(internalState: FieldInternalState): void {
    const formRegistration = inject(FormFieldRegistrationKey, null);

    formRegistration?.registerField(internalState);

    onUnmounted(() => formRegistration?.deleteField(internalState.name));
}
