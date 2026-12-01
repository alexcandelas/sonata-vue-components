<template>
    <span
        :class="[
            'form-switch',
            {
                'form-switch--no-motion': animation === 'none',
                'form-switch--invalid': hasErrors,
                [onClass ?? '']: !!internalState.value,
                [offClass ?? '']: !internalState.value,
            },
        ]"
        ref="switch"
    >
        <input
            :id="internalState.id"
            :name="internalState.name"
            class="form-switch__input"
            type="checkbox"
            role="switch"
            :aria-invalid="hasErrors"
            :aria-describedby="describedBy"
            :aria-label="ariaLabel"
            :aria-labelledby="ariaLabelledby"
            :disabled="disabled"
            v-model="internalState.value"
            :defaultChecked.prop="!!internalState.value"
        />
        <span v-if="$slots.iconOn" class="form-switch__icon-on">
            <slot name="iconOn"></slot>
        </span>
        <span v-if="$slots.iconOff" class="form-switch__icon-off">
            <slot name="iconOff"></slot>
        </span>
        <span v-if="$slots.labelOn" class="form-switch__label-on">
            <slot name="labelOn"></slot>
        </span>
        <span v-if="$slots.labelOff" class="form-switch__label-off">
            <slot name="labelOff"></slot>
        </span>
    </span>
</template>

<script setup lang="ts">
    import { computed, useTemplateRef, watch } from 'vue';
    import { useFieldInternalState } from '../composables/fieldInternalState';
    import { useFieldRegistration } from '../composables/fieldRegistration';
    import { useFieldValidation } from '../composables/fieldValidation';
    import type { FieldProps } from '../types/form';

    type ModelValue = boolean | null | undefined;

    interface SwitchFieldProps extends FieldProps<ModelValue> {
        disabled?: boolean;
        animate?: boolean | 'simple' | 'custom';
        onClass?: string;
        offClass?: string;
        ariaLabel?: string;
        ariaLabelledby?: string;
    }

    const props = withDefaults(defineProps<SwitchFieldProps>(), {
        animate: 'custom',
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

    // Animation
    const switchElement = useTemplateRef('switch');
    let hasAnimationListener = false;

    const animation = computed(() => {
        if (typeof props.animate === 'boolean') {
            return props.animate ? 'custom' : 'none';
        }

        return props.animate.toLowerCase() === 'simple' ? 'simple' : 'custom';
    });

    watch(() => internalState.value, (isChecked) => {
        if (switchElement.value === null || animation.value !== 'custom') return;

        const el = switchElement.value;

        el.classList.add(isChecked ? 'form-switch--on' : 'form-switch--off');

        if (!hasAnimationListener) {
            hasAnimationListener = true;
            el.addEventListener('animationend', () => el.classList.remove('form-switch--on', 'form-switch--off'));
        }
    });
</script>
