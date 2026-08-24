import path, { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const repoRoot = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
    resolve: {
        alias: [
            {
                find: /^(commands|types|utils)\/(.+)\.js$/,
                replacement: path.resolve(repoRoot, 'src/$1/$2.ts'),
            },
        ],
    },
    test: {
        environment: 'node',
        globals: false,
        coverage: {
            provider: 'v8',
            reporter: ['text', 'lcov'],
            include: ['src/**/*.ts'],
            exclude: [
                'src/scripts/**',
                'src/**/COMMAND_TEMPLATE/**',
                '_template/**',
                'src/types/**',
                '**/*.test.ts',
            ],
        },
    },
});
