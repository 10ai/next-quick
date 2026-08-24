import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
    resolve: {
        alias: [
            {
                find: /^(commands|types|utils)\/(.+)\.js$/,
                replacement: path.resolve(process.cwd(), 'src/$1/$2.ts'),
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
