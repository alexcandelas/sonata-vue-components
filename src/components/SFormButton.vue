<template>
    <button :class="['btn', { 'btn--loading': isSubmitting }]" type="submit" :disabled="isSubmitting">
        <slot>{{ t('send', 'Send') }}</slot>
    </button>
</template>

<script setup lang="ts">
    import { inject, ref } from 'vue';
    import { IsSubmittingKey, LocalizationKey } from '../types/injectionKeys';

    const isSubmitting = inject(IsSubmittingKey, ref(false));

    // Localization
    const t = inject(LocalizationKey, (_, fallback = '') => fallback);
</script>
