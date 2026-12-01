import { isObject } from 'sonatacss/utils';
import type { ChoiceValue, RawChoiceOption } from '../types/choice';

export function isChoiceValue(option: unknown): option is ChoiceValue {
    return ['string', 'number', 'boolean'].includes(typeof option);
}

export function isChoiceValueList(options: unknown): options is Array<string | number> {
    if (!Array.isArray(options)) return false;

    return options.every((option) => ['string', 'number'].includes(typeof option));
}

export function isChoiceValueObject(options: unknown): options is Record<string, ChoiceValue> {
    if (!isObject(options)) return false;

    return Object.values(options).every(isChoiceValue);
}

export function isChoiceRawOptions(options: unknown): options is RawChoiceOption[] {
    if (!Array.isArray(options)) return false;

    return options.every((option) => {
        if (!isObject(option)) return false;

        return ['string', 'number'].includes(typeof option.label)
            && ['string', 'number'].includes(typeof option.value)
            && (option.disabled === undefined || typeof option.disabled === 'boolean');
    });
}
