import js from '@eslint/js'
import globals from 'globals'
import json from '@eslint/json'
import css from '@eslint/css'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
    globalIgnores(['package-lock.json']),
    {
        files: ['**/*.{js,mjs,cjs}'],
        plugins: { js },
        extends: ['js/recommended'],
        languageOptions: {
            globals: {
                ...globals.browser,
                Hooks: 'readonly',
                _loc: 'readonly',
                foundry: 'readonly',
                fromUuidSync: 'readonly',
                game: 'readonly',
                libWrapper: 'readonly',
                ui: 'readonly',
            },
        },
    },
    { files: ['**/*.json'], plugins: { json }, language: 'json/json', extends: ['json/recommended'] },
    { files: ['**/*.css'], plugins: { css }, language: 'css/css', extends: ['css/recommended'] },
    {
        rules: {
            'no-unused-vars': 'warn',
            'no-undef': 'warn',
            'no-console': ['error', { allow: ['warn'] }],
        },
    },
])
