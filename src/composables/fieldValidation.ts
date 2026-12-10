import { computed, type ComputedRef } from 'vue';
import type { FieldInternalState } from '../types/form';

interface FieldValidationProps {
    describedByValidationErrors: boolean;
    ariaDescribedby?: string;
}

/**
 * Determine if the field has validation errors
 * and provide the aria-describedby attribute.
 */
export function useFieldValidation(
    internalState: FieldInternalState,
    props: FieldValidationProps,
): {
    hasErrors: ComputedRef<boolean>;
    describedBy: ComputedRef<string | undefined>;
} {
    const hasErrors = computed(() => internalState.errors.length > 0);

    const describedBy = computed(() => {
        const ids = [props.ariaDescribedby];

        if (hasErrors.value && props.describedByValidationErrors) {
            ids.unshift(internalState.errorsId);
        }

        return ids.filter(Boolean).join(' ') || undefined;
    });

    return { hasErrors, describedBy };
}
