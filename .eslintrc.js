// eslint-disable-next-line @typescript-eslint/no-var-requires
const legacyAllowlist = require('./.eslint-legacy-allowlist.json');

const vueDecoratorPaths = [
  {
    name: 'vue-property-decorator',
    message:
      "Deprecated Vue 2 decorator import: use Vue's defineComponent / Composition API instead (see #9865).",
  },
  {
    name: 'vue-async-computed-decorator',
    message:
      "Deprecated Vue 2 decorator import: use Vue's defineComponent / Composition API instead (see #9865).",
  },
];

const bootstrapVuePaths = [
  {
    name: 'bootstrap-vue',
    message:
      'Deprecated bootstrap-vue import: use standard Bootstrap 5 markup/utilities or native Vue components instead (see #9835).',
  },
];

const vueSet = new Set(legacyAllowlist.vueDecorators);
const bootstrapSet = new Set(legacyAllowlist.bootstrapVue);
const allLegacyFiles = Array.from(new Set([...vueSet, ...bootstrapSet]));
const onlyVueFiles = legacyAllowlist.vueDecorators.filter(
  (file) => !bootstrapSet.has(file),
);
const onlyBootstrapFiles = legacyAllowlist.bootstrapVue.filter(
  (file) => !vueSet.has(file),
);

module.exports = {
  root: true,
  parser: 'vue-eslint-parser',
  parserOptions: {
    parser: '@typescript-eslint/parser',
  },
  env: {
    jquery: true,
    node: true,
  },
  plugins: ['@typescript-eslint', 'jest-dom'],
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:jest-dom/recommended',
    // Vue 2 ruleset. Do NOT mix with vue3-* until we migrate.
    'plugin:vue/recommended',
    // TODO: when migrating to Vue 3, replace the line above with vue3-recommended
    'prettier',
    'prettier/@typescript-eslint',
    'prettier/vue',
  ],
  rules: {
    // Disabling this rule since inferrable types are still useful to declare
    // for humans.
    '@typescript-eslint/no-inferrable-types': 'off',

    // This rule is just annoying, since it prevents (legitimate) no-op
    // functions from being defined.
    '@typescript-eslint/no-empty-function': 'off',

    // Avoid using bracket type assertions, since those are the old syntax.
    '@typescript-eslint/consistent-type-assertions': 'error',

    // TODO: Remove when we migrate to Vue 3, since this syntax doesn't _quite_
    // work all the time in Vue 2.
    'vue/no-deprecated-v-bind-sync': 'off',

    // TODO(#4778): Add key to ALL v-for.
    'vue/require-v-for-key': 'off',

    // TODO: Remove when we migrate to Vue 3, beacause of
    // https://v3.vuejs.org/guide/migration/key-attribute.html#with-template-v-for
    'vue/no-v-for-template-key-on-child': 'off',

    // Prevent debug console.log() from being left in production code.
    // console.warn and console.error are allowed for legitimate logging.
    'no-console': ['error', { allow: ['warn', 'error'] }],

    // TODO: Remove all these exceptions.
    '@typescript-eslint/explicit-module-boundary-types': 'off',
    '@typescript-eslint/no-explicit-any': 'off',
    '@typescript-eslint/no-namespace': 'off',
  },
  overrides: [
    {
      // Prevent reintroducing Vue 2 decorators or bootstrap-vue in new or migrated files (#9865, #9835).
      files: ['frontend/www/**/*.ts', 'frontend/www/**/*.vue'],
      excludedFiles: allLegacyFiles,
      rules: {
        'no-restricted-imports': [
          'error',
          {
            paths: [...vueDecoratorPaths, ...bootstrapVuePaths],
          },
        ],
      },
    },
    ...(onlyVueFiles.length > 0
      ? [
          {
            files: onlyVueFiles,
            rules: {
              'no-restricted-imports': [
                'error',
                {
                  paths: bootstrapVuePaths,
                },
              ],
            },
          },
        ]
      : []),
    ...(onlyBootstrapFiles.length > 0
      ? [
          {
            files: onlyBootstrapFiles,
            rules: {
              'no-restricted-imports': [
                'error',
                {
                  paths: vueDecoratorPaths,
                },
              ],
            },
          },
        ]
      : []),
  ],
};
