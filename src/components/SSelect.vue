<template>
    <select
        :id="internalState.id"
        :name="internalState.name"
        class="form-field"
        :class="{
            'form-field--invalid': hasErrors,
            'form-field--select-placeholder': isPlaceholderSelected,
        }"
        :aria-invalid="hasErrors"
        :aria-describedby="describedBy"
        v-model="internalState.value"
    >
        <slot name="options">
            <option v-if="showPlaceholder" value="" :disabled="!selectablePlaceholder">
                {{ computedPlaceholder }}
            </option>

            <template v-for="(group, groupIndex) in computedOptions" :key="groupIndex">
                <optgroup v-if="group.group !== null" :label="group.group" :disabled="group.disabled">
                    <option
                        v-for="option in group.options"
                        :key="option.value"
                        :value="option.value"
                        :disabled="option.disabled"
                    >
                        {{ option.label }}
                    </option>
                </optgroup>
                <template v-else>
                    <option
                        v-for="option in group.options"
                        :key="option.value"
                        :value="option.value"
                        :disabled="option.disabled"
                    >
                        {{ option.label }}
                    </option>
                </template>
            </template>
        </slot>
    </select>
</template>

<script setup lang="ts">
    import { computed, inject } from 'vue';
    import { useFieldInternalState } from '../composables/fieldInternalState';
    import { useFieldRegistration } from '../composables/fieldRegistration';
    import { useFieldValidation } from '../composables/fieldValidation';
    import {
        isSelectOptionValue,
        isSelectOptionValuesList,
        isSelectRawOption,
        isSelectRawOptionGroup,
        isSelectRawOptionList,
        isSelectRawOptions,
    } from '../guards/select';
    import type { FieldProps } from '../types/form';
    import { LocalizationKey } from '../types/injectionKeys';
    import type {
        ComputedSelectOption,
        ComputedSelectOptionGroup,
        RawSelectOption,
        RawSelectOptionGroup,
        RawSelectOptions,
        SelectOptionValue,
    } from '../types/select';

    type ModelValue = SelectOptionValue | null | undefined;

    type SelectOptionsProp =
        RawSelectOptions | Array<SelectOptionValue | RawSelectOption | RawSelectOptionGroup | RawSelectOptions>;

    interface SelectProps extends FieldProps<ModelValue> {
        options: SelectOptionsProp;
        placeholder?: string;
        showPlaceholder?: boolean;
        selectablePlaceholder?: boolean;
    }

    const props = withDefaults(defineProps<SelectProps>(), {
        describedByValidationErrors: true,
        validate: true,
        showPlaceholder: true,
        selectablePlaceholder: false,
    });

    const emit = defineEmits<{
        'update:modelValue': [value: ModelValue];
    }>();

    // Internal state
    const { internalState } = useFieldInternalState<ModelValue>(props, emit, '');
    useFieldRegistration(internalState);

    // Placeholder
    const t = inject(LocalizationKey, (_, fallback = '') => fallback);

    const computedPlaceholder = computed(() => props.placeholder ?? t('selectPlaceholder', '- Select an option -'));
    const isPlaceholderSelected = computed(() => props.showPlaceholder && internalState.value === '');

    // Validation
    const { hasErrors, describedBy } = useFieldValidation(internalState, props);

    // Options
    const computedOptions = computed<ComputedSelectOptionGroup[]>(prepareOptions);

    function prepareOptions(): ComputedSelectOptionGroup[] {
        if (isSelectRawOptions(props.options)) {
            return [normalizeOptionsGroup(null, props.options)];
        }

        if (!Array.isArray(props.options)) {
            throwInvalidOptionsError();
        }

        return props.options.map((entry) => {
            if (isSelectOptionValue(entry)) {
                return {
                    group: null,
                    options: [normalizeOptionValue(entry)],
                    disabled: false,
                };
            }

            if (isSelectRawOption(entry)) {
                return {
                    group: null,
                    options: [normalizeRawOption(entry)],
                    disabled: false,
                };
            }

            if (isSelectRawOptionGroup(entry)) {
                return normalizeOptionsGroup(entry.group, entry.options, entry.disabled);
            }

            if (isSelectRawOptions(entry)) {
                return normalizeOptionsGroup(null, entry);
            }

            throwInvalidOptionsError();
        });
    }

    function normalizeOptionValue(value: SelectOptionValue): ComputedSelectOption {
        return {
            value,
            label: String(value),
            disabled: false,
        };
    }

    function normalizeRawOption(option: RawSelectOption): ComputedSelectOption {
        return {
            value: option.value,
            label: option.label,
            disabled: option.disabled ?? false,
        };
    }

    function normalizeRawOptions(options: RawSelectOptions): ComputedSelectOption[] {
        if (isSelectOptionValuesList(options)) {
            return options.map(normalizeOptionValue);
        }

        if (isSelectRawOptionList(options)) {
            return options.map(normalizeRawOption);
        }

        return Object.entries(options).map(([value, label]) => ({
            value,
            label: String(label),
            disabled: false,
        }));
    }

    function normalizeOptionsGroup(
        group: string | null,
        options: RawSelectOptions,
        disabled?: boolean | null,
    ): ComputedSelectOptionGroup {
        return {
            group,
            options: normalizeRawOptions(options),
            disabled: disabled ?? false,
        };
    }

    function throwInvalidOptionsError(): never {
        throw new Error(`Sonata Vue Components: Invalid "options" prop for the "${internalState.name}" select field.`);
    }
</script>
