<template>
    <template v-if="hasOptions">
        <slot :options="computedOptions" :input="CheckboxVnode">
            <fieldset v-bind="$attrs" :disabled="disabled" :aria-describedby="describedBy">
                <legend v-if="label" :class="legendClass">{{ label }}</legend>
                <label
                    v-for="{ label: optionLabel, value, disabled } in computedOptions"
                    :key="value"
                    :class="['choice-label', labelClass ?? 'mb-1']"
                >
                    <CheckboxVnode :class="inputClass" :value="value" :disabled="disabled" />
                    {{ optionLabel }}
                </label>
            </fieldset>
        </slot>
    </template>

    <label v-else-if="hasLabel" :class="['choice-label', labelClass]" v-bind="$attrs">
        <CheckboxVnode
            :class="inputClass"
            :value="computedValue"
            :disabled="disabled"
            :aria-describedby="describedBy"
        />
        {{ label }}
    </label>

    <CheckboxVnode
        v-else
        :class="inputClass"
        :value="computedValue"
        :disabled="disabled"
        v-bind="$attrs"
        :aria-describedby="describedBy"
    />
</template>

<script setup lang="ts">
    import { isObject, kebabCase } from 'sonatacss/utils';
    import { type Component, computed, defineComponent, h, type HTMLAttributes, type PropType } from 'vue';
    import { useFieldInternalState } from '../composables/fieldInternalState';
    import { useFieldRegistration } from '../composables/fieldRegistration';
    import { useFieldValidation } from '../composables/fieldValidation';
    import { toArray } from '../utils/toArray';
    import type { ChoiceOptionsProp, ChoiceValue, ComputedChoiceOption } from '../types/choice';
    import type { FieldProps } from '../types/form';
    import { prepareChoiceOptions } from '../utils/prepareChoiceOptions';

    defineOptions({ inheritAttrs: false });

    defineSlots<{
        default?: (props: {
            options: ComputedChoiceOption[];
            input: Component;
        }) => any;
    }>();

    type ModelValue = ChoiceValue | ChoiceValue[] | null | undefined;

    interface vnodeProps {
        value: ChoiceValue;
        id?: string;
    }

    interface CheckboxFieldProps extends FieldProps<ModelValue> {
        label?: string;
        value?: ChoiceValue;
        falseValue?: ChoiceValue | [] | null;
        options?: ChoiceOptionsProp;
        labelClass?: HTMLAttributes['class'];
        legendClass?: HTMLAttributes['class'];
        inputClass?: HTMLAttributes['class'];
        disabled?: boolean;
    }

    const props = withDefaults(defineProps<CheckboxFieldProps>(), {
        modelValue: null, // To prevent Vue's default `false` value in unchecked checkboxes
        describedByValidationErrors: true,
        value: true,
        validate: true,
        falseValue: null,
    });

    const computedValue = computed<ChoiceValue>(() => props.value ?? true);

    const emit = defineEmits<{
        'update:modelValue': [value: ModelValue];
    }>();

    // Internal state
    const { internalState } = useFieldInternalState<ModelValue>(props, emit);
    useFieldRegistration(internalState);

    // Validation
    const { hasErrors, describedBy } = useFieldValidation(internalState, props);

    // Label
    const hasLabel = computed(() => props.label !== undefined);

    // Options
    const hasOptions = computed(() => Array.isArray(props.options) || isObject(props.options));

    const computedOptions = computed<ComputedChoiceOption[]>(prepareOptions);

    function prepareOptions(): ComputedChoiceOption[] {
        const preparedOptions = prepareChoiceOptions(props.options);

        if (preparedOptions !== null) {
            return preparedOptions;
        }

        throw new Error(`Sonata Vue Components: Invalid "options" prop for "${internalState.name}" checkbox field.`);
    }

    // Checkbox vnode
    const CheckboxVnode = defineComponent(
        (vnodeProps: vnodeProps) => {
            const isLooselyChecked = (value: ModelValue, expectsArray: boolean = false): boolean => {
                if (value == null) return false;

                if (expectsArray) {
                    return toArray(value).some((v) => isLooselyChecked(v));
                }

                return String(value) === String(vnodeProps.value);
            };

            return () =>
                h('input', {
                    id: vnodeProps.id ?? `${internalState.id}-${kebabCase(String(vnodeProps.value))}`,
                    class: hasErrors.value ? 'checkbox checkbox--invalid' : 'checkbox',
                    type: 'checkbox',
                    value: vnodeProps.value,
                    checked: isLooselyChecked(internalState.value, hasOptions.value),
                    name: internalState.name,
                    'aria-invalid': hasErrors.value ? 'true' : null,

                    onChange: (event: InputEvent) => {
                        const input = event.target as HTMLInputElement | null;
                        const isChecked = !!input?.checked;

                        if (!hasOptions.value) {
                            internalState.value = isChecked ? vnodeProps.value : props.falseValue;
                            return;
                        }

                        const values = internalState.value
                            ? toArray(internalState.value).filter((v) => !isLooselyChecked(v))
                            : [];

                        if (isChecked) {
                            values.push(vnodeProps.value);
                        }

                        // Use falseValue if the list is empty
                        internalState.value = values.length ? values : props.falseValue;
                    },
                });
        },
        {
            props: {
                value: {
                    type: [String, Number, Boolean] as PropType<ChoiceValue>,
                    required: true,
                },
                id: String,
            },
        },
    );
</script>
