import type { SubmitErrorEmit } from '../composables/formErrorHandling';
import type { SubmitEmit, SubmitPreventedEmit, SuccessEmit } from '../composables/formSubmit';
import type { ValidationEmit } from '../composables/formValidation';

export type FormInputValue =
    | string
    | number
    | boolean
    | Date
    | Blob
    | File
    | File[]
    | FormInputValue[]
    | { [key: string]: FormInputValue }
    | null
    | undefined;

export type FormModelValue = Record<string, FormInputValue>;

export type FormEmits = SubmitEmit & SubmitPreventedEmit & SubmitErrorEmit & SuccessEmit & ValidationEmit;

export interface FieldInternalState<TValue = unknown> {
    name: string;
    value: TValue;
    defaultValue: TValue | null;
    initialValue: TValue | null;
    id: string;
    errors: string[];
    errorsId: string;
}

export interface FieldProps<TValue> {
    name: string;
    modelValue?: TValue;
    id?: string;
    ariaDescribedby?: string;
    describedByValidationErrors?: boolean;
    errors?: string[];
    errorsId?: string;
    validate?: boolean;
}
