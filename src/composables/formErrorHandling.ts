import { computed, type ComputedRef, type Ref, ref } from 'vue';
import { toArray } from '../utils/toArray';
import type { ResponseError } from './formResponse';

export type SubmitErrorEmit = (event: 'submit-error', value: ResponseError | SyntaxError | TypeError) => void;

interface ErrorHandlingProps {
    tokenMismatchStatusCode: number | number[];
    reloadWhenUnauthorized: boolean;
    reloadOnCsrfTokenMismatch: boolean;
}

export function useFormErrorHandling(
    props: ErrorHandlingProps,
    emit: SubmitErrorEmit,
    clearValidationErrors: () => void,
): {
    responseError: Ref<ResponseError | SyntaxError | TypeError | null>;
    isPayloadSizeError: ComputedRef<boolean>;
    handleResponseError: (error: ResponseError | SyntaxError |  TypeError) => void;
    shouldReloadAfterError: (error: ResponseError) => boolean;
    clearErrors: () => void;
} {
    const responseError = ref<ResponseError | SyntaxError | TypeError | null>(null);

    const isPayloadSizeError = computed(() => {
        if (responseError.value instanceof SyntaxError || responseError.value instanceof TypeError) {
            return false;
        }

        return responseError.value?.status === 413;
    });

    /**
     * Register and emit the received response error.
     */
    const handleResponseError = (error: ResponseError | SyntaxError | TypeError): void => {
        emit('submit-error', error);

        responseError.value = error;
    };

    /**
     * Determine if the form should be reloaded after an "unauthorized" or a "token mismatch" error.
     */
    const shouldReloadAfterError = (error: ResponseError): boolean => {
        const reloadByUnauthorized = props.reloadWhenUnauthorized && error.status === 401;
        const isTokenMismatch = toArray(props.tokenMismatchStatusCode).includes(error.status);
        const reloadByCsrfTokenMismatch = props.reloadOnCsrfTokenMismatch && isTokenMismatch;

        return reloadByUnauthorized || reloadByCsrfTokenMismatch;
    };

    /**
     * Clear response and validation errors.
     */
    const clearErrors = (): void => {
        responseError.value = null;
        clearValidationErrors();
    };

    return {
        responseError,
        isPayloadSizeError,
        handleResponseError,
        shouldReloadAfterError,
        clearErrors,
    };
}
