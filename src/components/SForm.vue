<template>
    <form :action="action" :method="method" ref="form" @submit.prevent="submit">
        <slot
            :fields="fields"
            :field-values="fieldValues"
            :is-submitting="isSubmitting"
            :validation-errors="validationErrors"
            :has-validation-errors="Object.keys(validationErrors).length > 0"
            :response-error="responseError"
            :is-payload-size-error="isPayloadSizeError"
            :clear="clear"
            :reset="reset"
            :clear-errors="clearErrors"
        />
    </form>
</template>

<script setup lang="ts">
    import { isEmptyObject } from 'sonatacss/utils';
    import { provide, readonly, type Ref, useTemplateRef } from 'vue';
    import { useFormErrorHandling } from '../composables/formErrorHandling';
    import { useFormFieldRegistration } from '../composables/formFieldRegistration';
    import { useFormModelBinding } from '../composables/formModelBinding';
    import type { RequestConfig } from '../composables/formRequest';
    import { useFormReset } from '../composables/formReset';
    import type { ResponseError, SuccessfulResponse } from '../composables/formResponse';
    import { useFormSubmit } from '../composables/formSubmit';
    import {
        useFormValidation,
        type ValidationErrors,
        type ValidationResponseError,
    } from '../composables/formValidation';
    import type { FieldInternalState, FormEmits, FormModelValue } from '../types/form';
    import { IsSubmittingKey } from '../types/injectionKeys';
    import { clone } from '../utils/clone';

    defineSlots<{
        default?: (props: {
            fields: Map<string, FieldInternalState>;
            fieldValues: FormModelValue;
            isSubmitting: boolean;
            validationErrors: ValidationErrors;
            hasValidationErrors: boolean;
            responseError: ResponseError | TypeError | null;
            isPayloadSizeError: boolean;
            clear: () => void;
            reset: () => void;
            clearErrors: () => void;
        }) => any;
    }>();

    interface FormProps {
        initial?: FormModelValue;
        append?: Record<string, unknown>;
        // Request
        action: string;
        method?: string;
        requestConfig?: RequestConfig;
        useMethodSpoofing?: boolean;
        preventSubmit?: boolean;
        // XSRF
        xsrfToken?: string;
        xsrfCookieName?: string;
        xsrfHeaderName?: string;
        forceXsrfHeader?: boolean;
        // Response error
        tokenMismatchStatusCode?: number | number[];
        reloadWhenUnauthorized?: boolean;
        reloadOnCsrfTokenMismatch?: boolean;
        // Response redirect
        redirect?: string;
        followRedirects?: boolean;
        // Validation
        validate?: boolean;
        validationStatusCode?: number | number[];
        scrollToInvalidField?: boolean;
        scrollOffset?: string;
        forceReducedMotion?: boolean;
        setFocusOnValidationError?: boolean;
        // Handlers
        handleSuccess?: (response: SuccessfulResponse) => void;
        handleResponseError?: (response: ResponseError | SyntaxError | TypeError) => void;
        handleResponseRedirect?: (response: Response) => void;
        handleValidationError?: (response: ValidationResponseError) => void;
        handleScrollToInvalidField?: (
            invalidField: HTMLElement | null,
            validationErrors: Ref<ValidationErrors>,
            reduceMotion: Ref<boolean>,
        ) => void;
    }

    const props = withDefaults(defineProps<FormProps>(), {
        method: 'POST',
        useMethodSpoofing: true,
        // Request
        preventSubmit: false,
        // XSRF
        xsrfCookieName: 'XSRF-TOKEN',
        xsrfHeaderName: 'X-XSRF-TOKEN',
        forceXsrfHeader: false,
        // Response error
        tokenMismatchStatusCode: 419,
        reloadOnCsrfTokenMismatch: true,
        // Response redirect
        followRedirects: true,
        // Validation
        validate: true,
        validationStatusCode: 422,
        scrollToInvalidField: true,
        scrollOffset: '4rem',
        forceReducedMotion: false,
        setFocusOnValidationError: true,
    });

    const emit = defineEmits<FormEmits>();
    const formTemplateRef = useTemplateRef('form');

    // Model binding
    const model = defineModel<FormModelValue>({ default: () => ({}) });

    if (props.initial && isEmptyObject(model.value)) {
        model.value = clone(props.initial);
    }

    const { fields, fieldValues } = useFormFieldRegistration(model, props.initial);
    useFormModelBinding(model, fields, fieldValues);
    const { clear, reset } = useFormReset(formTemplateRef, fields);

    // Error handling
    const { validationErrors, clearValidationErrors, handleValidationError } = useFormValidation(
        formTemplateRef,
        props,
        fields,
        emit,
    );

    const { responseError, isPayloadSizeError, handleResponseError, shouldReloadAfterError, clearErrors } =
        useFormErrorHandling(props, emit, clearValidationErrors);

    // Submit
    const { submit, isSubmitting } = useFormSubmit(
        fieldValues,
        formTemplateRef,
        props,
        emit,
        clearErrors,
        shouldReloadAfterError,
        handleValidationError,
        handleResponseError,
    );

    provide(IsSubmittingKey, readonly(isSubmitting));

    defineExpose({
        fieldValues,
        formTemplateRef,
        clear,
        reset,
        clearErrors,
        submit,
        isSubmitting,
        validationErrors,
        responseError,
        isPayloadSizeError,
    });
</script>
