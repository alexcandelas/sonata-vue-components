import { type MaybeRefOrGetter, onMounted, onUnmounted, type Ref, ref, toValue } from 'vue';

/**
 * Determine if the user prefers reduced motion.
 */
export function useReducedMotion(forceReducedMotion: MaybeRefOrGetter<boolean>): Ref<boolean> {
    const isReducedMotionForced: boolean = toValue(forceReducedMotion);

    // Avoid reading window in SSR
    if (typeof window === 'undefined') {
        return ref(isReducedMotionForced);
    }

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const reducedMotion: Ref<boolean> = ref(isReducedMotionForced || mediaQuery.matches);

    const handlePreferenceChange = (event: MediaQueryListEvent) => {
        reducedMotion.value = isReducedMotionForced || event.matches;
    };

    onMounted(() => mediaQuery.addEventListener('change', handlePreferenceChange));
    onUnmounted(() => mediaQuery.removeEventListener('change', handlePreferenceChange));

    return reducedMotion;
}
