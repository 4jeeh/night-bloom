import js from '@eslint/js'
import globals from 'globals'

export default [
  { ignores: ['test-results/**', 'playwright-report/**'] },
  js.configs.recommended,
  { files: ['js/*.js'], languageOptions: { globals: globals.browser },
    rules: { 'no-console': 'error', 'no-empty': 'error', 'no-debugger': 'error' } },
  { files: ['tests/*.spec.js'], languageOptions: { globals: globals.browser } },
  { files: ['tests/*.js', '*.config.js'], languageOptions: { globals: globals.node } }
]
