import vue from '@vitejs/plugin-vue';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
    plugins: [vue()],
    build: {
        lib: {
            entry: resolve(import.meta.dirname, 'src/index.ts'),
            fileName: (format) => `sonata-vue-components.${format}.js`,
            formats: ['es'],
        },
        rolldownOptions: {
            external: ['vue', /^sonatacss/],
        },
    },
});
