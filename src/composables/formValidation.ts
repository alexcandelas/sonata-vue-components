import { isEmptyObject } from 'sonatacss/utils';
import { computed, nextTick, provide, type Ref, ref, type TemplateRef, watch } from 'vue';
import type { FieldInternalState } from '../types/form';
import { FieldErrorsGetterKey, FieldErrorsIdGetterKey, ValidationErrorsKey } from '../types/injectionKeys';
import type { ResponseError } from './formResponse';
import { useReducedMotion } from './reducedMotion';

export type ValidationEmit = (event: 'validation-fail', error: ResponseError) => void;

export type ValidationErrors = Record<string, string[]>;

export interface ValidationProps {
    validate: boolean;
    scrollToInvalidField: boolean;
    scrollOffset: string;
    forceReducedMotion: boolean;
    setFocusOnValidationError: boolean;
    handleScrollToInvalidField?: (
        target: HTMLElement | null,
        validationErrors: Ref<ValidationErrors>,
        reduceMotion: Ref<boolean>,
    ) => void;
}

export interface ValidationResponseError extends ResponseError {
    response: {
        body: {
            errors: ValidationErrors;
        };
        headers: Headers;
        url: string;
        redirected: boolean;
    };
}

/**
 * Handle validation errors registration, focus, and scrolling.
 */
export function useFormValidation(
    formTemplateRef: TemplateRef<HTMLFormElement>,
    props: ValidationProps,
    fields: Map<string, FieldInternalState>,
    emit: ValidationEmit,
): {
    validationErrors: Ref<ValidationErrors>;
    clearValidationErrors: () => void;
    handleValidationError: (error: ValidationResponseError) => void;
} {
    const fieldPropErrors = computed<ValidationErrors>(() => Object.fromEntries(
        [...fields]
            .filter(([, value]) => value.errors.length)
            .map(([key, value]) => [key, value.errors])
    ));

    const reduceMotion = useReducedMotion(props.forceReducedMotion);
    const validationErrors = ref<ValidationErrors>({});

    watch(fieldPropErrors, (errors) => {
        if (isEmptyObject(validationErrors.value)) {
            validationErrors.value = errors;
        }
    }, { once: true });

    /**
     * Return the validation errors for the given field.
     */
    const getFieldErrors = (fieldName: string): string[] => {
        if (fields.has(fieldName)) {
            return fields.get(fieldName)?.errors ?? [];
        }

        return validationErrors.value[fieldName] ?? [];
    }

    const clearValidationErrors = () => {
        validationErrors.value = {};
    };

    /**
     * Return the registered ID of the HTML element
     * that displays validation errors for the given field.
     */
    const getFieldErrorsId = (fieldName: string): string | null => {
        return fields.get(fieldName)?.errorsId ?? null;
    };

    /**
     * Scrolls the first invalid field into view.
     * Use a smooth animation unless the user prefers reduced motion.
     */
    const handleScrollToInvalidField = (target: HTMLElement | null) => {
        if (!target) return;

        // Remember inline style
        const inlineStyle = target.style.cssText;

        // Transform the offset to px if unitless
        const offset = Number.isFinite(Number(props.scrollOffset)) && props.scrollOffset !== '0'
            ? `${props.scrollOffset}px`
            : props.scrollOffset;

        target.style.removeProperty('scroll-margin-block');
        target.style.removeProperty('scroll-margin-block-start');
        target.style.setProperty('scroll-margin-top', offset, 'important');

        target.scrollIntoView({
            behavior: reduceMotion.value ? 'instant' : 'smooth',
            block: 'start',
        });

        // Restore inline style
        inlineStyle ? target.style.cssText = inlineStyle : target.removeAttribute('style');
    };

    /**
     * Register and emit the validation errors.
     * If enabled, focus and scroll to the first invalid field.
     */
    const handleValidationError = (error: ValidationResponseError) => {
        emit('validation-fail', error);

        if (!props.validate) return;

        validationErrors.value = {...(error.response.body?.errors ?? {}), ...fieldPropErrors.value};

        // Wait for `aria-invalid` attributes to be updated
        nextTick(() => {
            if (formTemplateRef.value === null) return;

            // Find the first invalid field that is visible
            const invalidField = [...formTemplateRef.value.querySelectorAll<HTMLElement>('[aria-invalid="true"]')]
                .find((el) => el.checkVisibility());

            if (!invalidField) return;

            if (props.setFocusOnValidationError) {
                invalidField.focus({ preventScroll: true });
            }

            if (!props.scrollToInvalidField) return;

            props.handleScrollToInvalidField
                ? props.handleScrollToInvalidField(invalidField, validationErrors, reduceMotion)
                : handleScrollToInvalidField(invalidField);
        });
    };

    provide(ValidationErrorsKey, validationErrors);
    provide(FieldErrorsGetterKey, getFieldErrors);
    provide(FieldErrorsIdGetterKey, getFieldErrorsId);

    return {
        validationErrors,
        clearValidationErrors,
        handleValidationError,
    };
}
