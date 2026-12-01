import type { InjectionKey, Ref } from 'vue';
import type { ValidationErrors } from '../composables/formValidation';
import type { TFunction } from '../composables/l10n';
import type { FieldInternalState } from './form';

export const FormFieldRegistrationKey: InjectionKey<{
    registerField: (field: FieldInternalState) => void;
    deleteField: (field: FieldInternalState | string) => void;
}> = Symbol('formFieldRegistration');

export const FieldErrorsGetterKey: InjectionKey<(fieldName: string) => string[]> = Symbol(
    'fieldErrorsGetterInjectionKey',
);

export const FieldErrorsIdGetterKey: InjectionKey<(fieldName: string) => string | null> = Symbol(
    'fieldErrorsIdGetterInjectionKey',
);

export const IsSubmittingKey: InjectionKey<Ref<boolean>> = Symbol('isSubmittingInjectionKey');

export const LocalizationKey: InjectionKey<TFunction> = Symbol('localizationInjectionKey');

export const ValidationErrorsKey: InjectionKey<Ref<ValidationErrors>> = Symbol('validationErrorsInjectionKey');
