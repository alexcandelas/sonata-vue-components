import { computed, type ComputedRef, type Ref, ref, type TemplateRef } from 'vue';
import type { FormModelValue } from '../types/form';
import { containsUploadedFiles } from '../utils/containsUploadedFiles';
import { toArray } from '../utils/toArray';
import { type FormRequestProps, useFormRequest } from './formRequest';
import {
    type FormResponseProps,
    type ResponseError,
    type SuccessfulResponse,
    useFormResponse,
} from './formResponse';
import type { ValidationResponseError } from './formValidation';

export type SubmitEmit = (event: 'submit') => void;
export type SubmitPreventedEmit = (event: 'submit-prevented', value: string|null) => void;
export type SuccessEmit = (event: 'success', value: SuccessfulResponse) => void;

export interface FormSubmitProps extends FormResponseProps, FormRequestProps {
    action: string;
    preventSubmit: boolean;
    validationStatusCode: number | number[];
    handleSuccess?: (response: SuccessfulResponse) => void;
    handleResponseError?: (error: ResponseError | SyntaxError | TypeError) => void;
    handleValidationError?: (error: ValidationResponseError) => void;
}

export function useFormSubmit(
    fieldValues: ComputedRef<FormModelValue>,
    formTemplateRef: TemplateRef<HTMLFormElement>,
    props: FormSubmitProps,
    emit: SubmitEmit & SubmitPreventedEmit & SuccessEmit,
    clearErrors: () => void,
    shouldReloadAfterError: (error: ResponseError) => boolean,
    handleValidationError: (error: ValidationResponseError) => void,
    handleResponseError: (error: ResponseError | SyntaxError | TypeError) => void,
): {
    submit: () => void;
    isSubmitting: Ref<boolean>;
} {
    const isSubmitting = ref(false);

    const { buildQueryUrl, buildRequestBody, buildRequestHeaders, resolveRequestConfig } = useFormRequest(fieldValues, props);
    const { processResponse } = useFormResponse(props);

    const formMethod = computed(() => {
        const methodProp = props.method.toUpperCase();

        if (methodProp === 'GET' || !props.useMethodSpoofing) {
            return methodProp;
        }

        return 'POST';
    });

    const shouldUseFormData = (): boolean => {
        const enctype = formTemplateRef.value?.getAttribute('enctype');

        if (enctype?.toLowerCase() === 'multipart/form-data') {
            return true;
        }

        return containsUploadedFiles(fieldValues.value);
    };

    const submit = () => {
        if (isSubmitting.value) return;

        const isGetRequest = formMethod.value === 'GET';
        const formAction = isGetRequest ? buildQueryUrl() : props.action;

        if (isGetRequest && !props.preventSubmit) {
            window.location.href = formAction;
            return;
        }

        if (props.preventSubmit) {
            emit('submit-prevented', isGetRequest ? formAction : null);
            return;
        }

        const useFormData = shouldUseFormData();

        isSubmitting.value = true;
        clearErrors();

        emit('submit');

        fetch(formAction, {
            method: formMethod.value,
            body: buildRequestBody(useFormData),
            headers: buildRequestHeaders(useFormData),
            ...resolveRequestConfig(),
        })
            .then(processResponse)
            .then((response: SuccessfulResponse) => {
                emit('success', response);

                if (props.handleSuccess) {
                    // Prevent errors in the handler from falling through
                    Promise.resolve()
                        .then(() => props.handleSuccess!(response))
                        .catch(error => {
                            console.error('Error in handleSuccess callback.', error);
                        });
                }
            })
            .catch((error: ResponseError | SyntaxError | TypeError | ValidationResponseError) => {
                const isTypeError = error instanceof TypeError;
                const isSyntaxError = error instanceof SyntaxError;

                if (!isTypeError && !isSyntaxError && shouldReloadAfterError(error)) {
                    window.location.reload();
                    return;
                }

                const validationFailed = !isTypeError && !isSyntaxError && toArray(props.validationStatusCode).includes(error.status);

                if (validationFailed) {
                    props.handleValidationError
                        ? props.handleValidationError(error as ValidationResponseError)
                        : handleValidationError(error as ValidationResponseError);
                    return;
                }

                props.handleResponseError ? props.handleResponseError(error) : handleResponseError(error);
            })
            .finally(() => {
                isSubmitting.value = false;
            });
    };

    return {
        submit,
        isSubmitting,
    };
}
