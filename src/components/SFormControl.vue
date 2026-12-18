<template>
    <div :class="['form-control', props.class]">
        <label v-if="hasLabel && !isChoiceField" :for="props.id ?? props.name" :class="labelClass">
            <slot name="label">{{ label }}</slot>
        </label>

        <component
            :is="component"
            :id="props.id"
            :name="props.name"
            :label="isChoiceField ? label : undefined"
            :class="fieldClass"
            :label-class="isChoiceField ? labelClass : undefined"
            :aria-describedby="describedBy"
            :type="isTextField ? normalizedType : undefined"
            v-bind="$attrs"
        >
            <template v-if="slots.default" #default="slotProps">
                <slot v-bind="slotProps" />
            </template>
        </component>

        <SFieldErrors :name="props.name" :class="['mb-0', { 'mt-1.5': isChoiceField }]" />

        <ul
            v-if="hasHelpText"
            :id="helpTextId"
            :class="['help-text list-reset', { 'mt-1.5': isChoiceField || hasErrors }]"
        >
            <li v-for="(line, i) in helpText" :key="i">{{ line }}</li>
        </ul>
    </div>
</template>

<script lang="ts">
    import type { Component, HTMLAttributes } from 'vue';
    import type { ChoiceDefaultSlot } from '../types/choice';
    import SCheckbox from './SCheckbox.vue';
    import SFileField from './SFileField.vue';
    import SRadio from './SRadio.vue';
    import SSelect from './SSelect.vue';
    import STextArea from './STextArea.vue';
    import STextField from './STextField.vue';

    const AVAILABLE_COMPONENTS: Record<string, Component> = {
        checkbox: SCheckbox,
        file: SFileField,
        radio: SRadio,
        select: SSelect,
        text: STextField,
        textarea: STextArea,
    } as const;

    const TEXT_TYPES = [
        'color',
        'date',
        'datetime-local',
        'email',
        'month',
        'number',
        'password',
        'search',
        'tel',
        'text',
        'time',
        'url',
        'week',
    ] as const;

    type TextFieldTypes = (typeof TEXT_TYPES)[number];

    type FormControlType = TextFieldTypes | 'checkbox' | 'file' | 'radio' | 'select' | 'textarea';

    interface FormControlProps<T extends FormControlType> {
        name: string;
        type?: T;
        id?: string;
        label?: string;
        help?: string | string[];
        class?: HTMLAttributes['class'];
        fieldClass?: HTMLAttributes['class'];
        labelClass?: HTMLAttributes['class'];
        ariaDescribedby?: string;
    }

    interface DefaultSlot {
        checkbox: ChoiceDefaultSlot;
        radio: ChoiceDefaultSlot;
        select: () => any;
    }
</script>

<script setup lang="ts" generic="T extends FormControlType">
    import { computed, inject, useId } from 'vue';
    import { FieldErrorsGetterKey } from '../types/injectionKeys';
    import { toArray } from '../utils/toArray';
    import SFieldErrors from './SFieldErrors.vue';

    defineOptions({
        inheritAttrs: false,
    });

    const slots = defineSlots<{
        default?: T extends keyof DefaultSlot ? DefaultSlot[T] : never;
        label?: () => any;
    }>();

    const props = defineProps<FormControlProps<T>>();

    // Component type
    const normalizedType = computed(() => props.type?.toLowerCase() ?? 'text');

    const isTextField = computed(() => (TEXT_TYPES as readonly string[]).includes(normalizedType.value));

    const isChoiceField = computed(() => normalizedType.value === 'checkbox' || normalizedType.value === 'radio');

    const component = computed(() => {
        if (isTextField.value) {
            return STextField;
        }

        if (normalizedType.value in AVAILABLE_COMPONENTS) {
            return AVAILABLE_COMPONENTS[normalizedType.value];
        }

        throw new Error(`Sonata Vue Components: Invalid "type" for "${props.name}" field.`);
    });

    // Label
    const hasLabel = computed(() => Boolean(props.label || slots.label));

    // Help text
    const helpText = computed(() => (props.help ? toArray(props.help) : []));

    const hasHelpText = computed(() => helpText.value.length > 0);

    const uniqueId = useId();

    const helpTextId = computed(() => {
        if (!hasHelpText.value) return undefined;

        return (props.id ?? props.name) + `-help-${uniqueId}`;
    });

    // Described by
    const describedBy = computed(
        () => [helpTextId.value, props.ariaDescribedby].filter(Boolean).join(' ') || undefined,
    );

    // Validation errors
    const getFieldErrors = inject(FieldErrorsGetterKey, () => []);
    const fieldErrors = computed(() => getFieldErrors(props.name));
    const hasErrors = computed(() => fieldErrors.value.length > 0);
</script>
