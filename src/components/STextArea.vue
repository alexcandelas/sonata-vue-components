<template>
    <textarea
        :id="internalState.id"
        :name="internalState.name"
        class="form-field"
        :class="{
            'form-field--invalid': hasErrors,
            'form-field--no-scrollbar': !hasScrollbar,
        }"
        rows="6"
        :aria-invalid="hasErrors"
        :aria-describedby="describedBy"
        ref="textareaRef"
        v-model="internalState.value"
    ></textarea>
</template>

<script setup lang="ts">
    import { computed, useTemplateRef } from 'vue';
    import { useFieldInternalState } from '../composables/fieldInternalState';
    import { useFieldRegistration } from '../composables/fieldRegistration';
    import { useFieldValidation } from '../composables/fieldValidation';
    import type { FieldProps } from '../types/form';

    type ModelValue = string | null | undefined;

    const props = withDefaults(defineProps<FieldProps<ModelValue>>(), {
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

    // Scrollbar
    const textareaRef = useTemplateRef('textareaRef');

    const hasScrollbar = computed(() => {
        if (!internalState.value || !textareaRef.value) {
            return false;
        }

        return textareaRef.value.scrollHeight >= textareaRef.value.offsetHeight;
    });
</script>
