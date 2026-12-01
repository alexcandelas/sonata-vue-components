<template>
    <ul v-if="hasErrors" :id="computedId" class="form-invalid">
        <li v-for="(error, i) in fieldErrors" :key="i" v-text="error"></li>
    </ul>
</template>

<script setup lang="ts">
    import { computed, inject } from 'vue';
    import { FieldErrorsGetterKey, FieldErrorsIdGetterKey } from '../types/injectionKeys';

    const props = defineProps<{
        name: string;
        id?: string;
    }>();

    // Computed element ID
    const getFieldErrorsId = inject(FieldErrorsIdGetterKey);
    const computedId = computed(() => props.id ?? getFieldErrorsId?.(props.name) ?? undefined);

    // Validation errors
    const getFieldErrors = inject(FieldErrorsGetterKey, () => []);
    const fieldErrors = computed(() => getFieldErrors(props.name));
    const hasErrors = computed(() => fieldErrors.value.length > 0);
</script>
