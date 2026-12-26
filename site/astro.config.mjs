import { defineConfig } from 'astro/config';

export default defineConfig({
    server: { port: 4350 },
    site: 'https://mjsushanth.github.io',
    trailingSlash: 'never',
    build: { format: 'file' },
    devToolbar: { enabled: false },
});
