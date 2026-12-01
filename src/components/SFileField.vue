<template>
    <input
        :id="internalState.id"
        :name="internalState.name"
        class="form-field"
        :class="{ 'form-field--invalid': hasErrors }"
        type="file"
        :multiple="props.multiple"
        :aria-invalid="hasErrors"
        :aria-describedby="describedBy"
        ref="inputRef"
        @change="setValue"
    />
</template>

<script setup lang="ts">
    import { useTemplateRef } from 'vue';
    import { useFieldInternalState } from '../composables/fieldInternalState';
    import { useFieldRegistration } from '../composables/fieldRegistration';
    import { useFieldValidation } from '../composables/fieldValidation';
    import type { FieldProps } from '../types/form';

    type ModelValue = File | File[] | null | undefined;

    interface FileFieldProps extends FieldProps<ModelValue> {
        multiple?: boolean;
    }

    const props = withDefaults(defineProps<FileFieldProps>(), {
        describedByValidationErrors: true,
        validate: true,
    });

    const emit = defineEmits<{
        'update:modelValue': [value: ModelValue];
    }>();

    const inputRef = useTemplateRef('inputRef');

    // Internal state
    const { internalState } = useFieldInternalState<ModelValue>(props, emit);
    useFieldRegistration(internalState);

    function setValue() {
        const attachments = Array.from(inputRef.value?.files ?? []).filter(Boolean);

        internalState.value = props.multiple ? attachments : attachments[0];
    }

    // Validation
    const { hasErrors, describedBy } = useFieldValidation(internalState, props);
</script>
