import { isChoiceRawOptions, isChoiceValueList, isChoiceValueObject } from '../guards/choice';
import type { ChoiceOptionsProp, ComputedChoiceOption } from '../types/choice';

/**
 * Return a prepared array of choice options.
 */
export function prepareChoiceOptions(options?: ChoiceOptionsProp): ComputedChoiceOption[] | null {
    // [foo, bar, ...]
    if (isChoiceValueList(options)) {
        return options.map((option) => ({
            value: option,
            label: String(option),
            disabled: false,
        }));
    }

    // {foo: 'Foo', bar: 'Bar'}
    if (isChoiceValueObject(options)) {
        return Object.entries(options).map(([value, label]) => ({
            value,
            label: String(label),
            disabled: false,
        }));
    }

    // [{value: 'foo', label: 'Foo', disabled?: false}, ...]
    if (isChoiceRawOptions(options)) {
        return options.map((option) => ({
            value: option.value,
            label: String(option.label),
            disabled: option.disabled ?? false,
        }));
    }

    return null;
}
