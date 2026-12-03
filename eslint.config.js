import path from 'node:path';
import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';

// 기능 폴더끼리 import를 막는다. 경로 글자 모양이 아니라 실제로 가리키는 폴더로 판단해서,
// features/app/sections/ 같은 안쪽 폴더에서도 자기 기능은 허용하고 다른 기능은 막는다.
const featureOf = (file) => {
  const m = /[\\/]src[\\/]features[\\/]([^\\/]+)[\\/]/.exec(file);
  return m ? m[1] : null;
};
const featureBoundaries = {
  rules: {
    'no-cross-feature-import': {
      meta: {
        type: 'problem',
        messages: {
          cross:
            '기능 폴더끼리는 import하지 않는다({{from}} → {{to}}). 함께 쓰는 코드는 src/shared로 옮긴다.',
        },
      },
      create(context) {
        const from = featureOf(context.filename);
        const check = (node) => {
          const source = node.source?.value;
          if (!from || typeof source !== 'string' || !source.startsWith('.')) return;
          const to = featureOf(path.resolve(path.dirname(context.filename), source) + path.sep);
          if (to && to !== from) context.report({ node, messageId: 'cross', data: { from, to } });
        };
        return {
          ImportDeclaration: check,
          ExportNamedDeclaration: check,
          ExportAllDeclaration: check,
        };
      },
    },
  },
};

export default tseslint.config(
  { ignores: ['dist', 'coverage'] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommendedTypeChecked],
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      ecmaVersion: 2022,
      globals: globals.browser,
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    plugins: {
      'react-hooks': reactHooks,
      'react-refresh': reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
      '@typescript-eslint/no-floating-promises': 'error',
      'no-restricted-globals': [
        'error',
        { name: 'fetch', message: '서버 호출은 shared/api/client.ts의 apiRequest를 거친다.' },
      ],
    },
  },
  {
    files: ['src/shared/api/client.ts', '**/*.test.{ts,tsx}'],
    rules: { 'no-restricted-globals': 'off' },
  },
  {
    files: ['src/shared/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/features/**'],
              message: 'shared는 features를 import하지 않는다.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/features/**/*.{ts,tsx}'],
    plugins: { local: featureBoundaries },
    rules: { 'local/no-cross-feature-import': 'error' },
  },
  {
    // 테스트는 vi.fn 등 any를 다루는 목 객체가 많아 타입 안전 규칙 일부를 끈다.
    files: ['**/*.test.{ts,tsx}', 'src/test/**'],
    rules: {
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/unbound-method': 'off',
    },
  },
);
