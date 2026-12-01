<template>
    <input
        :id="internalState.id"
        :name="internalState.name"
        class="form-field"
        :class="{ 'form-field--invalid': hasErrors }"
        type="text"
        :aria-invalid="hasErrors"
        :aria-describedby="describedBy"
        :inputmode="inputMode"
        :value="internalState.value"
        @input="formatValue"
    />
</template>

<script setup lang="ts">
    import { computed } from 'vue';
    import { useFieldInternalState } from '../composables/fieldInternalState';
    import { useFieldRegistration } from '../composables/fieldRegistration';
    import { useFieldValidation } from '../composables/fieldValidation';
    import type { FieldProps } from '../types/form';
    import { hasKey } from '../utils/hasKey';

    type ModelValue = string | null | undefined;

    type InputMode = 'search' | 'numeric' | 'decimal' | 'text' | 'email' | 'tel' | 'url' | 'none' | undefined;

    interface TextFieldProps extends FieldProps<ModelValue> {
        inputmode?: InputMode;
        regex?: string;
    }

    const props = withDefaults(defineProps<TextFieldProps>(), {
        describedByValidationErrors: true,
        validate: true,
    });

    const emit = defineEmits<{
        'update:modelValue': [value: ModelValue];
    }>();

    // Internal state
    const { internalState } = useFieldInternalState<ModelValue>(props, emit);
    useFieldRegistration(internalState);

    // Validation
    const { hasErrors, describedBy } = useFieldValidation(internalState, props);

    // Regex
    const PRESET_REGEX = {
        numeric: '\\d+',
        decimal: '[\\d.,]+',
    } as const;

    const regex = computed<RegExp | null>(() => {
        if (props.regex === undefined || props.regex === null) return null;

        if (hasKey(props.regex, PRESET_REGEX)) {
            return new RegExp(PRESET_REGEX[props.regex], 'g');
        }

        return new RegExp(props.regex, 'g');
    });

    /**
     * Filter valid characters based on the registered regular expression.
     */
    function formatValue(e: Event) {
        const fieldElement = e.target as HTMLInputElement;

        if (regex.value === null) {
            internalState.value = fieldElement.value;
            return;
        }

        const matches = fieldElement.value.match(regex.value);
        const oldValue = internalState.value;
        const newValue = matches ? matches.join('') : '';

        if (newValue === oldValue) {
            const cursorPosition = (fieldElement.selectionStart ?? newValue.length) - 1;

            // Force update of the input value
            fieldElement.value = newValue;

            // Keep the cursor in the same position when entering invalid characters
            fieldElement.setSelectionRange(cursorPosition, cursorPosition);
        }

        internalState.value = newValue;
    }

    // Input mode attribute
    const inputMode = computed<InputMode>(() => {
        if (props.inputmode) return props.inputmode;

        if (props.regex && hasKey(props.regex, PRESET_REGEX)) {
            return props.regex;
        }

        return undefined;
    });
</script>
