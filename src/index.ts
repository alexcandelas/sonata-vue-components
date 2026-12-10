import { merge } from 'sonatacss/utils';
import { type App } from 'vue';
import { useLocalization } from './composables/l10n';
import { LocalizationKey } from './types/injectionKeys';

export interface Configuration {
    lang: string;
    translations: Record<string, string>;
}

const SVC_DEFAULT_CONFIG: Configuration = {
    lang: 'en',
    translations: {},
};

export default {
    install(app: App, config: Partial<Configuration> = {}) {
        const resolvedConfig = merge({}, SVC_DEFAULT_CONFIG, config) as Configuration;

        const { t } = useLocalization(resolvedConfig.lang, resolvedConfig.translations);

        app.provide(LocalizationKey, t);
    },
};

export { default as SCheckbox } from './components/SCheckbox.vue';
export { default as SFieldErrors } from './components/SFieldErrors.vue';
export { default as SFileField } from './components/SFileField.vue';
export { default as SForm } from './components/SForm.vue';
export { default as SFormButton } from './components/SFormButton.vue';
export { default as SFormControl } from './components/SFormControl.vue';
export { default as SRadio } from './components/SRadio.vue';
export { default as SSelect } from './components/SSelect.vue';
export { default as SSwitch } from './components/SSwitch.vue';
export { default as STextArea } from './components/STextArea.vue';
export { default as STextField } from './components/STextField.vue';

export { useFieldInternalState, type FieldInternalStateProps } from './composables/fieldInternalState';
export { useFieldRegistration } from './composables/fieldRegistration';
export { useFieldValidation } from './composables/fieldValidation';
export { useFormErrorHandling } from './composables/formErrorHandling';
export { useFormFieldRegistration } from './composables/formFieldRegistration';
export { useFormModelBinding } from './composables/formModelBinding';
export { useFormRequest, type FormRequestProps, type RequestConfig } from './composables/formRequest';
export { useFormReset } from './composables/formReset';
export {
    useFormResponse,
    type FormResponseProps,
    type ResponseError,
    type SuccessfulResponse,
} from './composables/formResponse';
export { useFormSubmit, type FormSubmitProps } from './composables/formSubmit';
export { useFormValidation, type ValidationProps, type ValidationResponseError } from './composables/formValidation';
export { useLocalization, type TFunction } from './composables/l10n';
export { useReducedMotion } from './composables/reducedMotion';
export { useXsrfHeader } from './composables/xsrf';

export { clone } from './utils/clone';
export { containsUploadedFiles } from './utils/containsUploadedFiles';
export { hasKey } from './utils/hasKey';
export { isSameOriginUrl } from './utils/isSameOriginUrl';
export { prepareChoiceOptions } from './utils/prepareChoiceOptions';
export { readCookieValue } from './utils/readCookieValue';
export { toArray } from './utils/toArray';
export { toFormData } from './utils/toFormData';

export * from './guards/choice';
export * from './guards/select';

export * from './types/injectionKeys';
export type * from './types/choice';
export type * from './types/form';
export type * from './types/select';
