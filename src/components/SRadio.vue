<template>
    <slot :options="computedOptions" :input="RadioVnode">
        <fieldset v-bind="$attrs" :disabled="disabled" :aria-describedby="describedBy">
            <legend v-if="label" :class="legendClass">{{ label }}</legend>
            <label
                v-for="{ label: optionLabel, value, disabled } in computedOptions"
                :key="value"
                :class="['choice-label', labelClass ?? 'mb-1']"
            >
                <RadioVnode :class="inputClass" :value="value" :disabled="disabled" />
                {{ optionLabel }}
            </label>
        </fieldset>
    </slot>
</template>

<script setup lang="ts">
    import { kebabCase } from 'sonatacss/utils';
    import { type Component, computed, defineComponent, h, type HTMLAttributes, type PropType } from 'vue';
    import { useFieldInternalState } from '../composables/fieldInternalState';
    import { useFieldRegistration } from '../composables/fieldRegistration';
    import { useFieldValidation } from '../composables/fieldValidation';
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

    type ModelValue = ChoiceValue | null | undefined;

    interface vnodeProps {
        value: ChoiceValue;
        id?: string;
    }

    interface RadioFieldProps extends FieldProps<ModelValue> {
        label: string;
        options: ChoiceOptionsProp;
        labelClass?: HTMLAttributes['class'];
        legendClass?: HTMLAttributes['class'];
        inputClass?: HTMLAttributes['class'];
        disabled?: boolean;
    }

    const props = withDefaults(defineProps<RadioFieldProps>(), {
        modelValue: null, // To prevent Vue's default `false` value in unchecked radios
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

    // Options
    const computedOptions = computed<ComputedChoiceOption[]>(prepareOptions);

    function prepareOptions(): ComputedChoiceOption[] {
        if (props.options === undefined) {
            throw new Error(`Sonata Vue Components: "${internalState.name}" radio field is missing an "options" prop.`);
        }

        const preparedOptions = prepareChoiceOptions(props.options);

        if (preparedOptions !== null) {
            return preparedOptions;
        }

        throw new Error(`Sonata Vue Components: Invalid "options" prop for the "${internalState.name}" radio field.`);
    }

    // Radio vnode
    const RadioVnode = defineComponent(
        (vnodeProps: vnodeProps) => {
            return () =>
                h('input', {
                    id: vnodeProps.id ?? `${internalState.id}-${kebabCase(String(vnodeProps.value))}`,
                    class: hasErrors.value ? 'radio radio--invalid' : 'radio',
                    type: 'radio',
                    value: vnodeProps.value,
                    checked: internalState.value != null && String(internalState.value) === String(vnodeProps.value),
                    name: internalState.name,
                    'aria-invalid': hasErrors.value ? 'true' : null,

                    onChange: (event: InputEvent) => {
                        const input = event.target as HTMLInputElement | null;
                        const isChecked = !!input?.checked;

                        if (isChecked) {
                            internalState.value = vnodeProps.value;
                        }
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
