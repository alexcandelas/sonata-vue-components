import { isObject } from 'sonatacss/utils';
import type { RawSelectOption, RawSelectOptionGroup, RawSelectOptions, SelectOptionValue } from '../types/select';

export function isSelectOptionValue(option: unknown): option is SelectOptionValue {
    return typeof option === 'string' || typeof option === 'number';
}

export function isSelectOptionValuesList(options: unknown): options is SelectOptionValue[] {
    if (!Array.isArray(options)) return false;

    return options.every(isSelectOptionValue);
}

export function isSelectOptionValuesObject(options: unknown): options is Record<string, SelectOptionValue> {
    if (!isObject(options)) return false;

    return Object.values(options).every(isSelectOptionValue);
}

export function isSelectRawOptions(options: unknown): options is RawSelectOptions {
    return isSelectOptionValuesList(options) || isSelectOptionValuesObject(options) || isSelectRawOptionList(options);
}

export function isSelectRawOption(option: unknown): option is RawSelectOption {
    if (!isObject(option)) return false;

    return typeof option.label === 'string'
        && isSelectOptionValue(option.value)
        && (option.disabled === undefined || typeof option.disabled === 'boolean');
}

export function isSelectRawOptionList(options: unknown): options is RawSelectOption[] {
    if (!Array.isArray(options)) return false;

    return options.every(isSelectRawOption);
}

export function isSelectRawOptionGroup(options: unknown): options is RawSelectOptionGroup {
    if (!isObject(options)) return false;

    return typeof options.group === 'string'
        && isSelectRawOptions(options.options)
        && (options.disabled === undefined || typeof options.disabled === 'boolean');
}
